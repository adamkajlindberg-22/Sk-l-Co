/* SKÅL & CO · visningsversion 3 */
(()=>{
"use strict";
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
/* Stjärnorna fylls efter betyget: 4,6 ger inte fem hela stjärnor */
const starRow=r=>`<i class="st" aria-hidden="true" style="--r:${Math.min(100,parseFloat(String(r).replace(",","."))*20)}%">★★★★★</i>`;
const kr=n=>Math.round(n).toLocaleString("sv-SE")+" kr";
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const cm=n=>String(n).replace(".",",")+" cm";
const cl=n=>String(n).replace(".",",")+" cl";
const root=document.documentElement;
const hasWord=(t,w)=>new RegExp("(^|[^a-zåäöé0-9])"+w+"($|[^a-zåäöé0-9])").test(t);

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
  dubbel:"M64 170 L68 262 Q100 274 132 262 L136 170 M64 170 L136 170 M76 186 C78 238 88 250 100 250 C112 250 122 238 124 186",
  te:"M62 150 L70 250 C72 266 84 272 100 272 C116 272 128 266 130 250 L138 150 M62 150 L138 150",
  karaff:"M90 30 L110 30 M93 30 L93 112 C44 150 30 232 60 264 Q100 284 140 264 C170 232 156 150 107 112 L107 30",
  dessert:"M70 282 Q100 274 130 282 M100 276 L100 200 M100 200 C70 198 54 170 56 130 L144 130 C146 170 130 198 100 200",
  highball:"M70 40 L75 270 Q100 278 125 270 L130 40 M70 40 L130 40 M84 60 L86 262 M100 60 L100 266 M116 60 L114 262"
};
const FILL={rott:["M46 132 C48 162 68 182 100 182 C132 182 152 162 154 132 Z","#9a2a3a"],vitt:["M62 150 C64 175 78 190 100 190 C122 190 136 175 138 150 Z","#c9a55a"],flojt:["M81 95 C80 140 84 180 100 180 C116 180 120 140 119 95 Z","#d9b86a"],coupe:["M50 118 L150 118 C145 136 128 147 100 148 C72 147 55 136 50 118 Z","#d9b86a"],whisky:["M60 205 C62 236 78 250 100 250 C122 250 138 236 140 205 Z","#b0702a"],cocktail:["M55 124 L145 124 C140 150 120 164 100 165 C80 164 60 150 55 124 Z","#d8d0b0"],tumbler:["M70 200 L73 268 Q100 275 127 268 L130 200 Z","#7da37a"],ol:["M58 150 C60 190 72 214 100 214 C128 214 140 190 142 150 C140 125 132 112 130 100 L70 100 C68 112 60 125 58 150 Z","#c98a2a"],kaffe:["M60 185 L64 238 C66 256 80 264 100 264 C120 264 134 256 136 238 L140 185 Z","#3a2416"],dubbel:["M78 200 C80 238 88 248 100 248 C112 248 120 238 122 200 Z","#4a2a14"],te:["M65 180 L70 250 C72 264 84 270 100 270 C116 270 128 264 130 250 L135 180 Z","#a8742c"],karaff:["M50 220 C52 250 70 270 100 272 C130 270 148 250 150 220 Z","#7a1f2b"],dessert:["M58 150 C62 178 78 196 100 197 C122 196 138 178 142 150 Z","#c9a56a"],highball:["M72 110 L76 268 Q100 275 124 268 L128 110 Z","#cfe0c0"]};
const SHNAME={rott:"Rödvinsglas",vitt:"Vitvinsglas",flojt:"Flöjt",coupe:"Champagneskål",whisky:"Whiskyglas",cocktail:"Cocktailglas",tumbler:"Tumbler",ol:"Ölglas",kaffe:"Kaffekopp",dubbel:"Dubbelväggat glas",te:"Teglas",karaff:"Karaff",dessert:"Dessertglas",highball:"Highball"};
const BOX={};for(const k in SH){const n=SH[k].match(/-?\d+(\.\d+)?/g).map(Number);let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(let i=0;i+1<n.length;i+=2){x0=Math.min(x0,n[i]);x1=Math.max(x1,n[i]);y0=Math.min(y0,n[i+1]);y1=Math.max(y1,n[i+1])}BOX[k]={x:x0,y:y0,w:x1-x0,h:y1-y0}}
const placeSil=(sh,cx,base,w,h)=>{const b=BOX[sh],sx=w/b.w,sy=h/b.h;return `translate(${cx-(b.x+b.w/2)*sx},${base-(b.y+b.h)*sy}) scale(${sx},${sy})`};
const sil=(sh,stroke="currentColor",w=5)=>`<svg viewBox="0 0 200 300" aria-hidden="true"><path d="${SH[sh]||SH.tumbler}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

/* ---------- Exempelsortiment ---------- */
const P=[
 {id:"bourgogne",name:"Kupa Bourgogne",mat:"Munblåst kristall",series:"Kupa",cat:"vin",shape:"rott",drinks:["vin","rott"],occ:["middag","fest","present"],style:["klassisk","skandinavisk","lyx"],props:["munblast","kristall","diskmaskin"],vol:62,h:23.5,d:11,pack:2,price:699,img:"bourgogne",tag:"Klassiker",isNew:false,pop:10,sup:"A",why:"En bred kupa ger vinet luft, och den smalare kanten samlar doften mot näsan.",story:"Varje glas blåses för hand. Tunn kant, lång stjälk och en kupa som klarar både Pinot Noir och Nebbiolo."},
 {id:"coupe",name:"Sval Coupe",mat:"Kristall",series:"Sval",cat:"champagne",shape:"coupe",drinks:["champagne","cocktail"],occ:["fest","present","middag"],style:["klassisk","lyx","vintage"],props:["kristall","diskmaskin"],vol:23,h:16,d:11.5,pack:2,price:549,img:"coupe",tag:"Nyhet",isNew:true,pop:8,sup:"A",why:"Den breda skålen gör bubbel festligt och fungerar lika bra till cocktails.",story:"En nytolkning av 1920-talets champagneskål. Tunn kristall och en stjälk som är lätt att hålla."},
 {id:"whisky",name:"Näsa Provglas",mat:"Kristall",series:"Näsa",cat:"whisky",shape:"whisky",drinks:["whisky"],occ:["hemmabar","present"],style:["klassisk","modern"],props:["kristall","diskmaskin"],vol:19,h:11.5,d:6.5,pack:2,price:399,img:"whisky",tag:"Present",isNew:false,pop:9,sup:"B",why:"Tulpanformen samlar doften men tar udden av spriten.",story:"Gjort för att dofta och smaka, inte för att imponera. Den solida foten gör glaset stabilt och skönt i handen."},
 {id:"kaffe",name:"Glöd Kaffekopp",mat:"Stengods",series:"Glöd",cat:"kaffe",shape:"kaffe",drinks:["kaffe","te"],occ:["vardag","frukost","present"],style:["rustik","skandinavisk"],props:["diskmaskin"],vol:25,h:7.5,d:9,pack:2,price:449,img:"kaffe",tag:"Vardag",isNew:false,pop:7,sup:"C",why:"Tjock vägg håller värmen, och den rundade botten bevarar creman.",story:"Handglaserat stengods i djup kol med varm kant. Varje kopp blir lite olika."},
 {id:"nora",name:"Nora Cocktailglas",mat:"Kristall",series:"Nora",cat:"cocktail",shape:"cocktail",drinks:["cocktail"],occ:["fest","hemmabar"],style:["lyx","vintage","klassisk"],props:["kristall","handdisk"],vol:15,h:17,d:8.5,pack:2,price:459,img:"nicknora",tag:"Nyhet",isNew:true,pop:6,sup:"A",why:"Liten skål och lång stjälk. Drinken håller sig kall och spills inte.",story:"Klassisk Nick & Nora-form för martini och sours. Handdisk rekommenderas av tillverkaren."},
 {id:"bolja",name:"Bölja Tumbler",mat:"Färgat glas",series:"Bölja",cat:"vatten",shape:"tumbler",drinks:["vatten","cocktail"],occ:["vardag","frukost","middag"],style:["fargstark","skandinavisk","modern"],props:["diskmaskin","stapelbart","fargat"],vol:30,h:9,d:8,pack:4,price:379,img:"gron",tag:"Färg",isNew:false,pop:8,sup:"C",colors:["#6f8f5c","#b9853a","#6b6560"],why:"Räfflat glas i färg ger greppet och gör vardagsbordet roligare.",story:"Stapelbara och tåliga. Finns i grön, bärnsten och rök."},
 {id:"svavar",name:"Svävar Espressoglas",mat:"Borosilikat, dubbelväggat",series:"Svävar",cat:"kaffe",shape:"dubbel",drinks:["kaffe","te"],occ:["vardag","frukost"],style:["modern","skandinavisk"],props:["dubbelvaggat","diskmaskin"],vol:8,h:7,d:7,pack:2,price:299,was:349,img:"dubbel",tag:"Favorit",isNew:false,pop:9,sup:"B",why:"Dubbla väggar håller kaffet varmt och fingrarna svala.",story:"Kaffet ser ut att sväva i glaset. Värmetåligt borosilikat."},
 {id:"vitvin",name:"Kupa Vitvin",mat:"Munblåst kristall",series:"Kupa",cat:"vin",shape:"vitt",drinks:["vin","vitt","champagne"],occ:["middag","fest","present"],style:["klassisk","skandinavisk","lyx"],props:["munblast","kristall","diskmaskin"],vol:42,h:22,d:8.5,pack:2,price:649,img:"vitvin",tag:"Nyhet",isNew:true,pop:7,sup:"A",why:"Den smalare tulpanen håller vitt vin svalt och samlar de lätta aromerna. Fungerar fint till bubbel också.",story:"Syskon till Kupa Bourgogne, blåst i samma glasbruk. Lika tunn kant, något mindre kupa."},
 {id:"perla",name:"Pärla Champagneflöjt",mat:"Kristall",series:"Pärla",cat:"champagne",shape:"flojt",drinks:["champagne"],occ:["fest","present","middag"],style:["klassisk","modern","lyx"],props:["kristall","diskmaskin"],vol:21,h:24,d:7,pack:2,price:499,img:"flojt",tag:"Fest",isNew:true,pop:8,sup:"A",why:"Den smala formen håller bubblorna längre och leder dem rakt upp mot näsan.",story:"En klassisk flöjt med lång stjälk och ett litet slipat märke i botten som får bubblorna att stiga i en jämn pärlrad."},
 {id:"svala",name:"Svala Dessertskål",mat:"Klart glas",series:"Svala",cat:"dessert",shape:"dessert",drinks:["dessert"],occ:["middag","fest","vardag"],style:["klassisk","vintage","skandinavisk"],props:["diskmaskin"],vol:25,h:12,d:10,pack:4,price:399,img:"dessert",tag:"Dessert",isNew:true,pop:6,sup:"C",why:"Låg fot och bred skål. Desserten syns och skeden når ända ner.",story:"Lika fin till panna cotta som till glass och räkcocktail. Tål diskmaskin enligt tillverkaren."},
 {id:"humle",name:"Humle Ölglas",mat:"Klart glas",series:"Humle",cat:"ol",shape:"ol",drinks:["ol"],occ:["hemmabar","fest","vardag"],style:["modern","skandinavisk"],props:["diskmaskin"],vol:40,h:18,d:8.5,pack:4,price:349,img:"ol",tag:"Öl",isNew:true,pop:6,sup:"B",why:"Tulpanformen håller skummet och samlar humlens doft. Bra till IPA och belgiska öl.",story:"Ett provglas för öl med kort fot. Rymmer en hel flaska med plats för skum."},
 {id:"anga",name:"Ånga Teglas",mat:"Borosilikat",series:"Ånga",cat:"te",shape:"te",drinks:["te","kaffe"],occ:["vardag","frukost","present"],style:["skandinavisk","modern"],props:["diskmaskin"],vol:25,h:8,d:9,pack:2,price:329,img:"te",tag:"Te",isNew:true,pop:6,sup:"B",why:"Klart värmetåligt glas visar teets färg, och fatet tar droppar och tepåse.",story:"Kopp och fat i borosilikatglas. Lätt, värmetåligt och fint till både te och latte."},
 {id:"boljahigh",name:"Bölja Highball",mat:"Färgat glas",series:"Bölja",cat:"cocktail",shape:"highball",drinks:["cocktail","vatten"],occ:["hemmabar","fest","vardag"],style:["fargstark","skandinavisk","modern"],props:["diskmaskin","stapelbart","fargat"],vol:40,h:15,d:7,pack:4,price:449,img:"high",tag:"Färg",isNew:true,pop:7,sup:"C",colors:["#6f8f5c","#b9853a"],why:"Högt och smalt håller kolsyran kvar. Räfflorna ger greppet när glaset är kallt.",story:"Samma räfflade glas som Bölja Tumbler, i högre form för gin och tonic, long drinks och vatten med is."},
 {id:"karaff",name:"Kupa Karaff",mat:"Munblåst kristall",series:"Kupa",cat:"karaff",shape:"karaff",drinks:["vin","vatten"],occ:["middag","fest","present"],style:["klassisk","lyx","skandinavisk"],props:["munblast","kristall","handdisk"],vol:150,h:30,d:22,pack:1,price:899,img:"karaff",tag:"Kristall",isNew:true,pop:7,sup:"A",why:"Bred botten ger vinet stor yta mot luften, den smala halsen gör det lätt att hälla.",story:"Samma glasbruk och formspråk som Kupa Bourgogne. Diskas för hand."}
];
/* En form som saknar silhuett ritas som tumbler, så att inget går sönder när ett nytt glas läggs in */
P.forEach(p=>{if(!SH[p.shape])p.shape="tumbler"});
const byId=Object.fromEntries(P.map(p=>[p.id,p]));
/* Platser på sajten som vill ha ett visst slags glas (studion, färdiga set, startsidans scen, Passar till).
   Finns exempelglaset inte kvar i P tas ett glas med samma form ur samma kategori, annars null. Så räcker det att byta P. */
const SLOT={bourgogne:["vin","rott"],vitvin:["vin","vitt"],perla:["champagne","flojt"],coupe:["champagne","coupe"],nora:["cocktail","cocktail"],bolja:["vatten","tumbler"],boljahigh:["cocktail","highball"],humle:["ol","ol"],whisky:["whisky","whisky"],svala:["dessert","dessert"],karaff:["karaff","karaff"],svavar:["kaffe","dubbel"],kaffe:["kaffe","kaffe"],anga:["te","te"]};
function slot(id){if(byId[id])return byId[id];const s=SLOT[id];if(!s)return null;
  const L=stockFirst(P.filter(p=>p.shape===s[1])).sort((a,b)=>(b.cat===s[0])-(a.cat===s[0])||(b.avail!==false)-(a.avail!==false)||(b.pop||0)-(a.pop||0));return L[0]||null}
const per=p=>p.price/p.pack;
const PROPS={munblast:"Munblåst",kristall:"Kristall",diskmaskin:"Tål diskmaskin",stapelbart:"Stapelbart",fargat:"Färgat",dubbelvaggat:"Dubbelväggat",handdisk:"Handdisk"};
/* Stilen som adjektiv, för skälen i Glasguiden: "klassisk och lyxig stil" */
const STYLEA={skandinavisk:"skandinavisk",klassisk:"klassisk",modern:"modern",fargstark:"färgstark",vintage:"vintageinspirerad",lyx:"lyxig",rustik:"rustik"};
const STYLEN={skandinavisk:"Skandinavisk",klassisk:"Klassisk kristall",modern:"Modern",fargstark:"Färgstarkt",vintage:"Vintage",lyx:"Lyx",rustik:"Rustikt"};
const DRINKN={vin:"Vin",champagne:"Champagne",whisky:"Whisky",cocktail:"Cocktail",vatten:"Vatten",kaffe:"Kaffe",te:"Te",ol:"Öl",dessert:"Dessert",karaff:"Karaffer"};
const light=()=>root.dataset.skin==="light";
/* Ett glas med bara en bild (leverantörens foto) har day:false. Då visas samma bild i båda lägena och ljusknappen göms. */
const hasDay=p=>p.day!==false;
const img=(p,small)=>`assets/${light()&&hasDay(p)?"d-":"p-"}${p.img}${small?"-480":""}.webp`;
const altImg=p=>hasDay(p)?`assets/${light()?"p-":"d-"}${p.img}-480.webp`:img(p,true);
/* Bilderna i produktsidans rad: [stor bild, namn, miniatyr]. Först glasets egen bild, sedan glasets egna extra bilder
   (p.gallery: adresser från leverantören), sist hur det packas. Ingen allmän miljöbild: ett glas visas bara med sina egna bilder. */
const pShots=p=>[["assets/p-"+p.img+".webp","Produktbild",img(p,true)],...(p.gallery||[]).map((u,i)=>[u,"Bild "+(i+2),u]),["assets/s-ask.webp","Så packas det","assets/s-ask-800.webp"]];
const SUP={A:[2,4],B:[3,5],C:[4,7]};
/* Shopify (Storefront API). Tomt = visningsversion med priserna i P.
   Ifyllt = priser, lagerstatus och kassa kommer från Shopify (049-shopify.js).
   Storefront-token är publik och får ligga i koden. Admin-nycklar får aldrig ligga här. */
const SHOPIFY={domain:"",token:"",version:"2026-10"};
/* Testbutiken (en utvecklarbutik hos Shopify med testbetalning). Gäller bara den som öppnar sajten med ?testbutik,
   till fliken stängs eller ?testbutik=av. Adressen står här och kan aldrig komma från länken. */
const SHOPTEST={domain:"m1gd4x-4v.myshopify.com",token:""};
let shopTest=false;
try{const q=new URLSearchParams(location.search).get("testbutik");
  if(q!==null){if(q==="av")sessionStorage.removeItem("skal-testbutik");else sessionStorage.setItem("skal-testbutik","1")}
  shopTest=!!SHOPTEST.domain&&sessionStorage.getItem("skal-testbutik")==="1";
  if(shopTest)Object.assign(SHOPIFY,SHOPTEST)}catch(e){}
/* Utan token går det att läsa produkter och varukorg, men bara när butiken inte har lösenord. En låst butik kräver token */
const shopOn=()=>!!SHOPIFY.domain;
/* Tilläggens pris per förpackning. Shopify skriver över dem. null = tillägget finns inte i butiken och erbjuds inte */
const ADDP={grav:149,wrap:49};
// Betygen i P är påhittade exempel. I en riktig butik visas inga stjärnor förrän riktiga omdömen finns.
if(shopOn())P.forEach(p=>{delete p.rating;delete p.reviews});
// Provlådan är pausad tills leverantörerna godkänt prov och returer. true slår på den igen.
const TRIAL_ON=false;
/* Skålpoängen är gömda tills det finns en butik och regler för vad poängen är värda. true slår på allt igen. */
const POINTS_ON=false;
const STOCK=shopOn()?{}:{nora:"Få kvar",svala:"Få kvar"};
const stockTxt=p=>p.avail===false?"Slut just nu":STOCK[p.id]||"I lager hos glasbruket";
const inStock=p=>p.avail!==false;
/* Slutsålda glas sist, i övrigt samma ordning */
const stockFirst=L=>[...L.filter(inStock),...L.filter(p=>!inStock(p))];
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
const care=p=>[dish(p)===1?"Tål diskmaskin enligt tillverkaren. Ställ glasen så att de inte slår i varandra.":dish(p)===0?"Diska för hand i ljummet vatten med lite diskmedel.":"Diska för hand tills vi vet vad tillverkaren säger om diskmaskin.","Torka direkt med en luddfri linneduk, så blir glaset blankt.",p.shape==="rott"||p.shape==="vitt"||p.shape==="flojt"||p.shape==="coupe"||p.shape==="cocktail"?"Håll i kupan, inte i foten, när du torkar.":"Undvik snabba temperaturskiften."];
/* Frakten (exempel i visningsversionen). Används av varukorgen, kassan och glassommelieren. */
const SHIP={skap:39,ombud:49,hem:89,free:799};
const packTxt=p=>p.pack===1?"1 st":p.pack+"-pack";

/* ---------- Lagring: webbläsaren först, sedan Claude-konto ---------- */
const KEY="skal-glasskap-v1";
const DEF=()=>({ts:0,favs:[],lists:[{id:"onske",name:"Önskelista",type:"onske",items:[]}],owned:[],saved:[],watches:[],dates:[],reviews:[],orders:[],points:0,pointsLog:[],profile:null,recent:[],finder:null,read:[],rooms:[]});
/* Sparad data kan vara gammal eller trasig. Fält med fel typ byts mot tomma, så att sidan alltid går att öppna */
const isObj=x=>!!x&&typeof x==="object"&&!Array.isArray(x);
function cleanState(o){
  const d=DEF(),out=Object.assign(DEF(),isObj(o)?o:{}),txt=new Set(["favs","recent"]);
  for(const k in d){
    if(Array.isArray(d[k])){if(!Array.isArray(out[k]))out[k]=d[k];else if(txt.has(k))out[k]=out[k].filter(x=>typeof x==="string");else if(k!=="read")out[k]=out[k].filter(x=>x!=null)}
    else if(typeof d[k]==="number"){if(typeof out[k]!=="number"||!isFinite(out[k]))out[k]=d[k]}
    else if(d[k]===null&&!isObj(out[k]))out[k]=null;
  }
  out.lists=out.lists.filter(l=>isObj(l)&&l.id).map(l=>Array.isArray(l.items)?l:{...l,items:[]});
  if(!out.lists.length)out.lists=d.lists;
  out.owned=out.owned.filter(isObj);
  out.orders=out.orders.filter(x=>isObj(x)&&x.id&&Array.isArray(x.lines));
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
/* Skriver utan att ändra tidsstämpeln */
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
  uni("favs",me);uni("recent",me);out.recent=out.recent.slice(0,12);uni("read",me);
  uni("orders",x=>x.id);uni("saved",x=>x.type+x.ts+x.title);uni("watches",x=>x.series||all(x));uni("dates",x=>x.name+x.date);uni("reviews",x=>x.id);uni("rooms",x=>x.code);uni("pointsLog",all);
  out.rooms=out.rooms.slice(0,10);out.orders.sort((x,y)=>(y.ts||0)-(x.ts||0));out.saved.sort((x,y)=>(y.ts||0)-(x.ts||0));
  out.lists=n.lists.map(l=>{const m=o.lists.find(x=>x.id===l.id);return m?{...m,...l,items:[...new Set([...l.items,...m.items])]}:l}).concat(o.lists.filter(l=>!n.lists.some(x=>x.id===l.id)));
  const gk=x=>x.id||"eget:"+x.name+x.shape,own=new Map();[...n.owned,...o.owned].forEach(x=>{const h=own.get(gk(x));own.set(gk(x),h?{...h,count:Math.max(h.count||1,x.count||1)}:{...x})});out.owned=[...own.values()];
  out.profile=n.profile||o.profile;out.finder=n.finder||o.finder;out.points=Math.max(a.points,b.points);
  return out;
}
/* Tar in det som ligger på kontot. Bara ena sidan ändrad: den gäller, så att det man tagit bort förblir borta. Båda ändrade: ihop.
   En gästs saker följer med in på kontot, men aldrig saker från ett annat konto. Svarar true om något ändrades här */
function takeRemote(remote,uid){
  const a=accGet(),before=JSON.stringify({...S,ts:0});
  if(!remote){if(a&&a.uid!==uid)S=DEF();}
  else{
    const r=cleanState(remote);
    if(a&&a.uid!==uid)S=r;
    else if(!a){const g=S.ts?joinState(S,r):r;S=g;}
    else if((S.ts||0)===a.ts)S=r;
    else if((r.ts||0)!==a.ts){S=joinState(S,r);S.ts=Date.now()}
  }
  writeLocal();
  return JSON.stringify({...S,ts:0})!==before;
}
/* Första hämtningen efter inloggning */
async function cloudStart(doc,uid){
  const remote=await Promise.race([doc.get(),new Promise((_,no)=>setTimeout(()=>no(new Error("timeout")),10000))]);
  return ()=>{pullState();const guest=!accGet()&&!!S.ts;takeRemote(remote,uid);if(guest||!remote)S.ts=Math.max(Date.now(),S.ts||0);
    writeLocal();accSet({uid,ts:remote?(cleanState(remote).ts||0):-1});
    cloud.doc=doc;cloud.uid=uid;cloud.on=true;cloud.last=Date.now();
    if(!remote||S.ts!==accGet().ts){cloud.dirty=true;flush()}};
}
/* När fliken visas igen: hämta det en annan enhet har sparat */
async function cloudPull(){
  if(!cloud.on||!cloud.doc||cloud.dirty||cloud.writing||Date.now()-cloud.last<15000)return;
  cloud.last=Date.now();const doc=cloud.doc,uid=cloud.uid;
  try{const r=await doc.get();if(cloud.doc!==doc||cloud.dirty||cloud.writing||!r)return;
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
/* "2027-06-12" blir "12 juni 2027" */
const dateTxt=iso=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(iso||"");return m?+m[3]+" "+["januari","februari","mars","april","maj","juni","juli","augusti","september","oktober","november","december"][m[2]-1]+" "+m[1]:String(iso||"")};
const dayTxt=(n,past)=>n<0?past:n===0?"I dag":n===1?"I morgon":"Om "+n+" dagar";
function addPoints(n,why){if(!POINTS_ON)return;S.points=(S.points||0)+n;S.pointsLog.unshift({n,why,ts:Date.now()});S.pointsLog=S.pointsLog.slice(0,30)}
function isFav(id){return S.favs.includes(id)}
function toggleFav(id){const i=S.favs.indexOf(id);if(i>=0)S.favs.splice(i,1);else{S.favs.unshift(id);toast(byId[id].name+" sparad i favoriter");track("add_to_wishlist",{items:[itemOf(byId[id])]});nudgeLogin("fav")}save()}
function pushRecent(id){S.recent=[id,...S.recent.filter(x=>x!==id)].slice(0,12);save(true);renderRecent()}

/* ---------- Toast ---------- */
/* Märker ett eget namn (lista, varumärke, serie) med osynliga tecken, så att meningen runt det kan översättas */
const qn=x=>"\u2060"+x+"\u2060";
let tt;function toast(m){const el=$("#toast");el.textContent=m;el.classList.add("on");clearTimeout(tt);tt=setTimeout(()=>el.classList.remove("on"),2800)}

/* ---------- Produktkort ---------- */
const heartSvg=`<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>`;
/* Glasets namn som riktig länk: går att nå med tangentbord och skärmläsare och att öppna i en ny flik */
const plink=p=>`<a class="plink" href="glas/${p.id}/" data-open="${p.id}">${esc(p.name)}</a>`;
function card(p,why,eager){
  const sw=p.colors?`<div class="swatches">${p.colors.map(c=>`<i style="background:${c}"></i>`).join("")}</div>`:"";
  return `<article class="card"><div class="ph" data-open="${p.id}"><img src="${img(p,true)}" data-pimg="${p.id}" alt="${esc(p.name)}, ${esc(p.mat.toLowerCase())}" ${eager?'fetchpriority="high"':'loading="lazy"'} width="480" height="600"><img class="alt" data-palt="${p.id}" alt="" aria-hidden="true">${(t=>t?`<span class="tag">${esc(t)}</span>`:"")(p.was?"Kampanj":p.tag||(p.isNew?"Nyhet":""))}<button class="heart" data-fav="${p.id}" aria-pressed="${isFav(p.id)}" aria-label="Spara ${esc(p.name)} i favoriter">${heartSvg}</button><label class="cmp"><input type="checkbox" data-cmp="${p.id}" ${cmpSet.has(p.id)?"checked":""}> Jämför</label><button class="add" data-add="${p.id}">Lägg i varukorg</button></div>
  <div class="info" data-open="${p.id}"><div class="brand">${esc(p.brand||p.mat)}</div><h3>${plink(p)}</h3><div class="spec">${cl(p.vol)} · ${packTxt(p)}${p.props.includes("diskmaskin")?`<span class="sp-x"> · tål diskmaskin</span>`:""}</div>${p.rating?`<div class="stars">${starRow(p.rating)}<span>${esc(p.rating)} (${+p.reviews||0})</span></div>`:""}${sw}<div class="price"><b>${kr(p.price)}</b>${p.was?`<s><span class="sr-only">Lägsta pris 30 dagar före sänkningen: </span>${kr(p.was)}</s>`:""}${p.pack>1?`<span>${kr(per(p))} per glas</span>`:""}</div><div class="stock${STOCK[p.id]?" low":""}${inStock(p)?"":" out"}">${stockTxt(p)}</div>${why?`<div class="why">${esc(why)}</div>`:""}</div></article>`;
}
const cmpSet=new Set();
function refreshHearts(){$$("[data-fav]").forEach(b=>b.setAttribute("aria-pressed",String(isFav(b.dataset.fav))));const n=S.favs.length,fb=$("#favBadge");fb.textContent=n;fb.classList.toggle("on",n>0);try{renderUserBtn()}catch(e){}}
document.addEventListener("pointerover",e=>{const ph=e.target.closest(".card .ph");if(!ph)return;const a=$("img.alt",ph);if(a&&!a.getAttribute("src"))a.src=altImg(byId[a.dataset.palt])});
function refreshImages(){$$("img[data-pimg]").forEach(i=>{const p=byId[i.dataset.pimg];if(p)i.src=img(p,i.closest(".card,.hit,.gk-item,.row-scroll,.tre,.mega-p,.pick,.trial")!==null)});$$("img[data-palt][src]").forEach(i=>{const p=byId[i.dataset.palt];if(p)i.src=altImg(p)})}
document.addEventListener("click",e=>{const h=e.target.closest("[data-fav]");if(!h)return;e.preventDefault();e.stopPropagation();toggleFav(h.dataset.fav);h.classList.remove("pop");void h.offsetWidth;h.classList.add("pop")});
onState(refreshHearts);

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
  const rel=decodeURIComponent(url.pathname.slice(bp.length)).replace(/(^|\/)index\.html$/,"").replace(/\/$/,"");
  if(rel==="")return "hem";
  if(/\.[a-z0-9]+$/i.test(rel))return null;
  const m=rel.match(/^glas\/([a-z]+)$/);if(m)return byId[m[1]]?"p-"+m[1]:"";
  const c=rel.match(/^handla\/([a-z]+)$/);if(c)return CATPAGE[c[1]]?"handla/"+c[1]:"";
  const j=rel.match(/^journal\/([a-z0-9-]+)$/);if(j)return artOf(j[1])?"journal/"+j[1]:"";
  return VIEWS.includes(rel)&&rel!=="lista"&&rel!=="artikel"?rel:"";
}
function route(){
  const h=decodeURIComponent(location.hash.slice(1));
  if(/^rum-[A-Za-z0-9]{6}$/.test(h)){showView("upptack");gOpen(h.slice(4).toUpperCase());return}
  if(/^lista-[A-Za-z0-9]{10}$/.test(h)){showView("lista");openList(h.slice(6));return}
  if(/^bord-[A-Za-z0-9]{10}$/.test(h)){showView("dukning");openBord(h.slice(5));return}
  if(h==="tillsammans"){showView("upptack");setSwMode("group");return}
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
  if(k&&k.startsWith("handla/")){const [t,f]=CATPAGE[k.slice(7)];FACETS.forEach(x=>F[x[0]].clear());F[t].add(f);showView("handla");return}
  if(!k){
    history.replaceState(null,"",BASE);showView("hem");
    toast("Sidan finns inte längre. Här är startsidan.");return;
  }
  showView(k);
}
const TITLES={hem:"Rätt glas för varje skål",handla:"Handla glas",glasguiden:"Glasguiden",upptack:"Glas-swipe",dukning:"Dukningsstudion",provladan:"Provlådan",hitta:"Hitta ditt glas",brollop:"Bröllopslistan",artikel:"Glasjournalen",present:"Presentguiden",glasskap:"Mitt glasskåp",journal:"Glasjournalen",om:"Om oss och kontakt",varumarken:"Varumärken A till Ö",lista:"Önskelista",set:"Färdiga set",villkor:"Villkor och integritet"};
/* Sidans titel utan öppen produkt. I butiken följer den en ensam kategori. */
function viewTitle(){const one=curView==="handla"&&shopOne();if(curView==="artikel"&&curArt)return curArt[2]+" · SKÅL & CO";return one?one[0]+" · SKÅL & CO":"SKÅL & CO · "+(TITLES[curView]||"")}
let curSub="";
function showView(v,sub=""){
  shown=true;
  const changed=v!==curView||sub!==curSub||!$(`[data-view="${v}"]:not([hidden])`);curSub=sub;
  $$("[data-view]").forEach(el=>el.hidden=el.dataset.view!==v);
  curView=v;
  document.body.classList.toggle("view-home",v==="hem");
  $$(".nav-links a,.mmenu a").forEach(a=>{if(keyOf(a.href)===(v==="artikel"?"journal":v))a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});
  const titles=TITLES;
  document.title="SKÅL & CO · "+(titles[v]||"");
  const back=popNav?scrolls[location.href]||0:0;popNav=false;
  if(changed){window.scrollTo({top:0,behavior:"instant"});viewEnter(v)}
  if(viewHooks[v])viewHooks[v](sub);
  if(changed&&back)requestAnimationFrame(()=>window.scrollTo({top:back,behavior:"instant"}));
  if(changed)track("page_view",{page:v,page_location:location.href});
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
    const k=decodeURIComponent(href.slice(1));e.preventDefault();
    if(PRIVATE.test(k)||k==="top"||VIEWS.includes(k)||k.startsWith("p-")){goto(k);return}
    // Ankare på samma sida. <base> skulle annars skicka länken till startsidan.
    const t=document.getElementById(k);if(!t)return;
    if(!t.hasAttribute("tabindex"))t.setAttribute("tabindex","-1");
    t.scrollIntoView();t.focus({preventScroll:true});return;
  }
  const k=keyOf(a.href);if(!k)return;
  if(k==="handla"&&!a.dataset.go&&!a.closest("#facets"))FACETS.forEach(x=>F[x[0]].clear());
  e.preventDefault();goto(k);
});

// Kategorisidor med egen adress: handla/vinglas/. Samma lista finns i scripts/pages.mjs via CATPAGE.
const CATPAGE={vinglas:["dryck","vin"],champagneglas:["dryck","champagne"],whiskyglas:["dryck","whisky"],cocktailglas:["dryck","cocktail"],vardagsglas:["dryck","vatten"],kaffeglas:["dryck","kaffe"],teglas:["dryck","te"],olglas:["dryck","ol"],dessertglas:["dryck","dessert"],karaffer:["dryck","karaff"],kristallglas:["egenskap","kristall"],nyheter:["aktuellt","nytt"],erbjudanden:["aktuellt","rea"]};
const CATSLUG=Object.fromEntries(Object.entries(CATPAGE).map(([s,[t,f]])=>[t+":"+f,s]));
function shopHref(g){return CATSLUG[g]?"handla/"+CATSLUG[g]+"/":"handla/"}

/* ---------- Kategorier, kollektioner, verktyg ---------- */
const CATS=[["vin","Vinglas","Bourgogne, Bordeaux, vitt","assets/c-vin.webp"],["whisky","Whisky och sprit","Provglas, tumbler, cognac","assets/c-whisky.webp"],["champagne","Champagneglas","Flöjt, coupe, tulpan","assets/c-champagne-800.webp"],["cocktail","Cocktail och drink","Nick & Nora, highball","assets/c-cocktail-800.webp"],["vatten","Vardagsglas","Vatten, tumbler, färgat","assets/c-vardag-800.webp"],["kaffe","Kaffe","Espresso, latte, koppar","assets/c-kaffe-800.webp"],["te","Te","Teglas, koppar och fat","assets/c-te-800.webp"],["dessert","Dessertglas","Skålar och coupes","assets/c-dessert-800.webp"],["ol","Ölglas","IPA, provning, pilsner","assets/c-ol-800.webp"],["karaff","Karaffer","Vin och vatten","assets/c-karaff-800.webp"]];
$("#cats").innerHTML=CATS.map((c,i)=>`<a class="cat rv d${i%3}" href="${shopHref("dryck:"+c[0])}" data-go="dryck:${c[0]}"><img src="${c[3]}" srcset="${c[3].replace(/(-800)?\.webp/,"-560.webp")} 560w, ${c[3].replace(/(-800)?\.webp/,"-800.webp")} 800w${c[3].includes("-800")?"":`, ${c[3]} 1344w`}" sizes="(max-width:640px) ${c[3].includes("-800")?"46vw, 30vw":"100vw, 50vw"}" alt="" loading="lazy"><span class="t"><b>${c[1]}</b><small>${c[2]}</small></span></a>`).join("");
$("#miniCats").innerHTML=`<span class="mono">Eller välj efter</span>`+[["egenskap:kristall","Kristallglas"],["egenskap:munblast","Handgjort glas"],["egenskap:fargat","Färgat glas"],["antal:4","Glas i set"],["tillfalle:present","Presenter"],["stil:vintage","Vintage"]].map(c=>`<a href="${shopHref(c[0])}" data-go="${c[0]}">${c[1]}</a>`).join("");
const COLL=[["Whiskysamlingen","Hemmabar","assets/k-whisky-800.webp","dryck:whisky"],["Skandinavisk glasdesign","Stil","assets/k-skandi-800.webp","stil:skandinavisk"],["Konsten att dricka vin","Vin","assets/k-vin-800.webp","dryck:vin"],["Vardagsfavoriter","Vardag","assets/k-vardag-800.webp","tillfalle:vardag"],["Modern cocktailkultur","Cocktail","assets/k-cocktail-800.webp","dryck:cocktail"],["Kristallurvalet","Egenskap","assets/k-kristall-800.webp","egenskap:kristall"]];
$("#collections").innerHTML=COLL.map((c,i)=>`<a class="coll rv d${i%3}" href="${shopHref(c[3])}" data-go="${c[3]}"><img src="${c[2]}" srcset="${c[2].replace("-800","-560")} 560w, ${c[2]} 800w" sizes="(max-width:640px) 62vw, 30vw" alt="" loading="lazy"><span class="t"><span class="mono">${c[1]}</span><b>${c[0]}</b></span></a>`).join("");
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
const TOOLS=[["glasguiden","guide","Glasguiden","Flera drycker och stilar. Ett glas för varje."],["upptack","swipe","Glas-swipe","Swipea själv eller tillsammans med vänner."],["dukning","table","Dukningsstudion","Duka i 3D, gå runt bordet och byt glas."],["glasskap","home","Mitt glasskåp","Dina glas, listor och ersättningar."]];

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
    $("#forDigBody").innerHTML=`<p class="lead" style="margin-bottom:24px">Svep några glas i Glas-swipe eller svara på Glasguiden, så visar vi glas som passar just dig här. Under tiden: några av våra favoriter.</p><div class="row-scroll">${[...P].sort((a,b)=>b.pop-a.pop).slice(0,4).map(p=>card(p)).join("")}</div>`;
    return;
  }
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
function seasonKey(){const m=new Date().getMonth();return m>=10||m===0?"julbord":m<5?"middag":m<8?"midsommar":"krafta"}
function seasonName(){return {julbord:"Julbord",middag:"Vårmiddag",midsommar:"Midsommar",krafta:"Kräftskiva"}[seasonKey()]}
/* Säsongens bild: en egen per säsong. Megamenyn visar samma bild, eftersom det är samma erbjudande */
const seasonImg=()=>{const m=new Date().getMonth();return m>=10||m===0?"sa-jul":m<5?"sa-var":m<8?"sa-midsommar":"sa-krafta"};
function renderSeason(){
  const m=new Date().getMonth();
  const s=m>=10||m===0?["Julbord","julbord","Ett julbord för tolv","Vin, bubbel och vatten per kuvert, och karaffen mitt på bordet. Gå runt bordet i 3D och byt det du vill.","sa-jul"]:m<5?["Påsk och vår","middag","Vårens middagar","Ljusa viner och färgade vattenglas. Gå runt bordet i 3D och byt det du vill.","sa-var"]:m<8?["Midsommar","midsommar","Midsommarbordet","Tumblers i färg, bubbel och snapsglas. Gå runt bordet i 3D och byt det du vill.","sa-midsommar"]:["Kräftskiva","krafta","Kräftskivan","Öl, snaps och vatten i tåliga glas. Gå runt bordet i 3D och byt det du vill.","sa-krafta"];
  $("#season").innerHTML=`<div class="ph"><img src="assets/${s[4]}.webp" alt="" loading="lazy"></div><div class="txt"><span class="mono">Säsongen · ${s[0]}</span><h2>${s[2]}.</h2><p class="lead">${s[3]}</p><div><a class="btn btn-primary" href="dukning/" data-season="${s[1]}">Gå till bordet</a></div></div>`;
}
document.addEventListener("click",e=>{const s=e.target.closest("[data-season]");if(s)pendingSeason=s.dataset.season});
let pendingSeason=null;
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
 ["antal","Antal i förpackningen",[["1","1 st"],["2","2 st"],["4","4 st"]],p=>[String(p.pack)]],
 ["aktuellt","Aktuellt",[["nytt","Nyheter"],["rea","Erbjudanden"]],p=>[p.isNew&&"nytt",p.was&&"rea"].filter(Boolean)],
 ["marke","Märke",[],p=>p.brand?[p.brand]:[]],
 /* Kommer från sökningen: högsta pris per glas och glasets form. Visas som filter man kan ta bort */
 ["pris","Pris",[],p=>[...F.pris].filter(v=>p.cat==="karaff"?F.dryck.has("karaff")&&p.price<=+v:per(p)<=+v)],
 ["form","Form",[],p=>[p.shape]]
];
const FLABEL=(k,v)=>k==="pris"?"Max "+kr(+v)+" per glas":k==="form"?SHNAME[v]||v:null;
/* Märkena hämtas från glasen varje gång butiken ritas, så filtret kommer av sig självt när riktiga glas har brand */
function brandOpts(){const o=FMAP.marke[2];o.length=0;[...new Set(P.map(p=>p.brand).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"sv")).forEach(b=>o.push([b,b]))}
const FMAP=Object.fromEntries(FACETS.map(f=>[f[0],f]));
const F={};FACETS.forEach(f=>F[f[0]]=new Set());
/* Valda filter ligger kvar när sidan laddas om. En ensam kategori står i adressen i stället */
const keepF=()=>{try{sessionStorage.setItem("skal-filter",JSON.stringify(Object.fromEntries(FACETS.map(f=>[f[0],[...F[f[0]]]]))))}catch(e){}};
function loadF(){try{const nav=performance.getEntriesByType("navigation")[0];if(!nav||!/reload|back_forward/.test(nav.type)||keyOf(location.href)!=="handla")return;
  const o=JSON.parse(sessionStorage.getItem("skal-filter")||"{}");FACETS.forEach(([k,,opts])=>(Array.isArray(o[k])?o[k]:[]).forEach(v=>{if(!opts.length||opts.some(x=>x[0]===v))F[k].add(String(v))}));if(shopOne())FACETS.forEach(x=>F[x[0]].clear())}catch(e){}}
loadF();
let sortBy="rek", facetsOpen=false;
const CATINTRO={
 kristall:["Kristallglas","Klart, tunt och klingande.","Kristallglas är klarare och kan blåsas tunnare än vanligt glas. Om glaset tål diskmaskin står på varje produktsida."],
 vin:["Vinglas","En form för varje vin.","En bred kupa för röda viner med mycket doft, en smalare tulpan för vitt och rosé. Två former räcker långt."],
 champagne:["Champagneglas","Glas för fest och middag.","Flöjten håller bubblorna längst, skålen är festligast och ett vitvinsglas ger mest doft. Välj efter hur du skålar."],
 whisky:["Whiskyglas","Glas med rätt näsa.","Ett tulpanformat provglas samlar doften. En tumbler passar is och drinkar."],
 cocktail:["Cocktailglas","Glas till hemmabaren.","Nick & Nora för martini och sours, highball för long drinks, coupe för allt som skakas."],
 vatten:["Vardagsglas","Glas du tar fram varje dag.","Tåliga, stapelbara och gärna i färg. Glas som klarar diskmaskin och barnkalas."],
 kaffe:["Kaffeglas och koppar","Kaffe man vill titta på.","Dubbelväggat glas håller värmen och visar lagren i en latte. Stengods för den som vill ha tyngd i handen."],
 te:["Tekoppar och teglas","Se teet ta färg.","Värmetåligt glas visar teets färg, och fatet tar droppar och tepåse."],
 ol:["Ölglas","Rätt glas lyfter ölet.","En tulpan samlar humlens doft och håller skummet. Bra till IPA och belgiska öl."],
 dessert:["Dessertglas","Servera dessert med stil.","Låg fot och bred skål, så syns desserten och skeden når ända ner."],
 nytt:["Nyheter","Nytt i sortimentet.","Glas som kommit in den senaste tiden. Priserna är exempel i visningsversionen."],
 rea:["Erbjudanden","Glas till sänkt pris.","Det överstrukna priset är det lägsta under de 30 dagarna före sänkningen. Priserna är exempel i visningsversionen."],
 karaff:["Karaffer och kannor","Ge vinet luft.","En bred botten låter vinet andas. En karaff på bordet gör vatten till en del av dukningen."]
};
function matchF(p,skip){return FACETS.every(([k,,,get])=>k===skip||!F[k].size||get(p).some(v=>F[k].has(v)))}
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
  brandOpts();
  $("#facets").innerHTML=FACETS.filter(f=>f[2].length).map(([k,label,opts,get])=>{
    return `<details ${F[k].size||["dryck","tillfalle","niva"].includes(k)?"open":""}><summary>${label}${F[k].size?` · ${F[k].size}`:""}</summary><div class="fl">${opts.map(([v,l])=>{const n=P.filter(p=>matchF(p,k)&&get(p).includes(v)).length;return `<button data-fk="${k}" data-fv="${esc(v)}" aria-pressed="${F[k].has(v)}" ${!n&&!F[k].has(v)?"disabled":""}><span${k==="marke"?" data-notr":""}>${esc(l)}</span><small>${n}</small></button>`}).join("")}</div></details>`}).join("")
    +`<p class="note" style="margin-top:16px">Varumärken hittar du under <a href="varumarken/">Varumärken A till Ö</a>.</p><button type="button" class="btn btn-primary f-show" data-fshow>Visa ${(n=>n+(n===1?" produkt":" produkter"))(P.filter(p=>matchF(p)).length)}</button>`;
  $("#facets").classList.toggle("open",facetsOpen);
  const act=[];FACETS.forEach(([k,,opts])=>F[k].forEach(v=>act.push([k,v,FLABEL(k,v)||(opts.find(o=>o[0]===v)||[,v])[1]])));
  $("#activeF").innerHTML=act.map(([k,v,l])=>`<span class="ichip"${k==="marke"?" data-notr":""}>${esc(l.split(",")[0])}<button data-fx="${k}~${esc(v)}" aria-label="Ta bort filtret: ${esc(l)}">×</button></span>`).join("")+(act.length>1?`<button class="small-btn" data-fclear>Rensa alla</button>`:"");
  $("#fToggle").textContent="Filter"+(act.length?` (${act.length})`:"");
  let list=P.filter(p=>matchF(p));
  const rate=p=>parseFloat(String(p.rating||0).replace(",","."))||0;
  const recScore=Object.fromEntries(recommend(P.length).map((r,i)=>[r.p.id,P.length-i]));
  const s={rek:(a,b)=>recScore[b.id]-recScore[a.id],pop:(a,b)=>b.pop-a.pop,new:(a,b)=>(b.isNew-a.isNew)||(b.pop-a.pop),low:(a,b)=>a.price-b.price,high:(a,b)=>b.price-a.price,rate:(a,b)=>rate(b)-rate(a)||(b.reviews||0)-(a.reviews||0)}[sortBy];
  list=stockFirst([...list].sort(s));
  $("#count").textContent=list.length+(list.length===1?" produkt":" produkter");
  $("#products").innerHTML=list.length?list.map((p,i)=>card(p,"",i<2)).join(""):`<div class="empty-grid">Inget glas matchar alla filter. Ta bort ett filter, eller fråga glassommelieren.</div>`;
}
function facetsShow(on){facetsOpen=on;$("#facets").classList.toggle("open",on);$("#fToggle").setAttribute("aria-expanded",String(on))}
$("#facets").addEventListener("click",e=>{if(e.target.closest("[data-fshow]")){facetsShow(false);const t=$("#fToggle");t.focus({preventScroll:true});t.scrollIntoView({block:"start",behavior:reduce?"auto":"smooth"});return}
  const b=e.target.closest("[data-fk]");if(!b)return;const set=F[b.dataset.fk],v=b.dataset.fv;set.has(v)?set.delete(v):(set.add(v),track("filter_apply",{filter:b.dataset.fk,value:v}));refocus($("#facets"),renderShop)});
$("#activeF").addEventListener("click",e=>{const x=e.target.closest("[data-fx]");if(x){const [k,...r]=x.dataset.fx.split("~");F[k].delete(r.join("~"));renderShop()}if(e.target.closest("[data-fclear]")){FACETS.forEach(f=>F[f[0]].clear());renderShop()}});
$("#fToggle").addEventListener("click",()=>facetsShow(!facetsOpen));
$("#sort").addEventListener("change",e=>{sortBy=e.target.value;renderShop()});
function go(str){const [t,f]=str.split(":");if(FMAP[t]){FACETS.forEach(x=>F[x[0]].clear());F[t].add(f);sortBy=$("#sort").value}}
/* Länkar byter sida själva (se klicklyssnaren ovan), så att bakåtknappen går kategori för kategori */
document.addEventListener("click",e=>{const g=e.target.closest("[data-go]");if(!g)return;go(g.dataset.go);closeMega();if(g.tagName!=="A"){goto("handla");if(curView==="handla")renderShop()}});

/* ---------- Varumärken A till Ö ---------- */
const BRANDS=[["Baccarat","Frankrike","Lyx och dramatisk kristall sedan 1764."],["Bormioli Rocco","Italien","Tåliga vardagsglas för hem och restaurang."],["Broste Copenhagen","Danmark","Nordisk form med jordnära färger."],["Eva Solo","Danmark","Funktionell skandinavisk design."],["Ferm Living","Danmark","Mjuka former och dova färger."],["Frederik Bagger","Danmark","Munblåst kristall med modern profil."],["Georg Jensen","Danmark","Dansk design med lång historia."],["Holmegaard","Danmark","Klassiskt danskt glas sedan 1825."],["Iittala","Finland","Sammanhängande serier för vardagen."],["Kosta Boda","Sverige","Konstglas och färg från Småland."],["Libbey","USA","Bar- och vardagsglas i stor bredd."],["LSA International","Storbritannien","Munblåst glas med fin materialkänsla."],["Luigi Bormioli","Italien","Hållbart kristallglas för vin och bar."],["Magnor","Norge","Norskt glas med enkla linjer."],["Maison Balzac","Australien","Färg, personlighet och lekfulla former."],["Nachtmann","Tyskland","Slipad kristall och mönster."],["Nude","Turkiet","Modern minimalistisk kristall."],["Orrefors","Sverige","Hantverk och designhistoria sedan 1898."],["Pasabahçe","Turkiet","Brett sortiment till bra pris."],["RCR Cristalleria Italiana","Italien","Kristall för vardag och fest."],["Riedel","Österrike","Glas formade efter druvan."],["Serax","Belgien","Konstnärliga samarbeten och ovanliga former."],["Spiegelau","Tyskland","Tunt och tåligt, även för öl."],["Waterford","Irland","Slipad kristall och exklusiva presenter."],["Zwiesel Glas","Tyskland","Slagtåligt glas för proffs och hem."]];
function renderBrands(){
  const letters=[...new Set(BRANDS.map(b=>b[0][0].toUpperCase()))];
  $("#brandIdx").innerHTML="ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖ".split("").map(l=>letters.includes(l)?`<a href="varumarken/" data-letter="${l}">${l}</a>`:`<span>${l}</span>`).join("");
  $("#brandList").innerHTML=letters.map(l=>`<section class="bgroup" id="b-${l}"><h2 class="bg-h">${l}</h2><div class="bgrid">${BRANDS.filter(b=>b[0][0].toUpperCase()===l).map(b=>{const w=S.watches.some(x=>x.series===b[0]);return `<div class="bcard"><div><b>${esc(b[0])}</b><span class="mono">${esc(b[1])}</span><p>${esc(b[2])}</p></div><button class="small-btn" data-bwatch="${esc(b[0])}" aria-pressed="${w}">${w?"Bevakas":"Bevaka"}</button></div>`}).join("")}</div></section>`).join("");
}
document.addEventListener("click",e=>{
  const l=e.target.closest("[data-letter]");if(l){e.preventDefault();const g=$("#b-"+l.dataset.letter);if(g)g.scrollIntoView({behavior:reduce?"auto":"smooth",block:"start"});return}
  const w=e.target.closest("[data-bwatch]");if(w){const n=w.dataset.bwatch,i=S.watches.findIndex(x=>x.series===n);if(i>=0){S.watches.splice(i,1);toast("Bevakningen av "+qn(n)+" är borttagen")}else{S.watches.push({series:n,brand:true,ts:Date.now()});toast("Du bevakar nu "+qn(n)+". Det ligger i Mitt glasskåp.")}save();refocus($("#brandList"),renderBrands)}
});

/* ---------- Megameny ---------- */
const mega=$("#mega"),megaBtn=$("#megaBtn");let megaT=0;
function renderMega(){
  const trend=[...P].sort((a,b)=>b.pop-a.pop).slice(0,2);
  mega.innerHTML=`<div class="mega-in">
  <div><span class="mono">Kategorier</span><ul><li><a href="handla/">Hela sortimentet</a></li>${CATS.map(c=>`<li><a href="${shopHref("dryck:"+c[0])}" data-go="dryck:${c[0]}">${c[1]}</a></li>`).join("")}</ul></div>
  <div><span class="mono">Handla efter</span><ul>${[["tillfalle:middag","Middagsbjudning"],["tillfalle:hemmabar","Hemmabar"],["tillfalle:present","Presenter"],["stil:skandinavisk","Skandinavisk stil"],["stil:lyx","Modern lyx"],["egenskap:kristall","Kristallglas"],["egenskap:munblast","Handgjort glas"],["egenskap:fargat","Färgat glas"],["antal:4","Glas i set"]].map(x=>`<li><a href="${shopHref(x[0])}" data-go="${x[0]}">${x[1]}</a></li>`).join("")}</ul></div>
  <div><span class="mono">Kollektioner</span><ul>${COLL.map(c=>`<li><a href="${shopHref(c[3])}" data-go="${c[3]}">${c[0]}</a></li>`).join("")}<li><a href="set/">Färdiga set</a></li><li><a href="varumarken/">Varumärken A till Ö</a></li><li><a href="hitta/">Hitta ditt glas</a></li></ul></div>
  <div class="mega-feat"><a class="mega-card" href="dukning/" data-season="${seasonKey()}"><img src="assets/${seasonImg()}-800.webp" alt="" loading="lazy"><span><span class="mono">Säsongen</span><b>Duka ${seasonName().toLowerCase()} på tio minuter</b></span></a>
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
document.addEventListener("submit",e=>{const f=e.target.closest("[data-news]");if(!f)return;e.preventDefault();const em=$("input",f).value.trim();if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){toast("Skriv en giltig e-postadress");return}S.newsletter=true;save(true);track("sign_up",{method:"nyhetsbrev"});$("input",f).value="";toast("Tack! Visningsversion, så inget utskick görs.")});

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
  const series=[...new Set(L.map(p=>p.series))];if(series.length===1&&L.length>1)out.push(`Alla hör till serien ${qn(series[0])} och passar ihop på bordet.`);
  return out;
}
function openMatch(){
  if(cmpSet.size<2){toast("Välj minst två glas att jämföra");return}
  const L=[...cmpSet].map(id=>byId[id]).filter(Boolean);
  const rows=[
    ["Pris",p=>kr(p.price)],["Pris per glas",p=>kr(per(p))],["Förpackning",p=>p.pack===1?"1 st":p.pack+" st"],
    ["Serie",p=>p.series||"Uppgift saknas"],["Form",p=>SHNAME[p.shape]||p.shape],["Material",p=>p.mat],
    ["Tillverkning",p=>p.props.includes("munblast")?"Munblåst":"Uppgift saknas"],
    ["Volym",p=>p.vol+" cl"],["Höjd",p=>cm(p.h)],["Diameter",p=>cm(p.d)],
    ["Diskmaskin",p=>dishTxt(p)],
    ["Passar till",p=>{const t=drinkList(p).join(", ");return t[0].toUpperCase()+t.slice(1)}],
    ["Tillfällen",p=>p.occ.map(o=>(FMAP.tillfalle[2].find(x=>x[0]===o)||[,o])[1]).join(", ")],
    ["Stil",p=>p.style.map(x=>STYLEN[x]||x).join(", ")],
    ["Lager",p=>stockTxt(p)]
  ];
  const sum=L.reduce((a,p)=>a+p.price,0);
  track("compare_items",{items:L.map(p=>itemOf(p))});
  openModal(`<div class="match"><span class="mono">Jämför glas</span><h2>Sida vid sida.</h2>
    <ul class="match-notes">${cmpNotes(L).map(n=>`<li>${esc(n)}</li>`).join("")}</ul>
    <section class="match-scale" aria-label="Storlek i skala"><div class="wall-ctrl"><div class="chips" id="cmpRef" role="group" aria-label="Jämför storleken mot">${REFS.map(r=>`<button type="button" class="chip" data-cr="${r[0]}">${r[1]}</button>`).join("")}</div>
      <label class="shelf">Hyllhöjd <input type="range" id="cmpShelf" min="10" max="40" value="${cmpShelf}"> <output id="cmpShelfOut">${cmpShelf} cm</output></label></div>
      <div class="wall" id="cmpWall"></div><p class="note"><span id="cmpMore" hidden>Dra i sidled för att se fler.</span> Glasen i skala. Dra i reglaget för att se vilka som får plats på hyllan. Måtten är exempel i visningsversionen.</p></section>
    <label class="note match-only"><input type="checkbox" id="cmpOnly"> Visa bara det som skiljer</label>
    <div class="match-scroll"><table class="cmptable" style="--n:${L.length}"><thead><tr><th><span class="sr-only">Egenskap</span></th>${L.map(p=>`<td><a href="glas/${p.id}/" data-open="${p.id}"><img src="${img(p,true)}" alt=""><b>${esc(p.name)}</b></a></td>`).join("")}</tr></thead><tbody>
    ${rows.map(([l,f])=>{const v=L.map(p=>f(p)),diff=new Set(v).size>1;return `<tr class="${diff?"diff":"same"}"><th>${l}</th>${v.map(x=>`<td>${esc(x)}</td>`).join("")}</tr>`}).join("")}
    <tr><th><span class="sr-only">Köp</span></th>${L.map(p=>`<td><button class="btn btn-ink btn-sm" data-add="${p.id}">Lägg i varukorg</button></td>`).join("")}</tr></tbody></table></div>
    <div class="match-foot"><span>Alla ${L.length}: <b>${kr(sum)}</b></span><button class="btn btn-primary" data-addall="${L.map(p=>p.id).join(",")}">Lägg alla i varukorgen</button></div></div>`,"Jämför glas","cmp");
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
document.addEventListener("click",e=>{const a=e.target.closest("[data-addall]");if(!a)return;const ids=a.dataset.addall.split(",").filter(id=>byId[id]);ids.forEach(id=>addCart(id,1,true));toast(ids.length===1?byId[ids[0]].name+" ligger i varukorgen":"Alla "+ids.length+" ligger i varukorgen");track("tool_add_all",{tool:a.dataset.tool||"glass-match",count:ids.length})});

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
  $("#mbody").innerHTML=html;$(".box",modal).setAttribute("aria-label",label);modal.dataset.kind=kind||"";
  modal.inert=false;modal.classList.add("open");modal.setAttribute("aria-hidden","false");$(".box",modal).scrollTop=0;$(".x",modal).focus();
}
function closeModal(fromRoute){
  if(!modal.classList.contains("open"))return;
  const wasProduct=modal.dataset.kind==="product";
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
  const f=$$('a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])',box).filter(el=>el.offsetParent!==null);
  if(!f.length)return;const a=f[0],z=f[f.length-1];
  if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}
}
document.addEventListener("keydown",e=>{
  if(conc.classList.contains("open")&&conc.contains(document.activeElement))trap(e,conc);
  else if(modal.classList.contains("open"))trap(e,$(".box",modal));
  else if($("#drawer").classList.contains("open"))trap(e,$("#drawer .panel"));
  else if($("#search").classList.contains("open"))trap(e,$("#search .sbox"));
});

/* ---------- Smart sök ---------- */
const search=$("#search"), sIn=$("#sIn");
let sFilters=[], sTimer=0, sAbort=null;
function openSearch(on){
  search.classList.toggle("open",on);search.setAttribute("aria-hidden",String(!on));search.inert=!on;
  if(on){lastFocus=document.activeElement;sIn.value="";sFilters=[];renderSearch();sIn.focus({preventScroll:true});setTimeout(()=>{if(search.classList.contains("open")&&document.activeElement!==sIn)sIn.focus({preventScroll:true})},60)}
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
 ["drink","vin",V("vin(?:er|et|glas|glasen|glaset)?"+Z+"|"+REDW)],["drink","vin",V(WHITEW)],["drink","champagne",V("champagne|bubbel|mousserande|prosecco|cava"+Z+"|crémant|cremant|lambrusco|skumpa|nyår")],["drink","whisky",V("whisk|cognac|konjak|bourbon|calvados|armagnac|grappa|tequila|mezcal|snaps|nubbe|rom"+Z+"|sprit"+Z+"|spriten"+Z)],["drink","cocktail",V("cocktail|drink|martini|gin"+Z+"|sour"+Z+"|spritz|aperol|negroni|mojito|tonic|highball|old fashioned|manhattan|margarita|daiquiri|cosmopolitan|paloma|moscow mule|bloody mary")],["drink","kaffe",V("kaffe|espresso|latte|cappuccino|cortado|macchiato|irish coffee|varm choklad")],["drink","te",V("te"+Z+"|teglas|tekopp")],["drink","vatten",V("vatten|vardag|dricksglas|juice|saft"+Z+"|läsk|must"+Z+"|julmust|mjölk"+Z+"|barn")],["drink","karaff",V("karaff|kanna|kannor")],["drink","ol",V("öl"+Z+"|ölglas|ölen"+Z+"|ipa"+Z+"|pilsner|stout|porter"+Z+"|lager"+Z+"|veteöl|ale"+Z+"")],["drink","dessert",V("dessert|glass"+Z+"|panna cotta|efterrätt")],
 ["prop","diskmaskin",V("diskmaskin")],["prop","kristall",V("kristall|tunn|tunt"+Z+"|elegant|lätt")],["prop","munblast",V("munblås|handblås")],["prop","fargat",V("färg|grön|bärnsten")],["prop","stapelbart",V("stapel|stapla")],["prop","dubbelvaggat",V("dubbelvägg|varm")],
 ["style","skandinavisk",V("skandinav|nordisk")],["style","vintage",V("vintage|retro|1920")],["style","lyx",V("lyx|exklusiv")],["style","rustik",V("rustik")],["style","modern",V("modern")],
 ["occ","present",V("present|gåva|gåvor|julklapp|bröllop|födelsedag")],["occ","fest",V("fest|kalas")],["occ","hemmabar",V("hemmabar|bar"+Z)],["occ","frukost",V("frukost|morgon")]
];
/* På engelska blir de vanligaste orden svenska sökord, så att sök och sommelier förstår båda språken */
const isEn=()=>{try{return lang==="en"}catch(e){return false}};
const EN2SV=[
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
 [/\btulip\b/g,"tulpan"],[/\bballoon\b/g,"ballong"],[/\bdifferent\b/g,"olika"],[/\bthin rims?\b/g,"tunn kant"],[/\bwith ice\b|\bon the rocks\b/g,"med is"],[/\bspell(ed|ing)?\b/g,"stavas"],[/\bhow many glasses do (i|you|we) need\b/g,"hur många glas"],[/\bwhite wines?\b/g,"vitt vin"],[/\bred wines?\b/g,"rött vin"],[/\bwines?\b/g,"vin"],[/\b(sparkling|bubbly|bubbles)\b/g,"bubbel"],[/\bwhiske?y\b/g,"whisky"],[/\bcocktails?\b/g,"cocktail"],[/\bcoffee\b/g,"kaffe"],[/\btea\b/g,"te"],[/\bwater\b/g,"vatten"],[/\b(carafe|decanter|jug)s?\b/g,"karaff"],[/\bbeers?\b/g,"öl"],[/\bdishwasher\b/g,"diskmaskin"],[/\bcrystal\b/g,"kristall"],[/\b(thin|delicate)\b/g,"tunn"],[/\b(mouth|hand).?blown\b/g,"munblåst"],[/\bcolou?r(ed|ful)?\b/g,"färg"],[/\bstack(able|ing)?\b/g,"stapelbart"],[/\bdouble.?wall(ed)?\b/g,"dubbelvägg"],[/\b(scandinavian|nordic)\b/g,"nordisk"],[/\bluxur(y|ious)\b/g,"lyx"],[/\brustic\b/g,"rustik"],[/\bgifts?\b/g,"present"],[/\bwedding\b/g,"bröllop"],[/\bbirthday\b/g,"födelsedag"],[/\bparty\b/g,"fest"],[/\bhome bar\b/g,"hemmabar"],[/\bbreakfast\b/g,"frukost"],[/\beveryday\b/g,"vardag"],[/\bnew year'?s?( eve)?\b/g,"nyår"],
 [/\bglass(es)?\b/g,"glas"],[/\bcups?\b/g,"koppar"],[/\bpcs\b/g,"st"],[/\b(sek|crowns)\b/g,"kr"],[/\b(below|up to)\b/g,"under"],
 [/\btwo\b/g,"två"],[/\bthree\b/g,"tre"],[/\bfour\b/g,"fyra"],[/\bfive\b/g,"fem"],[/\bsix\b/g,"sex"],[/\bseven\b/g,"sju"],[/\beight\b/g,"åtta"],[/\bten\b/g,"tio"],[/\btwelve\b/g,"tolv"],
 [/\b(shipping|postage)( (cost|fee|charge)s?)?\b/g,"frakt"],[/\bdelivery (cost|fee|charge)s?\b/g,"frakt"],[/\b(delivery time|how fast|how soon|how long does (delivery|shipping) take)\b/g,"leveranstid"],[/\b(delivery|deliver(ed)?)\b/g,"leverans"],[/\b(returns?|send (it |them )?back|refunds?|money back)\b/g,"retur"],[/\b(cancel|withdraw(al)?)\b/g,"ångra"],[/\b(cheapest|lowest price)\b/g,"billigast"],[/\b(cheap|affordable|inexpensive)\b/g,"billig"],[/\bdifference\b/g,"skillnad"],[/\b(broken|broke|cracked|smashed|shattered)\b/g,"gick sönder"],[/\b(pay|payment|paying)\b/g,"betal"],[/\bguests?\b/g,"gäster"],[/\bpeople\b/g,"personer"],[/\b(durable|sturdy|tough)\b/g,"tålig"],[/\bat home\b/g,"hemma"],[/\bhow many\b/g,"hur många"],[/\bwhy\b/g,"varför"],[/\bwhat is\b/g,"vad är"],
 [/\blead\b/g,"bly"],[/\b(origin|made in|which country)\b/g,"ursprung"],[/\b(weigh[st]?|weight)\b/g,"vikt"],[/\b(care|wash|clean)\b/g,"sköt"],[/\bmy (set|style)\b/g,"mitt set"],[/\b(i have|i own|my glas)\b/g,"mina glas"],[/\b(how (tall|high|big)|size|height|holds?|volume)\b/g,"mått"],[/\b(price|cost|costs)\b/g,"pris"],[/\bhow\b/g,"hur"],[/\bflutes?\b/g,"flöjt"],[/\bbetween\b/g,"mellan"],[/\band\b/g,"och"],[/\bor\b/g,"eller"]];
function svQuery(q){let t=String(q).toLowerCase();if(isEn())EN2SV.forEach(([r,v])=>{t=t.replace(r,v)});return t}
const NUMSV={två:2,tre:3,fyra:4,fem:5,sex:6,sju:7,åtta:8,nio:9,tio:10,elva:11,tolv:12,femton:15,sexton:16,arton:18,tjugo:20,trettio:30,fyrtio:40,femtio:50,sextio:60,sjuttio:70,åttio:80,hundra:100};
/* Antal glas i en mening: "6 champagneglas", "sex vinglas", "4 st" */
const UNIT="(?:st"+Z+"|(?:[a-zåäö]+\\s)?[a-zåäö]*glas"+Z+"|[a-zåäö]*koppar)";
function countIn(t){const c=t.match(new RegExp("(?:^|[^\\d])(\\d{1,2})\\s*"+UNIT));if(c)return +c[1];const w=t.match(new RegExp("(?:^|[^a-zåäö])("+Object.keys(NUMSV).join("|")+")\\s+"+UNIT));return w?NUMSV[w[1]]:0}
const FNAME=(k,v)=>k==="shape"?SHNAME[v]:k==="max"?"Max "+kr(v)+" per glas":k==="drink"?DRINKN[v]||v:k==="prop"?PROPS[v]||v:k==="style"?STYLEN[v]||v:k==="occ"?{present:"Present",fest:"Fest",hemmabar:"Hemmabar",frukost:"Frukost",middag:"Middag",vardag:"Vardag"}[v]||v:v;
/* Priset i en mening: "300 kr", eller "under 300" utan kr */
const priceIn=t=>t.match(/(\d{1,3}(?:\s?\d{3})+|\d{1,5})\s*(?:kr(?![a-zåäö])|kronor|:-)/)||(x=>x&&+x[1].replace(/\s/g,"")>=50?x:null)(t.match(/(?:under|max|högst|upp till|billigare än)\s+(\d{1,3}(?:\s\d{3})+|\d{1,5})(?![\d]|\s*(?:cl|ml|cm|mm|g|gram|glas|st|personer|gäster)(?![a-zåäö]))/));
function parseQuery(q){
  const t=svQuery(q), out=[];
  VOCAB.forEach(([k,v,r])=>{if(r.test(t)&&!out.some(f=>f.k===k&&f.v===v))out.push({k,v})});
  /* En form som nämns med namn: "tumbler max 100 kr" */
  [["tumbler",/tumbler/],["coupe",/(?:^|[^a-zåäö])coupe|champagneskål/],["flojt",/flöjt/],["highball",/highball/],["dubbel",/dubbelvägg/]].forEach(([v,r])=>{if(r.test(t)&&P.some(p=>p.shape===v))out.push({k:"shape",v})});
  const m=priceIn(t);
  if(m){let n=+m[1].replace(/\s/g,"");const cnt=countIn(t.replace(m[0]," "));if(cnt>1&&!/per glas|styck/.test(t))n=n/cnt;out.push({k:"max",v:Math.round(n)})}
  return out;
}
function applyFilters(fl){
  return P.map(p=>{let ok=0,miss=0;
    fl.forEach(f=>{const hit=f.k==="drink"?(p.drinks.includes(f.v)||p.cat===f.v):f.k==="prop"?p.props.includes(f.v):f.k==="style"?p.style.includes(f.v):f.k==="occ"?p.occ.includes(f.v):f.k==="max"?per(p)<=f.v:f.k==="shape"?p.shape===f.v:false;hit?ok++:miss++});
    if(!fl.some(f=>f.k==="drink"&&f.v==="karaff")&&p.cat==="karaff"&&fl.length)miss+=.5;
    return {p,ok,miss};
  });
}
function textHits(q){const t=q.toLowerCase().trim();if(t.length<2)return[];const txt=p=>(p.name+" "+p.mat+" "+p.series+" "+SHNAME[p.shape]).toLowerCase(),re=V(t.replace(/[^a-zåäöé0-9 ]/g,"")),start=p=>re.test(txt(p));
  return P.filter(p=>txt(p).includes(t)&&(t.length>3||start(p))).sort((a,b)=>start(b)-start(a))}
function renderSearch(note){
  let q=sIn.value.trim();const box=$("#sRes");let fixed=null;
  if(q&&!textHits(q).length&&!parseQuery(q).length){const f=fuzzy(q);if(f){fixed=f;q=f;sFilters=parseQuery(f)}}
  if(!q&&!sFilters.length){
    box.innerHTML=`${(S.searches||[]).length?`<span class="mono">Dina senaste sökningar</span><div class="sugg2" style="margin:12px 0 20px">${S.searches.slice(0,5).map(q=>`<button class="chip" data-sq="${esc(q)}">${esc(q)}</button>`).join("")}</div>`:""}<span class="mono">Förslag på sökningar</span><div class="sugg2" style="margin-top:12px">${["Tunna vinglas under 300 kr","Present till whiskyvän","Glas som tål diskmaskin","Färgade vattenglas","Bubbel till nyår","Ölglas för IPA"].map(s=>`<button class="chip" data-sq="${s}">${s}</button>`).join("")}</div><span class="mono" style="display:block;margin-top:20px">Kategorier</span><div class="sugg2" style="margin-top:12px">${CATS.map(c=>`<button class="chip" data-scat="${c[0]}">${c[1]}</button>`).join("")}</div>${S.recent.length?`<div style="margin-top:22px"><span class="mono">Senast visade</span><div style="margin-top:8px">${S.recent.slice(0,3).map(id=>hit(byId[id])).join("")}</div></div>`:""}`;
    return;
  }
  const scored=applyFilters(sFilters);
  const txt=textHits(q).map(p=>p.id);
  let exact=sFilters.length?scored.filter(r=>r.miss===0).map(r=>r.p):[];
  [...txt].reverse().forEach(id=>{if(!exact.includes(byId[id]))exact.unshift(byId[id])});
  const near=exact.length?[]:scored.filter(r=>r.ok>0).sort((a,b)=>(b.ok-b.miss)-(a.ok-a.miss)).slice(0,3).map(r=>r.p);
  const tq=q.toLowerCase();
  const catHits=tq.length>=2?CATS.filter(c=>c[1].toLowerCase().includes(tq)||c[0].startsWith(tq)||sFilters.some(f=>f.k==="drink"&&f.v===c[0])):[];
  box.innerHTML=`${fixed?`<p class="note" style="margin:0 0 10px">Visar resultat för <b>${esc(fixed)}</b>. <button class="small-btn" data-sfix="${esc(fixed)}">Sök på det i stället</button></p>`:""}${catHits.length?`<div class="sugg2" style="margin-bottom:14px">${catHits.slice(0,4).map(c=>`<button class="chip" data-scat="${c[0]}">${c[1]} <span aria-hidden="true">→</span></button>`).join("")}</div>`:""}${sFilters.length?`<div class="chips">${sFilters.map((f,i)=>`<span class="ichip">${esc(FNAME(f.k,f.v))}<button data-sx="${i}" aria-label="Ta bort filtret">×</button></span>`).join("")}</div>`:""}
  ${exact.length?`<span class="mono">${exact.length===1?"1 träff":exact.length+" träffar"}</span><div style="margin-top:8px">${exact.slice(0,24).map(hit).join("")}</div>${exact.length>24?`<p class="note" style="margin:10px 0 0">Här är de 24 första.</p>`:""}`:near.length?`<p class="note" style="margin:0 0 8px">Inget matchar allt. Närmast är:</p>${near.map(hit).join("")}`:(()=>{const br=tq.length>=3&&BRANDS.find(b=>b[0].toLowerCase().includes(tq));return br?`<p class="note">${esc(qn(br[0]))} finns inte i sortimentet än. Bevaka märket, så sparas det i Mitt glasskåp.</p><a class="small-btn" href="varumarken/" data-sclose>Öppna Varumärken</a>`:`<p class="note">Vi hittar inget som matchar. Prova att beskriva drycken, eller fråga glassommelieren.</p>`})()}
  ${note?`<div class="ai-note">${note}</div>`:""}
  ${exact.length||near.length?`<div style="margin-top:14px;display:flex;gap:8px;flex-wrap:wrap">${exact.length&&sFilters.length?'<button class="small-btn" data-sall>Visa i butiken</button>':""}<button class="small-btn" data-sask>Fråga glassommelieren om detta</button></div>`:`<div style="margin-top:14px"><button class="small-btn" data-sask>Fråga glassommelieren</button></div>`}`;
}
const DICT=[...new Set([...P.flatMap(p=>(p.name+" "+p.series).toLowerCase().split(/\s+/)),"vinglas","vitvin","rödvin","champagne","champagneglas","bubbel","flöjt","coupe","whisky","whiskyglas","cocktail","martini","tumbler","highball","vattenglas","kaffe","espresso","latte","teglas","tekopp","ölglas","dessert","dessertglas","karaff","kristall","diskmaskin","munblåst","present","bröllop","färgat","stapelbart"])].filter(w=>w.length>3);
function lev(a,b){const m=a.length,n=b.length;if(Math.abs(m-n)>2)return 9;let prev=Array.from({length:n+1},(_,i)=>i);for(let i=1;i<=m;i++){const cur=[i];for(let j=1;j<=n;j++)cur[j]=Math.min(prev[j]+1,cur[j-1]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));prev=cur}return prev[n]}
function fuzzy(q){let changed=false;const out=q.toLowerCase().split(/\s+/).map(w=>{if(w.length<4||DICT.includes(w))return w;let best=null,bd=3;DICT.forEach(d=>{const x=lev(w,d);if(x<bd){bd=x;best=d}});if(best&&bd<=(w.length>6?2:1)){changed=true;return best}return w});return changed?out.join(" "):null}
function logSearch(q){q=String(q||"").trim();if(q.length<2)return;track("search",{search_term:q});S.searches=[q,...(S.searches||[]).filter(x=>x!==q)].slice(0,8);save(true)}
function hit(p){return `<a class="hit" href="glas/${p.id}/" data-open="${p.id}"><img src="${img(p,true)}" data-pimg="${p.id}" alt="" loading="lazy"><div><b>${esc(p.name)}</b><small>${esc(p.mat)} · ${cl(p.vol)}${p.cat==="karaff"?"":" · "+kr(per(p))+" per glas"}</small></div><span>${kr(p.price)}</span></a>`}
sIn.addEventListener("input",()=>{
  sFilters=parseQuery(sIn.value);renderSearch();
  clearTimeout(sTimer);
  if(sIn.value.trim().split(/\s+/).length>=3)sTimer=setTimeout(aiParse,900);
});
/* Enter i sökfältet: på mobil fälls tangentbordet ner så att träffarna syns, annars går fokus till första träffen */
$("#sForm").addEventListener("submit",e=>{e.preventDefault();clearTimeout(sTimer);logSearch(sIn.value);aiParse();
  const hs=$$("#sRes [data-open]");if(!sIn.value.trim()||!hs.length)return;
  if(matchMedia("(hover:none)").matches)sIn.blur();else hs[0].focus()});
$("#sRes").addEventListener("click",e=>{
  const sq=e.target.closest("[data-sq]");if(sq){sIn.value=sq.dataset.sq;sFilters=parseQuery(sIn.value);renderSearch();aiParse();return}
  const sx=e.target.closest("[data-sx]");if(sx){const fx=$("#sRes [data-sfix]");if(fx)sIn.value=fx.dataset.sfix;sFilters.splice(+sx.dataset.sx,1);if(!sFilters.length&&!textHits(sIn.value).length)sIn.value="";renderSearch();sIn.focus();return}
  if(e.target.closest("[data-sall]")){FACETS.forEach(x=>F[x[0]].clear());const map={drink:"dryck",prop:"egenskap",style:"stil",occ:"tillfalle"};sFilters.forEach(f=>{if(map[f.k])F[map[f.k]].add(f.v);if(f.k==="max")F.pris.add(String(f.v));if(f.k==="shape")F.form.add(f.v)});logSearch(sIn.value);openSearch(false);goto("handla");return}
  const sc=e.target.closest("[data-scat]");if(sc){go("dryck:"+sc.dataset.scat);logSearch(sIn.value);openSearch(false);goto("handla");return}
  const sfix=e.target.closest("[data-sfix]");if(sfix){sIn.value=sfix.dataset.sfix;sFilters=parseQuery(sIn.value);renderSearch();return}
  if(e.target.closest("[data-sask]")){const q=sIn.value.trim();openSearch(false);openConc(q||null);return}
  if(e.target.closest("[data-open]")){logSearch(sIn.value);openSearch(false)}
});
// Piltangenter: från sökfältet ner i träffarna och mellan dem
function sMove(from,d){const hs=$$("#sRes [data-open]");if(!hs.length)return false;const i=hs.indexOf(from);const n=i<0?(d>0?0:hs.length-1):i+d;if(n<0){sIn.focus();return true}hs[Math.min(n,hs.length-1)].focus();return true}
sIn.addEventListener("keydown",e=>{if(e.key==="ArrowDown"&&sMove(null,1))e.preventDefault()});
$("#sRes").addEventListener("keydown",e=>{const h0=e.target.closest("[data-open]");if(h0&&(e.key==="ArrowDown"||e.key==="ArrowUp")){e.preventDefault();sMove(h0,e.key==="ArrowDown"?1:-1);return}});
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

/* ---------- Produktsida ---------- */
const POUR={vin:[["Vin, 15 cl",15],["Provsmakning, 8 cl",8]],champagne:[["Bubbel, 12 cl",12]],whisky:[["Whisky, 4 cl",4],["Whisky med vatten, 6 cl",6]],cocktail:[["Martini, 9 cl",9]],vatten:[["Vatten, 25 cl",25],["Gin & tonic, 20 cl",20]],kaffe:[["Espresso, 3 cl",3],["Kaffe, 15 cl",15],["Latte, 20 cl",20]],te:[["Te, 20 cl",20]],ol:[["Öl, 33 cl",33]],karaff:[["En flaska, 75 cl",75]]};
/* En martini hör hemma i ett glas på fot, en gin och tonic i ett rakt glas */
const pourOk=(p,l)=>/^Martini/.test(l)?["cocktail","coupe"].includes(p.shape):/^Gin/.test(l)?!["cocktail","coupe"].includes(p.shape):true;
/* "Vin, 15 cl fyller ungefär 24 % av glaset" */
const pourTxt=(p,l,cl)=>l==="Halvfullt"?`Halvfullt är ungefär ${Math.round(p.vol/2)} cl`:`${esc(l)} fyller ungefär ${Math.round(Math.min(1,cl/p.vol)*100)} % av ${p.cat==="karaff"?"karaffen":p.shape==="kaffe"||p.shape==="te"?"koppen":"glaset"}`;
const pours=p=>{if(p.cat==="karaff")return POUR.karaff;const L=[];[p.cat,...p.drinks].forEach(d=>(POUR[d]||[]).forEach(x=>{if(!L.some(y=>y[0]===x[0])&&x[1]<=p.vol&&pourOk(p,x[0]))L.push(x)}));if(p.shape==="highball")L.sort((a,b)=>/^Gin/.test(b[0])-/^Gin/.test(a[0]));if(p.cat==="kaffe"&&p.vol>=18)L.sort((a,b)=>/^Espresso/.test(a[0])-/^Espresso/.test(b[0]));return L.length?L:[["Halvfullt",p.vol/2]]};
const FAMILY={rott:"stjalk",vitt:"stjalk",flojt:"stjalk",coupe:"stjalk",cocktail:"stjalk",dessert:"stjalk",tumbler:"lag",whisky:"lag",kaffe:"varm",dubbel:"varm",te:"varm",karaff:"karaff",ol:"stjalk",highball:"lag"};
/* Profiler för fyllnadsgrad i Form och storlek: [radie 0..1, höjd 0..1], b = var skålen börjar */
const PROF={
 rott:{b:4,pts:[[.62,0],[.62,.012],[.07,.03],[.05,.4],[.18,.43],[.72,.5],[.98,.62],[1,.72],[.9,.88],[.76,1]]},
 vitt:{b:4,pts:[[.6,0],[.6,.012],[.07,.03],[.05,.42],[.2,.45],[.8,.55],[1,.7],[.92,.88],[.8,1]]},
 coupe:{b:4,pts:[[.58,0],[.58,.015],[.06,.04],[.05,.6],[.25,.64],[.75,.74],[.97,.88],[1,1]]},
 cocktail:{b:4,pts:[[.55,0],[.55,.015],[.06,.04],[.05,.56],[.2,.6],[.7,.8],[1,1]]},
 whisky:{b:3,pts:[[.85,0],[.85,.07],[.3,.1],[.28,.18],[.7,.32],[1,.52],[.86,.8],[.7,1]]},
 tumbler:{b:1,pts:[[.86,0],[.9,.04],[1,1]]},
 kaffe:{b:1,pts:[[.62,0],[.78,.05],[.94,.35],[1,1]]},
 dubbel:{b:1,pts:[[.82,0],[.95,.08],[1,1]]},
 karaff:{b:1,pts:[[.72,0],[.95,.08],[1,.28],[.75,.52],[.22,.68],[.16,.74],[.16,1]]},
 flojt:{b:4,pts:[[1.2,0],[1.2,.015],[.08,.03],[.06,.39],[.45,.41],[.85,.47],[1,.6],[.98,.8],[.75,1]]},
 dessert:{b:4,pts:[[.68,0],[.68,.02],[.08,.05],[.06,.54],[.6,.58],[.92,.75],[1,1]]},
 ol:{b:4,pts:[[.73,0],[.73,.02],[.1,.04],[.08,.27],[.75,.3],[.98,.45],[1,.55],[.8,.7],[.68,.8],[.72,.92],[.77,1]]},
 te:{b:1,pts:[[.62,0],[.8,.05],[.83,.17],[1,1]]},
 highball:{b:1,pts:[[.9,0],[.93,.03],[1,1]]}
};
const profOf=sh=>PROF[sh]||PROF.tumbler;
function rAt(pts,y){for(let i=1;i<pts.length;i++){const [r0,y0]=pts[i-1],[r1,y1]=pts[i];if(y>=y0&&y<=y1)return y1===y0?r1:r0+(r1-r0)*(y-y0)/(y1-y0)}return pts[pts.length-1][0]}
function fillY(sh,frac){ // höjd där vätskan står, givet andel av volymen. Räknas på skålens insida i silhuetten (BOWL)
  const k=BOWL[sh]?sh:"tumbler",Q=bowlP(k),b=BOX[k],ys=Q.map(q=>q[1]),top=Math.min(...ys),bot=Math.max(...ys),N=100;
  const wide=y=>{const x=[];for(let i=1;i<Q.length;i++){const [x0,y0]=Q[i-1],[x1,y1]=Q[i];if((y0-y)*(y1-y)<=0&&y0!==y1)x.push(x0+(x1-x0)*(y-y0)/(y1-y0))}return x.length>1?Math.max(...x)-Math.min(...x):0};
  const seg=[];let tot=0;for(let i=0;i<N;i++){const w=wide(bot-(bot-top)*(i+.5)/N);tot+=w*w;seg.push(tot)}
  const goal=Math.min(.98,frac)*tot,i=seg.findIndex(v=>v>=goal),y=bot-(bot-top)*((i<0?N:i)+1)/N;
  return (b.y+b.h-y)/b.h}
/* Skålens insida i silhuetten (samma mått som SH), från kant till kant. Drycken ritas som den del som ligger under ytan */
const BOWL={
 rott:"M64 38 C60 52 46 80 44 115 C42 150 60 184 100 184 C140 184 158 150 156 115 C154 80 140 52 136 38",
 vitt:"M74 45 C70 65 62 100 61 135 C60 165 72 192 100 192 C128 192 140 165 139 135 C138 100 130 65 126 45",
 flojt:"M85 25 C84 40 81 70 80 110 C79 150 84 182 100 182 C116 182 121 150 120 110 C119 70 116 40 115 25",
 coupe:"M44 110 C48 132 70 148 100 150 C130 148 152 132 156 110",
 whisky:"M86 122 C84 140 70 156 62 180 C54 205 58 236 80 252 L120 252 C142 236 146 205 138 180 C130 156 116 140 114 122",
 cocktail:"M52 118 C56 150 78 166 100 168 C122 166 144 150 148 118",
 tumbler:"M66 160 L72 270 Q100 278 128 270 L134 160",
 ol:"M66 40 C66 50 68 65 70 85 C72 105 60 120 58 150 C56 185 66 214 100 216 C134 214 144 185 142 150 C140 120 128 105 130 85 C132 65 134 50 134 40",
 kaffe:"M58 170 L64 240 C66 258 80 266 100 266 C120 266 134 258 136 240 L142 170",
 dubbel:"M75 172 L76 186 C78 238 88 250 100 250 C112 250 122 238 124 186 L125 172",
 te:"M62 150 L70 250 C72 266 84 272 100 272 C116 272 128 266 130 250 L138 150",
 karaff:"M93 30 L93 112 C44 150 30 232 60 264 Q100 284 140 264 C170 232 156 150 107 112 L107 30",
 dessert:"M56 130 C54 170 70 198 100 200 C130 198 146 170 144 130",
 highball:"M70 40 L75 270 Q100 278 125 270 L130 40"
};
const bowlPts={};
function bowlP(k){if(!bowlPts[k]){const e=document.createElementNS("http://www.w3.org/2000/svg","path");e.setAttribute("d",BOWL[k]);const L=e.getTotalLength();bowlPts[k]=Array.from({length:161},(_,i)=>{const q=e.getPointAtLength(L*i/160);return[q.x,q.y]})}return bowlPts[k]}
function liquid(sh,h){ // h: ytans höjd som andel av glasets höjd
  const k=BOWL[sh]?sh:"tumbler",b=BOX[k];
  const y=b.y+b.h*(1-h),I=bowlP(k).filter(q=>q[1]>y);if(I.length<3)return"";
  return "M"+[[I[0][0],y],...I,[I[I.length-1][0],y]].map(q=>q[0].toFixed(1)+" "+q[1].toFixed(1)).join("L")+"Z"}
/* Dryckens färg efter namnet på hällningen, annars efter glasets kategori */
function pourC(p,lab,drink=""){
  const t=lab.toLowerCase();
  const k=/^(vin|provsmakning|en flaska)/.test(t)?(drink==="vitt"||(!drink&&p.shape==="vitt")?"vitt":"rott"):/^bubbel/.test(t)?"bubbel":/^whisky/.test(t)?"whisky":/^martini/.test(t)?"martini":/^(vatten|gin)/.test(t)?"vatten":/^latte/.test(t)?"latte":/^(espresso|kaffe)/.test(t)?"kaffe":/^te\b/.test(t)?"te":/^öl/.test(t)?"ol":p.cat==="dessert"?"dessert":p.cat==="ol"?"ol":"vatten";
  return {rott:"#8a2435",vitt:"#d2b362",bubbel:"#dcbc6c",whisky:"#b8722a",martini:"#cfcbaa",vatten:"#8fb0bd",latte:"#ad8059",kaffe:"#5b3521",te:"#b9672a",ol:"#d6943a",dessert:"#b64a56"}[k]}
// Sista beställningsdag för leverans före jul: räkna vardagar bakåt från 23 december
// Visas 1 november till 23 december. Helgdagar räknas inte som leveransdagar
function xmasLine(p){const now=new Date(),y=now.getFullYear(),m=now.getMonth();if(m<10||(m===11&&now.getDate()>23)||!inStock(p))return"";
  const d=new Date(y,11,23);let n=0;while(n<SUP[p.sup][1]){d.setDate(d.getDate()-1);if(workday(d))n++}
  const today=new Date(y,m,now.getDate());
  if(today>d)return `<p class="deliv xmas"><i></i>Leveranser som beställs nu hinner inte fram före jul.</p>`;
  return `<p class="deliv xmas"><i></i>Beställ senast ${today.getTime()===d.getTime()?"i dag":d.toLocaleDateString("sv-SE",{weekday:"long",day:"numeric",month:"long"})} för leverans före jul.</p>`}
function deliveryDate(days=3){const d=new Date();let n=0;while(n<days){d.setDate(d.getDate()+1);if(workday(d))n++}return d.toLocaleDateString("sv-SE",{weekday:"long",day:"numeric",month:"long"})}

const PAIRS={vin:["karaff","bolja","vitvin","bourgogne"],champagne:["vitvin","bolja","perla"],whisky:["karaff","bolja"],cocktail:["coupe","nora","boljahigh"],vatten:["boljahigh","karaff","bolja"],kaffe:["svavar","anga","kaffe"],te:["svavar","kaffe"],ol:["bolja","whisky"],dessert:["coupe","svavar"],karaff:["bourgogne","bolja"]};
const ROLEOF={vin:"vin",champagne:"bubbel",cocktail:"drink",whisky:"avec",vatten:"vatten",karaff:"karaff",kaffe:"kaffe",te:"kaffe",dessert:"dessert",ol:"ol"};
function qa(p){return [
 ["Tål glaset diskmaskin?",dish(p)===1?"Ja, enligt tillverkaren. Ställ glasen så att de inte slår i varandra.":dish(p)===0?"Tillverkaren rekommenderar handdisk.":"Det vet vi inte än. Uppgiften visas när tillverkaren har bekräftat den."],
 ["Hur många glas ingår?",p.pack===1?"En karaff.":`${p.pack} glas i förpackningen. Det blir ${kr(per(p))} per glas.`],
 ["Kan jag köpa ett enstaka glas?",p.pack===1?"Ja, den säljs styckvis.":`Glasen säljs i förpackningar om ${p.pack}. Har du glaset i Mitt glasskåp hittar du samma glas igen under Ett glas gick sönder.`],
 ["Är glaset blyfritt?","Den uppgiften visar vi först när den är verifierad i tillverkarens produktblad. Vi gissar aldrig."],
 ["Vad händer om det kommer trasigt?","Då har du rätt att reklamera enligt lag. Hör av dig med en bild på skadan. Krossgarantin, som gäller glas som går sönder hemma, är ett exempel i visningsversionen."]]}
let pState={};
function openProduct(id){
  const p=byId[id]; if(!p)return;
  pushRecent(id);track("view_item",{items:[itemOf(p)]});document.title=p.name+" · SKÅL & CO";
  const fam=FAMILY[p.shape];
  const similar=P.filter(x=>x.id!==id&&FAMILY[x.shape]===fam).sort((a,b)=>Math.abs(per(a)-per(p))-Math.abs(per(b)-per(p))).slice(0,3);
  const complete=P.filter(x=>x.id!==id&&(x.series===p.series||x.occ.some(o=>p.occ.includes(o)))&&FAMILY[x.shape]!==fam).slice(0,4);
  const specs=[["Glastyp",p.mat],["Volym",p.vol+" cl ("+p.vol*10+" ml)"],["Prisnivå",TIERN[tier(p)]],["Vikt","Uppgift saknas än. Vi gissar aldrig."],["Tillverkningsland","Visas när uppgiften är verifierad"],["Höjd",cm(p.h)],["Diameter",cm(p.d)],["Förpackning",packTxt(p)],["Diskmaskin",dishTxt(p)],["Tillverkning",p.props.includes("munblast")?"Munblåst":"Uppgift saknas än"],["Serie",p.series],["Produkt-ID","SK-"+p.id.toUpperCase()],["Tillverkare och ansvarig i EU","Visas när avtalet med glasbruket är klart"]];
  const mine=S.reviews.filter(r=>r.id===id);
  const bought=S.orders.some(o=>!o.withdrawn&&(o.lines||[]).some(l=>l.id===id));
  const watching=S.watches.some(w=>w.series===p.series);
  const owned=S.owned.some(o=>o.id===id);
  const canEngrave=p.props.includes("kristall")&&p.cat!=="karaff",engraveOn=fam==="stjalk"?"foten":"glaset";
  const series=P.filter(x=>x.id!==id&&x.series===p.series);
  const pairs=(PAIRS[p.cat]||[]).map(slot).filter((x,i,L)=>x&&x.id!==id&&!series.some(y=>y.id===x.id)&&L.indexOf(x)===i).slice(0,2);
  pState={id,tab:"foto",lightOn:light(),pour:0,shot:0};
  openModal(`<div class="pdp">
  <div class="gal"><div class="mtabs" role="tablist">${[["foto","Foto"],["form","Form och storlek"]].map(([k,l])=>`<button role="tab" data-mt="${k}" aria-selected="${k==="foto"}">${l}</button>`).join("")}</div>
    <div class="mstage" id="mstage"></div>
    <div class="thumbs" id="pThumbs">${pShots(p).map((x,i)=>`<button data-shot="${i}" aria-pressed="${i===0}" aria-label="${esc(x[1])}"><img src="${esc(x[2])}" alt=""></button>`).join("")}</div>
  </div>
  <div class="body"><span class="brand">${p.brand?esc(p.brand)+" · ":""}${esc(p.mat)}${p.series?" · Serie "+esc(p.series):""}</span><h2>${esc(p.name)}</h2>${p.rating?`<div class="stars">${starRow(p.rating)}<span>${esc(p.rating)} av 5 · ${+p.reviews||0} omdömen</span></div>`:""}
  <div class="price" style="margin-top:14px"><b style="font-size:26px" id="pPrice">${kr(p.price)}</b>${p.pack>1?`<span>${kr(per(p))} per glas · ${p.pack} i förpackningen</span>`:""}</div>${p.was?`<p class="note was-note">Kampanj. Lägsta pris de 30 dagarna före sänkningen: ${kr(p.was)}.</p>`:""}
  <div class="opts"${inStock(p)?"":" hidden"}>
    ${canEngrave&&ADDP.grav!==null?`<label class="opt"><input type="checkbox" id="oGrav"> Gravyr på ${engraveOn}, +${kr(ADDP.grav)}</label><label class="opt" id="oGravRow" hidden><input type="text" id="oGravTxt" maxlength="20" placeholder="Max 20 tecken, till exempel E &amp; J 2026" aria-label="Text för gravyr"></label><p class="note" id="oGravNote" style="margin:0 0 8px" hidden>Ett glas med gravyr görs efter din beställning och omfattas normalt inte av ångerrätten.</p>`:""}
    ${ADDP.wrap!==null?`<label class="opt"><input type="checkbox" id="oWrap"> Presentinslagning med kort, +${kr(ADDP.wrap)}</label>`:""}
  </div>
  <div class="buy"><div class="pq" role="group" aria-label="Antal"${inStock(p)?"":" hidden"}><button type="button" id="qMinus" aria-label="Färre">−</button><output id="qN">1</output><button type="button" id="qPlus" aria-label="Fler">+</button></div><button class="btn ${inStock(p)?"btn-primary":"btn-ghost"}" id="pAdd"${inStock(p)?"":" disabled"}>${inStock(p)?"Lägg i varukorg":"Slut just nu"}</button><button class="small-btn" data-fav="${p.id}" aria-pressed="${isFav(p.id)}">${heartSvg} Spara</button></div>
  ${inStock(p)?`<p class="deliv"><i${STOCK[p.id]?' style="background:#d9a55a"':""}></i>${stockTxt(p)}. Beställ i dag, hemma senast ${deliveryDate(SUP[p.sup][1])}.</p>${xmasLine(p)}`
    :`<p class="deliv out"><i></i>Slut just nu hos glasbruket. Spara glaset, så ligger det kvar i Mitt glasskåp.</p>${(alt=>alt.length?`<div class="pdp-alt"><span class="mono">Liknande glas i lager</span>${alt.map(x=>`<a href="glas/${x.id}/" class="pdp-alt-i"><img src="${img(x,true)}" alt="" width="48" height="60"><span><b>${esc(x.name)}</b><small>${kr(x.price)}</small></span></a>`).join("")}</div>`:"")(P.filter(x=>x.id!==p.id&&inStock(x)&&(x.cat===p.cat||FAMILY[x.shape]===FAMILY[p.shape])).sort((a,b)=>(b.cat===p.cat)-(a.cat===p.cat)||b.pop-a.pop).slice(0,3))}`}
  <details class="pdp-more"><summary>Mer med glaset</summary>
  <div class="pdp-tools" role="group" aria-label="Mer med glaset">
    ${TRIAL_ON?'<button type="button" class="pt" id="pTrial">Lägg i provlådan</button>':""}
    <button type="button" class="pt" id="pTable">Se i en dukning</button>
    <button type="button" class="pt" id="pAsk">Fråga sommelieren</button>
    <button type="button" class="pt" id="pOwn" aria-pressed="${owned}">${owned?"Finns i mitt glasskåp":"Jag har detta glas"}</button>
    ${p.series?`<button type="button" class="pt" id="pWatch" aria-pressed="${watching}">Bevaka serien ${esc(p.series)}</button>`:""}
  </div>
  <div class="inline-form pdp-list"><select id="pList" aria-label="Välj lista">${S.lists.map(l=>`<option value="${esc(l.id)}">${esc(l.name)}</option>`).join("")}<option value="__ny">Ny lista</option></select><input id="pListNew" placeholder="Namn på listan, till exempel Bröllop" hidden aria-label="Namn på ny lista"><button class="small-btn" id="pListGo">Spara i lista</button></div>
  <div class="pdp-cmp"><label class="small-btn" style="cursor:pointer"><input type="checkbox" data-cmp="${p.id}" ${cmpSet.has(p.id)?"checked":""}> Jämför</label></div></details>
  ${p.why?`<div class="story"><h3>Varför formen fungerar</h3><p>${esc(p.why)}</p></div>`:""}
  ${p.story?`<div class="story"><h3>Berättelsen bakom glaset</h3><p>${esc(p.story)}</p></div>`:""}
  <div class="story"><h3>Skötselråd</h3><ul class="care">${care(p).map(c=>`<li>${c}</li>`).join("")}</ul></div>
  <table class="spectable">${specs.map(s=>`<tr><th>${s[0]}</th><td>${esc(s[1])}</td></tr>`).join("")}</table>
  ${similar.length?`<div class="story"><h3>Liknande form, annat pris</h3><div class="complete">${similar.map(x=>`<button data-open="${x.id}"><img src="${img(x,true)}" alt=""><b style="display:block;font-weight:500">${esc(x.name)}</b><span style="color:var(--muted)">${kr(per(x))} per glas · ${per(x)<per(p)?"billigare":"dyrare"}</span></button>`).join("")}</div></div>`:""}
  ${pairs.length?`<div class="story"><h3>Passar ihop med</h3><div class="pairs">${pairs.map(x=>`<label class="opt"><input type="checkbox" data-pair="${x.id}" checked><img src="${img(x,true)}" alt=""><span>${esc(x.name)}<small style="display:block;color:var(--muted)">${kr(x.price)}</small></span></label>`).join("")}</div><button class="small-btn" id="pPairs" style="margin-top:10px">Lägg ${esc(p.name)} och valda i varukorgen</button><p class="note">När butiken är igång bygger förslagen på vad andra faktiskt köper ihop.</p></div>`:""}
  ${series.length?`<div class="story"><h3>Hela serien ${esc(p.series)}</h3><p style="color:var(--ink2)">${[p,...series].map(x=>esc(x.name)).join(", ")}.</p><button class="small-btn" id="pSeries">Köp hela serien, ${kr([p,...series].reduce((a,x)=>a+x.price,0))}</button></div>`:""}
  <div class="story"><h3>Komplettera samlingen</h3><div class="complete">${complete.map(x=>`<button data-open="${x.id}"><img src="${img(x,true)}" alt=""><b style="display:block;font-weight:500">${esc(x.name)}</b><span style="color:var(--muted)">${kr(x.price)}</span></button>`).join("")}</div></div>
  <div class="reviews"><h3 style="font-family:var(--mono);font-weight:400;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:var(--accent)">Omdömen</h3>
    <div id="pRevs">${mine.length?mine.map(r=>`<div style="padding:12px 0;border-bottom:1px solid var(--line)"><span style="color:var(--accent)">${"★".repeat(r.stars)}</span> <b>Din recension</b><p style="color:var(--ink2)">${esc(r.text)}</p><small class="note">Visas för andra efter verifierat köp.</small></div>`).join(""):`<p class="note">Här visar vi bara omdömen från verifierade köp.</p>`}</div>
    ${bought?`<form class="revform" id="revForm"><div class="stars-in" role="radiogroup" aria-label="Betyg">${[1,2,3,4,5].map(n=>`<button type="button" data-star="${n}" aria-label="${n} av 5">★</button>`).join("")}</div><textarea id="revTxt" rows="3" placeholder="Hur fungerar glaset hos dig?" aria-label="Din recension"></textarea><button class="btn btn-ink" style="justify-self:start;padding:11px 18px">${POINTS_ON?"Skicka recension, +50 skålpoäng":"Skicka recension"}</button></form>`:`<p class="note">Du kan skriva ett omdöme när du har köpt glaset här.</p>`}
  </div>
  <div class="story"><h3>Frågor och svar</h3><div class="faq qa">${qa(p).map(([q,a])=>`<details><summary>${q}<i></i></summary><div class="a">${a}</div></details>`).join("")}</div><button class="small-btn" id="pQ" style="margin-top:10px">Ställ en egen fråga</button></div>
  <p class="note">Måtten är exempel i visningsversionen. I butiken kommer de från tillverkarens verifierade produktdata.</p></div></div>
  <div class="buybar"><div><b>${kr(p.price)}</b><small class="note" style="display:block;margin:0">${packTxt(p)}</small></div><button class="btn ${inStock(p)?"btn-primary":"btn-ghost"}" data-pbuy${inStock(p)?"":" disabled"}>${inStock(p)?"Lägg i varukorg":"Slut just nu"}</button></div>`,p.name,"product");
  renderStage();
  const mb=$("#mbody");
  /* Raden längst ner på mobil vilar när den stora köpknappen syns, så att det bara finns en */
  const bar=$(".buybar",mb),big=$("#pAdd",mb);
  if(bar&&big&&"IntersectionObserver" in window)new IntersectionObserver(E=>bar.classList.toggle("off",E[E.length-1].isIntersecting),{threshold:.6}).observe(big);
  $$("[data-mt]",mb).forEach(b=>b.addEventListener("click",()=>{pState.tab=b.dataset.mt;$$("[data-mt]",mb).forEach(x=>x.setAttribute("aria-selected",String(x===b)));renderStage()}));
  $$("[data-shot]",mb).forEach(b=>b.addEventListener("click",()=>{pState.shot=+b.dataset.shot;pState.tab="foto";$$("[data-mt]",mb).forEach(x=>x.setAttribute("aria-selected",String(x.dataset.mt==="foto")));$$("[data-shot]",mb).forEach(x=>x.setAttribute("aria-pressed",String(x===b)));renderStage()}));
  const upd=()=>{const g=$("#oGrav",mb)?.checked,w=$("#oWrap",mb)?.checked;if($("#oGravRow",mb))$("#oGravRow",mb).hidden=$("#oGravNote",mb).hidden=!g;const pr=kr(p.price+(g?ADDP.grav:0)+(w?ADDP.wrap:0));$("#pPrice",mb).textContent=pr;const bb=$(".buybar b",mb);if(bb)bb.textContent=pr};
  $("#oGrav",mb)?.addEventListener("change",upd);$("#oWrap",mb)?.addEventListener("change",upd);
  let qty=1;const setQ=n=>{qty=Math.max(1,Math.min(24,n));$("#qN",mb).textContent=qty};
  $("#qMinus",mb).addEventListener("click",()=>setQ(qty-1));$("#qPlus",mb).addEventListener("click",()=>setQ(qty+1));
  const addMain=n=>{const g=$("#oGrav",mb)?.checked,txt=($("#oGravTxt",mb)?.value||"").trim();if(g&&!txt){toast("Skriv texten för gravyren");$("#oGravTxt",mb).focus();return false}return addCart(p.id,n,true,{grav:g?txt:"",wrap:$("#oWrap",mb)?.checked})!==false};
  const buy=()=>{if(addMain(qty))openCart(true)};
  $("#pTable",mb).addEventListener("click",()=>{const role=ROLEOF[p.cat];if(role){T.pick[role]=p.id;T.on.add(role)}pendingSeason=null;if(!role)T.why="";
    /* Adressen till glaset byts mot sidan under, annars backar webbläsaren förbi studion */
    history.replaceState(null,"",openedByUs&&underHref?underHref:urlFor(curView));openedByUs=false;closeModal(true);goto("dukning")});
  $("#pQ",mb).addEventListener("click",()=>openConc(null,`Jag har en fråga om ${p.name}: `));
  $("#pSeries",mb)?.addEventListener("click",()=>{if(!addMain(1))return;series.forEach(x=>addCart(x.id,1,true));openCart(true)});
  $("#pPairs",mb)?.addEventListener("click",()=>{if(!addMain(qty))return;$$("[data-pair]",mb).filter(c=>c.checked).forEach(c=>addCart(c.dataset.pair,1,true));openCart(true)});
  $("#pAdd",mb).addEventListener("click",buy);$("[data-pbuy]",mb).addEventListener("click",buy);
  $("#pTrial",mb)?.addEventListener("click",()=>{trialAdd(p.id)});
  $("#pWatch",mb)?.addEventListener("click",e=>{const i=S.watches.findIndex(w=>w.series===p.series);if(i>=0){S.watches.splice(i,1);toast("Du bevakar inte längre "+qn(p.series))}else{S.watches.push({series:p.series,id:p.id,price:p.price,ts:Date.now()});toast("Du bevakar nu serien "+qn(p.series)+". Den ligger i Mitt glasskåp.")}save();e.currentTarget.setAttribute("aria-pressed",String(i<0))});
  $("#pOwn",mb).addEventListener("click",e=>{const i=S.owned.findIndex(o=>o.id===p.id),b=e.currentTarget;
    if(i>=0){S.owned.splice(i,1);toast(p.name+" är borttaget ur ditt glasskåp")}else{S.owned.push({id:p.id,name:p.name,shape:p.shape,count:p.pack});toast(p.name+" finns nu i ditt glasskåp");nudgeLogin("sparat")}
    save();b.textContent=i>=0?"Jag har detta glas":"Finns i mitt glasskåp";b.setAttribute("aria-pressed",String(i<0))});
  $("#pAsk",mb).addEventListener("click",()=>openConc(`Berätta om ${p.name}. Vad passar det till och hur sköter jag det?`));
  $("#pList",mb).addEventListener("change",e=>{$("#pListNew",mb).hidden=e.target.value!=="__ny";if(e.target.value==="__ny")$("#pListNew",mb).focus()});
  $("#pListGo",mb).addEventListener("click",()=>{let lid=$("#pList",mb).value;
    if(lid==="__ny"){const inp=$("#pListNew",mb),sel=$("#pList",mb),name=inp.value.trim().slice(0,40);if(!name){toast("Ge listan ett namn");inp.focus();return}
      const old=S.lists.find(l=>l.name.toLowerCase()===name.toLowerCase());
      if(old)lid=old.id;else{lid="l"+Date.now();S.lists.push({id:lid,name,type:/bröllop/i.test(name)?"brollop":"egen",items:[]});const o=document.createElement("option");o.value=lid;o.textContent=name;sel.insertBefore(o,sel.lastElementChild)}
      sel.value=lid;inp.value="";inp.hidden=true}
    const L=S.lists.find(l=>l.id===lid);if(L.items.includes(p.id)){toast(p.name+" finns redan i "+qn(L.name));return}L.items.push(p.id);save();toast(p.name+" sparad i "+qn(L.name))});
  let stars=0;
  $$("[data-star]",mb).forEach(b=>b.addEventListener("click",()=>{stars=+b.dataset.star;$$("[data-star]",mb).forEach(x=>x.classList.toggle("on",+x.dataset.star<=stars))}));
  $("#revForm",mb)?.addEventListener("submit",e=>{e.preventDefault();const t=$("#revTxt",mb).value.trim();if(!stars||t.length<5){toast("Välj betyg och skriv några ord");return}
    const first=!S.reviews.some(r=>r.id===p.id)&&!S.pointsLog.some(l=>l.why==="Recension av "+p.name);
    S.reviews=S.reviews.filter(r=>r.id!==p.id);S.reviews.push({id:p.id,stars,text:t.slice(0,600),ts:Date.now()});if(first)addPoints(50,"Recension av "+p.name);save();toast(first&&POINTS_ON?"Tack! 50 skålpoäng tillagda":first?"Tack för din recension":"Tack! Din recension är uppdaterad");openProduct(p.id)});
}
function renderStage(){const s=$("#mstage");if(s)refocus(s,drawStage)}
function drawStage(){
  const p=byId[pState.id],st=$("#mstage");if(!st)return;
  $("#pThumbs").hidden=pState.tab!=="foto";
  if(pState.tab==="foto"){
    const src=pState.shot===0?(pState.lightOn&&hasDay(p)?"assets/d-"+p.img+".webp":"assets/p-"+p.img+".webp"):(pShots(p)[pState.shot]||pShots(p)[0])[0];
    /* Den förra bilden ligger kvar under tills den nya är framme, så att bytet blir en mjuk toning och aldrig en svart ruta */
    const old=$(":scope>img",st),under=old&&old.naturalWidth&&old.getAttribute("src")!==src?old.getAttribute("src"):"";
    st.innerHTML=`${under?`<div class="was" aria-hidden="true"><img src="${esc(under)}" alt=""></div>`:""}<img src="${src}" alt="${esc(p.name)}">${pState.shot===0&&hasDay(p)?`<div class="lightsw" role="group" aria-label="Ljus"><button data-l="0" aria-pressed="${!pState.lightOn}">Kvällsljus</button><button data-l="1" aria-pressed="${pState.lightOn}">Dagsljus</button></div>`:""}`;
    if(under){const im=$(":scope>img",st),bort=()=>setTimeout(()=>$(".was",st)?.remove(),700);if(im.complete)bort();else{im.addEventListener("load",bort);im.addEventListener("error",bort)}}
    $$("[data-l]",st).forEach(b=>b.addEventListener("click",()=>{pState.lightOn=b.dataset.l==="1";renderStage()}));
  } else if(pState.tab==="form"){
    const pl=pours(p),[lab,cl]=pl[pState.pour]||pl[0];
    const frac=Math.min(1,cl/p.vol);
    const lvl=fillY(p.shape,frac),was=pState.lvl??0;pState.lvl=lvl;
    /* Glaset och handen i samma skala, så stora som ryms, och mitt i rutan */
    const ppc=340/Math.max(p.h+2,21.5),gh=p.h*ppc,gw=p.d*ppc,hw=8.5*ppc,cx=(400-(gw+30+hw))/2+gw/2,hx=cx+gw/2+30;
    st.innerHTML=`<div class="form" style="background:linear-gradient(180deg,#221c18,#141110);color:#eee5d6">
      <svg viewBox="0 0 400 470" role="img" aria-label="${esc(p.name)} i skala bredvid en hand">
        <line x1="20" y1="400" x2="380" y2="400" stroke="#6b5f52" stroke-width="1"/>
        <g transform="${placeSil(p.shape,cx,400,gw,gh)}"><path id="pLiq" fill="${pourC(p,lab)}" d="${liquid(p.shape,was)}"/><path d="${SH[p.shape]}" fill="none" stroke="#eee5d6" stroke-width="2.4" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round"/></g>
        <line x1="${cx-gw/2-12}" y1="${400-gh*lvl}" x2="${cx+gw/2+12}" y2="${400-gh*lvl}" stroke="#c49a5e" stroke-dasharray="4 4"/>
        <g transform="translate(${hx},${400-19*ppc})" opacity=".55"><path d="${HAND}" transform="scale(${ppc/10})" fill="none" stroke="#a89c8c" stroke-width="1.6" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"/><text x="${hw/2}" y="${19*ppc+18}" text-anchor="middle" font-family="IBM Plex Mono,monospace" font-size="11" fill="#a89c8c" letter-spacing="1">HAND 19 CM</text></g>
        <text x="${cx}" y="${400-gh-14}" text-anchor="middle" font-family="IBM Plex Mono,monospace" font-size="12" fill="#c49a5e" letter-spacing="1">${esc(cm(p.h).toUpperCase())} · Ø ${esc(cm(p.d).toUpperCase())}</text>
        <text x="200" y="452" text-anchor="middle" font-family="Hanken Grotesk,sans-serif" font-size="15" fill="#d9cfbf">${pourTxt(p,lab,cl)}</text>
      </svg></div>
      <div class="pourbar" role="group" aria-label="Häll upp">${pl.map((x,i)=>`<button data-pour="${i}" aria-pressed="${i===pState.pour}">${esc(x[0])}</button>`).join("")}</div>`;
    /* Drycken stiger eller sjunker till den nya nivån */
    const lq=$("#pLiq",st),t0=performance.now(),D=reduce?1:900;
    (function up(t){if(!lq.isConnected)return;const k=Math.min(1,Math.max(0,(t-t0)/D)),e=1-Math.pow(1-k,3);lq.setAttribute("d",liquid(p.shape,was+(lvl-was)*e));if(k<1)requestAnimationFrame(up)})(reduce?t0+1:t0);
    $$("[data-pour]",st).forEach(b=>b.addEventListener("click",()=>{pState.pour=+b.dataset.pour;renderStage()}));
  }
}


/* ---------- Varukorg ---------- */
let cart=[],rawCart=null;
/* Rader som inte går att förstå faller bort. Antalet hålls mellan 1 och 24 */
function readCart(raw){
  let a=[];try{a=JSON.parse(raw||"[]")}catch(e){}
  return (Array.isArray(a)?a:[]).filter(l=>isObj(l)&&(byId[l.id]||(l.id==="provlada"&&Array.isArray(l.items)))).map(l=>{
    const grav=typeof l.grav==="string"?l.grav:"",items=Array.isArray(l.items)?l.items:null;
    return {key:l.id+"|"+grav+"|"+(l.wrap?1:0)+(items?"|"+items.join(","):""),id:l.id,q:Math.min(24,Math.max(1,Math.round(+l.q)||1)),grav,wrap:!!l.wrap,items}});
}
try{rawCart=localStorage.getItem("skal-cart");cart=readCart(rawCart)}catch(e){}
const badge=$("#badge"), drawer=$("#drawer");
const unit=l=>l.id==="provlada"?149:byId[l.id].price+(l.grav?ADDP.grav||0:0)+(l.wrap?ADDP.wrap||0:0);
const cartTotal=()=>cart.reduce((a,l)=>a+unit(l)*l.q,0);
function saveCart(){try{const raw=JSON.stringify(cart);localStorage.setItem("skal-cart",raw);rawCart=raw}catch(e){}}
/* Samma varukorg i alla flikar. Står kassan öppen stängs den, eftersom summan inte längre stämmer */
function pullCart(){
  let raw=null;try{raw=localStorage.getItem("skal-cart")}catch(e){return}
  if(!raw||raw===rawCart)return;
  rawCart=raw;cart=readCart(raw);renderCart();
  if($("#coForm")){closeModal();openCart(true);toast("Varukorgen ändrades i en annan flik.")}
}
function pullTabs(){pullState();pullCart()}
addEventListener("storage",e=>{if(e.key===KEY)pullState();else if(e.key==="skal-cart")pullCart()});
addEventListener("pageshow",e=>{if(e.persisted)pullTabs()});
document.addEventListener("visibilitychange",()=>{if(!document.hidden){pullTabs();cloudPull()}});
function addCart(id,q=1,quiet,opt={}){
  if(byId[id]&&byId[id].avail===false){toast(byId[id].name+" är slut just nu.");return false}
  const key=id+"|"+(opt.grav||"")+"|"+(opt.wrap?1:0)+(opt.items?"|"+opt.items.join(","):"");
  const L=cart.find(l=>l.key===key);
  if(id!=="provlada")track("add_to_cart",{items:[itemOf(byId[id],q)]});else track("add_to_cart",{items:[{item_id:"provlada",item_name:"Provlåda",price:149,quantity:1}]});
  /* Högst 24 av samma vara, som plusknappen i varukorgen */
  const had=L?L.q:0,nq=Math.min(24,had+q);if(nq===had){toast("Högst 24 av samma vara. Hör av dig om du behöver fler.");return false}
  if(L)L.q=nq;else cart.push({key,id,q:nq,grav:opt.grav||"",wrap:!!opt.wrap,items:opt.items||null});
  saveCart();renderCart();badge.classList.remove("pop");void badge.offsetWidth;badge.classList.add("pop");
  if(had+q>24){toast("Högst 24 av samma vara. Varukorgen har nu 24.");return true}
  if(!quiet)toast((id==="provlada"?"Provlådan":byId[id].name)+" ligger i varukorgen");
}
document.addEventListener("click",e=>{
  const a=e.target.closest("[data-add]");if(a){e.preventDefault();addCart(a.dataset.add,+(a.dataset.qty||1),false);return}
  const q=e.target.closest("[data-q]");if(q){const cut=q.dataset.q.lastIndexOf("~"),k=q.dataset.q.slice(0,cut),d=q.dataset.q.slice(cut+1);const L=cart.find(l=>l.key===k);if(L){if(+d>0&&L.q>=24){toast("Högst 24 av samma vara. Hör av dig om du behöver fler.");return}L.q+=+d;if(+d<0&&byId[L.id])track("remove_from_cart",{items:[itemOf(byId[L.id],1)]});if(L.q<=0)cart=cart.filter(x=>x!==L)}saveCart();renderCart()}
  const cl=e.target.closest("[data-close]");/* Andra klicket i ett dubbelklick på köpknappen hamnar på bakgrunden */if(cl&&!(cl.classList.contains("shade")&&performance.now()-cartAt<600))openCart(false);
});
$("#cartBtn").addEventListener("click",()=>openCart(true));
let cartAt=0;
function openCart(on){if(on&&!drawer.classList.contains("open"))cartAt=performance.now();const was=drawer.classList.contains("open");drawer.classList.toggle("open",on);drawer.setAttribute("aria-hidden",String(!on));drawer.inert=!on;document.documentElement.classList.toggle("lock",on);
  if(on){if(!was)cartFrom=document.activeElement;$("[data-close].icon-btn",drawer).focus()}else if(was){const t=cartFrom&&document.contains(cartFrom)&&cartFrom.offsetParent!==null?cartFrom:$("#cartBtn");t.focus({preventScroll:true})}}
let cartFrom=null;
function renderCart(){refocus($("#lines"),drawCart)}
function drawCart(){
  let n=0;const sups=new Set();
  const rows=cart.map(l=>{n+=l.q;
    if(l.id==="provlada"){sups.add("A");return `<div class="line"><img src="assets/s-ask.webp" alt=""><div><b>Provlåda</b><span>${l.items.map(i=>byId[i]?.name).filter(Boolean).map(esc).join(", ")}</span><div class="qty"><button data-q="${esc(l.key)}~-1" aria-label="Minska antalet provlådor">−</button>${l.q}<button data-q="${esc(l.key)}~1" aria-label="Öka antalet provlådor">+</button></div></div><span>${kr(149*l.q)}</span></div>`}
    const p=byId[l.id];sups.add(p.sup);
    return `<div class="line"><img src="${img(p,true)}" data-pimg="${p.id}" alt=""><div><b>${esc(p.name)}</b><span>${inStock(p)?"":`<em class="line-out">Slut just nu. Ta bort glaset för att gå vidare.</em>`}${packTxt(p)}${l.grav?` · gravyr: ”${esc(l.grav)}”`:""}${l.wrap?" · presentinslagning":""}</span><div class="qty"><button data-q="${esc(l.key)}~-1" aria-label="Minska antalet ${esc(p.name)}">−</button>${l.q}<button data-q="${esc(l.key)}~1" aria-label="Öka antalet ${esc(p.name)}"${l.q>=24||!inStock(p)?" disabled":""}>+</button></div></div><span>${kr(unit(l)*l.q)}</span></div>`});
  const t=cartTotal();
  badge.textContent=n;badge.classList.toggle("on",n>0);$("#cartBtn").setAttribute("aria-label",`Varukorg, ${n} varor`);
  $("#lines").innerHTML=(rows.join("")||`<div class="cart-empty"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="M20 94 V44 A30 30 0 0 1 80 44 V94 Z" fill="none" stroke="currentColor" stroke-width="2.5"/><g fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M35 36 C34 60 42 67 50 67 C58 67 66 60 65 36"/><path d="M50 67 V83"/><path d="M41 86 H59"/></g></svg><h3>Här är det tomt än.</h3><p>Glasguiden hjälper dig att hitta rätt glas på en minut.</p><div class="cart-empty-go"><a class="btn btn-primary" href="glasguiden/" data-close>Hitta ditt glas</a><a class="btn btn-ghost" href="handla/" data-close>Se hela butiken</a></div></div>`)+(sups.size>1?`<p class="split">Din order skickas i ${sups.size} paket direkt från glasbruken. Du får spårning för varje paket.</p>`:"");
  $("#total").textContent=kr(t);
  const left=Math.max(0,SHIP.free-t);
  // Förslag som räcker till fri frakt: billigaste glaset som täcker det som fattas och inte redan ligger i korgen
  const inCart=new Set(cart.map(l=>l.id)),tip=left&&left<=500?P.filter(p=>!inCart.has(p.id)&&inStock(p)&&p.price>=left).sort((a,b)=>a.price-b.price)[0]:null;
  $("#ship").innerHTML=(left?`Du har <b>${kr(left)}</b> kvar till fri frakt.`:"Du har fri frakt till ombud och paketskåp.")+`<div class="bar2"><i style="width:${Math.min(100,t/SHIP.free*100)}%"></i></div>`+(tip?`<div class="ship-tip"><img src="${img(tip,true)}" alt=""><span><b>${esc(tip.name)}</b><small>${kr(tip.price)}, ger fri frakt</small></span><button type="button" class="small-btn" data-shipadd="${tip.id}">Lägg till</button></div>`:"");
  const outN=cart.filter(l=>byId[l.id]&&!inStock(byId[l.id])).length;
  $("#checkout").disabled=!cart.length||outN>0;drawer.classList.toggle("is-empty",!cart.length);
}

$("#ship").addEventListener("click",e=>{const b=e.target.closest("[data-shipadd]");if(b)addCart(b.dataset.shipadd,1)});

/* Köpta glas läggs i Mitt glasskåp */
function addOwned(L){L.forEach(l=>{const p=byId[l.id];if(!p)return;const o=S.owned.find(x=>x.id===p.id);if(o)o.count+=p.pack*l.q;else S.owned.push({id:p.id,name:p.name,shape:p.shape,count:p.pack*l.q})})}
/* ---------- Kassa (visning) ---------- */
let coKeep={};
const mailOk=v=>/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v);
$("#checkout").addEventListener("click",()=>{
  if(!cart.length||cart.some(l=>byId[l.id]&&!inStock(byId[l.id])))return;openCart(false);$("#toast").classList.remove("on");if(modal.classList.contains("open")&&modal.dataset.kind==="product"){history.replaceState(null,"",openedByUs&&underHref?underHref:urlFor(curView));openedByUs=false;closeModal(true)}track("begin_checkout",{value:cartTotal()});
  const t=cartTotal(),sups=new Set(cart.map(l=>l.id==="provlada"?"A":byId[l.id].sup));
  const free=t>=SHIP.free,DEL=[["ombud","Hämta hos ombud",free?0:SHIP.ombud],["skap","Paketskåp",free?0:SHIP.skap],["hem","Hemleverans kväll",SHIP.hem]];
  openModal(`<div class="co"><span class="mono">Kassa · visningsversion</span><h2 style="margin:8px 0 6px;font-size:clamp(28px,3vw,40px)">Nästan klart.</h2><p class="note" style="margin-bottom:10px">Inget köp genomförs och ingen betalning tas. Så här kommer kassan att fungera.</p>
  <form id="coForm" class="co-grid" novalidate><div>
    <h3>Dina uppgifter</h3><p class="note" style="margin:0 0 8px">Du kan handla som gäst. Konto behövs inte.</p>
    <input class="field" id="coName" autocomplete="name" required placeholder="För- och efternamn" aria-label="För- och efternamn" style="margin-bottom:8px">
    <input class="field" id="coMail" type="email" autocomplete="email" required placeholder="E-post för orderbekräftelse" aria-label="E-post" style="margin-bottom:8px">
    <h3>Leverans</h3>
    ${DEL.map((o,i)=>`<label class="radio"><input type="radio" name="del" value="${o[0]}" data-fee="${o[2]}" ${i===0?"checked":""}> ${o[1]}<span>${o[2]?kr(o[2]):"Fri frakt"}</span></label>`).join("")}
    <div id="coAddr" class="co-addr" hidden><input class="field" id="coStreet" autocomplete="street-address" placeholder="Gatuadress" aria-label="Gatuadress"><input class="field" id="coZip" autocomplete="postal-code" inputmode="numeric" pattern="[0-9 ]{5,6}" placeholder="Postnummer" aria-label="Postnummer"><input class="field" id="coCity" autocomplete="address-level2" placeholder="Ort" aria-label="Ort"></div>
    <h3>Betalning</h3>
    ${[["klarna","Klarna, betala senare"],["swish","Swish"],["kort","Kort, Apple Pay eller Google Pay"]].map((o,i)=>`<label class="radio"><input type="radio" name="pay" value="${o[0]}" ${i===0?"checked":""}> ${o[1]}</label>`).join("")}
  </div><div>
    <h3>Din order</h3>
    ${cart.map(l=>`<div class="co-row"><span>${l.q} × ${l.id==="provlada"?"Provlåda":esc(byId[l.id].name)}</span><span>${kr(unit(l)*l.q)}</span></div>`).join("")}
    <div class="co-row"><span>Frakt</span><span id="coShip">${DEL[0][2]?kr(DEL[0][2]):"Fri frakt"}</span></div>
    <div class="co-row co-sum" aria-live="polite"><b>Totalt</b><b id="coTotal">${kr(t+DEL[0][2])}</b></div>
    ${sups.size>1?`<p class="split" style="margin:0 0 12px">Kommer i ${sups.size} paket, med spårning för varje.</p>`:""}
    ${POINTS_ON?`<p class="note">Du får ${Math.floor(t/10)} skålpoäng för köpet.</p>`:""}<p class="note">Du har 14 dagars ångerrätt enligt lag. Ångra med knappen Ångra avtalet här i sidfoten eller vid köpet i Mitt glasskåp. 60 dagars öppet köp är ett exempel i visningsversionen. Läs <a href="villkor/" data-lj="l-kop">köpvillkoren</a>.</p>
    <button class="btn btn-primary" style="width:100%;margin-top:10px">Köp och betala (visning)</button>
  </div></form></div>`,"Kassa","co");
  const fee=()=>+($('#coForm input[name="del"]:checked')?.dataset.fee||0);
  $("#coForm").addEventListener("change",e=>{if(e.target.name!=="del")return;$("#coShip").textContent=fee()?kr(fee()):"Fri frakt";$("#coTotal").textContent=kr(t+fee());
    const home=e.target.value==="hem";$("#coAddr").hidden=!home;/* Dolda fält stängs av, annars kan ett felskrivet postnummer stoppa köpet utan att kunden ser varför */$$("#coAddr input").forEach(i=>{i.required=home;i.disabled=!home})});
  $$("#coAddr input").forEach(i=>i.disabled=true);
  /* Det man skrivit ligger kvar om man råkar stänga kassan. Det sparas bara så länge fliken är öppen */
  $$("#coForm .field").forEach(i=>{if(coKeep[i.id])i.value=coKeep[i.id]});
  $("#coForm").addEventListener("input",e=>{if(e.target.id)coKeep[e.target.id]=e.target.value});
  $("#coForm").addEventListener("submit",e=>{e.preventDefault();
    const bad=[["coName",v=>v.length>1,"Skriv ditt namn."],["coMail",v=>mailOk(v),"Skriv en giltig e-postadress."],["coStreet",v=>v.length>2,"Skriv din gatuadress."],["coZip",v=>/^\d{3}\s?\d{2}$/.test(v),"Postnumret ska ha fem siffror."],["coCity",v=>v.length>1,"Skriv din ort."]].find(([id,ok])=>{const x=$("#"+id);x.value=x.value.trim();return !x.disabled&&!ok(x.value)});
    if(bad){toast(bad[2]);$("#"+bad[0]).focus();return}
    coKeep={};$("#toast").classList.remove("on");
    const pick=n=>($(`#coForm input[name="${n}"]:checked`)||{}).value||"";
    const order={id:"SK"+String(Date.now()).slice(-6),ts:Date.now(),total:t+fee(),ship:fee(),del:pick("del"),pay:pick("pay"),pts:Math.floor(t/10),lines:cart.map(l=>({id:l.id,q:l.q,grav:l.grav,wrap:l.wrap,items:l.items}))};
    S.orders.unshift(order);
    addOwned(cart);
    addPoints(Math.floor(t/10),"Köp "+order.id);track("purchase",{transaction_id:order.id,value:t,shipping:order.ship,currency:"SEK"});
    cart=[];saveCart();renderCart();save();
    $("#mbody").innerHTML=`<div class="co" style="text-align:center;padding:clamp(40px,6vw,80px)"><span class="mono">Order ${order.id} · visning</span><h2 style="margin:12px 0" tabindex="-1" id="coDone">Tack för din beställning.</h2><p class="note" style="margin:0 auto 12px">Visningsversion: inget är betalt och inget skickas.</p><p class="lead" style="margin:0 auto">Glasen finns nu i Mitt glasskåp. Där kan du ersätta ett trasigt glas med två klick och se vad som saknas i serien.</p><div class="ctas" style="justify-content:center;margin-top:24px;display:flex;gap:10px;flex-wrap:wrap"><a class="btn btn-primary" href="glasskap/" data-mclose data-gkgo="kop">Se köpet i Mitt glasskåp</a><button class="btn btn-ghost" data-mclose>Fortsätt handla</button></div>
      <div class="rc-use"><span class="mono">Så använder du glasen</span>${[...new Set(order.lines.map(l=>l.id))].map(id=>byId[id]).filter(Boolean).map((p,i)=>`<details class="use-d"${i?"":" open"}><summary>${esc(p.name)}</summary>${useCard(p)}</details>`).join("")}</div></div>`;
    $(".box",modal).scrollTop=0;$("#coDone").focus({preventScroll:true});
  });
});

/* ---------- Öppna produkt via adress ---------- */
let opener=""; // glaset som trycktes på, så att fokus hittar tillbaka även efter ett tryck på bilden
function showProduct(id){
  if(modal.classList.contains("open")&&modal.dataset.kind==="product"){history.replaceState(null,"",urlFor("p-"+id));openProduct(id)}
  else{opener=id;openedByUs=true;underHref=location.href;history.pushState(null,"",urlFor("p-"+id));route()}
}
document.addEventListener("click",e=>{const o=e.target.closest("[data-open]");if(!o||e.target.closest("[data-add],.cmp,[data-fav]"))return;
  if((e.metaKey||e.ctrlKey||e.shiftKey)&&e.target.closest("a[href]"))return; // ny flik eller nytt fönster
  e.preventDefault();showProduct(o.dataset.open)});

/* ---------- Glasguiden: flera drycker, stilar och krav. Ett glas per dryck. ---------- */
const FQ=[
 {k:"drinks",multi:true,max:5,need:true,q:"Vad vill du dricka ur glasen?",hint:"Välj en eller flera. Vi sätter ihop ett glas för varje.",o:[["rott","Rött vin"],["vitt","Vitt vin"],["champagne","Bubbel"],["whisky","Whisky"],["cocktail","Cocktail"],["ol","Öl"],["vatten","Vatten"],["kaffe","Kaffe"],["te","Te"],["dessert","Dessert"]]},
 {k:"occ",multi:true,q:"När ska glasen användas?",hint:"Välj allt som stämmer.",o:[["vardag","Vardag"],["frukost","Frukost"],["middag","Middagsbjudning"],["fest","Fest"],["hemmabar","Hemmabar"],["present","Som present"]]},
 {k:"styles",multi:true,max:3,q:"Vilka stilar dras du till?",hint:"Välj upp till tre. Har du swipeat använder vi din stil om du hoppar över.",o:Object.entries(STYLEN)},
 {k:"must",multi:true,q:"Vad är viktigt för dig?",hint:"Det du väljer här räknas som krav.",o:[["diskmaskin","Tål diskmaskin"],["munblast","Tunt och munblåst"],["kristall","Kristall"],["stapelbart","Stapelbart"],["fargat","Färgat glas"],["klart","Klart glas"]]},
 {k:"budget",q:"Vad får ett glas kosta?",o:[["150","Upp till 150 kr"],["300","150 till 300 kr"],["9999","Över 300 kr"],["0","Spelar ingen roll"]]},
 {k:"count",q:"Hur många glas av varje?",o:[["2","2"],["4","4"],["6","6"],["8","8"],["12","12"]]}
];
const DRINKSHAPE={rott:["rott","Bourgogne"],vin:["rott","Bourgogne"],vitt:["vitt","Tulpan"],champagne:["flojt","Flöjt eller coupe"],whisky:["whisky","Provglas"],cocktail:["cocktail","Nick & Nora"],vatten:["tumbler","Tumbler"],kaffe:["dubbel","Dubbelväggat"],te:["te","Glaskopp"],ol:["ol","Tulpan för öl"],dessert:["dessert","Dessertskål"]};
const FLAB=(k,v)=>(FQ.find(q=>q.k===k).o.find(o=>o[0]===v)||[])[1];
let fs=0; const fa={drinks:[],occ:[],styles:[],must:[]}; let fSwap={};
$("#dots").innerHTML=FQ.map(()=>"<i></i>").join("");
function drawShape(key,label){
  const l=$("#gLine"),f=$("#gFill"),fl=FILL[key];
  l.setAttribute("d",SH[key]);f.setAttribute("d",fl?fl[0]:"");
  // Enfärgad fyllning: url(#id) i SVG kan peka fel i Safari när sidan har <base>
  f.setAttribute("fill",fl?fl[1]:"#9a2a3a");
  l.classList.remove("draw");f.classList.remove("on");void l.getBoundingClientRect();l.classList.add("draw");requestAnimationFrame(()=>f.classList.add("on"));
  $("#gLabel").textContent=label||"";
}
function shade(h){const n=parseInt(h.slice(1),16);return"#"+[(n>>16)&255,(n>>8)&255,n&255].map(v=>Math.round(v*.45).toString(16).padStart(2,"0")).join("")}
function finderSummary(f){if(!f)return"";const ds=(f.drinks||[f.drink]).filter(Boolean).map(d=>FLAB("drinks",d)||DRINKN[d]||d);
  return [ds.join(", "),f.count?f.count+" av varje":"",(f.styles||[]).map(s=>STYLEN[s]).join(", ").toLowerCase()].filter(Boolean).join(" · ")}
/* Poäng för ett glas och en dryck. Krav som inte uppfylls räknas som miss. */
function scoreFor(p,d){
  const prim=p.cat===d||((d==="rott"||d==="vitt")&&p.cat==="vin"&&p.drinks.includes(d));
  if(!prim&&!p.drinks.includes(d))return null;
  const w=[];let s=prim?50:34,max=50;
  w.push((prim?(p.shape===DRINKSHAPE[d][0]?DRINKSHAPE[d][1]+"-form, gjord för ":"Gjord för "):"Fungerar också till ")+FLAB("drinks",d).toLowerCase());
  if(fa.occ.length){max+=14;const hit=fa.occ.filter(o=>p.occ.includes(o));s+=Math.min(14,hit.length*8);if(hit.length)w.push("passar "+hit.map(o=>FLAB("occ",o).toLowerCase()).join(" och "))}
  const pw=(S.profile&&S.profile.w)||{};
  if(fa.styles.length){max+=20;const hit=fa.styles.filter(x=>p.style.includes(x));s+=Math.min(20,hit.length*10);if(hit.length)w.push(hit.map(x=>STYLEA[x]||STYLEN[x].toLowerCase()).join(" och ")+" stil")}
  else if(S.profile){max+=12;const b=p.style.reduce((n,x)=>n+Math.max(0,pw["s:"+x]||0),0);s+=Math.min(12,b*4);if(b>.5)w.push("passar din stil "+S.profile.name)}
  let miss=0;
  fa.must.forEach(m=>{max+=6;const ok=m==="klart"?!p.props.includes("fargat"):p.props.includes(m);if(ok){s+=6;w.push(FLAB("must",m).toLowerCase())}else miss++});
  const b=+fa.budget||0,pg=per(p),lo=b===9999?300:0;
  if(b){max+=12;if(pg<=b&&pg>lo){s+=12;w.push(kr(pg)+" per glas, inom budget")}else if(pg<=b)s+=8;else if(pg<=b*1.25)s+=2;else{s-=10;miss++}}
  return {p,s,pct:Math.max(40,Math.min(99,Math.round(s/max*100))),miss,why:w.join(", ").replace(/^./,c=>c.toUpperCase())+"."};
}
function finderSet(){
  const used=new Set();
  return fa.drinks.map(d=>{
    const all=P.filter(p=>p.cat!=="karaff").map(p=>scoreFor(p,d)).filter(Boolean).sort((a,b)=>!inStock(a.p)-!inStock(b.p)||a.miss-b.miss||b.s-a.s);
    if(!all.length)return {d,all:[]};
    let i=all.findIndex(r=>!used.has(r.p.id)&&r.miss===all[0].miss&&r.s>=all[0].s-8);if(i<0)i=all.findIndex(r=>!used.has(r.p.id)&&r.miss===all[0].miss);if(i<0)i=0;
    const ordered=[all[i],...all.filter((_,k)=>k!==i)];
    const pick=ordered[(fSwap[d]||0)%ordered.length];used.add(pick.p.id);
    return {d,all:ordered,pick};
  });
}
let finderRes=[],fEdit=false,fDone=false,fOld=null;
/* Halvfärdiga svar ligger kvar om sidan laddas om, och bakåtknappen går till förra frågan */
function fKeep(){try{fs<FQ.length&&!fEdit&&(fs||fa.drinks.length)?sessionStorage.setItem("skal-guide",JSON.stringify({fa,fs})):fs>=FQ.length&&sessionStorage.removeItem("skal-guide")}catch(e){}}
const fPush=()=>{if(curView==="glasguiden"&&!fEdit)try{history.pushState({g:fs},"",location.href)}catch(e){}};
function finderBack(){
  if(fEdit){fCancel();renderFinder();return true}
  const g=history.state&&history.state.g;if(fs===0&&g==null)return false;
  const miss=FQ.findIndex(q=>q.need?!fa[q.k].length:!q.multi&&fa[q.k]==null);
  fs=Math.min(g||0,miss<0?FQ.length:miss);popNav=false;renderFinder();return true}
function fCancel(){if(fOld)fa[fOld[0]]=fOld[1];fOld=null;fs=FQ.length;fEdit=false}
/* Behåll tangentbordsfokus när en yta ritas om */
function refocus(root,fn){const a=document.activeElement,inside=!!(a&&root&&root.contains(a));let sel="";
  if(inside){if(a.id)sel="#"+CSS.escape(a.id);else sel=[...a.attributes].filter(x=>x.name.startsWith("data-")).map(x=>`[${x.name}="${CSS.escape(x.value)}"]`).join("")}
  fn();
  if(inside&&!root.contains(document.activeElement)){const n=(sel&&root.querySelector(sel))||root.querySelector("h2,h3,button,a");if(n){if(!n.matches("button,a,input,select,[tabindex]"))n.tabIndex=-1;n.focus({preventScroll:true})}}}
/* Ritar om en yta med formulär: det man har skrivit, öppna rader och markören ligger kvar */
function keepForm(root,fn){
  if(!root)return fn();
  const a=document.activeElement,sel=root.contains(a)&&/^(text|search|)$/.test(a.type||"-")&&a.selectionStart!=null?[a.selectionStart,a.selectionEnd]:null;
  const F=$$("input[id],textarea[id],select[id]",root).filter(x=>x.tagName==="SELECT"?x.selectedIndex>0:x.value!==x.defaultValue).map(x=>[x.id,x.value]);
  const open=$$("details[open]>summary",root).map(x=>x.textContent);
  refocus(root,fn);
  F.forEach(([id,v])=>{const x=document.getElementById(id);if(x&&root.contains(x))x.value=v});
  $$("details>summary",root).forEach(x=>{if(open.includes(x.textContent))x.parentNode.open=true});
  const b=document.activeElement;if(sel&&root.contains(b)&&b.setSelectionRange)try{b.setSelectionRange(...sel)}catch(e){}
}
function renderFinder(quiet){refocus($("#fq"),()=>drawFinder(quiet))}
function drawFinder(quiet){
  fKeep();
  $$("#dots i").forEach((d,i)=>d.classList.toggle("on",i<=fs));
  if(fs<FQ.length){
    const q=FQ[fs],val=fa[q.k];
    const on=o=>q.multi?val.includes(o):val===o;
    $("#fq").innerHTML=`<div class="fq"><span class="mono">Fråga ${fs+1} av ${FQ.length}</span><h2 class="fq-h" style="margin-top:8px">${q.q}</h2>${q.hint?`<p class="note" style="margin:-8px 0 16px">${q.hint}</p>`:""}<div class="chips" ${q.multi?`role="group" aria-label="${esc(q.q)}"`:""}>${q.o.map(o=>`<button class="chip${q.multi?" multi":""}" data-fa="${o[0]}" aria-pressed="${on(o[0])}">${o[1]}</button>`).join("")}</div>
    <div class="fnav">${fEdit?'<button class="btn btn-ghost" id="fBack">Tillbaka till förslagen</button>':fs?'<button class="btn btn-ghost" id="fBack">Tillbaka</button>':""}${q.multi?`${q.need||fEdit?"":`<button class="btn btn-ghost" id="fSkip">${val.length?"Rensa och hoppa över":"Hoppa över"}</button>`}<button class="btn btn-primary" id="fNext" ${q.need&&!val.length?"disabled":""}>${fEdit?"Visa förslagen":"Nästa"}${val.length?" ("+val.length+")":""}</button>`:""}</div></div>`;
    return;
  }
  fEdit=false;
  const set=finderSet(),n=+fa.count;
  /* Samma glas för två drycker blir en rad, så att antal och summa stämmer */
  const rows=[];set.forEach(r=>{const o=r.pick&&rows.find(x=>x.pick&&x.pick.p.id===r.pick.p.id);if(o)o.ds.push(r.d);else rows.push({...r,ds:[r.d]})});
  finderRes=rows.filter(r=>r.pick).map(r=>r.pick);
  if(!quiet){S.finder={drinks:[...fa.drinks],drink:fa.drinks[0]==="rott"||fa.drinks[0]==="vitt"?"vin":fa.drinks[0],occ:fa.occ[0]||"",occs:[...fa.occ],style:fa.styles[0]||"",styles:[...fa.styles],must:[...fa.must],budget:fa.budget,count:fa.count,picks:finderRes.map(r=>r.p.id),swap:{...fSwap},ts:Date.now()};save(true)}
  if(fDone){fDone=false;track("tool_complete",{tool:"glasguiden",results:finderRes.length})}
  const buyable=finderRes.filter(r=>inStock(r.p)),total=buyable.reduce((t,r)=>t+Math.ceil(n/r.p.pack)*r.p.price,0),glasN=buyable.reduce((t,r)=>t+Math.ceil(n/r.p.pack)*r.p.pack,0);
  const NUMW=["","Ett","Två","Tre","Fyra","Fem"],dName=d=>FLAB("drinks",d).toLowerCase(),andL=L=>L.length>1?L.slice(0,-1).join(", ")+" och "+L[L.length-1]:L[0];
  const editChip=(k,i)=>{const q=FQ[i],v=fa[k];const t=q.multi?(v.length?v.map(x=>FLAB(k,x)).join(", "):"Inget valt"):FLAB(k,v);return `<button class="fsum-chip" data-fedit="${i}"><small>${esc(q.q.replace(/\?$/,""))}</small>${esc(t)}</button>`};
  const nd=set.length;
  $("#fq").innerHTML=`<div class="fq fres-wrap"><span class="mono">Dina förslag</span><h2 class="fq-h" style="margin-top:8px">${nd===1?"Ditt glas för "+esc(dName(set[0].d))+".":rows.length<nd?NUMW[rows.length]+" glas för "+NUMW[nd].toLowerCase()+" drycker.":NUMW[nd]+" glas, ett för varje dryck."}</h2>
  <div class="fsum">${FQ.map((q,i)=>editChip(q.k,i)).join("")}</div>
  <div class="fquick" role="group" aria-label="Justera förslagen"><span class="note">Justera:</span>${[["billigare","Billigare"],["lyx","Mer lyx"],["disk","Bara diskmaskin"],["farg","Med färg"]].map(([k,t])=>`<button class="chip" data-fquick="${k}" aria-pressed="${k==="disk"?fa.must.includes("diskmaskin"):k==="farg"?fa.must.includes("fargat"):k==="lyx"?fa.styles.includes("lyx"):fa.budget==="150"}">${t}</button>`).join("")}</div>
  <div class="fres">${rows.map(r=>{if(!r.pick)return `<div class="pick none"><div><span class="mono">${esc(FLAB("drinks",r.d))}</span><p>Vi har inget sådant glas i visningsversionen än.</p></div></div>`;
    const p=r.pick.p,packs=Math.ceil(n/p.pack);
    return `<article class="pick"><img src="${img(p,true)}" data-pimg="${p.id}" alt="" data-open="${p.id}" style="cursor:pointer"><div><span class="mono">${r.ds.map(d=>`<span>${esc(FLAB("drinks",d))}</span>`).join(" + ")}<em class="match">${r.pick.pct} % match</em></span><b>${plink(p)}</b><p>${esc(r.pick.why)}</p>${r.ds.length>1?`<p class="note">Inget annat glas uppfyller dina krav för ${esc(andL(r.ds.slice(1).map(dName)))}, så det här får göra ${r.ds.length>2?"alla":"båda"}.</p>`:""}${r.pick.miss?`<p class="fmiss">Uppfyller inte alla dina krav. Det här är närmast.</p>`:""}<p>${packs} × ${packTxt(p)} = ${kr(packs*p.price)}</p>
      <div class="pick-acts">${r.all.length>1?r.ds.map((d,k)=>`<button class="small-btn" data-fswap="${d}">${r.ds.length>1?"Annat för "+esc(dName(d)):"Visa ett annat ("+(r.all.length-1)+")"}</button>`).join(""):""}<label class="note" style="display:inline-flex;gap:6px;align-items:center;margin:0;cursor:pointer"><input type="checkbox" data-cmp="${p.id}" ${cmpSet.has(p.id)?"checked":""}> Jämför</label></div></div><button class="round" data-add="${p.id}" data-qty="${packs}" aria-label="Lägg ${esc(p.name)} i varukorgen">+</button></article>`}).join("")}</div>
  ${finderRes.length>buyable.length?`<p class="note">${qn(finderRes.filter(r=>!inStock(r.p)).map(r=>esc(r.p.name)).join(" och "))} är slut just nu och räknas inte med.</p>`:""}${buyable.length?`<div class="ftotal"><span>Hela setet, ${glasN} glas</span><b>${kr(total)}</b></div>`:""}
  <div class="fnav"><button class="btn btn-ghost" id="fRestart">Börja om</button>${finderRes.length?'<button class="btn btn-ghost" id="fShare">Dela</button><button class="btn btn-ghost" id="fSave">Spara</button>':""}${buyable.length?'<button class="btn btn-primary" id="fAll">Lägg hela setet i varukorgen</button>':""}</div></div>`;
}
/* Visa senaste förslagen direkt om de finns sparade */
if(S.finder&&(S.finder.drinks||[]).length&&S.finder.count){fa.drinks=[...S.finder.drinks];fa.occ=[...(S.finder.occs||(S.finder.occ?[S.finder.occ]:[]))];fSwap={...(S.finder.swap||{})};fa.styles=[...(S.finder.styles||[])];fa.must=[...(S.finder.must||[])];fa.budget=S.finder.budget;fa.count=S.finder.count;fs=FQ.length}
try{const g=JSON.parse(sessionStorage.getItem("skal-guide")||"null");if(isObj(g)&&isObj(g.fa)&&Array.isArray(g.fa.drinks)&&FQ[g.fs]){for(const q of FQ)if(q.multi?Array.isArray(g.fa[q.k]):typeof g.fa[q.k]==="string")fa[q.k]=g.fa[q.k];fs=fa.drinks.length?g.fs:0}}catch(e){}
$("#fq").addEventListener("click",e=>{
  const step=()=>{if(fEdit)fs=FQ.length;else{fs++;if(fs===FQ.length)fDone=true;fPush()}fOld=null;fSwap={};renderFinder()};
  const a=e.target.closest("[data-fa]");
  if(a){const q=FQ[fs],v=a.dataset.fa;
    const next=step;
    if(q.multi){const L=fa[q.k],i=L.indexOf(v);if(i>=0)L.splice(i,1);else{if(q.max&&L.length>=q.max){toast("Välj högst "+q.max);return}L.push(v);
        if(q.k==="must"&&(v==="fargat"||v==="klart")){const o=L.indexOf(v==="fargat"?"klart":"fargat");if(o>=0)L.splice(o,1)}}
      if(q.k==="drinks"&&L.length){const d=L[L.length-1];drawShape(...DRINKSHAPE[d]);glass3d(d)}renderFinder();return}
    fa[q.k]=v;next();return}
  if(e.target.closest("#fNext")){step();return}
  if(e.target.closest("#fSkip")){fa[FQ[fs].k]=[];step();return}
  if(e.target.closest("#fBack")){if(fEdit)fCancel();else if(history.state&&history.state.g===fs){history.back();return}else fs--;renderFinder();return}
  const ed=e.target.closest("[data-fedit]");if(ed){fs=+ed.dataset.fedit;fEdit=true;const k=FQ[fs].k;fOld=[k,Array.isArray(fa[k])?[...fa[k]]:fa[k]];renderFinder();return}
  const sw=e.target.closest("[data-fswap]");if(sw){fSwap[sw.dataset.fswap]=(fSwap[sw.dataset.fswap]||0)+1;renderFinder();return}
  const qk=e.target.closest("[data-fquick]");if(qk){const k=qk.dataset.fquick,tog=(L,v)=>{const i=L.indexOf(v);i>=0?L.splice(i,1):L.push(v)};
    if(k==="billigare"){if(fa.budget==="150"){toast("Det här är redan den lägsta prisnivån");return}fa.budget=fa.budget==="9999"||fa.budget==="0"?"300":"150"}
    if(k==="lyx"){if(!fa.styles.includes("lyx")&&fa.styles.length>=3)fa.styles.pop();tog(fa.styles,"lyx")}if(k==="disk")tog(fa.must,"diskmaskin");
    if(k==="farg"){tog(fa.must,"fargat");fa.must=fa.must.filter(m=>m!=="klart")}
    fSwap={};renderFinder();return}
  if(e.target.closest("#fRestart")){if(history.state&&history.state.g!=null)history.replaceState({g:0},"",location.href);fs=0;fEdit=false;fa.drinks=[];fa.occ=[];fa.styles=[];fa.must=[];delete fa.budget;delete fa.count;fSwap={};renderFinder();return}
  if(e.target.closest("#fSave")){saveOnce({type:"guide",title:"Glasguiden: "+finderSummary(S.finder),data:{ids:finderRes.map(r=>r.p.id),count:+fa.count}},"Sparat i Mitt glasskåp");return}
  if(e.target.closest("#fShare")){copy(`Mitt glasskåp från SKÅL & CO (${finderSummary(S.finder)}):\n`+finderRes.map(r=>`${r.p.name}, ${kr(per(r.p))} per glas`).join("\n")+`\n${urlFor("glasguiden")}`,"Förslagen är kopierade. Klistra in dem var du vill.");return}
  if(e.target.closest("#fAll")){const out=finderRes.filter(r=>!inStock(r.p));finderRes.filter(r=>inStock(r.p)).forEach(r=>addCart(r.p.id,Math.ceil(+fa.count/r.p.pack),true));toast(out.length?`Setet ligger i varukorgen, utom ${qn(out.map(r=>r.p.name).join(" och "))} som är slut just nu`:"Hela setet ligger i varukorgen")}
});

/* Spara i Mitt glasskåp utan dubbletter: samma sak igen flyttas bara överst */
function saveOnce(o,msg){const k=JSON.stringify(o.data),i=S.saved.findIndex(x=>x.type===o.type&&x.title===o.title&&JSON.stringify(x.data)===k);
  if(i>=0){S.saved.unshift(S.saved.splice(i,1)[0]);save();toast("Finns redan i Mitt glasskåp");return false}
  S.saved.unshift({...o,ts:Date.now()});save();nudgeLogin("sparat");toast(msg);return true}

/* ---------- Glas-swipe ---------- */
const MOOD=[
 {mood:"m-middag",title:"Långa middagar",sub:"Levande ljus och kristall",t:{"s:klassisk":1,"s:lyx":.6,"d:vin":1}},
 {mood:"m-nordisk",title:"Ren nordisk form",sub:"Enkla linjer, klart glas",t:{"s:skandinavisk":1,"s:modern":.8,"c:klar":.6}},
 {mood:"m-bar",title:"Hemmabaren",sub:"Whisky och mörkt trä",t:{"d:whisky":1,"d:cocktail":.6,"t:high":.5}},
 {mood:"m-morgon",title:"Lugna morgnar",sub:"Kaffe i solen",t:{"d:kaffe":1,"s:skandinavisk":.5,"t:low":.5}},
 {mood:"m-present",title:"Presenten som imponerar",sub:"Silkespapper och tung ask",t:{"s:lyx":1,"t:high":1}},
 {mood:"m-1920",title:"1920-talets fest",sub:"Champagneskål och jazz",t:{"s:vintage":1,"d:champagne":1}}
];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
/* Varje runda blandas: tio glas ur sortimentet och de sex stämningsbilderna, varannan gång */
const SWDECK=[];
function buildDeck(){SWDECK.length=0;const ps=shuffle(P.filter(p=>p.cat!=="karaff")).slice(0,10),ms=shuffle(MOOD);ps.forEach((p,i)=>{SWDECK.push({p});if(ms[i])SWDECK.push(ms[i])})}
buildDeck();
/* Det här eller det där: upp till sju par, två glas med olika stil eller form i varje */
let swRoundK="stil",DUEL=[];
function buildDuel(){const ps=shuffle(P.filter(p=>p.cat!=="karaff"));DUEL=[];
  while(ps.length>1&&DUEL.length<7){const a=ps.shift();let k=ps.findIndex(b=>b.style[0]!==a.style[0]||b.shape!==a.shape);if(k<0)k=0;DUEL.push([a,ps.splice(k,1)[0]])}}
let swI=0,swW={},swLog=[];
const swLen=()=>swRoundK==="duell"?DUEL.length:SWDECK.length;
const buzz=()=>{if(!reduce&&navigator.vibrate&&matchMedia("(pointer:coarse)").matches)try{navigator.vibrate(8)}catch(e){}};
/* Baksidan av ett kort: bara det som står i produktdatan */
function swBack(p){return `<div class="sback" aria-hidden="true"><span class="mono">Om glaset</span><b>${esc(p.name)}</b>${p.why?`<p>${esc(p.why)}</p>`:""}<dl><div><dt>Passar till</dt><dd>${esc(listJoin(drinkList(p)))}</dd></div><div><dt>Mått</dt><dd>${cl(p.vol)} · ${cm(p.h)} hög</dd></div><div><dt>Diskmaskin</dt><dd>${esc(dishTxt(p))}</dd></div><div><dt>Pris</dt><dd>${kr(per(p))} per glas · ${p.pack} i förpackningen</dd></div></dl><small>Tryck igen för att vända tillbaka</small></div>`}
function swFlip(){const el=$('.scard[data-top="true"]');if(!el||!$(".sback",el))return;const on=el.classList.toggle("flip");$(".sback",el).setAttribute("aria-hidden",String(!on));
  const n=$("#swSay");if(n)n.textContent=on?$(".sback",el).innerText.replace(/Tryck igen.*$/,""):""}
const PROFNAME={skandinavisk:["Nordiskt ljus","enkel nordisk form"],klassisk:["Klassisk kristall","tidlös kristall"],modern:["Ren modern","moderna linjer"],fargstark:["Färgglad vardag","glas med färg"],vintage:["Vintagesalongen","vintage och 1920-tal"],lyx:["Kvällslyx","lyx och tyngd"],rustik:["Rustik värme","hantverk och struktur"]};
function tagsOf(c){if(c.t)return c.t;const p=c.p,t={};p.style.forEach(s=>t["s:"+s]=1);p.drinks.forEach(d=>t["d:"+d]=.8);t["t:"+tier(p)]=.7;t[p.props.includes("fargat")?"c:farg":"c:klar"]=.6;return t}
function renderDeck(){
  const grp=swMode==="group"&&G&&G.deck,D=grp?G.deck:SWDECK,i=grp?G.i:swI;
  const deck=$("#deck");deck.classList.remove("fin");
  $("#swRound").hidden=swMode==="group";$$("[data-swround]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.swround===swRoundK)));
  const duel=!grp&&swRoundK==="duell";deck.classList.toggle("duel-on",duel);$("#sbtns").hidden=duel;$$(".kbd-hint,.touch-hint").forEach(h=>h.classList.toggle("duel-hide",duel));
  if(duel){renderDuel();return}$("#sprog").style.width=(i/Math.max(1,D.length)*100)+"%";
  if(i>=D.length){grp?gDone():finishSwipe();return}
  const show=D.slice(i,i+3).reverse();
  deck.innerHTML=show.map((c,k)=>{const top=k===show.length-1,depth=show.length-1-k;const src=c.p?img(c.p):"assets/"+c.mood+"-800.webp";
    return `<div class="scard" data-top="${top}" style="transform:translateY(${depth*12}px) scale(${1-depth*.04});z-index:${k}" ${top?`tabindex="0" aria-label="${esc(c.p?c.p.name+". Tryck Enter för att vända kortet.":c.title)}"`:"aria-hidden=\"true\""}><img src="${src}" alt=""><span class="stamp yes">GILLAR</span><span class="stamp no">NEJ</span><span class="stamp save">${c.p?"SPARA":"GILLAR"}</span>${c.p&&top?`<span class="sflip" aria-hidden="true">Vänd</span>`:""}<div class="t"><b>${esc(c.p?c.p.name:c.title)}</b><span>${esc(c.p?c.p.mat+" · "+kr(per(c.p))+" per glas":c.sub)}</span></div>${c.p&&top?swBack(c.p):""}</div>`}).join("");
  const el=$('.scard[data-top="true"]',deck);if(el)bindDrag(el);
  /* En stämningsbild går inte att spara som favorit. Då vilar knappen, och uppåt räknas som gillar */
  const sv=$('#sbtns [data-sw="save"]');if(sv)sv.disabled=!D[i].p;
  grp?renderGroupPanel():renderProfile(false);
}
function bindDrag(el){
  let sx=0,sy=0,dx=0,dy=0,on=false;
  const st=s=>$(".stamp."+s,el);
  el.addEventListener("pointerdown",e=>{on=true;sx=e.clientX;sy=e.clientY;el.setPointerCapture(e.pointerId);el.style.transition="none"});
  el.addEventListener("pointermove",e=>{if(!on)return;dx=e.clientX-sx;dy=e.clientY-sy;el.style.transform=`translate(${dx}px,${dy}px) rotate(${dx/18}deg)`;st("yes").style.opacity=Math.max(0,dx/110);st("no").style.opacity=Math.max(0,-dx/110);st("save").style.opacity=Math.max(0,-dy/110)*(Math.abs(dx)<60?1:0)});
  const end=()=>{if(!on)return;on=false;el.style.transition="";
    if(dx>110)swipe("yes");else if(dx<-110)swipe("no");else if(dy<-110)swipe("save");
    else{el.style.transform="";$$(".stamp",el).forEach(s=>s.style.opacity=0);if(Math.abs(dx)<6&&Math.abs(dy)<6)swFlip()}dx=dy=0};
  el.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")){e.preventDefault();swFlip()}});
  el.addEventListener("pointerup",end);el.addEventListener("pointercancel",end);
}
function flyCard(kind){const el=$('.scard[data-top="true"]');
  if(el){const x=kind==="yes"?600:kind==="no"?-600:0,y=kind==="save"?-700:40;el.style.transform=`translate(${x}px,${y}px) rotate(${x/20}deg)`;el.style.opacity=0;}}
const swK=kind=>kind==="yes"?1:kind==="save"?1.5:-.6;
let swBusy=false;
/* Ett svep i taget: nästa räknas först när kortet har flugit iväg */
function swNext(){swBusy=true;setTimeout(()=>{swBusy=false;renderDeck()},reduce?0:260)}
function swipe(kind){
  if(swBusy)return;
  if(swMode==="group"){if(G&&G.deck)gSwipe(kind);return}
  if(kind==="undo"){if(!swLog.length)return;const l=swLog.pop();swI--;const t=tagsOf(SWDECK[swI]);for(const key in t)swW[key]-=t[key]*swK(l.kind);
    if(l.fav){S.favs=S.favs.filter(x=>x!==l.id);save(true);refreshHearts()}renderDeck();return}
  const c=SWDECK[swI];if(!c)return;
  if(kind==="save"&&!c.p)kind="yes";
  flyCard(kind);buzz();
  const k=swK(kind),t=tagsOf(c);
  for(const key in t)swW[key]=(swW[key]||0)+t[key]*k;
  const fav=kind==="save"&&!!c.p&&!isFav(c.p.id);
  swLog.push({kind,id:c.p?c.p.id:c.mood,fav});
  if(fav){S.favs.unshift(c.p.id);save(true);refreshHearts()}
  swI++;swNext();
}
$("#sbtns").addEventListener("click",e=>{const b=e.target.closest("[data-sw]");if(b)swipe(b.dataset.sw)});
document.addEventListener("keydown",e=>{if(curView!=="upptack"||e.altKey||e.ctrlKey||e.metaKey||document.querySelector(".modal.open,.drawer.open,.search.open,.mmenu.open,.conc.open,.lb.open")||/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))return;
  if(swMode!=="group"&&swRoundK==="duell"){const m={ArrowLeft:"0",ArrowRight:"1",ArrowDown:"skip",Backspace:"undo"}[e.key];if(m){e.preventDefault();duelPick(m)}return}
  if(e.key==="ArrowRight"){e.preventDefault();swipe("yes")}else if(e.key==="ArrowLeft"){e.preventDefault();swipe("no")}else if(e.key==="ArrowUp"){e.preventDefault();swipe("save")}else if(e.key==="Backspace"){e.preventDefault();swipe("undo")}});
/* Duellen: välj det glas du helst ställer fram. Valet räknas som gillar, det andra lite som nej */
function renderDuel(){
  const deck=$("#deck");$("#sprog").style.width=(swI/Math.max(1,DUEL.length)*100)+"%";
  if(swI>=DUEL.length){finishSwipe();return}
  const pair=DUEL[swI];
  deck.innerHTML=`<p class="duel-q">Vilket ställer du helst fram?</p><div class="duel">${pair.map((p,k)=>`<button type="button" class="dcard" data-duel="${k}" aria-label="${esc(p.name)}, ${esc(p.mat)}, ${kr(per(p))} per glas"><img src="${img(p)}" alt=""><span class="dkey" aria-hidden="true">${k?"→":"←"}</span><span class="t"><b>${esc(p.name)}</b><span>${esc(p.mat)} · ${kr(per(p))} per glas</span></span></button>`).join(`<span class="dvs" aria-hidden="true">eller</span>`)}</div>
    <div class="duel-bar"><button type="button" class="small-btn" data-duel="undo" ${swLog.length?"":"disabled"}>Ångra</button><span class="mono">${swI+1} av ${DUEL.length}</span><button type="button" class="small-btn" data-duel="skip">Vet inte</button></div>`;
  renderProfile(false);
}
let duBusy=false;
function duelPick(m){
  if(duBusy)return;
  if(m==="undo"){if(!swLog.length)return;const l=swLog.pop();swI--;if(l.pair){const [a,b]=DUEL[swI],t=tagsOf({p:l.pick===a.id?a:b}),o=tagsOf({p:l.pick===a.id?b:a});for(const k in t)swW[k]-=t[k];for(const k in o)swW[k]+=o[k]*.4}renderDeck();return}
  const pair=DUEL[swI];if(!pair)return;
  if(m==="skip"){swLog.push({kind:"skip",id:"",pair:false});swI++;renderDeck();return}
  const win=pair[+m],lose=pair[1-m],t=tagsOf({p:win}),o=tagsOf({p:lose});
  for(const k in t)swW[k]=(swW[k]||0)+t[k];for(const k in o)swW[k]=(swW[k]||0)-o[k]*.4;
  swLog.push({kind:"yes",id:win.id,pick:win.id,pair:true});buzz();
  const el=$(`.dcard[data-duel="${m}"]`);if(el&&!reduce){el.classList.add("won");duBusy=true;setTimeout(()=>{duBusy=false;swI++;renderDeck()},320)}else{swI++;renderDeck()}
}
$("#deck").addEventListener("click",e=>{const b=e.target.closest("[data-duel]");if(b)duelPick(b.dataset.duel)});
/* Välj runda: Din stil (svep) eller Det här eller det där (duell). Varje start blandar om */
function swStart(k){swRoundK=k||swRoundK;swI=0;swW={};swLog=[];if(swRoundK==="duell")buildDuel();else buildDeck();track("tool_use",{tool:"glas-swipe",round:swRoundK});renderDeck()}
document.addEventListener("click",e=>{const b=e.target.closest("[data-swround]");if(!b)return;if(b.dataset.swround===swRoundK&&swI===0)return;swStart(b.dataset.swround)});
const swLiked=()=>[...new Set(swLog.filter(l=>(l.kind==="yes"||l.kind==="save")&&byId[l.id]).map(l=>l.id))].map(id=>byId[id]);
/* Har man bara svept nej finns ingen stil att sätta namn på */
const hasStyle=w=>Object.keys(STYLEN).some(s=>(w["s:"+s]||0)>0);
function buildProfile(w){
  const styles=Object.keys(STYLEN).filter(s=>(w["s:"+s]||0)>0).sort((a,b)=>w["s:"+b]-w["s:"+a]);
  const drinks=Object.keys(DRINKN).filter(d=>(w["d:"+d]||0)>0).sort((a,b)=>w["d:"+b]-w["d:"+a]);
  const top=styles[0]||"skandinavisk";
  const summary=[styles.slice(0,2).map(s=>PROFNAME[s][1]).join(" och "),drinks.length?"gärna "+drinks.slice(0,2).map(d=>DRINKN[d].toLowerCase()).join(" och "):""].filter(Boolean).join(", ");
  return {name:PROFNAME[top][0],summary:summary||"öppen för det mesta",w:{...w},ts:Date.now()};
}
function renderProfile(done){
  if(done&&!hasStyle(swW)){
    $("#profile").innerHTML=`<span class="mono">Din stil</span><h2 class="pc-h">Ingen tydlig stil än.</h2><p class="lead" style="font-size:17px">Inget glas stack ut den här gången. Prova en runda till, eller börja med vad du ska dricka i Glasguiden.</p><div class="pdp-actions"><button class="btn btn-primary" id="swAgain">Igen med nya glas</button><a class="btn btn-ghost" href="glasguiden/">Glasguiden</a></div>`;
    $("#swAgain").addEventListener("click",()=>swStart());return}
  const w=swW,keys=Object.keys(w).filter(k=>k.startsWith("s:")||k.startsWith("d:")).filter(k=>w[k]>0).sort((a,b)=>w[b]-w[a]).slice(0,4);
  const max=Math.max(1,...keys.map(k=>w[k]));
  const label=k=>k.startsWith("s:")?STYLEN[k.slice(2)]:DRINKN[k.slice(2)];
  const prof=done?buildProfile(w):null;
  const liked=done?swLiked():[],neg=done?Object.keys(STYLEN).filter(st=>(w["s:"+st]||0)<0).sort((a,b)=>w["s:"+a]-w["s:"+b])[0]:null,other=swRoundK==="duell"?["stil","Svep en runda"]:["duell","Prova Det här eller det där"];
  $("#profile").innerHTML=done?`<span class="mono">Din stil</span><h2 class="pc-h">${esc(prof.name)}</h2><p class="lead" style="font-size:17px">Du gillar ${esc(prof.summary)}.</p><div class="bars">${keys.map(k=>`<div>${esc(label(k))}<i style="--w:${Math.round(w[k]/max*100)}%"></i></div>`).join("")}</div>${neg?`<p class="note sw-neg">Minst lockar: ${esc(PROFNAME[neg][1])}.</p>`:""}${liked.length?`<span class="mono">Glasen du gillade</span><div class="sw-liked">${liked.slice(0,8).map(p=>`<a href="glas/${p.id}/" data-open="${p.id}" title="${esc(p.name)}"><img src="${img(p,true)}" data-pimg="${p.id}" alt="${esc(p.name)}"></a>`).join("")}</div>${liked.length>1?`<p style="margin:0 0 18px"><button class="small-btn" id="swCmp">Jämför ${Math.min(liked.length,MAXCMP)} av dem</button></p>`:""}`:""}<span class="mono">Tre glas för dig</span><div class="gk-list">${recommend(3).map(r=>`<a class="gk-item" href="glas/${r.p.id}/" data-open="${r.p.id}"><img src="${img(r.p,true)}" data-pimg="${r.p.id}" alt=""><div><b>${esc(r.p.name)}</b><small>${esc(r.why||r.p.why)}</small></div><span>${kr(r.p.price)}</span></a>`).join("")}</div><div class="pdp-actions" style="margin-top:16px"><button class="small-btn" id="swShare">${navigator.share?"Dela min stil":"Kopiera min stil"}</button><button class="small-btn" id="swAgain">Igen, med nya glas</button><button class="small-btn" data-swround="${other[0]}">${other[1]}</button><a class="small-btn" href="glasskap/">Mitt glasskåp</a></div>`
  :!swI&&S.profile&&S.profile.name?`<span class="mono">Din stil</span><h2 class="pc-h">${esc(S.profile.name)}</h2><p class="lead" style="font-size:17px">Du gillar ${esc(S.profile.summary||"")}.</p><p class="note">Swipea igen för att uppdatera din stil. Glasguiden och förslagen på sajten använder den.</p>`
  :`<span class="mono">Din smak hittills</span><h2 class="pc-h">${swI>=3&&hasStyle(w)?"Just nu: "+esc(buildProfile(w).name):swI?"Vi lär oss.":swRoundK==="duell"?"Välj ett av två.":"Börja swipea."}</h2>${keys.length?`<div class="bars">${keys.map(k=>`<div>${esc(label(k))}<i style="--w:${Math.round(w[k]/max*100)}%"></i></div>`).join("")}</div>`:`<p class="note">${swRoundK==="duell"?`Två glas i taget. Välj det du helst ställer fram. Efter ${DUEL.length} par`:`Varje bild säger något om din stil. Efter ${SWDECK.length} bilder`} får du ett namn på din stil och tre glas som passar. Tryck på ett glas för att vända det och läsa mer.</p>`}<p class="note">${swI} av ${swLen()} ${swRoundK==="duell"?"par":"bilder"}</p>`;
  if(done){
    $("#swAgain").addEventListener("click",()=>swStart());
    const txt=`Min glasstil hos SKÅL & CO: ${prof.name}. Jag gillar ${prof.summary}.`;
    $("#swShare").addEventListener("click",async()=>{if(navigator.share){try{await navigator.share({title:"Min glasstil",text:txt,url:location.origin+location.pathname});track("share",{method:"dela"})}catch(e){}}else copy(txt,"Din stil är kopierad")});
    const cb=$("#swCmp");if(cb)cb.addEventListener("click",()=>{cmpSet.clear();$$("[data-cmp]").forEach(x=>x.checked=false);liked.slice(0,MAXCMP).forEach(p=>cmpSet.add(p.id));$$("[data-cmp]").forEach(x=>x.checked=cmpSet.has(x.dataset.cmp));cmpBar();openMatch()});
  }
}
function finishSwipe(){
  $("#deck").classList.add("fin");
  $("#deck").innerHTML=`<div class="scard" style="cursor:default;display:grid;place-items:center;text-align:center;padding:30px"><div class="t" style="position:relative;inset:auto"><b>Klart!</b><span>${!hasStyle(swW)?"Vi hittade ingen tydlig stil.":authOn()&&!AUTH.user?"Logga in för att spara din stil på kontot.":"Din stil är sparad i Mitt glasskåp."}</span></div></div>`;
  if(!hasStyle(swW)){track("tool_complete",{tool:"glas-swipe",style:"ingen"});renderProfile(true);return}
  S.profile=buildProfile(swW);track("tool_complete",{tool:"glas-swipe",style:buildProfile(swW).name});S.saved=S.saved.filter(x=>x.type!=="swipe");S.saved.unshift({type:"swipe",title:"Glas-swipe: "+S.profile.name,data:{log:swLog.slice(-20)},ts:Date.now()});save();nudgeLogin("stil");
  renderProfile(true);
}
async function copy(text,msg){track("share",{method:"kopiera"});try{await navigator.clipboard.writeText(text);toast(msg||"Kopierat")}catch(e){toast("Kunde inte kopiera här. Markera texten och kopiera själv.")}}

/* ---------- Glasen i skala (i Jämför) ---------- */
/* Handen ritas i en ruta på 85 x 190, alltså millimeter, och skalas som glasen */
const HAND="M26 190C26 176 22 166 16 154C8 140 3 122 1 104C0 95 9 92 12 100C15 110 18 117 24 121L20 25C20 15 32 15 33 24L37 86L38 9C38 -1 50 -1 50 9L51 86L54 19C55 9 67 10 66 20L64 90L69 45C71 36 82 38 80 47L76 102C76 130 71 150 65 164C62 172 62 182 62 190";
const REFS=[["hand","Hand",8.5,19],["flaska","Vinflaska",7.5,30],["mobil","Mobil",7,15]];
/* Långa namn delas på två rader, så att glasen kan stå tätare */
function wallName(n){const w=String(n).split(" ");if(w.length<2||n.length<=11)return [n];const k=Math.ceil(w.length/2);return [w.slice(0,k).join(" "),w.slice(k).join(" ")]}
function scaleSvg(L,refKey,shelf){
  const ref=REFS.find(r=>r[0]===refKey);
  const base=420, ppc=360/36, small=matchMedia("(max-width:640px)").matches;
  const items=[...(ref?[{ref}]:[]),...L];
  /* Varje glas får plats för sitt namn, så att texten kan vara läsbar utan att krocka */
  let x=56;
  const pos=items.map(it=>{const w=(it.ref?it.ref[2]:it.d)*ppc,slot=Math.max(w+34,(it.ref?12:Math.max(...wallName(it.name).map(t=>t.length)))*8.3+18);const cx=x+slot/2;x+=slot;return {it,cx,w,slot}});
  const W=Math.max(360,x+24),top=Math.max(0,base-(Math.max(shelf,...items.map(it=>it.ref?it.ref[3]:it.h))+3)*ppc);
  const col=getComputedStyle(root).getPropertyValue("--ink").trim(),mut=getComputedStyle(root).getPropertyValue("--muted").trim(),acc=getComputedStyle(root).getPropertyValue("--accent").trim();
  let svg=`<svg viewBox="0 ${top} ${W} ${496-top}" style="width:${Math.round(W*(small?.7:1))}px" role="img" aria-label="Glasen i skala"><line x1="20" y1="${base}" x2="${W-20}" y2="${base}" stroke="${mut}" stroke-width="1"/>`;
  for(let c=0;c<=35;c+=5)if(base-c*ppc>top+6)svg+=`<g opacity=".5"><line x1="20" y1="${base-c*ppc}" x2="34" y2="${base-c*ppc}" stroke="${mut}"/><text x="38" y="${base-c*ppc+4}" font-family="IBM Plex Mono,monospace" font-size="12" fill="${mut}">${c}</text></g>`;
  svg+=`<line x1="20" y1="${base-shelf*ppc}" x2="${W-20}" y2="${base-shelf*ppc}" stroke="${acc}" stroke-dasharray="6 6"/><text x="${W-24}" y="${base-shelf*ppc-8}" text-anchor="end" font-family="IBM Plex Mono,monospace" font-size="12" letter-spacing="1" fill="${acc}">HYLLA ${shelf} CM</text>`;
  pos.forEach(({it,cx,w,slot})=>{
    if(it.ref){const [,name,rw,rh]=it.ref,h=rh*ppc;
      const shape=it.ref[0]==="flaska"?`<path d="M${cx-rw*ppc/2} ${base} L${cx-rw*ppc/2} ${base-h*.62} Q${cx-rw*ppc/2} ${base-h*.72} ${cx-rw*ppc*.18} ${base-h*.78} L${cx-rw*ppc*.18} ${base-h} L${cx+rw*ppc*.18} ${base-h} L${cx+rw*ppc*.18} ${base-h*.78} Q${cx+rw*ppc/2} ${base-h*.72} ${cx+rw*ppc/2} ${base-h*.62} L${cx+rw*ppc/2} ${base} Z"/>`:it.ref[0]==="hand"?`<path d="${HAND}" transform="translate(${cx-rw*ppc/2} ${base-h}) scale(${rw*ppc/85} ${h/190})" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"/>`:`<rect x="${cx-rw*ppc/2}" y="${base-h}" width="${rw*ppc}" height="${h}" rx="10"/><line x1="${cx-9}" y1="${base-h+9}" x2="${cx+9}" y2="${base-h+9}"/>`;
      svg+=`<g fill="none" stroke="${mut}" stroke-width="1.4" opacity=".8">${shape}</g><text x="${cx}" y="${base+22}" text-anchor="middle" font-family="IBM Plex Mono,monospace" font-size="12" letter-spacing="1" fill="${mut}">${esc(name.toUpperCase())} ${rh} CM</text>`;
      return}
    const p=it,tall=p.h>shelf;
    svg+=`<g><g transform="${placeSil(p.shape,cx,base,p.d*ppc,p.h*ppc)}"><path d="${SH[p.shape]||SH.tumbler}" fill="none" stroke="${tall?"#d0475a":col}" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" stroke-width="2"/></g><text x="${cx}" y="${base+22}" text-anchor="middle" font-family="Hanken Grotesk,sans-serif" font-size="${small?16:15}" fill="${col}">${wallName(p.name).map((t,i)=>`<tspan x="${cx}" dy="${i?17:0}">${esc(t)}</tspan>`).join(" ")}</text> <text x="${cx}" y="${base+59}" text-anchor="middle" font-family="IBM Plex Mono,monospace" font-size="12" fill="${tall?"#d0475a":mut}">${esc(cm(p.h))}${tall?" · FÖR HÖG":""}</text></g>`;
  });
  return svg+"</svg>";
}

/* ---------- Dukningsstudion 2.0 ---------- */
const STY={skandinavisk:["Skandinavisk","#e9e1d4","#d9cdb9","#b48a5a","#2b2622",null],lyx:["Modern lyx","#191512","#2a221d","#0c0b0a","#e9dcc4","rgba(196,154,94,.18)"],naturlig:["Naturlig","#e6dfd0","#d6ccb8","#a88b62","#3d3a2c","rgba(109,113,86,.18)"],klassisk:["Klassisk","#f6f2ea","#ebe4d8","#fbf8f2","#3a332d",null],minimal:["Minimalistisk","#dcdad6","#cfccc7","#9a9894","#222222",null],fargstark:["Färgstark","#f1e7d6","#e5d6bd","#d8b98a","#2f5a3c","rgba(80,140,90,.28)"],vintage:["Vintage","#2b2118","#3a2c20","#4a3423","#d9a55a","rgba(217,165,90,.22)"]};
const ROLES=[["vatten","Vattenglas",["bolja","boljahigh"]],["vin","Vinglas",["bourgogne","vitvin"]],["bubbel","Bubbel",["perla","coupe","vitvin"]],["drink","Drink",["nora","coupe","boljahigh"]],["ol","Öl",["humle"]],["avec","Avec",["whisky"]],["dessert","Dessert",["svala"]],["karaff","Karaff",["karaff"]],["kaffe","Kaffe",["svavar","kaffe","anga"]]];
const TABLES={stil:["Stilens bord",null],ek:["Ek","#6b4a2f"],marmor:["Marmor","#e6e1d8"],linne:["Linneduk","#d8d0bf"],kol:["Kolsvart","#161311"]};
const SEASONS={middag:["Middag",{style:"lyx",guests:6,on:["vatten","vin","bubbel","karaff"]}],julbord:["Julbord",{style:"lyx",guests:12,on:["vatten","vin","bubbel","karaff","avec"]}],nyar:["Nyår",{style:"vintage",guests:8,on:["vatten","bubbel","drink"]}],midsommar:["Midsommar",{style:"fargstark",guests:10,on:["vatten","bubbel","avec"]}],krafta:["Kräftskiva",{style:"naturlig",guests:10,on:["vatten","ol","avec"]}],brollop:["Bröllop",{style:"klassisk",guests:12,on:["vatten","vin","bubbel","karaff","dessert","kaffe"]}]};
const T={season:"middag",style:"lyx",guests:6,on:new Set(SEASONS.middag[1].on),pick:{},view:"side",why:"",table:"stil"};
/* Rollens val: först glasen ovan, sedan alla andra glas som är gjorda för samma sak. En roll utan glas försvinner */
ROLES.forEach(r=>{const own=[...P].filter(p=>ROLEOF[p.cat]===r[0]).sort((a,b)=>(b.pop||0)-(a.pop||0)).map(p=>p.id);r[2]=[...new Set([...r[2].map(id=>(slot(id)||{}).id).filter(Boolean),...own])]});
ROLES.splice(0,ROLES.length,...ROLES.filter(r=>r[2].length));
ROLES.forEach(r=>T.pick[r[0]]=r[2][0]);
/* Ett glas som inte finns kvar byts mot rollens första, och ett glas från en annan roll får en rad i menyn */
function fixPicks(){ROLES.forEach(r=>{const id=T.pick[r[0]];if(!byId[id]){T.pick[r[0]]=r[2][0];return}
  if(!r[2].includes(id)){r[2].push(id);$(`[data-tp="${r[0]}"]`)?.add(new Option(r[1]+": "+byId[id].name,id))}});
  $$("[data-tp] option").forEach(o=>{const r=ROLES.find(x=>x[0]===o.parentNode.dataset.tp),p=byId[o.value],s=r[1]+": "+p.name+(inStock(p)?"":" (slut)");if(o.dataset.s!==s){o.dataset.s=s;o.textContent=s}})}
$("#tSeason").innerHTML=Object.entries(SEASONS).map(([k,v])=>`<button class="chip" data-tse="${k}">${v[0]}</button>`).join("");
$("#tStyle").innerHTML=Object.entries(STY).map(([k,v])=>`<button class="chip" data-ts="${k}">${v[0]}</button>`).join("");
$("#tTable").innerHTML=Object.entries(TABLES).map(([k,v])=>`<button class="chip" data-tt="${k}">${v[0]}</button>`).join("");
$("#tTable").addEventListener("click",e=>{const b=e.target.closest("[data-tt]");if(b){T.table=b.dataset.tt;renderTable()}});
$("#tRoles").innerHTML=ROLES.map(r=>`<div class="role"><input type="checkbox" data-tr="${r[0]}" id="tr-${r[0]}" aria-label="${r[1]}"><select data-tp="${r[0]}" aria-label="Glas för ${r[1].toLowerCase()}">${r[2].map(id=>`<option value="${id}">${r[1]}: ${esc(byId[id].name)}</option>`).join("")}</select></div>`).join("");
function applySeason(k){const s=SEASONS[k];if(!s)return;T.season=k;T.style=s[1].style;T.guests=s[1].guests;T.table="stil";T.on=new Set(s[1].on);T.why="";renderTable()}
$("#tSeason").addEventListener("click",e=>{const b=e.target.closest("[data-tse]");if(b)applySeason(b.dataset.tse)});
$("#tStyle").addEventListener("click",e=>{const b=e.target.closest("[data-ts]");if(b){T.style=b.dataset.ts;renderTable()}});
$("#tRoles").addEventListener("change",e=>{const c=e.target.closest("[data-tr]");if(c){c.checked?T.on.add(c.dataset.tr):T.on.delete(c.dataset.tr);renderTable()}const s=e.target.closest("[data-tp]");if(s){T.pick[s.dataset.tp]=s.value;T.on.add(s.dataset.tp);renderTable()}});
$("#tView").addEventListener("click",e=>{const b=e.target.closest("[data-tv]");if(b){T.view=b.dataset.tv;if(T3){$$("[data-tv]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));T3.view(T.view)}else renderTable()}});
$("#gMinus").addEventListener("click",()=>{T.guests=Math.max(2,T.guests-1);renderTable()});
$("#gPlus").addEventListener("click",()=>{T.guests=Math.min(12,T.guests+1);renderTable()});
function tableOrder(){return ROLES.filter(r=>T.on.has(r[0])).map(r=>{const p=byId[T.pick[r[0]]];const need=r[0]==="karaff"?Math.ceil(T.guests/6):T.guests;return {role:r,p,packs:Math.ceil(need/p.pack),need}})}
/* Det som faktiskt ska köpas: samma glas i två roller räknas ihop */
function tableBuy(){const m=new Map();tableOrder().forEach(x=>{const o=m.get(x.p.id);if(o)o.need+=x.need;else m.set(x.p.id,{p:x.p,need:x.need})});return [...m.values()].map(x=>({...x,packs:Math.ceil(x.need/x.p.pack)}))}
function renderTable(){
  fixPicks();
  $$("[data-tse]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.tse===T.season)));
  $$("[data-ts]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.ts===T.style)));
  $$("[data-tt]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.tt===T.table)));
  $$("[data-tr]").forEach(c=>c.checked=T.on.has(c.dataset.tr));
  $$("[data-tp]").forEach(s=>s.value=T.pick[s.dataset.tp]);
  $$("[data-tv]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.tv===T.view)));
  $("#gNum").textContent=T.guests;
  const s=[...STY[T.style]];if(TABLES[T.table][1])s[3]=TABLES[T.table][1];const items=tableOrder();
  $("#scene").style.background=`linear-gradient(180deg,${s[1]},${s[2]})`;
  /* Bordet i 3D (042-3d.js). Tills den är hämtad, eller om den inte går att visa, ritas teckningen */
  if(!table3d()){$("#tableSvg").innerHTML=T.view!=="top"?sideSvg(s,items):topSvg(s,items);
    $("#tableSvg").setAttribute("viewBox",T.view!=="top"?"0 0 1000 420":"0 0 1000 560")}
  const all=tableBuy(),buy=all.filter(x=>inStock(x.p)),out=all.filter(x=>!inStock(x.p)),total=buy.reduce((a,x)=>a+x.packs*x.p.price,0);
  $("#tTotal").textContent=items.length?kr(total):"Välj vad som ska stå på bordet";
  $("#tDetail").textContent=[...buy.map(x=>`${x.packs} × ${x.p.name}`),...out.map(x=>`${qn(x.p.name)} är slut just nu`)].join(" · ");
  ["tAdd","tSave","tCopy","tShare"].forEach(id=>{const b=$("#"+id);if(b)b.disabled=!items.length});if(!buy.length)$("#tAdd").disabled=true;
  $("#tWhy").textContent=T.why;
}
function sideSvg(s,items){
  const glasses=items.filter(x=>!["karaff","kaffe","dessert"].includes(x.role[0])), side=items.filter(x=>["karaff","kaffe","dessert"].includes(x.role[0]));
  const plate=`<ellipse cx="0" cy="372" rx="70" ry="12" fill="${s[4]}" opacity=".08"/><ellipse cx="0" cy="368" rx="54" ry="8" fill="none" stroke="${s[4]}" stroke-opacity=".5" stroke-width="1.4"/>`;
  const glassG=(sh,cx,sc,i)=>`<g transform="translate(${cx-100*sc},${362-284*sc}) scale(${sc})"><g style="opacity:0;animation:fadeup .8s ${i*.06}s var(--ease) forwards">${FILL[sh]&&sh!=="tumbler"?`<path d="${FILL[sh][0]}" fill="${FILL[sh][1]}" opacity=".85"/>`:""}${s[5]?`<path d="${SH[sh]}" fill="${s[5]}" stroke="none"/>`:""}<path d="${SH[sh]}" fill="none" stroke="${s[4]}" stroke-width="${2.2/sc}" stroke-linecap="round" stroke-linejoin="round"/></g></g>`;
  let svg=`<style>@keyframes fadeup{from{opacity:0;transform:translateY(10px)}to{opacity:1}}</style><rect x="0" y="360" width="1000" height="60" fill="${s[3]}"/><rect x="0" y="358" width="1000" height="3" fill="${s[4]}" opacity=".12"/>`;
  const show=Math.min(T.guests,3), span=760/show; let i=0;
  const scale=p=>Math.max(.42,Math.min(.82,p.h/23.5*.78));
  for(let g=0;g<show;g++){const cx=120+span*g+span/2;svg+=`<g transform="translate(${cx},0)">${plate}</g>`;
    glasses.forEach((x,j)=>{svg+=glassG(x.p.shape,cx+(j-(glasses.length-1)/2)*Math.min(58,200/glasses.length),scale(x.p),i++)});}
  let r=0;side.forEach(x=>{const k=x.role[0]==="karaff";svg+=glassG(x.p.shape,k?78:940-(r++)*62,k?.88:.45,i++)});
  if(T.guests>3)svg+=`<text x="500" y="404" text-anchor="middle" font-family="IBM Plex Mono,monospace" font-size="13" letter-spacing="2" fill="${s[4]}" opacity=".7">${T.guests} KUVERT · 3 VISAS FRÅN SIDAN</text>`;
  return svg;
}
function topSvg(s,items){
  const n=T.guests,perSide=Math.ceil(n/2),tx=110,tw=780,ty=110,th=340;
  const LIQ={vin:"#7a1f2b",champagne:"#d9b86a",whisky:"#b0702a",cocktail:"#d8d0b0",vatten:"#9fb7bd",kaffe:"#3a2416",te:"#a8742c",ol:"#c98a2a",dessert:"#e9dcc4"};
  let svg=`<rect x="${tx}" y="${ty}" width="${tw}" height="${th}" rx="26" fill="${s[3]}" stroke="${s[4]}" stroke-opacity=".25"/>`;
  const glasses=items.filter(x=>!["karaff"].includes(x.role[0]));
  for(let i=0;i<n;i++){
    const top=i<perSide,idx=top?i:i-perSide,cnt=top?perSide:n-perSide;
    const cx=tx+tw*(idx+.5)/cnt,cy=top?ty+62:ty+th-62,dir=top?1:-1;
    svg+=`<circle cx="${cx}" cy="${cy}" r="36" fill="${s[4]}" fill-opacity=".06" stroke="${s[4]}" stroke-opacity=".45" stroke-width="1.4"/><circle cx="${cx}" cy="${cy}" r="24" fill="none" stroke="${s[4]}" stroke-opacity=".25"/>`;
    svg+=`<path d="M${cx-48} ${cy-20} v40 M${cx+48} ${cy-20} v40" stroke="${s[4]}" stroke-opacity=".4" stroke-width="2" stroke-linecap="round"/>`;
    const two=glasses.length>3,cols=two?Math.ceil(glasses.length/2):glasses.length,sp=Math.min(24,(tw/cnt-18)/Math.max(1,cols));
    glasses.forEach((x,j)=>{const c=two?j>>1:j,row=two?j%2:0,r=Math.max(5,Math.min(x.p.d*1.3,sp/2-1)),gx=cx-dir*((c-(cols-1)/2)*sp+(cols<3?16:0)),gy=cy+dir*(50+row*Math.min(22,sp));
      svg+=`<circle cx="${gx}" cy="${gy}" r="${r}" fill="${LIQ[x.p.drinks[0]]||"#9fb7bd"}" fill-opacity=".55" stroke="${s[4]}" stroke-opacity=".7" stroke-width="1.2"/>`});
  }
  items.filter(x=>x.role[0]==="karaff").forEach(x=>{for(let k=0;k<x.need;k++){const cx=tx+tw*(k+.5)/x.need;svg+=`<circle cx="${cx}" cy="${ty+th/2}" r="22" fill="#7a1f2b" fill-opacity=".5" stroke="${s[4]}" stroke-opacity=".8"/>`}});
  svg+=`<text x="500" y="${ty+th+70}" text-anchor="middle" font-family="IBM Plex Mono,monospace" font-size="13" letter-spacing="2" fill="${s[4]}" opacity=".7">${n} KUVERT OVANIFRÅN</text>`;
  return svg;
}
$("#tAdd").addEventListener("click",()=>{track("tool_add_all",{tool:"dukning",guests:T.guests});const L=tableBuy(),out=L.filter(x=>!inStock(x.p));L.filter(x=>inStock(x.p)).forEach(x=>addCart(x.p.id,x.packs,true));toast(out.length?`Dukningen ligger i varukorgen, utom ${qn(out.map(x=>x.p.name).join(" och "))} som är slut just nu`:"Hela dukningen ligger i varukorgen")});
$("#tSave").addEventListener("click",()=>{if(!T.on.size)return;saveOnce({type:"dukning",title:`${SEASONS[T.season][0]} för ${T.guests}, ${STY[T.style][0].toLowerCase()}`,data:{season:T.season,style:T.style,guests:T.guests,on:[...T.on],pick:{...T.pick},table:T.table}},"Dukningen är sparad i Mitt glasskåp")});
$("#tCopy").addEventListener("click",()=>{const it=tableBuy();if(!it.length)return;const txt=`Dukning från SKÅL & CO: ${SEASONS[T.season][0]} för ${T.guests}\n`+it.map(x=>`${x.packs} × ${x.p.name} (${packTxt(x.p)}) ${kr(x.packs*x.p.price)}`).join("\n")+`\nTotalt ${kr(it.reduce((a,x)=>a+x.packs*x.p.price,0))}`;
  const pts=POINTS_ON&&!S.pointsLog.some(l=>l.why==="Delad dukning"&&Date.now()-l.ts<864e5);if(pts){addPoints(25,"Delad dukning");save(true)}
  copy(txt,pts?"Inköpslistan är kopierad. 25 skålpoäng för att du delar.":"Inköpslistan är kopierad.")});
/* Sparade och delade dukningar kan vara gamla: okända val hoppas över */
function loadDukning(d){d=d||{};T.season=SEASONS[d.season]?d.season:"middag";T.style=STY[d.style]?d.style:"lyx";T.guests=Math.min(12,Math.max(2,+d.guests||6));T.on=new Set((Array.isArray(d.on)?d.on:Object.values(d.on||{})).filter(k=>ROLES.some(r=>r[0]===k)));Object.entries(d.pick||{}).forEach(([k,id])=>{if(byId[id])T.pick[k]=id});T.table=TABLES[d.table]?d.table:"stil";T.why="";renderTable()}
$("#menuGo").addEventListener("click",async()=>{
  const q=$("#menuIn").value.trim();if(q.length<6){toast("Beskriv middagen med några ord");return}
  const note=$("#menuNote"),btn=$("#menuGo");btn.disabled=true;note.innerHTML='<i class="spin"></i>Tänker';
  let plan=null;
  const sample=await getSample();
  if(sample){try{
    const out=await sample.json(`Du hjälper en kund att duka i en svensk glasbutik. Kundens beskrivning: """${q.slice(0,500)}""". Välj roller bland ${JSON.stringify(ROLES.map(r=>r[0]))} (vatten=vattenglas, vin=vinglas, bubbel=champagne, drink=cocktail, ol=öl, avec=whisky eller avec, dessert=dessertskål, karaff=karaff, kaffe=kaffe efter maten). Välj stil bland ${JSON.stringify(Object.keys(STY))}. Svara bara med JSON: {"guests":heltal 2 till 12,"roles":[...],"style":"...","why":"en kort mening på svenska utan tankstreck"}.`,{modelTier:"quick"});
    if(out&&Array.isArray(out.roles))plan={guests:Math.min(12,Math.max(2,parseInt(out.guests)||6)),roles:out.roles.filter(r=>ROLES.some(x=>x[0]===r)),style:STY[out.style]?out.style:T.style,why:String(out.why||"").slice(0,200),ai:true};
  }catch(e){if(e&&e.code==="not_granted")aiOff=true}}
  if(!plan)plan=menuRules(q);track("tool_use",{tool:"beskriv-middagen",ai:!!plan.ai});
  T.guests=plan.guests;T.on=new Set(plan.roles.length?plan.roles:["vatten"]);T.style=plan.style;T.why=plan.why;if(plan.season)T.season=plan.season;
  renderTable();btn.disabled=false;note.textContent=plan.ai?"Förslag från Claude. Ändra det du vill.":plan.none?"Vi hittade ingen dryck i texten, så bordet har bara vattenglas. Skriv gärna vad ni ska dricka.":"Förslag utifrån dina ord. Ändra det du vill.";
});
/* Tillfället i texten sätter bordets tillfälle, och engelska översätts först */
const MSEASON=[["julbord","jul[a-zåäöé]*|christmas|xmas"],["krafta","kräft[a-zåäöé]*|crayfish"],["midsommar","midsommar[a-zåäöé]*|midsummer"],["nyar","nyår[a-zåäöé]*|new year[a-z']*"],["brollop","bröllop[a-zåäöé]*|vigsel[a-zåäöé]*"]];
function menuRules(q){
  const raw=svQuery(q).toLowerCase();
  /* "inget vin" och "utan kaffe" ska inte räknas som vin och kaffe */
  const t=" "+raw.replace(/\b(inget|ingen|inga|utan|ej|inte|no|without)\s+[a-zåäöé]+/g," ")+" ";
  const dry=/alkoholfri|utan alkohol|ingen alkohol|nykter|no alcohol/.test(raw);
  const W="[a-zåäöé]*",re1=re=>new RegExp("(^|[^a-zåäöé])(?:"+re+")(?![a-zåäöé])"),has=re=>re1(re).test(t),N=Object.keys(NUMSV).join("|");
  const num=x=>+x||NUMSV[x]||0;
  /* Alla sällskap räknas ihop: "2 vuxna och 3 barn" är fem */
  let g=0;for(const m of t.matchAll(new RegExp("(?:^|[^a-zåäöé\\d])(\\d{1,3}|"+N+")\\s*(?:st\\s)?(?:gäst|person|kuvert|vuxna|barn(?![a-zåäö])|vänner|kompisar|pers(?![a-zåäö]))","g")))g+=num(m[1]);
  if(!g){const m=t.match(new RegExp("(?:för|blir|är|vi|for)\\s+(\\d{1,3}|"+N+")(?![\\da-zåäö]|\\s*(?:rätt|sort|olika|kr|cl))"))||t.match(new RegExp("(?:^|[^a-zåäö])("+N+")(?![a-zåäö]|\\s+(?:rätt|sort|olika))"));if(m)g=num(m[1])}
  const roles=["vatten"];const why=[];
  if(!dry&&has("(?:röd|vit|rosé)?vin(?:et|er|glas)?|(?:rött|vitt|rosé)(?! (?:vin|bord|porslin|glas))|vinprovning"+W+"|sake|lamm"+W+"|kött"+W+"|oxfilé"+W+"|vilt"+W+"|ost(?:ar|bricka)?|pasta|fisk"+W+"|skaldjur")){roles.push("vin");why.push("vinglas till maten")}
  if(!dry&&has("bubbel|skumpa"+W+"|mousserande|champagne"+W+"|crémant|cava|prosecco|skål(?:a|en)?|nyår"+W+"|new year"+W+"|fördrink"+W)){roles.push("bubbel");why.push("bubbel till skålen")}
  if(!dry&&has("drink"+W+"|cocktail"+W+"|martini|gin|spritz|negroni"))roles.push("drink");
  if(!dry&&has("whisk"+W+"|avec|cognac|konjak|snaps"+W+"|schnapps|nubbe"+W+"|akvavit|julbord"+W+"|kräft"+W+"|crayfish")){roles.push("avec");why.push("avecglas")}
  if(has("kaffe|kaffet|espresso|te|tea|teet|glögg"+W)){roles.push("kaffe");why.push(has("glögg"+W)&&!has("kaffe"+W)?"glas till glöggen":has("te|tea|teet")&&!has("kaffe"+W+"|espresso")?"glas till teet":"kaffe efter maten")}
  if(has("efterrätt"+W+"|dessert"+W+"|panna cotta|glass")){roles.push("dessert");why.push("dessertskålar")}
  if(!dry&&has("öl|ölen|ölglas|ölprovning"+W+"|ipa|lager|pilsner|julbord"+W+"|kräft"+W+"|crayfish")){roles.push("ol");why.push("ölglas")}
  const season=(MSEASON.find(([,re])=>re1(re).test(" "+raw+" "))||[])[0]||null,known=roles.length>1;
  if(season&&!known&&!dry)SEASONS[season][1].on.forEach(r=>{if(!roles.includes(r)&&ROLES.some(x=>x[0]===r))roles.push(r)});
  if(roles.includes("vin")&&(+g||6)>=4&&!roles.includes("karaff"))roles.push("karaff");
  const style=has("jul"+W+"|christmas|elegant"+W+"|fin|fint|fina|lyx"+W)?"lyx":has("sommar"+W+"|midsommar"+W+"|färg"+W)?"fargstark":has("vintage|20-tal")?"vintage":has("enkel|enkelt|simple|vardag"+W)?"skandinavisk":season?SEASONS[season][1].style:T.style;
  const txt=[why.length?"Vi lade till "+why.join(", ")+".":"",+g>12?"Studion visar högst 12 kuvert.":""].filter(Boolean).join(" ");
  return {guests:Math.min(12,Math.max(2,+g||(season?SEASONS[season][1].guests:6))),roles,style,season:season||"middag",why:txt,none:!known&&!season&&!dry};
}

/* Barstudion ligger nu i Färdiga set. Sparade barkit öppnar setet som motsvarar kitet */
const KITSET={whisky:"whiskyhornan",cocktail:"cocktailbaren",gt:"cocktailbaren",bubbel:"bubbel",klassisk:"hemmabaren",allt:"hemmabaren"};

/* ---------- Provlådan ---------- */
const trialSel=new Set();
function trialAdd(id){if(trialSel.has(id)){toast("Glaset ligger redan i provlådan");return}if(trialSel.size>=3){toast("Provlådan rymmer tre glas. Ta bort ett på sidan Provlådan.");return}trialSel.add(id);renderTrial();toast(`${byId[id].name} i provlådan, ${trialSel.size} av 3`)}
function renderTrial(){
  // Pausad: visa beskedet i stället för valen
  $("#trialPaused").hidden=TRIAL_ON;$('[data-view="provladan"] .page-head .lead').hidden=!TRIAL_ON;$("#trialOn").hidden=!TRIAL_ON;$("#trial").hidden=!TRIAL_ON;$("#trialAdd").closest(".scene").hidden=!TRIAL_ON;
  if(TRIAL_ON)refocus($("#trial"),drawTrial)}
function drawTrial(){
  $("#trial").innerHTML=P.filter(p=>p.cat!=="karaff").map(p=>`<label><input type="checkbox" data-trial="${p.id}" ${trialSel.has(p.id)?"checked":""}><img src="${img(p,true)}" data-pimg="${p.id}" alt=""><span><b style="display:block;font-weight:500">${esc(p.name)}</b><small style="color:var(--muted)">${esc(p.mat)} · ${cl(p.vol)}</small></span></label>`).join("");
  $("#trialSum").textContent=trialSel.size===3?"Tre glas valda: "+[...trialSel].map(i=>byId[i].name).join(", "):`Välj ${3-trialSel.size} glas till`;
  $("#trialAdd").disabled=trialSel.size!==3;
}
$("#trial").addEventListener("change",e=>{const c=e.target.closest("[data-trial]");if(!c)return;if(c.checked){if(trialSel.size>=3){c.checked=false;toast("Provlådan rymmer tre glas");return}trialSel.add(c.dataset.trial)}else trialSel.delete(c.dataset.trial);renderTrial()});
$("#trialAdd").addEventListener("click",()=>{addCart("provlada",1,false,{items:[...trialSel].sort()});trialSel.clear();renderTrial()});

/* ---------- Presentguiden ---------- */
/* Presentguiden poängsätter alla glas mot svaren. Skälen som visas kommer från produktdatan. */
const GINT={
  vin:["vinälskaren",p=>p.drinks.includes("vin")||p.cat==="karaff"],
  bubbel:["den som gillar bubbel",p=>p.drinks.includes("champagne")],
  whisky:["whiskyvännen",p=>p.drinks.includes("whisky")],
  cocktail:["cocktailblandaren",p=>p.drinks.includes("cocktail")],
  kaffe:["kaffe- och tedrickaren",p=>p.drinks.includes("kaffe")||p.drinks.includes("te")],
  vard:["den som bjuder",p=>p.occ.includes("middag")||p.occ.includes("fest")],
  allt:["den som har allt",()=>true]
};
const GOCC={
  brollop:["bröllop",{occ:["middag","fest","present"],props:["kristall"],style:["klassisk","lyx"]}],
  forlovning:["förlovning",{occ:["fest","present"],drinks:["champagne"],style:["lyx"]}],
  arsdag:["årsdag",{occ:["middag","present"],props:["kristall"],style:["lyx","klassisk"]}],
  fodelsedag:["födelsedag",{occ:["present","fest"]}],
  jul:["jul",{occ:["fest","middag"]}],
  inflyttning:["inflyttning",{occ:["vardag","middag"],props:["diskmaskin"]}],
  examen:["examen",{occ:["fest"],drinks:["champagne"]}],
  foretag:["företagsgåva",{occ:["present"],props:["diskmaskin"]}],
  tack:["tack",{occ:["present"]}]
};
function giftScore(p,a){
  const int=GINT[a.who][1](p),o=GOCC[a.occ][1],why=[];
  let sc=int?6:0;if(int&&a.who!=="allt")why.push("Till "+GINT[a.who][0]);
  const occHit=(o.occ||[]).filter(x=>p.occ.includes(x)).length+(o.drinks||[]).filter(x=>p.drinks.includes(x)).length;
  sc+=occHit*1.5;if(occHit)why.push("Passar till "+GOCC[a.occ][0]);
  (o.props||[]).forEach(x=>{if(p.props.includes(x)){sc+=1.2;why.push(x==="kristall"&&p.cat!=="karaff"&&ADDP.grav!==null?"Kristall, kan graveras":PROPS[x])}});
  (o.style||[]).forEach(x=>{if(p.style.includes(x))sc+=.6});
  if(a.style&&p.style.includes(a.style)){sc+=3;why.push(STYLEN[a.style])}
  if(a.for==="par"&&p.pack>=2){sc+=1;why.push(p.pack+" st i förpackningen")}
  if(a.for==="en"&&p.pack<=2)sc+=.5;
  return {p,sc:sc+p.pop*.05,int,why:[...new Set(why)].slice(0,3)};
}
// Ett set: bästa glaset plus glas som kompletterar det, inom budget. Samma serie först.
function giftSet(start,ranked,bud){
  const set=[start.p];let sum=start.p.price;
  // Kompletterar med glas för samma dryck, eller som används vid samma tillfälle (till exempel hemmabar)
  const fits=r=>r.int||r.p.occ.some(o=>o!=="present"&&o!=="vardag"&&start.p.occ.includes(o));
  const rest=ranked.filter(r=>r.p!==start.p&&fits(r)).sort((x,y)=>(y.int-x.int)||(y.p.series===start.p.series)-(x.p.series===start.p.series)||y.sc-x.sc);
  let other=0;
  for(const r of rest){if(set.length>=3)break;if(set.some(q=>q.shape===r.p.shape||q.cat===r.p.cat&&q.drinks.join()===r.p.drinks.join()))continue;if(sum+r.p.price>bud)continue;if(!r.int&&other)continue;if(!r.int)other++;set.push(r.p);sum+=r.p.price}
  return set.length>1?{set,sum}:null;
}
function renderGift(){
  const a={who:$("#gWho").value,for:$("#gFor").value,occ:$("#gOcc").value,style:$("#gStyle").value,set:$("#gSet").value};
  const bud=+$("#gBud").value;
  const all=P.filter(p=>p.avail!==false).map(p=>giftScore(p,a)).sort((x,y)=>y.sc-x.sc),ranked=all.filter(r=>r.int);
  const card=r=>`<a class="g" href="glas/${r.p.id}/" data-open="${r.p.id}"><img src="${img(r.p,true)}" data-pimg="${r.p.id}" alt=""><div><b>${esc(r.p.name)}</b>${kr(r.p.price)}<small class="g-why">${r.why.map(esc).join(" · ")}</small></div></a>`;
  let html="";
  if(a.set==="set"){
    const sets=[];
    for(const r of ranked){if(r.p.price>bud)continue;const s=giftSet(r,all,bud),key=s&&s.set.map(q=>q.id).sort().join();if(s&&!sets.some(x=>x.key===key))sets.push({...s,key});if(sets.length>=2)break}
    html=sets.map((s,i)=>`<div class="g-set"><span class="mono">${i?"Ett annat set":"Vårt förslag"}</span><div class="g-set-imgs">${s.set.map(p=>`<a href="glas/${p.id}/" data-open="${p.id}"><img src="${img(p,true)}" data-pimg="${p.id}" alt="${esc(p.name)}"></a>`).join("")}</div><p>${s.set.map(p=>esc(p.name)).join(" + ")}</p><div class="g-set-foot"><b>${kr(s.sum)}</b><button class="btn btn-primary btn-sm" data-addall="${s.set.map(p=>p.id).join(",")}" data-tool="presentguiden">Lägg setet i varukorgen</button></div></div>`).join("");
    if(!html)html='<p class="lead">Ett helt set ryms inte i budgeten. Höj budgeten, eller välj en sak.</p>';
  }else{
    const L=ranked.filter(r=>r.p.price<=bud).slice(0,3);
    const near=L.length?null:[...ranked].filter(r=>inStock(r.p)).sort((x,y)=>x.p.price-y.p.price)[0];
    html=L.map(card).join("")||(near?`<p class="lead" style="grid-column:1/-1;margin:0">Inget ryms i budgeten. Det här är närmast:</p>`+card(near):'<p class="lead">Höj budgeten lite, så hittar vi något.</p>');
  }
  $("#gRes").innerHTML=html;
}
["gWho","gFor","gOcc","gBud","gStyle","gSet"].forEach(id=>$("#"+id).addEventListener("change",()=>{renderGift();track("tool_use",{tool:"presentguiden",who:$("#gWho").value,occasion:$("#gOcc").value,set:$("#gSet").value})}));
$("#dDate").min=isoDay();
$("#dateForm").addEventListener("submit",e=>{e.preventDefault();const n=$("#dName").value.trim(),d=$("#dDate").value;if(!n||!d){toast("Fyll i namn och datum");return}
  if(d<isoDay()){toast("Välj ett datum som inte har varit");return}
  S.dates.push({name:n.slice(0,40),date:d,budget:+$("#gBud").value,who:$("#gWho").value,occ:$("#gOcc").value});save();$("#dName").value="";$("#dDate").value="";nudgeLogin("sparat");toast("Datumet är sparat i Mitt glasskåp")});

/* ---------- Glasjournalen ----------
   [ämne, lästid, rubrik, ingress, stycken, adress]. Lästiden räknas ut från texten (readMin). Ett stycke som börjar med "## " är en underrubrik. Varje guide har en egen sida: journal/{adress}/ (pages.mjs).
   Nya guider läggs sist, eftersom S.read sparar platsen i listan. Inga produktfakta i texten, bara allmän kunskap. */
const ART=[
 ["vin","","Vilka vinglas passar till vilka viner?","Två eller tre former räcker långt. Så väljer du dem.",["Börja med en bred kupa för röda viner med mycket doft, som Pinot Noir. Ytan låter vinet andas och den smalare kanten samlar doften.","Ett mindre tulpanglas fungerar för vitt, rosé och lättare röda. Det håller temperaturen bättre.","Har du bara plats för ett glas: välj ett vinglas runt 50 cl med lagom bred kupa. Det klarar det mesta bra.","## Så läser du ett vinglas","Titta på tre saker: hur bred kupan är, hur mycket den smalnar av upptill och hur tunn kanten är. Bredden bestämmer hur mycket luft vinet får. Avsmalningen samlar doften. En tunn kant gör att du märker vinet mer än glaset.","Fyll aldrig högre än till kupans bredaste del. Utrymmet ovanför är till för doften, och det är där en stor del av smaken sitter.","## En enkel guide till druvorna","Pinot Noir och Nebbiolo trivs i en bred, rund kupa. Cabernet Sauvignon, Merlot och Syrah passar i en högre kupa med rakare sidor. Riesling och Sauvignon Blanc blir bäst i en mindre och smalare kupa, och en fyllig Chardonnay vill ha lite mer plats.","Är du osäker, häll samma vin i två olika glas hemma och jämför doften. Skillnaden märks oftast direkt."],"vinglas-till-vilka-viner"],
 ["kristall","","Kristall eller vanligt glas?","Vad du märker i handen och i munnen, och när det är värt pengarna.",["Kristall går att blåsa tunnare, så kanten blir finare mot läppen. Det märks mest i vin och bubbel.","Vanligt glas är tåligare och billigare. Till vardag och vatten räcker det långt.","Fråga alltid om glaset tål diskmaskin. Det står på varje produkt hos oss, enligt tillverkaren.","## Så känner du skillnaden","Håll upp glaset mot ljuset. Kristall bryter ljuset mer, så det glittrar i kanter och slipningar. Knacka försiktigt på kupan: ett tunt kristallglas klingar ofta länge, medan vanligt glas låter kort och dovt.","Känn sedan på kanten. En slipad, tunn kant är nästan osynlig mot läppen. En rullad kant är lite tjockare och tål mer.","## Vad är blyfri kristall?","Förr fick kristall sin glans av blyoxid. I dag görs mycket kristall utan bly, med till exempel barium, zink eller titan i stället. Vill du veta vad som gäller för ett visst glas är det tillverkaren som har svaret.","## När är det värt pengarna?","Lägg pengarna på glaset du dricker långsamt ur, till exempel vinglaset eller champagneglaset. Till vatten, saft och barnens glas är vanligt, tåligt glas ofta det klokaste valet."],"kristall-eller-glas"],
 ["middag","","Så dukar du ett elegant middagsbord","Ordningen på glasen, avstånden och vad som faktiskt behövs.",["Glasen står till höger om tallriken, i den ordning de används. Vattenglaset närmast.","Ett vinglas, ett vattenglas och ett bubbelglas räcker för de flesta middagar.","Prova Dukningsstudion, så räknar vi ut hur många förpackningar du behöver.","## Glasens ordning","Ställ vattenglaset ovanför kniven. Vinglasen står till höger om det, i en rak eller lätt böjd linje. Glaset till förrätten står ytterst, så att man arbetar sig inåt under kvällen. Bubbelglaset kan stå bakom de andra, eller delas ut före middagen.","Räkna med ungefär 60 centimeter bredd per gäst. Då får armbågarna plats, och ingen råkar ta grannens glas.","## Små saker som gör stor skillnad","Polera glasen strax innan gästerna kommer. Dämpa taklampan och tänd ljus i låga stakar, så att alla ser varandra över bordet. Ett glas som glittrar i ljusskenet gör mer än en stor bukett.","Fyll vattenglasen innan alla sätter sig, och ställ en karaff med vatten inom räckhåll i varje ände av bordet."],"duka-middagsbord"],
 ["whisky","","Whiskyglas du bör ha hemma","Provglas, tumbler eller båda? Det beror på hur du dricker.",["Ett tulpanformat provglas samlar doften och passar när du vill smaka.","En tumbler passar is, drinkar och avslappnade kvällar.","En droppe vatten öppnar många whiskyer. Häll i provglaset och vänta en minut.","## Prova whisky steg för steg","Häll upp 2 till 3 centiliter och låt glaset stå någon minut. Lukta först på avstånd, med munnen lite öppen, så att spriten inte sticker i näsan. Ta sedan en liten klunk och låt den ligga kvar en stund innan du sväljer.","Tillsätt några droppar vatten i rumstemperatur och lukta igen. Ofta kommer nya dofter fram. Det är inte fusk, det är så många whiskymakare själva provar.","## Is eller inte?","Is kyler och dämpar doften. Vill du ha whiskyn kall och lättdrucken är det helt rätt, och då är en tumbler med plats för en stor isbit bäst. En stor bit smälter långsammare än flera små, så drinken blir inte vattnig lika fort."],"whiskyglas"],
 ["skotsel","","Så tar du hand om dina glas","Diskmaskin, handdisk och torkning som får glasen att hålla.",["Följ alltid tillverkarens råd. Munblåst glas diskas oftast för hand.","Torka med en luddfri linneduk direkt, så slipper du fläckar.","Håll i kupan, inte i foten, när du torkar. Vrids kupan och foten åt olika håll kan stjälken gå av.","## Diska för hand utan att oroa dig","Diska ett glas i taget i ljummet vatten med lite diskmedel. Lägg gärna en handduk i botten av diskhon, så blir det mjukt om du tappar glaset. Skölj noga, eftersom rester av diskmedel dämpar skummet i öl och bubblorna i mousserande vin.","Ta av ringar innan du diskar tunna glas. Metall och hårda stenar kan ge repor som gör glaset svagare.","## Förvara glasen rätt","Ställ glasen upprätt och med lite luft emellan. Trava bara glas som är gjorda för det. Har två glas fastnat i varandra kan du hälla kallt vatten i det övre och ställa det undre i ljummet vatten, så släpper de.","Har glasen stått länge i ett skåp kan de lukta damm eller trä. Skölj dem i varmt vatten och torka dem innan gästerna kommer."],"skota-glas"],
 ["champagne","","Glas mot glas: flöjt eller coupe?","Två klassiker, olika styrkor. Så väljer du till din fest.",["Flöjten håller bubblorna längst eftersom ytan mot luften är liten. Den passar när du vill att bubblet ska hålla hela talet.","Coupen är festligast och fungerar till cocktails, men bubblorna försvinner fortare.","Vill du känna mest doft, prova ett vitvinsglas. Många sommelierer väljer det till fin champagne.","## Lite historia","Den breda skålen var glaset för champagne under en stor del av 1900-talet, på fester och på film. Flöjten tog över när man ville visa och bevara bubblorna. I dag är båda tillbaka på borden, och många väljer efter känsla.","## Så väljer du","Välj flöjt till långa tal, många gäster och när du vill att glaset ska se elegant ut på brickan. Välj coupe till en kort skål, till cocktails utan is och när du vill ha lite 1920-tal i rummet.","En coupe är lättare att spilla ur, så fyll den bara till ungefär två tredjedelar. Flöjten hälls i två omgångar: lite först, vänta tills skummet lagt sig och fyll sedan på."],"flojt-eller-coupe"],
 ["servis","","Fem glas varje hem bör ha","En grund som klarar nästan allt, från vardag till middag.",["Ett vattenglas som tål diskmaskin. Det används mest av allt.","Ett vinglas runt 45 till 60 cl som passar både rött och vitt.","Ett bubbelglas, ett tumblerglas och ett par kaffeglas. Resten lägger du till när du bjuder oftare.","## De fem, i den ordning du behöver dem","Först vattenglaset, sedan vinglaset. Därefter en tumbler till whisky, drinkar och saft, ett glas till bubbel och till sist koppar eller glas till kaffe och te. Med de fem klarar du både en vanlig tisdag och en födelsedag.","## Köp rätt antal från början","Sex av varje är en bra grund för två till fyra personer. Bjuder du ofta hem folk är åtta eller tolv bättre. Välj serier som går att fylla på senare, så att ett trasigt glas inte blir ett problem.","Blanda gärna enkelt och exklusivt. Ett tåligt vattenglas bredvid ett tunt vinglas ser genomtänkt ut, och du är rädd om det som behöver det."],"fem-glas-hemma"],
 ["vin","","Den perfekta hällningen","Hur mycket ska det vara i glaset? Mindre än du tror.",["Rött vin: ungefär en tredjedel av kupan, ofta 12 till 15 cl. Då finns plats för doften.","Vitt vin och bubbel: lite mer, men aldrig ända upp. Bubbel hälls i två omgångar.","Whisky: 2 till 4 cl i ett provglas räcker. Prova fliken Form och storlek på produktsidan för att se hur det ser ut.","## Hur många glas räcker en flaska till?","En vanlig vinflaska rymmer 75 centiliter. Häller du 15 centiliter i varje glas räcker den till fem glas, och med 12 centiliter till sex. En flaska bubbel räcker till ungefär sju skålar med 10 centiliter i varje.","Till en middag brukar en halv flaska vin per person räcka. Har du både bubbel, vin och avec kan du räkna lite lägre.","## Häll utan att spilla","Håll flaskan långt bak och låt halsen vila strax ovanför kanten, utan att röra glaset. Vrid flaskan lätt när du slutar hälla, så stannar sista droppen kvar.","Låt glaset stå kvar på bordet när du häller vin. Öl och bubbel är undantaget: luta glaset lite, så skummar det mindre."],"hallningen"],
 ["servis","","Bygg en komplett glasservis","Från fyra glas till en hel servis, steg för steg.",["Börja med det du använder mest: vattenglas och ett vinglas.","Lägg till bubbel och ett avecglas när du bjuder oftare.","Spara dina glas i Mitt glasskåp, så ser du vad som saknas i serien.","## Steg ett: vardagen","Börja med sex till åtta vattenglas som tål diskmaskin och lika många vinglas som fungerar till både rött och vitt. Det är glasen du tar fram flest gånger om året, så välj dem du tycker om att hålla i.","## Steg två: festen","Lägg till glas för bubbel och drinkar när du märker att du saknar dem. Vill du ha separata glas för rött och vitt är det dags nu. Håll dig gärna till en eller två serier, så ser bordet lugnt ut även när glasen är olika.","## Steg tre: detaljerna","En karaff, små glas till avec och glas till efterrätten gör servisen hel. Köp dem i lugn och ro, gärna som önskningar till födelsedagar och högtider.","Skriv upp seriens namn när du köper. Det är det enda du behöver för att hitta samma glas igen om fem år."],"glasservis"],
 ["cocktail","","Vilket glas till gin och tonic?","Högt och smalt, eller stort och runt. Båda är rätt, men de ger olika drink.",["Ett highballglas är högt och smalt. Ytan mot luften är liten, så kolsyran i tonicen håller längre. Det är det klassiska valet.","Ett stort ballongglas är den spanska varianten. Det rymmer mycket is, håller drinken kall länge och samlar doften av gin och garnityr.","En tumbler fungerar också. Drinken blir kortare och starkare, eftersom det får plats mindre tonic.","## Så blir den god","Fyll glaset med is ända upp. Mycket is håller drinken kall och smälter långsammare än lite is. Häll 4 till 5 centiliter gin över isen och sedan dubbelt till tre gånger så mycket kall tonic.","Häll tonicen försiktigt längs insidan av glaset och rör bara ett varv. Då blir bubblorna kvar.","## Garnera för näsan","Garnityret luktar man på mer än man smakar. En skiva gurka, ett skal av citron eller en kvist rosmarin räcker. I ett ballongglas samlas doften under kanten, och i ett highballglas kommer den fram när du lyfter glaset."],"glas-till-gin-och-tonic"],
 ["vin","","Vilket glas till rosévin?","Ett mellanstort glas som håller vinet svalt.",["Rosé serveras kall, så ett glas med lagom stor kupa passar bäst. Vinet hinner inte bli varmt innan det är slut.","Ett vitvinsglas är ett säkert val. En något bredare kupa lyfter fram doften i en fylligare rosé.","Fyll inte mer än till hälften. Det som står kvar i flaskan håller sig kallare än det i glaset.","## Ljus eller mörk rosé?","En ljus och torr rosé är lätt och frisk. Den passar i samma glas som ett friskt vitt vin. En mörkare rosé har mer frukt och kropp, och kan serveras i ett glas som ligger mellan vitvinsglaset och rödvinsglaset.","Mousserande rosé hör hemma i en flöjt eller ett tulpanformat glas, precis som annat bubbel.","## Håll den kall ute på altanen","Ställ flaskan i en hink med hälften is och hälften vatten. Det kyler snabbare än bara is. Servera vid 8 till 12 grader, och undvik is i glaset om du vill behålla smaken.","Glas med stjälk är värt mycket på sommaren. Du håller i stjälken och solen är den enda som värmer vinet."],"glas-till-rose"],
 ["ol","","Vilket glas till öl?","Formen styr skummet och doften. Tre former räcker till det mesta.",["Ett högt och smalt glas visar färgen och bubblorna i ljus lager och veteöl, och ger plats åt ett ordentligt skum.","Ett tulpanformat glas med smalare mynning samlar doften. Det passar humlerik ale, IPA och starkare öl.","En rak tumbler eller ett pintglas är tåligt och enkelt. Bra till vardag och när många ska dricka samtidigt.","## Skummet är inte i vägen","Ett par fingrar skum skyddar ölet mot luften och bär upp doften av humle och malt. Luta glaset när du börjar hälla och räta upp det mot slutet, så får du lagom mycket.","Glaset måste vara helt rent. Fett och rester av diskmedel slår ihjäl skummet. Ser du bubblor som sitter fast på insidan är glaset inte riktigt rent.","## Vilken öl i vilket glas","Ljus lager och pilsner passar i ett högt, smalt glas. IPA och belgisk öl vill ha ett tulpanglas. Porter och stout trivs i ett rakt glas eller i ett tulpanglas när de är starka. Veteöl behöver ett högt glas med gott om plats för skum.","Frys inte glaset. Is på insidan smälter ner i ölet, och riktigt kall öl doftar nästan ingenting."],"glas-till-ol"],
 ["kaffe","","Vilket glas till kaffe och latte?","Värme, tyngd och att se lagren. Välj efter hur du dricker.",["Ett dubbelväggat glas håller espresson varm och utsidan sval, så det går att hålla i glaset direkt.","Till latte och cortado är ett vanligt glas fint. Mjölken, kaffet och skummet syns i lager.","En kopp i stengods har tyngd och håller värmen länge. Den passar bryggkaffe och långa morgnar.","## Storleken avgör","En espresso är 3 till 4 centiliter och ska ha ett litet glas på 6 till 9 centiliter. En cappuccino behöver 15 till 18 centiliter, och en latte 25 till 35. Är glaset för stort blir kaffet kallt och skummet tunt.","## Tre knep för varmt kaffe","Värm koppen med hett vatten innan du häller i kaffet. Välj tjock vägg eller dubbel vägg om du dricker långsamt. Fyll hellre på än häll upp allt på en gång.","Häll aldrig kokhett kaffe i ett vanligt dricksglas. Glaset ska vara gjort för varma drycker, annars kan det spricka."],"glas-till-kaffe"],
 ["dessert","","Vilket glas till dessertvin och avec?","Små glas och små mängder. Doften gör jobbet.",["Dessertvin är sött och fylligt, och man dricker lite åt gången. Ett litet tulpanformat glas samlar doften utan att mängden ser snål ut.","Till avec som konjak och calvados fungerar ett provglas eller en liten kupa. Handen värmer drycken lite, vilket lyfter doften.","Häll ungefär 6 till 8 cl dessertvin, och 2 till 4 cl avec.","## Portvin, madeira och sherry","Starkvin serveras i mindre glas än vanligt vin, men glaset ska ändå ha en kupa som smalnar av. Ett litet vitvinsglas fungerar utmärkt. Fyll bara en tredjedel, så får doften plats.","Servera ljusa och söta dessertviner kalla, runt 8 grader. Rött portvin får gärna vara lite svalare än rummet, omkring 16 grader.","## Cognac och calvados","Den stora cognackupan ser fin ut, men en smalare tulpan samlar doften bättre och låter spriten sticka mindre. Låt glaset stå några minuter innan du luktar.","Till en mörk chokladdessert räcker det med 4 centiliter. Sött och starkt mättar snabbt."],"glas-till-dessertvin"],
 ["vatten","","Vilket glas till vatten vid middagen?","Det glas som används mest. Välj ett som tål vardag.",["Vattenglaset står närmast tallriken. Ett glas runt 30 cl räcker, så det inte behöver fyllas på hela tiden.","En tumbler passar till vardag och de flesta middagar. Ett vattenglas på fot gör bordet högtidligare.","Välj ett vattenglas som tål diskmaskin om du kan. Det är det glas som diskas oftast.","## Tumbler, fot eller högt glas","En tumbler är låg och stadig och passar vid alla måltider. Ett glas på fot lyfter upp vattnet i samma höjd som vinet och känns mer som fest. Ett högt glas är praktiskt till bubbelvatten med is och citron.","## Färg på bordet","Vattenglaset är det enklaste stället att våga lite färg. Vinglas bör vara klara, så att vinet syns, men grönt, bärnsten eller rökfärgat glas till vattnet ger bordet karaktär utan att störa.","Ställ fram en karaff med kallt vatten och några skivor gurka eller citron. Gästerna fyller på själva, och du slipper springa."],"glas-till-vatten"],
 ["kristall","","Tål kristall diskmaskin?","Det beror på glaset. Så vet du, och så diskar du skonsamt.",["Svaret står hos tillverkaren. Hos oss står det på varje glas. Saknas uppgiften skriver vi det, vi gissar aldrig.","Även glas som tål diskmaskin håller längre med ett skonsamt program, lägre värme och glas som inte står mot varandra.","Munblåst glas och tunna kanter diskas oftast för hand. Ljummet vatten, lite diskmedel och en luddfri duk räcker.","## Därför blir glas grumliga i maskinen","Hög värme, starkt diskmedel och mjukt vatten nöter på ytan. Efter många diskar kan den bli matt. Det kallas glaskorrosion och går inte att ta bort. Kalk ser likadant ut men försvinner med lite ättika.","## Om du använder maskinen","Välj ett glasprogram eller högst 50 grader. Ställ glasen i överkorgen så att de inte rör varandra, och låt inte långa stjälkar slå i armen som snurrar. Öppna luckan när programmet är klart, så att ångan försvinner.","Använd rätt mängd salt och sköljmedel efter hur hårt vattnet är där du bor. Det gör större skillnad än vilket diskmedel du köper."],"tal-kristall-diskmaskin"],
 ["cocktail","","Vilket glas till cocktails?","Tre former täcker nästan alla drinkar.",["Ett lågt glas med tjock botten passar drinkar som serveras på is, som Old Fashioned och Negroni. Det rymmer en stor isbit och ligger stadigt i handen.","Ett högt och rakt glas passar långa drinkar med is och kolsyra, som Mojito och Tom Collins. Höjden håller kvar bubblorna längre.","Ett glas på fot passar drinkar som serveras kalla utan is, som Martini och Daiquiri. Foten gör att handen inte värmer drycken.","## Kyl glaset först","En drink utan is håller sig bara kall så länge glaset gör det. Ställ glaset i frysen i tio minuter, eller fyll det med is och vatten medan du blandar. Häll ut isen precis innan du serverar.","## Skaka eller röra?","Drinkar med juice, grädde eller ägg skakas, så att de blir kalla och luftiga. Drinkar med bara sprit och vermouth rörs, så att de förblir klara. En Negroni rörs, en Daiquiri skakas.","## Lagom är bäst","En klassisk cocktail är ofta bara 8 till 12 centiliter. Välj hellre ett litet glas som blir fullt än ett stort som ser halvtomt ut."],"glas-till-cocktails"],
 ["champagne","","Champagne, prosecco och cava: samma glas?","Ja, samma glas fungerar. Välj efter vad du vill få ut av vinet.",["Alla mousserande viner har det gemensamt att bubblorna och doften ska bevaras. Därför fungerar samma glas till champagne, prosecco, cava och crémant.","Ett tulpanformat glas är det säkraste valet. Kupan ger doften plats och den smalare mynningen håller kvar bubblorna.","En flöjt visar bubblorna bäst och passar till skålen. Ett vitvinsglas fungerar bra till lagrade viner med mycket doft.","## Vad skiljer dem åt?","Champagne och cava jäser en andra gång på flaskan, vilket ofta ger små bubblor och dofter av bröd och nötter. Prosecco jäser oftast i tank och är fruktigare och lättare. Därför kan en flöjt passa prosecco utmärkt, medan en lagrad champagne vinner på en bredare kupa.","## Kylan bevarar bubblorna","Servera vid 6 till 8 grader. Varmt bubbel skummar över och tappar kolsyran fort. En flaska blir kall på ungefär 20 minuter i is och vatten, eller tre timmar i kylskåpet.","Håll i korken och vrid flaskan, inte tvärtom. Då kommer korken ut med en suck i stället för en smäll, och du får behålla allt vin."],"glas-till-mousserande"],
 ["vin","","Vilket glas till vitt vin?","En mindre kupa håller vinet kallt och doften samlad.",["Vitt vin serveras kallt. Ett glas med mindre kupa än rödvinsglaset gör att vinet hinner drickas innan det blir varmt.","Friska och lätta viner, som Riesling och Sauvignon Blanc, passar i en smal kupa som samlar doften.","Fylliga viner som lagrats på ekfat, till exempel många Chardonnay, får mer plats i en bredare kupa. Håll i foten, så värmer handen inte vinet.","## Kallt, men inte iskallt","Ett kylskåp håller 4 till 6 grader, och det är för kallt för de flesta vita viner. Ta fram flaskan en kvart innan du häller upp. Friska viner är goda vid 8 till 10 grader, och fylliga vid 10 till 12.","## Behöver du ett eget glas för vitt?","Inte alltid. Dricker du mest vitt räcker ett vitvinsglas även till lätta röda viner. Dricker du mest rött kan du använda rödvinsglaset och hälla upp mindre åt gången, så att vinet inte hinner bli varmt.","Ett bra vitvinsglas fungerar dessutom till bubbel, cider och en alkoholfri dryck som ska kännas lite finare."],"glas-till-vitt-vin"],
 ["vin","","Vilket glas till rött vin?","Två former räcker: en hög och en bred.",["Rött vin behöver luft. En stor kupa ger vinet yta, och doften får plats ovanför.","Kraftiga viner med mycket strävhet, som Cabernet Sauvignon och Syrah, passar i en hög kupa med rakare sidor.","Lättare viner med mycket doft, som Pinot Noir, passar i en bred kupa med smalare mynning. Fyll till kupans bredaste punkt, inte högre.","## Snurra glaset","Håll foten mot bordet och rör glaset i små cirklar. Vinet får mer yta, och doften kliver fram. Lukta före och efter, så märker du varför kupan behöver plats ovanför vinet.","## Rumstemperatur är för varmt","Rådet om rumstemperatur kommer från en tid då rummen var kallare. Servera fylliga röda viner vid 16 till 18 grader och lätta vid 12 till 14. En kvart i kylskåpet före middagen räcker ofta.","Barolo och annan Nebbiolo är starka i strävheten men lätta i färgen. De trivs i samma breda kupa som Pinot Noir, gärna efter en stund i karaff."],"glas-till-rott-vin"],
 ["servis","","Hur många glas behöver du hemma?","Räkna från hur många ni brukar vara vid bordet.",["Utgå från det största sällskap du brukar bjuda hem, och lägg till två glas. Då klarar du ett trasigt glas och en extra gäst.","Många glas säljs i förpackningar om två, fyra eller sex. Det avgör ofta antalet mer än något annat.","Börja med vattenglas och ett vinglas som fungerar till både rött och vitt. Bygg på med glas för bubbel och drinkar när du märker att de saknas.","## Räkna på en kväll","Till en middag för åtta behöver du åtta vattenglas och åtta vinglas. Serverar du både vitt och rött blir det sexton vinglas, eller en paus där du sköljer glasen. Lägg till åtta glas för bubbel om ni börjar med en skål.","Vid en mingelfest går det åt fler. Folk ställer ifrån sig glasen, så räkna med ett och ett halvt glas per person.","## Så mycket får plats","Tolv vinglas tar ungefär en halv meter hyllplan i två rader. Mät höjden i skåpet innan du köper höga glas. I Jämför kan du ställa in hyllans höjd och se vilka glas som får plats."],"hur-manga-glas"],
 ["vatten","","Vilket glas till alkoholfritt?","Samma glas som till drycken det liknar.",["Alkoholfritt vin och alkoholfritt bubbel serveras i samma glas som vin och bubbel. Formen gör samma jobb för doften och bubblorna.","Alkoholfria drinkar passar i samma glas som drinken de liknar. Ett högt glas med is till det långa och friska, ett glas på fot till det som serveras utan is.","Ställ fram samma sorts glas till alla vid bordet. Då blir det alkoholfria ett lika självklart val som resten.","## Gör det festligt","Samma glas, samma is och samma garnering gör att ingen behöver förklara vad som finns i glaset. En alkoholfri spritz i ett stort vinglas med apelsin ser precis lika god ut som originalet.","## Tänk på temperaturen","Alkoholfritt vin är ofta sötare, så servera det lite kallare än vanligt vin. Alkoholfri öl vinner på ett rent, högt glas och ett ordentligt skum. Juice, must och kombucha blir vuxnare i ett vinglas än i ett dricksglas.","Till barnen är en stadig tumbler bäst. Vill de skåla med de vuxna räcker det med lite must och en skiva frukt på kanten."],"glas-till-alkoholfritt"],
 ["kaffe","","Vilket glas till te?","Glas visar färgen. Välj ett som tål värmen.",["Te i glas visar färgen, från ljust grönt till djupt rött. Välj ett glas som är gjort för varma drycker.","Ett dubbelväggat glas håller teet varmt längre, och utsidan blir inte het. Ett glas med öra är lättare att hålla i.","Iste passar i ett högt glas med gott om plats för is. Vanliga dricksglas är inte alltid gjorda för kokhett vatten, så läs vad tillverkaren skriver.","## Rätt värme för rätt te","Svart te tål nästan kokande vatten. Grönt och vitt te blir beskt om vattnet är för hett, så låt det svalna till 70 till 80 grader. Örtte får gärna dra länge, fem minuter eller mer.","## Skydda glaset och fingrarna","Häll först i en skvätt varmt vatten och snurra runt, så värms glaset jämnt. Då minskar risken för att det spricker. Har glaset inget öra är det skönt med dubbel vägg eller ett fat att lyfta i.","Te lämnar gärna en brun hinna. Bikarbonat och varmt vatten tar bort den utan att repa."],"glas-till-te"],
 ["kaffe","","Vilket glas till glögg?","Små glas som tål värme, och gärna med öra.",["Glögg serveras varm och i små mängder. En liten mugg eller ett litet glas med öra gör att du slipper bränna fingrarna.","Välj glas som är gjorda för varma drycker. Ett dubbelväggat glas håller värmen och visar färgen.","Fyll bara till hälften, så får russin och mandel plats, och glöggen hinner inte kallna innan den är slut.","## Hur varm ska glöggen vara?","Värm glöggen till ungefär 60 till 70 grader, tills den ångar. Den ska inte koka, för då försvinner både alkohol och kryddor. Häll den i glas som är rumsvarma, inte kalla från fönsterbrädan.","## Glöggmingel för många","Räkna med 10 till 15 centiliter per person första rundan. Ställ fram russin, mandel och små skedar bredvid, så att var och en fyller själv. Ha en alkoholfri kanna med samma sorts glas.","Små teglas och espressoglas med dubbel vägg fungerar utmärkt till glögg, och du använder dem resten av året också."],"glas-till-glogg"],
 ["vin","","Karaff: när ska vinet luftas?","Unga och strama viner vinner mest. Gamla viner hälls varsamt.",["Luft öppnar upp vinet. Unga röda viner med mycket strävhet blir ofta mjukare av en stund i karaff.","Äldre viner kan ha bottensats. Häll dem långsamt över i en karaff strax före servering, och sluta när bottensatsen når flaskhalsen.","En karaff med bred botten ger vinet mest yta. Har du ingen karaff hjälper det att hälla upp vinet i stora glas en stund innan ni dricker.","## Hur länge?","En ung och sträv Cabernet, Syrah eller Barolo kan stå en till två timmar i karaff. Ett medelfylligt rött vin klarar sig med en halvtimme. Smaka då och då, för vin kan också luftas för mycket.","Gamla viner är ömtåliga. Häll över dem strax innan ni dricker, och låt dem inte stå.","## Karaffen till annat","Även en fyllig Chardonnay kan bli öppnare av tio minuter i karaff. Och till vardags är den perfekt till kallt vatten med citron.","## Så diskar du en karaff","Skölj den med ljummet vatten direkt efter middagen. Sitter det kvar fläckar kan du skaka runt grovt salt med lite ättika och skölja noga. Låt den torka upp och ner i ett ställ, så att luften kommer in."],"karaff-och-luftning"],
 ["skotsel","","Så får du bort fläckar och beläggning på glas","Kalk går att få bort. Repor och etsning gör det inte.",["En vit hinna efter disken är oftast kalk. Lägg glaset en stund i ljummet vatten med lite ättika eller citronsyra, skölj och torka.","Är glaset fortfarande grumligt efter det kan ytan vara etsad av många diskar i maskin. Det går inte att polera bort.","Torka glasen med en luddfri duk medan de är lite fuktiga, så slipper du vattenfläckar. Håll i kupan när du torkar, inte i foten.","## Testa vad det är","Gnid en droppe ättika på fläcken. Försvinner den är det kalk, och då går hela glaset att rädda. Blir det ingen skillnad är ytan förmodligen nött, och då hjälper ingen puts.","## Läppstift, te och rödvin","Läppstift är fett och går bort med lite diskmedel på fingret före disken. Brun hinna av te och kaffe löser du med bikarbonat och varmt vatten. Rödvin som torkat in mjuknar om glaset får stå med ljummet vatten en stund.","## Slipp fläckarna nästa gång","Diska samma kväll, skölj i varmt vatten och torka direkt. Låter du glasen självtorka blir det nästan alltid ringar där vattnet stod."],"flackar-pa-glas"]
];
/* Lästid: 200 ord i minuten, avrundat uppåt. Samma uträkning finns i pages.mjs */
const readMin=a=>Math.max(1,Math.ceil([a[3],...a[4]].join(" ").split(/\s+/).length/200))+" min";
ART.forEach(a=>{a[1]=readMin(a)});
const artP=t=>t.startsWith("## ")?`<h2>${t.slice(3)}</h2>`:`<p>${t}</p>`;
const artOf=slug=>ART.find(a=>a[5]===slug);
let curArt=null;
document.addEventListener("click",e=>{const b=e.target.closest("[data-jt]");if(!b)return;jTopic=b.dataset.jt;refocus($("#jTopics"),renderJournal)});
function artCard(a){const i=ART.indexOf(a);return `<a class="art" href="journal/${a[5]}/" data-art="${i}"><span class="mono">${a[1]}${S.read.includes(i)?" · läst":""}</span><h3>${a[2]}</h3><p>${a[3]}</p><span class="more">Läs guiden →</span></a>`}
/* Ämnen i Journalen, så att listan blir kort på mobil */
const JTOPIC=[["alla","Alla",null],["vin","Vin och bubbel",["vin","champagne","dessert"]],["bar","Bar, öl och sprit",["whisky","cocktail","ol"]],["kaffe","Kaffe, te och vatten",["kaffe","vatten"]],["hem","Hemma och skötsel",["servis","middag","skotsel","kristall"]]];
let jTopic="alla";
function renderJournal(){const t=JTOPIC.find(x=>x[0]===jTopic)||JTOPIC[0];
  $("#jTopics").innerHTML=JTOPIC.map(([k,l,L])=>`<button type="button" class="chip" data-jt="${k}" aria-pressed="${k===jTopic}">${l} <small>${L?ART.filter(a=>L.includes(a[0])).length:ART.length}</small></button>`).join("");
  $("#journalGrid").innerHTML=ART.filter(a=>!t[2]||t[2].includes(a[0])).map(artCard).join("");$("#journalHome").innerHTML=ART.slice(0,3).map(artCard).join("")}
// Glas som hör till guidens ämne
const artRel=x=>P.filter(p=>p.cat===x[0]||p.drinks.includes(x[0])||(x[0]==="kristall"&&p.props.includes("kristall"))||(x[0]==="middag"&&p.occ.includes("middag"))||(x[0]==="servis"&&p.occ.includes("vardag"))).slice(0,3);
const ARTTOOL={vin:["glasguiden/","Starta Glasguiden"],champagne:["glasguiden/","Starta Glasguiden"],cocktail:["set/","Se färdiga set"],whisky:["set/","Se färdiga set"],middag:["dukning/","Öppna Dukningsstudion"],servis:["set/","Se Färdiga set"],kristall:["handla/kristallglas/","Se alla kristallglas"],skotsel:["glasskap/","Öppna Mitt glasskåp"]};
function renderArticle(slug){
  const x=artOf(slug||curSub);if(!x)return;curArt=x;const i=ART.indexOf(x);
  if(!S.read.includes(i)){S.read.push(i);save(true)}
  const rel=artRel(x),tool=ARTTOOL[x[0]]||["glasguiden/","Starta Glasguiden"],more=ART.filter(a=>a!==x&&a[0]!==x[0]).slice(i%5,i%5+3);
  $("#artV").innerHTML=`<article class="article art-page"><nav class="crumbs" aria-label="Brödsmulor"><a href="journal/">Glasjournalen</a></nav><span class="mono">${x[1]} läsning</span><h1>${x[2]}</h1><p class="lead">${x[3]}</p>${x[4].map(artP).join("")}
    <div class="pdp-actions"><a class="btn btn-primary" href="${tool[0]}">${tool[1]}</a><a class="btn btn-ghost" href="hitta/">Hitta ditt glas</a></div>
    ${rel.length?`<section class="story"><h2>Glas som passar</h2><div class="complete">${rel.map(p=>`<a href="glas/${p.id}/" data-open="${p.id}"><img src="${img(p,true)}" data-pimg="${p.id}" alt=""><b style="display:block;font-weight:500">${esc(p.name)}</b><span style="color:var(--muted)">${kr(p.price)}</span></a>`).join("")}</div></section>`:""}
    <section class="story"><h2>Fler guider</h2><div class="journal">${more.map(artCard).join("")}</div></section></article>`;
  document.title=x[2]+" · SKÅL & CO";
}
viewHooks.artikel=renderArticle;
// Gamla knappar med data-art (glasskåpet) öppnar guidens sida
document.addEventListener("click",e=>{const a=e.target.closest("button[data-art]");if(!a)return;const x=ART[+a.dataset.art];if(x)goto("journal/"+x[5])});
const FAQ=[["Vad händer om ett glas kommer trasigt?","Ta en bild och skicka den till oss. Vi skickar ett nytt glas. Har du glaset i Mitt glasskåp går det på två klick."],["Behöver jag ett konto?","Nej. Du kan handla som gäst. Mitt glasskåp sparar dina val i webbläsaren. Loggar du in med Google eller e-post finns allt kvar på alla dina enheter."],["Varför kan min order komma i flera paket?","Många glas skickas direkt från glasbruket eller deras lager i Europa. Det går snabbare och glasen hanteras färre gånger. Du ser antal paket i varukorgen och får spårning för varje."],["Tål glasen diskmaskin?","Det står på varje glas, enligt tillverkarens egen information. Finns uppgiften inte skriver vi det, vi gissar aldrig."],["Kan jag köpa ett enstaka glas?","Ja, i de flesta serier. Bra när ett glas i setet har gått sönder."],["Kan jag prova glasen hemma först?","Provlådan är pausad tills leverantörerna är med på upplägget. Jämför glasen sida vid sida i butiken, där de också visas i skala."],...(POINTS_ON?[["Vad är skålpoäng?","Du får poäng när du handlar, skriver recensioner och delar dukningar. Poängen kan bli gravyr eller presentinslagning. Värdet är ett exempel i visningsversionen."]]:[]),["Vem ansvarar om något är fel?","Vi. Det är SKÅL & CO du handlar av, och det är oss du vänder dig till vid ånger, retur eller reklamation."],["Hur kan jag betala?","Klarna, Swish, kort, Apple Pay och Google Pay."]];
const faqHtml=L=>L.map(f=>`<details><summary>${f[0]}<i></i></summary><div class="a">${f[1]}</div></details>`).join("");
$("#faqAll").innerHTML=faqHtml(FAQ);

/* ---------- Färdiga set: glas som hör ihop, valda för en stund ----------
   it: [produkt, "gäst"] = en per gäst, [produkt, n] = n per påbörjat sextal gäster (karaff).
   Inget eget setpris: summan av förpackningarna som behövs. */
const SETS=[
 {k:"vinkvallen",name:"Vinkvällen",when:"Middag",img:"assets/l-middag.webp",lead:"Rött och vitt i var sitt glas, vatten bredvid och en karaff som låter vinet öppna sig.",guests:6,season:"middag",it:[["bourgogne","gäst"],["vitvin","gäst"],["bolja","gäst"],["karaff",1]]},
 {k:"bubbel",name:"Bubbel för festen",when:"Fest och nyår",img:"assets/set-bubbel.webp",lead:"Flöjten håller bubblorna länge. Highballglaset tar vatten och drinkar när skålen är över.",guests:8,season:"nyar",it:[["perla","gäst"],["boljahigh","gäst"]]},
 {k:"julbordet",name:"Julbordet",when:"Jul",img:"assets/set-jul.webp",lead:"Vatten, vin, bubbel till skålen och ett litet glas till avecen. Allt som behövs för en lång kväll.",guests:10,season:"julbord",it:[["bolja","gäst"],["bourgogne","gäst"],["perla","gäst"],["whisky","gäst"],["karaff",1]]},
 {k:"whiskyhornan",name:"Whiskyhörnan",when:"Hemmabar",img:"assets/set-whisky.webp",lead:"Provglas som samlar doften och en tumbler för whisky med is eller ett glas vatten bredvid.",guests:4,it:[["whisky","gäst"],["bolja","gäst"]]},
 {k:"cocktailbaren",name:"Cocktailbaren",when:"Hemmabar",img:"assets/set-cocktail.webp",lead:"Ett glas på fot för drinkar utan is och ett högt glas för allt med is och tonic.",guests:4,season:"nyar",it:[["nora","gäst"],["boljahigh","gäst"]]},
 {k:"hemmabaren",name:"Hemmabaren",when:"Hemmabar",img:"assets/l-bar.webp",lead:"Ett glas för varje sorts drink: provglas för whisky, cocktailglas på fot, skål för bubbel och en tumbler. Karaffen står framme.",guests:4,it:[["whisky","gäst"],["nora","gäst"],["coupe","gäst"],["bolja","gäst"],["karaff",1]]},
 {k:"langfrukost",name:"Långfrukosten",when:"Helg",img:"assets/l-kaffe.webp",lead:"Espresso, te och en stor kopp för den som vill ha mer. Dubbla väggar håller värmen.",guests:4,it:[["svavar","gäst"],["anga","gäst"],["kaffe","gäst"]]}
];
/* Ett set visas bara när varje glas i det har sin form i sortimentet, annars stämmer inte texten */
SETS.forEach(x=>{x.n=x.it.length;x.it=x.it.map(([id,n])=>[(slot(id)||{}).id,n]).filter(([id],i,L)=>id&&L.findIndex(y=>y[0]===id)===i)});
SETS.splice(0,SETS.length,...SETS.filter(x=>x.it.length===x.n));
const setG={};SETS.forEach(x=>setG[x.k]=x.guests);
function setLines(x,g){return x.it.map(([id,n])=>{const p=byId[id];if(!p)return null;const need=n==="gäst"?g:Math.ceil(g/6)*n;const packs=Math.ceil(need/p.pack);return {p,need,packs,sum:packs*p.price}}).filter(Boolean)}
/* På mobil är listan över glasen hopfälld, så att sidan blir kortare. Bilderna i raden visar ändå vad som ingår. */
const setOpenDefault=()=>!matchMedia("(max-width:640px)").matches;
function setCard(x,big,open){
  const g=setG[x.k],L=setLines(x,g),sum=L.reduce((a,l)=>a+l.sum,0);if(open==null)open=big||setOpenDefault();
  return `<article class="setc${big?" big":""}" data-set="${x.k}"><div class="setc-img"><img src="${esc(x.img)}" alt="" loading="lazy"><span class="mono">${esc(x.when)}</span></div>
  <div class="setc-b"><h3>${esc(x.name)}</h3><p>${esc(x.lead)}</p>
  <details class="setc-d"${open?" open":""}><summary><span>Vad ingår</span><span class="setc-th" aria-hidden="true">${L.map(l=>`<img src="${img(l.p,true)}" alt="">`).join("")}</span></summary><ul class="setc-l">${L.map(l=>`<li><button type="button" data-open="${l.p.id}"><img src="${img(l.p,true)}" alt=""><span><b>${esc(l.p.name)}</b><small>${l.p.pack>1?`${l.packs} × ${esc(packTxt(l.p))}, ${l.packs*l.p.pack} glas${l.packs*l.p.pack>l.need?`, ${l.need} behövs`:""}`:`${l.need} st`}</small></span></button><span class="setc-p">${kr(l.sum)}</span></li>`).join("")}</ul></details>
  <div class="setc-g" role="group" aria-label="Antal gäster för ${esc(x.name)}"><span>Antal gäster</span><button type="button" data-sg="${x.k}~-1" aria-label="Färre gäster"${g<=2?" disabled":""}>−</button><output aria-live="polite">${g}</output><button type="button" data-sg="${x.k}~1" aria-label="Fler gäster"${g>=24?" disabled":""}>+</button></div>
  <div class="setc-sum"><div><b>${kr(sum)}</b><small>${kr(Math.round(sum/g))} per gäst</small></div>
  <div class="setc-a"><button type="button" class="btn btn-primary" data-setbuy="${x.k}">Lägg hela setet i varukorgen</button>${x.season?`<button type="button" class="small-btn" data-settable="${x.k}">Öppna i dukningen</button>`:""}<button type="button" class="small-btn" data-setsave="${x.k}">Spara som lista</button></div></div></div></article>`;
}
function renderSets(){$("#setList").innerHTML=SETS.map(x=>setCard(x)).join("")||`<p class="lead">Nya set är på väg. Duka själv så länge i Dukningsstudion.</p>`}
document.addEventListener("click",e=>{
  const sg=e.target.closest("[data-sg]");
  if(sg){const [k,d]=sg.dataset.sg.split("~");setG[k]=Math.max(2,Math.min(24,setG[k]+ +d));
    const host=sg.closest("[data-set]").parentNode;
    $$(`[data-set="${k}"]`).forEach(c=>{const d=c.querySelector(".setc-d");c.outerHTML=setCard(SETS.find(x=>x.k===k),c.classList.contains("big"),d?d.open:null)});
    const card=host.querySelector(`[data-set="${k}"]`),f=card&&(card.querySelector(`[data-sg="${sg.dataset.sg}"]:not([disabled])`)||card.querySelector("[data-sg]:not([disabled])"));if(f)f.focus();return}
  const b=e.target.closest("[data-setbuy]");
  if(b){const x=SETS.find(s=>s.k===b.dataset.setbuy),L=setLines(x,setG[x.k]),out=L.filter(l=>!inStock(l.p));L.filter(l=>inStock(l.p)).forEach(l=>addCart(l.p.id,l.packs,true));track("tool_add_all",{tool:"set",set:x.k});
    toast(out.length?`${qn(x.name)} ligger i varukorgen, utom ${qn(out.map(l=>l.p.name).join(" och "))} som är slut just nu`:`${x.name} för ${setG[x.k]} ligger i varukorgen`);return}
  const t=e.target.closest("[data-settable]");
  if(t){const x=SETS.find(s=>s.k===t.dataset.settable);applySeason(x.season);T.guests=Math.min(12,Math.max(2,setG[x.k]));T.on=new Set();const out=[];
    /* Varje glas får en egen plats: är första rollen upptagen tas nästa som glaset passar i */
    x.it.forEach(([id])=>{const r=(ROLES.find(r=>r[2].includes(id)&&!T.on.has(r[0]))||[])[0];if(r){T.pick[r]=id;T.on.add(r)}else if(byId[id])out.push(byId[id].name)});
    T.why=[setG[x.k]>12?`Studion visar högst 12 kuvert. Setet för ${setG[x.k]} gäster ligger kvar på sidan Färdiga set.`:"",out.length?out.join(", ")+" fick inte plats i studion.":""].filter(Boolean).join(" ");
    pendingSeason=null;goto("dukning");renderTable();return}
  const v=e.target.closest("[data-setsave]");
  if(v){const x=SETS.find(s=>s.k===v.dataset.setsave),items=x.it.map(i=>i[0]).filter(i=>byId[i]),name=x.name.slice(0,40);
    if(S.lists.some(l=>l.name===name&&l.items.join()===items.join())){toast(x.name+" finns redan som lista i Mitt glasskåp");return}
    S.lists.push({id:"l"+Date.now(),name,type:"egen",items});save();toast(x.name+" är sparat som lista i Mitt glasskåp");nudgeLogin("list")}
});

/* ---------- Gissa glaset: fem snabba frågor om vilket glas som hör till drycken ----------
   Rätt svar är ett glas som är gjort för drycken (tnFit 2). De andra två är gjorda för något annat och har en annan form.
   Förklaringen är glasets egen why. Inga nya påståenden. */
const GAME_N=5,GAME_KEY="skal-gissa";
let GG=null;
const gShuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function gameRounds(){
  const out=[];
  gShuffle(FQ[0].o).forEach(([d,label])=>{
    if(out.length>=GAME_N)return;
    const ok=P.filter(p=>p.cat!=="karaff"&&p.why&&p.avail!==false&&tnFit(p.drinks,d)===2);if(!ok.length)return;
    const right=gShuffle(ok)[0],wrong=[];
    gShuffle(P.filter(p=>p.cat!=="karaff"&&tnFit(p.drinks,d)===0&&p.shape!==right.shape)).forEach(p=>{if(wrong.length<2&&!wrong.some(w=>w.shape===p.shape))wrong.push(p)});
    if(wrong.length<2)return;
    out.push({d,label,right,opts:gShuffle([right,...wrong]),pick:null});
  });
  return out;
}
function gameBest(){try{return +localStorage.getItem(GAME_KEY)||0}catch(e){return 0}}
function openGame(){
  const R=gameRounds();
  if(R.length<3){toast("Spelet behöver fler glas i sortimentet");return}
  GG={R,i:0,score:0};openModal(`<div class="game" id="game"></div>`,"Gissa glaset","game");renderGame();track("tool_use",{tool:"gissa-glaset"});
}
function renderGame(){
  const el=$("#game");if(!el||!GG)return;
  if(GG.i>=GG.R.length){
    const n=GG.score,all=GG.R.length,best=Math.max(gameBest(),n);try{localStorage.setItem(GAME_KEY,best)}catch(e){}
    const msg=n===all?"Alla rätt. Du kan dina glas.":n>=all-1?"Nästan alla rätt. Bra öga.":n>=Math.ceil(all/2)?"Mer än hälften rätt. Glasguiden tar dig resten av vägen.":"Formen spelar större roll än man tror. Läs varför i korten nedan.";
    el.innerHTML=`<span class="mono">Gissa glaset</span><h2 class="game-h" tabindex="-1">${n} av ${all} rätt.</h2><p class="lead">${msg}</p>${best>n?`<p class="note">Ditt bästa: ${best} av ${all}.</p>`:""}
      <div class="game-sum">${GG.R.map(r=>`<button type="button" class="game-row" data-open="${r.right.id}">${useSil(r.right,0)}<span><span class="mono">${esc(r.label)}</span><b>${esc(r.right.name)}</b><small>${esc(r.right.why)}</small></span><i class="${r.pick===r.right?"":"x"}" aria-hidden="true">${r.pick===r.right?"✓":"✕"}</i><span class="sr-only">${r.pick===r.right?"Rätt":"Fel"}</span></button>`).join("")}</div>
      <div class="pdp-actions"><button type="button" class="btn btn-primary" data-game>Spela igen</button><a class="btn btn-ghost" href="glasguiden/">Hitta dina glas med Glasguiden</a></div>`;
    $(".game-h",el).focus();track("tool_complete",{tool:"gissa-glaset",score:n});return;
  }
  const r=GG.R[GG.i],done=!!r.pick;
  el.innerHTML=`<div class="game-top"><span class="mono">Gissa glaset · ${GG.i+1} av ${GG.R.length}</span><span class="game-dots" aria-hidden="true">${GG.R.map((x,k)=>`<i class="${k<GG.i?(x.pick===x.right?"ok":"no"):k===GG.i?"on":""}"></i>`).join("")}</span></div>
    <h2 class="game-h" tabindex="-1">Vilket glas är gjort för ${esc(r.label.toLowerCase())}?</h2>
    <div class="game-opts" role="group" aria-label="Tre glas">${r.opts.map((p,k)=>`<button type="button" class="game-opt${done?(p===r.right?" right":p===r.pick?" wrong":" dim"):""}" data-gpick="${k}"${done?" disabled":""} aria-label="${done?esc(p.name):"Glas "+(k+1)}">${useSil(p,0)}<span>${done?esc(p.name):"Glas "+(k+1)}</span></button>`).join("")}</div>
    <div class="game-out" aria-live="polite">${done?`<p class="game-res"><b>${r.pick===r.right?"Rätt.":"Inte riktigt."}</b> ${esc(r.right.name)}. ${esc(r.right.why)}</p><button type="button" class="btn btn-primary" id="gNext">${GG.i+1<GG.R.length?"Nästa glas":"Se resultatet"}</button>`:`<p class="note">Titta på formen. Svaret och skälet kommer när du har valt.</p>`}</div>`;
  if(done)$("#gNext",el).focus();
}
document.addEventListener("click",e=>{
  if(e.target.closest("[data-game]")){e.preventDefault();if($("#mmenu").classList.contains("open"))closeMenu();openGame();return}
  const o=e.target.closest("[data-gpick]");
  if(o&&GG&&o.closest("#game")){const r=GG.R[GG.i];if(r.pick)return;r.pick=r.opts[+o.dataset.gpick];if(r.pick===r.right)GG.score++;renderGame();return}
  if(e.target.closest("#gNext")&&GG){GG.i++;renderGame();const h=$("#game .game-h");if(h&&GG.i<GG.R.length)h.focus()}
});
/* ---------- 3D: bordet i Dukningsstudion och glaset i Glasguiden ----------
   Själva 3D-delen ligger i src/3d/bord.js och byggs med npm run 3d till docs/assets/bord3d.js. Den hämtas
   först när vyn öppnas. Klarar inte webbläsaren 3D, eller sparar besökaren data, ligger teckningen kvar.
   Glasen ritas ur PROF, höjd och diameter, så riktiga glas fungerar utan nya filer. ?3d tvingar fram 3D (för testerna). */
const V3D="assets/bord3d.js?v=a1743cb0";
const can3d=(()=>{let r;return()=>{if(r!==undefined)return r;
  try{if(new URLSearchParams(location.search).has("3d"))return r=true;
    /* Sökmotorer och automatiska tester får teckningen, som laddas direkt */
    if(navigator.webdriver||navigator.connection&&navigator.connection.saveData)return r=false;
    const g=document.createElement("canvas").getContext("webgl2",{failIfMajorPerformanceCaveat:true});r=!!g;if(g){const x=g.getExtension("WEBGL_lose_context");if(x)x.loseContext()}
  }catch(e){r=false}return r}})();
let mod3d=null;const load3d=()=>mod3d||(mod3d=import(new URL(V3D,document.baseURI).href));
const still3d=()=>matchMedia("(prefers-reduced-motion:reduce)").matches;

/* Dryck och nivå i glaset. Hällningen är den man serverar, inte fullt glas */
const KIND3={vatten:"vatten",bubbel:"bubbel",drink:"drink",ol:"ol",avec:"whisky",dessert:"dessert",karaff:"rott"};
const CL3={vatten:20,rott:15,vitt:12,bubbel:12,drink:14,whisky:4,ol:32,te:18,kaffe:15};
function spec3(p,role,need,as){
  const kind=as||(role==="vin"?(p.drinks.includes("rott")||!p.drinks.includes("vitt")?"rott":"vitt"):role==="kaffe"?(p.shape==="te"?"te":"kaffe"):KIND3[role]||role);
  const cl=role==="karaff"?75:kind==="dessert"?p.vol*.6:kind==="kaffe"&&p.vol<12?p.vol*.6:Math.min(CL3[kind]||p.vol/2,p.vol*.82);
  return {role,id:p.id,shape:PROF[p.shape]?p.shape:"tumbler",h:+p.h||12,d:+p.d||8,ribs:/räffl/i.test((p.why||"")+(p.story||"")),tint:p.props.includes("fargat")?(p.colors||["#6f8f5c"])[0]:null,ceramic:/stengods|porslin|keramik/i.test(p.mat||""),kind,fill:fillY(p.shape,Math.min(.9,cl/(+p.vol||20))),need};
}
/* Porslin, servett, bestick och ljus per stil. Sist: bordsskivans material och färg när Stilens bord är valt */
const PAL3={
  skandinavisk:["#d9cfbf","#f2ece1","#aeb8aa","#efe6d6",0,"tra","#a9825a"],lyx:["#1e1916","#e4dac9","#4a1822","#f0e2c8",1,"tra","#3d2719"],
  naturlig:["#8f7f62","#e9e0cf","#6d7156","#e9dcc0",0,"tra","#84613f"],klassisk:["#e7dfd2","#faf6ee","#e2d8c6","#f6efe2",0,"linne","#ece4d6"],
  minimal:["#7f7c77","#e6e3de","#55524e","#e8e4dc",0,"marmor","#a5a29c"],fargstark:["#2f5a3c","#f1e7d6","#b9552f","#e9b44c",0,"tra","#b48650"],vintage:["#5a2a26","#ecdfc6","#7c1e2c","#ead9b8",1,"tra","#4d2f1d"]};
const TOP3={ek:["tra","#8a6340"],marmor:["marmor","#e6e1d8"],linne:["linne","#d8d0bf"],kol:["tra","#211a16"]};
const GREEN3={julbord:{leaf:"#2c4a2c",dots:["#9a1b22","#7c1420"],size:.72},midsommar:{leaf:"#5d8a3a",dots:["#f4efe2","#e8c04a","#6f86c4"],size:1},krafta:{leaf:"#74923a",dots:["#c23a1e"],size:.7},brollop:{leaf:"#7f9270",dots:["#f6f0e4","#eadfce"],size:1.05}};
function state3(){const q=PAL3[T.style],top=TOP3[T.table]||[q[5],q[6]];
  return {guests:T.guests,items:tableOrder().map(x=>spec3(x.p,x.role[0],x.need)),light:(T.light||(light()?"dag":"kvall")),top:top[0],topColor:top[1],
    palette:{under:q[0],plate:q[1],napkin:q[2],candle:T.season==="julbord"?"#8c1c24":q[3],gold:!!q[4]},green:GREEN3[T.season]||(T.style==="naturlig"?{leaf:"#6d7d52",dots:["#f0e8d6"],size:.8}:null)}}

let T3=null,t3Wait=false,t3Role=null;
function table3d(){
  if(T3){const s=state3();T3.set(s);if(t3Role&&!T.on.has(t3Role))t3Role=null;card3();sync3();return true}
  if(!can3d()||t3Wait)return false;
  t3Wait=true;$("#scene").classList.add("t3-wait");
  load3d().then(m=>{
    if($('[data-view="dukning"]').hidden){t3Wait=false;$("#scene").classList.remove("t3-wait");return}
    const box=$("#t3");box.hidden=false;
    T3=m.createTable(box,{reduced:still3d(),prof:profOf,onPick:r=>{t3Role=r;card3()},onLost:()=>drop3(true)});
    t3Wait=false;$("#scene").classList.remove("t3-wait");$("#scene").classList.add("t3-on");$$("[data-3d]").forEach(b=>b.hidden=false);
    $('[data-tv="side"]').textContent="Runt bordet";renderTable();if(T.view!=="side")T3.view(T.view);
    if(window.__t3test!==undefined)window.__t3test=T3;
    track("tool_use",{tool:"dukning-3d"});
  }).catch(e=>{console.warn("3D",e);drop3(false)});
  return false;
}
/* Tillbaka till teckningen om grafiken försvinner eller filen inte går att hämta */
function drop3(){const t=T3;T3=null;t3Role=null;try{t&&t.dispose()}catch(e){}t3Wait=true;$("#t3").hidden=true;$("#scene").classList.remove("t3-on","t3-wait");$$("[data-3d]").forEach(b=>b.hidden=true);$('[data-tv="side"]').textContent="Från sidan";if(T.view==="seat")T.view="side";card3();renderTable()}
function sync3(){const l=T.light||(light()?"dag":"kvall");$$("[data-tl]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.tl===l)));
  $("#t3").setAttribute("aria-label",`Bordet i 3D med ${T.guests} kuvert. Vrid med piltangenterna.`)}
function card3(){const c=$("#t3Card"),r=t3Role&&ROLES.find(x=>x[0]===t3Role),p=r&&byId[T.pick[r[0]]];
  $("#t3Hint").hidden=!!p||!T3;c.hidden=!p||!T3;if(!p||!T3){c.innerHTML="";return}
  refocus(c,()=>{c.innerHTML=`<div><b>${esc(p.name)}</b><span>${p.cat==="karaff"?kr(p.price):kr(per(p))+" per glas"}${inStock(p)?"":" · slut just nu"}</span></div><div class="t3-acts">${r[2].length>1?`<button class="small-btn" type="button" id="t3Swap">Byt glas</button>`:""}<a class="small-btn" href="glas/${p.id}/" data-open="${p.id}">Se glaset</a></div>`})}
$("#t3Card").addEventListener("click",e=>{if(!e.target.closest("#t3Swap"))return;const r=ROLES.find(x=>x[0]===t3Role),L=r[2].filter(id=>id===T.pick[t3Role]||inStock(byId[id]));T.pick[t3Role]=L[(L.indexOf(T.pick[t3Role])+1)%L.length];renderTable();T3&&T3.mark(t3Role)});
$("#scene").addEventListener("click",e=>{const l=e.target.closest("[data-tl]"),v=e.target.closest("[data-turn]");if(l){T.light=l.dataset.tl;renderTable()}if(v&&T3)T3.turn(+v.dataset.turn*.6)});
$("#t3").addEventListener("keydown",e=>{const k={ArrowLeft:[-.14,0],ArrowRight:[.14,0],ArrowUp:[0,-.1],ArrowDown:[0,.1],"+":[0,0,.9],"-":[0,0,1.1]}[e.key];if(!k||!T3)return;e.preventDefault();T3.key(...k)});
new MutationObserver(()=>{T.light=null;if(T3)renderTable();if(G3&&G3.last)G3.show(G3.last)}).observe(root,{attributes:true,attributeFilter:["data-skin"]});

/* En bild av bordet att spara eller skicka som inbjudan */
$("#tPhoto").addEventListener("click",async e=>{
  if(!T3)return;const b=e.currentTarget;b.disabled=true;
  try{
    const W=1600,H=1200,B=230,ph=await T3.photo(W,H-B),c=document.createElement("canvas");c.width=W;c.height=H;const g=c.getContext("2d"),en=root.lang==="en";
    g.fillStyle="#141110";g.fillRect(0,0,W,H);g.drawImage(ph,0,0);
    await Promise.all(["72px Fraunces","30px 'Hanken Grotesk'"].map(f=>document.fonts.load(f)));
    const head=en?`${tr3(SEASONS[T.season][0])} for ${T.guests}`:`${SEASONS[T.season][0]} för ${T.guests}`;
    g.fillStyle="#eee5d6";g.font="72px Fraunces, serif";g.fillText(head,72,H-B+112);g.fillStyle="#c49a5e";g.font="30px 'Hanken Grotesk', sans-serif";g.fillText(en?"The table is set. Welcome.":"Bordet är dukat. Välkommen.",74,H-B+168);
    g.textAlign="right";g.fillStyle="#eee5d6";g.font="40px Fraunces, serif";g.fillText("SKÅL & CO",W-72,H-B+112);
    const blob=await new Promise(r=>c.toBlob(r,"image/jpeg",.9)),f=new File([blob],"dukning-skal-co.jpg",{type:"image/jpeg"});track("share",{method:"bordsbild"});
    if(navigator.canShare&&navigator.canShare({files:[f]})&&matchMedia("(pointer:coarse)").matches){try{await navigator.share({files:[f],title:head})}catch(x){if(x.name!=="AbortError")throw x}}
    else{const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);toast("Bilden av bordet är sparad.")}
  }catch(x){console.warn(x);toast("Bilden gick inte att göra. Försök igen.")}finally{b.disabled=false}
});
const tr3=t=>translate(t)||t;

/* Glaset i Glasguiden: står på sin sten, byter form och fylls när man väljer dryck */
let G3=null,g3Wait=false;
/* Vanliga mått per form, när inget glas i sortimentet har formen */
const FORM3={rott:{h:23.5,d:11,vol:62},vitt:{h:22,d:8.5,vol:42},flojt:{h:23,d:7,vol:21},whisky:{h:11.5,d:6.6,vol:19},cocktail:{h:16,d:8,vol:15},tumbler:{h:9,d:8.5,vol:30},dubbel:{h:7,d:7,vol:8},te:{h:8,d:9,vol:25},ol:{h:18,d:8.5,vol:40},dessert:{h:11,d:10,vol:25}};
function glass3d(d){
  const dr={rott:"rott",vin:"rott",vitt:"vitt",champagne:"bubbel",whisky:"whisky",cocktail:"drink",ol:"ol",vatten:"vatten",kaffe:"kaffe",te:"te",dessert:"dessert"}[d]||"rott",key=(DRINKSHAPE[d]||DRINKSHAPE.rott)[0];
  const role={rott:"vin",vitt:"vin",bubbel:"bubbel",whisky:"avec",drink:"drink",ol:"ol",vatten:"vatten",kaffe:"kaffe",te:"kaffe",dessert:"dessert"}[dr],p=P.find(x=>x.shape===key)||{id:key,shape:key,...FORM3[key],drinks:[],props:[]};
  const g=spec3(p,role,1,dr);
  if(G3){G3.last=g;G3.show(g);return}
  g3Next=g;if(!can3d()||g3Wait)return;g3Wait=true;
  load3d().then(m=>{const el=$("#g3"),st=el.parentElement;el.hidden=false;if(!el.clientWidth){el.hidden=true;g3Wait=false;return}
    const G=m.createGlass(el,{reduced:still3d(),prof:profOf,onLost:()=>{G3=null;st.classList.remove("g3-on");el.hidden=true}});
    G3={last:g3Next,show:x=>G.show(x,light()?"dag":"kvall"),info:G.info};st.classList.add("g3-on");G3.show(G3.last);if(window.__t3test!==undefined)window.__g3test=G3}).catch(e=>console.warn("3D",e));
}
let g3Next=null;

/* ---------- Villkor: hopp till avsnitt ---------- */
document.addEventListener("click",e=>{
  const j=e.target.closest("[data-lj]");if(!j)return;e.preventDefault();
  const go=()=>{const t=$("#"+j.dataset.lj);if(t)t.scrollIntoView({behavior:reduce?"auto":"smooth",block:"start"})};
  if(curView!=="villkor"){goto("villkor");setTimeout(go,60)}else go();
});

/* ---------- Samtycke och mätpunkter ---------- */
const CONSENT_KEY="skal-consent";
let consent=null;try{consent=localStorage.getItem(CONSENT_KEY)}catch(e){}
const TRACKLOG=[];
/* Händelsenamn följer GA4:s e-handelsnamn, så att en statistiktjänst kan kopplas på utan ändringar.
   Inget skickas förrän besökaren har sagt ja OCH en tjänst är kopplad (till exempel Google Tag Manager som läser dataLayer). */
function track(name,params={}){
  const ev={event:name,...params,ts:new Date().toISOString(),view:curView};
  TRACKLOG.unshift(ev);if(TRACKLOG.length>80)TRACKLOG.pop();
  if(consent==="yes"){window.dataLayer=window.dataLayer||[];window.dataLayer.push(ev)}
}

/* Google Tag Manager. Lämnas tomt tills ett konto finns. Fyll i till exempel "GTM-ABC1234".
   GTM laddas bara efter ja i samtyckesrutan. Annonslagring är alltid nekad (Consent Mode v2). */
const GTM_ID="";
/* Adressen som tar emot en ånger (namn, order, e-post, tidpunkt) och mejlar kunden ett kvitto. Tom i visningsversionen:
   då visas kvittot men inget skickas. Får bara vara en https-adress som svarar med 2xx när ångern är sparad. */
const ANGER_URL="";
let gtmLoaded=false;
function gtag(){window.dataLayer=window.dataLayer||[];window.dataLayer.push(arguments)}
function loadGTM(){
  if(gtmLoaded||!GTM_ID||consent!=="yes")return;gtmLoaded=true;
  gtag("consent","default",{analytics_storage:"granted",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"});
  window.dataLayer.push({"gtm.start":Date.now(),event:"gtm.js"});
  const s=document.createElement("script");s.async=true;s.src="https://www.googletagmanager.com/gtm.js?id="+encodeURIComponent(GTM_ID);document.head.appendChild(s);
}
const itemOf=(p,q=1)=>({item_id:p.id,item_name:p.name,item_category:p.cat,price:p.price,quantity:q});
function showConsent(on,focus=true){$("#consent").hidden=!on;if(on&&focus)setTimeout(()=>$("#consent [data-consent='no']").focus(),50)}
function setConsent(v){consent=v;try{localStorage.setItem(CONSENT_KEY,v)}catch(e){}showConsent(false);toast(v==="yes"?"Tack! Statistik är tillåten.":"Okej, vi mäter ingenting.");if(v==="yes"){loadGTM();track("consent_granted");track("page_view",{page:curView,page_location:location.href})}else if(gtmLoaded)gtag("consent","update",{analytics_storage:"denied"})}
document.addEventListener("click",e=>{
  const c=e.target.closest("[data-consent]");if(c){setConsent(c.dataset.consent);return}
  if(e.target.closest("[data-consent-open]")){e.preventDefault();showConsent(true)}
});

/* ---------- Ångerfunktion ---------- */
function openAnger(orderId){
  const open=S.orders.filter(o=>!o.withdrawn&&Date.now()-o.ts<60*864e5);
  openModal(`<div class="co"><span class="mono">Ångerrätt</span><h2 style="margin:8px 0 10px">Ångra ett köp.</h2><p class="lead" style="font-size:17px">Du har 14 dagars ångerrätt enligt lag. 60 dagars öppet köp är ett exempel i visningsversionen. Fyll i uppgifterna, så får du ett kvitto direkt.</p>
  <form id="angerForm" style="display:grid;gap:10px;margin-top:16px;max-width:520px">
    <label class="note" style="margin:0" for="aName">Ditt namn</label><input class="field" id="aName" autocomplete="name" required>
    <label class="note" style="margin:0" for="${open.length?"aOrder":"aOrderTxt"}">Vilket köp</label>
    ${open.length?`<select class="field" id="aOrder">${open.map(o=>`<option value="${esc(o.id)}" ${o.id===orderId?"selected":""}>${esc(o.id)}, ${fmtDate(o.ts)}, ${kr(o.total)}</option>`).join("")}<option value="">Annat ordernummer</option></select>`:""}
    <input class="field" id="aOrderTxt" placeholder="Ordernummer, till exempel SK123456" ${open.length?"hidden":""} aria-label="Ordernummer">
    <fieldset style="border:0;display:grid;gap:6px"><legend class="note" style="margin:0 0 6px">Hur vill du få bekräftelsen?</legend>
      <label class="radio"><input type="radio" name="aForm" value="mail" checked> Med e-post</label>
      <label class="radio"><input type="radio" name="aForm" value="fil"> Som fil att spara</label></fieldset>
    <input class="field" id="aMail" type="email" autocomplete="email" placeholder="Din e-post" aria-label="E-post för bekräftelsen">
    <button class="btn btn-primary" style="justify-self:start">Fortsätt</button>
  </form></div>`,"Ångra ett köp","anger");
  const mb=$("#mbody");
  $("#aOrder",mb)?.addEventListener("change",e=>{$("#aOrderTxt",mb).hidden=!!e.target.value});
  $$("[name=aForm]",mb).forEach(r=>r.addEventListener("change",()=>{$("#aMail",mb).hidden=$("[name=aForm]:checked",mb).value!=="mail"}));
  $("#angerForm",mb).addEventListener("submit",e=>{e.preventDefault();
    const name=$("#aName",mb).value.trim(),oid=($("#aOrder",mb)?.value||$("#aOrderTxt",mb).value).trim(),form=$("[name=aForm]:checked",mb).value,mail=$("#aMail",mb).value.trim();
    if(!name||!oid){toast("Fyll i namn och ordernummer");return}
    if(form==="mail"&&!mailOk(mail)){toast("Skriv en giltig e-postadress");return}
    $("#mbody").innerHTML=`<div class="co"><span class="mono">Bekräfta</span><h2 style="margin:8px 0 12px">Vill du ångra köpet ${esc(qn(oid))}?</h2><p class="lead" style="font-size:17px">${esc(qn(name))}, när du bekräftar har du frånträtt avtalet. Du får sedan instruktioner för returen.</p><div class="pdp-actions" style="margin-top:18px"><button class="btn btn-primary" id="aYes">Bekräfta ånger</button><button class="btn btn-ghost" data-mclose>Avbryt</button></div></div>`;
    $("#aYes").addEventListener("click",async e=>{
      const at=new Date();
      if(ANGER_URL){
        /* Säg aldrig att ångern är mottagen förrän den är det */
        const b=e.currentTarget;b.disabled=true;let ok=false;
        try{ok=(await fetch(ANGER_URL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({namn:name,order:oid,epost:form==="mail"?mail:"",tid:at.toISOString()})})).ok}catch(err){}
        if(!ok){b.disabled=false;toast("Ångern kunde inte skickas. Försök igen eller mejla oss, så gäller den från i dag.");return}
        if(!b.isConnected)return;
      }
      const stamp=at.toLocaleString("sv-SE",{dateStyle:"long",timeStyle:"short"});
      /* Ett ångrat köp tar med sig glasen ur Mitt glasskåp och poängen som köpet gav */
      const o=S.orders.find(x=>x.id===oid);
      if(o&&!o.withdrawn){o.withdrawn=at.getTime();
        (o.lines||[]).forEach(l=>{const p=byId[l.id],i=p?S.owned.findIndex(x=>x.id===p.id):-1;if(i<0)return;S.owned[i].count-=p.pack*l.q;if(S.owned[i].count<=0)S.owned.splice(i,1)});
        const pts=Math.min(S.points||0,o.pts!=null?o.pts:Math.floor((o.total-(o.ship||0))/10));if(pts>0)addPoints(-pts,"Ångrat köp "+o.id);
        save()}
      track("refund_request",{transaction_id:oid});
      const receipt=`Bekräftelse på ånger\nSKÅL & CO AB\n\nNamn: ${name}\nOrder: ${oid}\nÅngern mottogs: ${stamp}\n\nSkicka tillbaka varan inom 14 dagar. Vi betalar tillbaka inom 14 dagar från i dag, men vi får vänta tills varan kommit tillbaka.\n\n${ANGER_URL?"":"(Visningsversion. Inget köp har gjorts.)"}`;
      let link="";if(form==="fil"){try{link=URL.createObjectURL(new Blob([receipt],{type:"text/plain;charset=utf-8"}))}catch(err){}}
      $("#mbody").innerHTML=`<div class="co"><span class="mono">Kvitto</span><h2 style="margin:8px 0 12px">Ångern är mottagen.</h2><p class="lead" style="font-size:17px">Vi tog emot din ånger för order ${esc(qn(oid))} den ${esc(qn(stamp))}.</p><p style="color:var(--ink2);margin-top:10px">Skicka tillbaka varan inom 14 dagar. Vi betalar tillbaka inom 14 dagar från i dag, men vi får vänta tills varan kommit tillbaka.</p>
      <p class="note">${form==="mail"?`Bekräftelsen skickas till ${esc(qn(mail))}.${ANGER_URL?"":" Visningsversion: inget e-postmeddelande skickas."}`:"Spara kvittot som fil nedan."}</p>
      <div class="pdp-actions" style="margin-top:16px">${link?`<a class="btn btn-primary" href="${link}" download="angerkvitto-${esc(oid)}.txt">Ladda ner kvittot</a>`:""}<button class="btn btn-ghost" data-mclose>Stäng</button></div></div>`;
    });
  });
}
document.addEventListener("click",e=>{const a=e.target.closest("[data-anger]");if(a){e.preventDefault();openAnger(a.dataset.anger||"")}});
/* Länken i orderbekräftelsen: ?angra=%231042 öppnar ångerfunktionen med ordernumret ifyllt */
(()=>{const q=new URLSearchParams(location.search);if(!q.has("angra"))return;
  const id=(q.get("angra")||"").trim().slice(0,40);
  history.replaceState(history.state,"",location.pathname+location.hash);
  const go=()=>{openAnger(id);if(!id||S.orders.some(o=>o.id===id))return;const s=$("#aOrder"),t=$("#aOrderTxt");if(s)s.value="";if(t){t.hidden=false;t.value=id}};
  if(document.readyState==="complete")setTimeout(go,300);else addEventListener("load",()=>setTimeout(go,300),{once:true});
})();

/* ---------- Inloggning till Mitt glasskåp (Firebase: Google och e-post) ----------
   Fyll i FIREBASE_CONFIG från Firebase-konsolen (Projektinställningar, Dina appar).
   Nycklarna är offentliga. Firestore-reglerna gör att varje kund bara når sitt eget dokument: glasskap/{uid}.
   Inne i Claude används i stället claude.use("db") (se connectCloud i 01-core.js). */
const FIREBASE_CONFIG={apiKey:"AIzaSyAZHd10YjyhuzHkjAfHWhEoL1AOw4N3TwQ",authDomain:"skal-co.firebaseapp.com",databaseURL:"https://skal-co-default-rtdb.europe-west1.firebasedatabase.app",projectId:"skal-co",storageBucket:"skal-co.firebasestorage.app",messagingSenderId:"6206948818",appId:"1:6206948818:web:9884bc2ba941fbece7740b"};
const FIREBASE_DB="rtdb"; /* "firestore" eller "rtdb" */
const FB_VER="13.4.0";
const AUTH={user:null,ready:false,api:null,busy:false};
const authOn=()=>!!FIREBASE_CONFIG&&!(window.claude&&typeof window.claude.use==="function");
async function initAuth(){
  if(!authOn()){AUTH.ready=true;renderUserBtn();return}
  try{
    const base=`https://www.gstatic.com/firebasejs/${FB_VER}/`;
    /* Firestore som standard. Har projektet Realtime Database (databaseURL i konfigurationen och FIREBASE_DB="rtdb") används den. */
    const rt=FIREBASE_DB==="rtdb";
    const [app,auth,dbm]=await Promise.all([import(base+"firebase-app.js"),import(base+"firebase-auth.js"),import(base+(rt?"firebase-database.js":"firebase-firestore.js"))]);
    const a=app.initializeApp(FIREBASE_CONFIG),au=auth.getAuth(a);
    au.languageCode="sv";
    let store;
    if(rt){const db=dbm.getDatabase(a);const r=uid=>dbm.ref(db,"glasskap/"+uid);
      store={get:async uid=>{const s=await dbm.get(r(uid));return s.exists()?s.val():null},set:(uid,v)=>dbm.set(r(uid),v),del:uid=>dbm.remove(r(uid))};
      AUTH.rt={ref:path=>dbm.ref(db,path),get:dbm.get,set:dbm.set,update:dbm.update,remove:dbm.remove,onValue:dbm.onValue};}
    else{const db=dbm.getFirestore(a);const r=uid=>dbm.doc(db,"glasskap",uid);
      store={get:async uid=>{const s=await dbm.getDoc(r(uid));return s.exists()?s.data():null},set:(uid,v)=>dbm.setDoc(r(uid),v),del:uid=>dbm.deleteDoc(r(uid))};}
    AUTH.api={auth,au,store};
    auth.onAuthStateChanged(au,u=>onUser(u));
  }catch(e){console.warn("Inloggningen kunde inte laddas",e);AUTH.ready=true;AUTH.failed=true;renderUserBtn();tell()}
}
async function onUser(u){
  const was=AUTH.user&&AUTH.user.uid;
  AUTH.user=u;AUTH.ready=true;
  if(typeof gReset==="function"&&was!==(u&&u.uid))gReset();
  cloud.on=false;cloud.doc=null;cloud.name="";cloud.uid="";clearTimeout(cloud.t);cloud.dirty=false;
  if(u){
    const {store}=AUTH.api,uid=u.uid;
    try{
      const ready=await cloudStart({get:async()=>{const d=await store.get(uid);if(!d||!d.json)return null;try{return JSON.parse(d.json)}catch(e){return null}},set:obj=>store.set(uid,{json:JSON.stringify(obj),ts:Date.now()})},uid);
      if(!AUTH.user||AUTH.user.uid!==uid)return;
      ready();cloud.name=u.displayName||(u.email||"").split("@")[0];cloud.provider="firebase";
      track("login",{method:u.providerData[0]?.providerId==="google.com"?"google":"e-post"});
    }catch(e){if(!AUTH.user||AUTH.user.uid!==uid)return;cloud.name=u.displayName||(u.email||"").split("@")[0];console.warn("Kunde inte läsa glasskåpet",e);toast("Inloggad, men glasskåpet kunde inte hämtas just nu.");AUTH.retry=true}
  }
  tell();
  renderUserBtn();
}
/* Nådde vi inte kontot vid inloggningen provar vi igen när nätet kommer tillbaka eller fliken visas */
const authRetry=()=>{if(AUTH.retry&&AUTH.user&&!cloud.on&&!document.hidden){AUTH.retry=false;onUser(AUTH.user)}else if(cloud.on&&cloud.dirty)flush()};
addEventListener("online",authRetry);document.addEventListener("visibilitychange",authRetry);
function renderUserBtn(){
  const b=$("#userBtn");if(!b)return;
  const u=AUTH.user;
  const nf=S.favs.length,fv=nf?`, ${nf} ${nf===1?"favorit":"favoriter"}`:"";
  $("#userSr").textContent=(u?`, inloggad som ${qn(u.displayName||u.email)}`:", logga in")+fv;
  b.classList.toggle("signed",!!u);
  $(".u-init",b).textContent=u?((u.displayName||u.email||"?").trim()[0]||"?").toUpperCase():"";
}
const AUTHERR={"auth/invalid-credential":"Fel e-post eller lösenord.","auth/wrong-password":"Fel e-post eller lösenord.","auth/user-not-found":"Det finns inget konto med den e-posten.","auth/email-already-in-use":"Det finns redan ett konto med den e-posten. Logga in i stället.","auth/weak-password":"Lösenordet behöver minst 6 tecken.","auth/invalid-email":"E-postadressen ser inte rätt ut.","auth/popup-closed-by-user":"Inloggningen avbröts.","auth/too-many-requests":"För många försök. Vänta en stund och prova igen.","auth/network-request-failed":"Ingen kontakt. Kontrollera uppkopplingen.","auth/requires-recent-login":"Logga in igen först, sedan kan du radera kontot."};
const authMsg=e=>AUTHERR[e&&e.code]||"Något gick fel. Prova igen.";
function openLogin(mode="in",ctx){
  if(!authOn()){toast(window.claude?"Här i Claude sparas glasskåpet på ditt Claude-konto.":"Inloggningen kopplas på snart. Ditt glasskåp sparas i webbläsaren så länge.");return}
  if(!AUTH.api){toast(AUTH.failed?"Inloggningen kunde inte laddas. Prova att ladda om sidan.":"Ett ögonblick, inloggningen laddas.");return}
  const g=`<svg viewBox="0 0 48 48" width="18" height="18" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>`;
  openModal(`<div class="co login"><span class="mono">Mitt glasskåp</span><h2 style="margin:8px 0 8px">${ctx?esc(ctx.h):mode==="up"?"Skapa ditt glasskåp.":"Logga in."}</h2><p class="lead" style="font-size:17px">${ctx?esc(ctx.p):"Din stil, dina favoriter, listor, glas och köp följer med på alla dina enheter."}</p>
  <button class="btn btn-google" id="gLogin">${g} Fortsätt med Google</button>
  <div class="or"><span>eller med e-post</span></div>
  <div class="vtoggle" role="tablist" style="margin-bottom:14px"><button role="tab" data-lm="in" aria-pressed="${mode!=="up"}">Logga in</button><button role="tab" data-lm="up" aria-pressed="${mode==="up"}">Skapa konto</button></div>
  <form id="loginForm" style="display:grid;gap:10px" novalidate>
    ${mode==="up"?`<label class="note" for="lName" style="margin:0">Ditt förnamn</label><input class="field" id="lName" autocomplete="given-name">`:""}
    <label class="note" for="lMail" style="margin:0">E-post</label><input class="field" id="lMail" type="email" autocomplete="email" required>
    <label class="note" for="lPass" style="margin:0">Lösenord${mode==="up"?", minst 6 tecken":""}</label><input class="field" id="lPass" type="password" autocomplete="${mode==="up"?"new-password":"current-password"}" required minlength="6">
    <p class="login-err" id="lErr" role="alert"></p>
    <button class="btn btn-primary">${mode==="up"?"Skapa konto":"Logga in"}</button>
    ${mode==="up"?"":`<button type="button" class="small-btn" id="lReset" style="justify-self:start">Glömt lösenordet?</button>`}
  </form>
  ${ctx?`<button type="button" class="linkbtn" data-mclose style="margin-top:14px">Inte nu, fortsätt utan konto</button>`:""}
  <p class="note" style="margin-top:14px">Genom att skapa ett konto godkänner du att vi sparar ditt glasskåp enligt <a href="villkor/" data-lj="l-integritet" data-mclose>integritetspolicyn</a>.</p></div>`,"Logga in","login");
  const mb=$("#mbody"),err=m=>{$("#lErr",mb).textContent=m||""};
  $$("[data-lm]",mb).forEach(b=>b.addEventListener("click",()=>{const m=$("#lMail",mb).value;openLogin(b.dataset.lm,ctx);$("#lMail",mb).value=m;$(`[data-lm="${b.dataset.lm}"]`,mb).focus()}));
  $("#gLogin",mb).addEventListener("click",()=>googleLogin(err));
  $("#loginForm",mb).addEventListener("submit",async e=>{e.preventDefault();
    const mail=$("#lMail",mb).value.trim(),pass=$("#lPass",mb).value,{auth,au}=AUTH.api;
    if(!mail||pass.length<6){err("Fyll i e-post och ett lösenord på minst 6 tecken.");return}
    const btn=$("#loginForm .btn-primary",mb);btn.disabled=true;
    try{
      if(mode==="up"){const c=await auth.createUserWithEmailAndPassword(au,mail,pass);const n=($("#lName",mb).value||"").trim();if(n)await auth.updateProfile(c.user,{displayName:n.slice(0,40)});try{await auth.sendEmailVerification(c.user)}catch(x){}renderUserBtn();cloud.name=n||cloud.name;toast("Kontot är skapat. Vi skickade en länk för att bekräfta e-posten.")}
      else{await auth.signInWithEmailAndPassword(au,mail,pass);toast("Välkommen tillbaka!")}
      closeModal();if(curView==="glasskap")renderGlasskap();
    }catch(x){err(authMsg(x));btn.disabled=false}
  });
  $("#lReset",mb)?.addEventListener("click",async()=>{const mail=$("#lMail",mb).value.trim();if(!mail){err("Skriv din e-post först.");return}
    try{await AUTH.api.auth.sendPasswordResetEmail(AUTH.api.au,mail);err("");toast("Vi har skickat en länk för att välja nytt lösenord.")}catch(x){err(authMsg(x))}});
}
async function googleLogin(err){
  if(!authOn()||!AUTH.api){openLogin();return}
  const {auth,au}=AUTH.api,p=new auth.GoogleAuthProvider();
  try{await auth.signInWithPopup(au,p);if(modal.classList.contains("open")&&modal.dataset.kind==="login")closeModal();toast("Välkommen! Ditt glasskåp sparas nu på kontot.")}
  catch(e){if(e.code==="auth/popup-blocked"){auth.signInWithRedirect(au,p);return}(err||toast)(authMsg(e))}
}
function wipeLocal(){cloud.on=false;cloud.doc=null;cloud.dirty=false;clearTimeout(cloud.t);S=DEF();accSet(null);writeLocal()}
async function logout(force){
  if(!AUTH.api||!AUTH.user)return;
  clearTimeout(cloud.t);
  if(!force&&!(cloud.on&&await flush())){
    openModal(`<div class="co"><span class="mono">Logga ut</span><h2 style="margin:8px 0 12px">Det senaste är inte sparat än.</h2><p class="lead" style="font-size:17px">Vi når inte ditt konto just nu. Loggar du ut nu försvinner det du ändrat sedan sist. Vänta gärna tills du har nät.</p><div class="pdp-actions" style="margin-top:18px"><button class="btn btn-primary" data-mclose>Vänta</button><button class="btn btn-ghost" id="loForce">Logga ut ändå</button></div></div>`,"Logga ut","logout");
    $("#loForce").addEventListener("click",()=>{closeModal();logout(true)});return}
  try{await AUTH.api.auth.signOut(AUTH.api.au)}catch(e){toast(authMsg(e));return}
  wipeLocal();tell();toast("Du är utloggad. Ditt glasskåp finns kvar på kontot.");
}
/* Tar bort det man delat: listor, dukningar man vill ha röster på och den egna raden i grupper. Reglerna låter ägaren tömma dem */
async function unshareList(pub){const rt=AUTH.rt;if(!rt||!AUTH.user||!pub)return;
  const k=await rt.get(rt.ref("listor/"+pub+"/kopt"));for(const id of Object.keys(k.val()||{}))await rt.remove(rt.ref("listor/"+pub+"/kopt/"+id));
  await rt.set(rt.ref("listor/"+pub+"/meta"),{owner:AUTH.user.uid,borta:true,ts:Date.now()})}
const unshareBord=id=>AUTH.rt&&AUTH.user?AUTH.rt.set(AUTH.rt.ref("bord/"+id+"/meta"),{owner:AUTH.user.uid,borta:true,ts:Date.now()}):Promise.resolve();
async function unshareAll(){const uid=AUTH.user.uid;
  for(const l of S.lists)if(l.pub)await unshareList(l.pub);
  for(const s of S.saved)if(s.bord)await unshareBord(s.bord);
  for(const r of S.rooms){await AUTH.rt.remove(AUTH.rt.ref("rum/"+r.code+"/folk/"+uid));
    const m=(await AUTH.rt.get(AUTH.rt.ref("rum/"+r.code+"/meta"))).val();if(m&&m.host===uid)await AUTH.rt.update(AUTH.rt.ref("rum/"+r.code+"/meta"),{hostName:"Någon"})}}
async function deleteAccount(){
  const u=AUTH.user;if(!u)return;const pw=u.providerData[0]?.providerId==="password";
  openModal(`<div class="co"><span class="mono">Radera konto</span><h2 style="margin:8px 0 12px">Radera kontot och glasskåpet?</h2><p class="lead" style="font-size:17px">Kontot, favoriter, listor, glas och sparade val${POINTS_ON?" och poäng":""} tas bort för gott, och länkar du har delat slutar fungera. Kvitton för köp sparar vi ändå i sju år, eftersom bokföringslagen kräver det.</p>
  <form id="dForm" novalidate>${pw?`<label class="note" for="dPass" style="display:block;margin:16px 0 6px">Ditt lösenord</label><input class="field" id="dPass" type="password" autocomplete="current-password">`:`<p class="note" style="margin-top:14px">Google kan be dig att välja ditt konto igen.</p>`}<p class="login-err" id="dErr" role="alert"></p><div class="pdp-actions" style="margin-top:18px"><button class="btn btn-primary" id="dYes">Ja, radera kontot</button><button type="button" class="btn btn-ghost" data-mclose>Avbryt</button></div></form></div>`,"Radera konto","delacc");
  $("#dForm").addEventListener("submit",async e=>{e.preventDefault();
    const {store,auth,au}=AUTH.api,b=$("#dYes"),err=m=>{const d=$("#dErr");if(d)d.textContent=m};
    if(pw&&!$("#dPass").value){err("Skriv ditt lösenord först.");$("#dPass").focus();return}
    b.disabled=true;err("");
    /* Först bekräftas att det är rätt person. Annars kunde glasskåpet raderas men kontot bli kvar */
    try{
      if(pw)await auth.reauthenticateWithCredential(u,auth.EmailAuthProvider.credential(u.email,$("#dPass").value));
      else await auth.reauthenticateWithPopup(u,new auth.GoogleAuthProvider());
      try{await unshareAll()}catch(x){console.warn("Något delat kunde inte tas bort",x)}
      clearTimeout(cloud.t);cloud.on=false;cloud.doc=null;
      await store.del(u.uid);await auth.deleteUser(u);wipeLocal();tell();closeModal();toast("Kontot är raderat.")
    }catch(x){b.disabled=false;err(authMsg(x))}
  });
}
document.addEventListener("click",e=>{
  const lg=e.target.closest("[data-login]");if(lg){e.preventDefault();if(lg.dataset.login==="google")googleLogin();else openLogin(lg.dataset.login||"in")}
  if(e.target.closest("[data-logout]")){e.preventDefault();logout()}
  if(e.target.closest("[data-delacc]")){e.preventDefault();deleteAccount()}
});
/* ---------- Swipea tillsammans: grupper i Firebase Realtime Database ----------
   rum/{KOD}/meta  {host, hostName, name, theme, deck:[id], ts}   skrivs bara av den som skapade gruppen
   rum/{KOD}/folk/{uid}  {name, ts, votes:{produktid: 2|1|-1}}     varje deltagare skriver bara sin egen rad
   Alla inloggade som har koden kan läsa gruppen. Reglerna finns i README-avsnittet i CLAUDE.md. */
const GTHEMES={alla:["Allt i sortimentet","Vin, bar, vardag och kaffe",p=>p.cat!=="karaff"],middag:["Middag och fest","Vin, bubbel, dessert och karaff",p=>["vin","champagne","dessert","karaff"].includes(p.cat)],bar:["Hemmabaren","Whisky, cocktail och öl",p=>["whisky","cocktail","ol"].includes(p.cat)],vardag:["Vardag","Vatten, kaffe och te",p=>["vatten","kaffe","te"].includes(p.cat)]};
let swMode="solo",G=null,gPending=null,gTheme="alla";
try{gPending=sessionStorage.getItem("skal-rum")||null}catch(e){}
const gOn=()=>authOn()&&FIREBASE_DB==="rtdb";
const gCodeOk=c=>/^[A-Z0-9]{6}$/.test(c||"");
const gMe=()=>AUTH.user?(AUTH.user.displayName||(AUTH.user.email||"").split("@")[0]||"Gäst").slice(0,30):"";
const gLink=c=>urlFor("rum-"+c);
function gErr(e){console.warn("Gruppen",e);toast(/permission/i.test(String(e&&(e.code||e.message)))?"Grupper är inte påslagna i databasen än. Reglerna behöver uppdateras.":"Något gick fel med gruppen. Prova igen.")}
function setSwMode(m){
  swMode=m;$$("[data-swmode]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.swmode===m)));
  const grp=m==="group",inRoom=grp&&G;
  $("#swLobby").hidden=!grp||!!inRoom;$("#swRound").hidden=grp;$("#swWrap").hidden=grp&&!inRoom;
  if(grp&&!inRoom)renderLobby();else renderDeck();
}
/* Byter någon konto eller loggar ut ska inget ligga kvar från den förra */
function gReset(){
  if(G&&G.off)try{G.off()}catch(e){}const had=!!G;G=null;gAsked=false;roomsChecked=false;
  if(had&&curView==="upptack"&&swMode==="group"){history.replaceState(null,"",urlFor("upptack"));setSwMode("group")}
  if(BV){if(BV.off)try{BV.off()}catch(e){}bordPending=BV.id;BV=null}
}
function renderLobby(){keepForm($("#swLobby"),drawLobby)}
function drawLobby(){
  const el=$("#swLobby");if(!el)return;
  const steps=`<ol class="g-steps"><li><b>Skapa en grupp</b><span>Ge den ett namn och välj vilka glas ni ska swipea.</span></li><li><b>Skicka länken</b><span>Till familj, vänner eller den du ska gifta dig med.</span></li><li><b>Se era matchningar</b><span>Glasen alla gillar visas direkt, medan ni swipear.</span></li></ol>`;
  if(!gOn()){el.innerHTML=`<div class="g-lobby"><div><span class="mono">Swipea tillsammans</span><h2>Välj glas ihop med andra.</h2><p class="lead">${window.claude?"Grupper fungerar på den publicerade sajten, där man loggar in med Google eller e-post.":"Grupper kopplas på snart."}</p>${steps}</div></div>`;return}
  if(!AUTH.user){el.innerHTML=`<div class="g-lobby"><div><span class="mono">Swipea tillsammans</span><h2>Välj glas ihop med andra.</h2><p class="lead">Bjud in familj och vänner. Alla swipear samma glas i sin egen mobil, och ni ser direkt vilka ni alla gillar. Gruppen sparas på era konton.</p>${steps}</div>
    <div class="g-card"><h3>Logga in för att börja</h3><p class="note">Alla i gruppen behöver ett konto, så att era val sparas och syns för de andra.</p><button class="btn btn-google" data-login="google">${GSVG} Fortsätt med Google</button><button class="btn btn-ghost" data-login="in" style="margin-top:10px;width:100%">Logga in med e-post</button></div></div>`;return}
  const mine=(S.rooms||[]).slice(0,6);
  el.innerHTML=`<div class="g-lobby"><div><span class="mono">Swipea tillsammans</span><h2>Välj glas ihop med andra.</h2><p class="lead">Skapa en grupp och skicka länken. Alla swipear samma glas, och ni ser direkt vilka ni alla gillar.</p>${steps}
      ${mine.length?`<div class="g-mine"><span class="mono">Dina grupper</span>${mine.map(r=>`<a class="g-room" href="#rum-${esc(r.code)}"><span><b>${esc(r.name)}</b><small>${esc(GTHEMES[r.theme]?.[0]||"")} · kod ${esc(qn(r.code))}</small></span><span aria-hidden="true">→</span></a>`).join("")}</div>`:""}</div>
    <div class="g-card"><form id="gNew"><h3>Ny grupp</h3><label class="note" for="gName">Vad ska ni välja glas till?</label><input class="field" id="gName" maxlength="40" placeholder="Till exempel Bröllopet eller Julbordet" autocomplete="off">
      <span class="note" style="display:block;margin:14px 0 8px">Vilka glas ska ni swipea?</span><div class="g-themes" role="group" aria-label="Vilka glas">${Object.entries(GTHEMES).map(([k,t])=>`<button type="button" class="g-theme" data-gtheme="${k}" aria-pressed="${gTheme===k}"><b>${t[0]}</b><small>${t[1]}</small></button>`).join("")}</div>
      <button class="btn btn-primary" style="width:100%;margin-top:16px">Skapa grupp och bjud in</button></form>
      <div class="or"><span>eller gå med i en grupp</span></div>
      <form id="gJoin" class="inline-form" style="margin:0"><input class="field" id="gCode" maxlength="6" placeholder="Kod, till exempel K7MQ2P" aria-label="Gruppens kod" autocomplete="off" style="text-transform:uppercase"><button class="small-btn">Gå med</button></form></div></div>`;
}
let gBusy=false;
async function gCreate(name,theme){
  if(gBusy)return;
  if(!AUTH.user||!AUTH.rt){openLogin("in");return}
  gBusy=true;const A="ABCDEFGHJKMNPQRSTUVWXYZ23456789";let code="";for(let i=0;i<6;i++)code+=A[Math.floor(Math.random()*A.length)];
  const deck=P.filter(GTHEMES[theme][2]).sort((a,b)=>b.pop-a.pop).map(p=>p.id);
  try{await AUTH.rt.set(AUTH.rt.ref("rum/"+code+"/meta"),{host:AUTH.user.uid,hostName:gMe(),name:name.slice(0,40),theme,deck,ts:Date.now()});
    track("tool_use",{tool:"swipea-tillsammans",action:"skapa"});
    await gOpen(code,true);
  }catch(e){gErr(e)}finally{gBusy=false}
}
async function gOpen(code,isNew){
  if(!gCodeOk(code)){toast("Koden ska vara sex tecken.");return}
  setSwMode("group");
  if(!gOn()){renderLobby();return}
  if(!AUTH.user||!AUTH.rt){gPending=code;try{sessionStorage.setItem("skal-rum",code)}catch(e){}
    if(AUTH.ready&&AUTH.api&&!AUTH.user)openLogin("in",{h:"Du är inbjuden att swipea glas tillsammans.",p:"Logga in med Google eller e-post så är du med direkt. Ni ser vilka glas ni alla gillar."});
    return}
  gPending=null;try{sessionStorage.removeItem("skal-rum")}catch(e){}
  if(G&&G.code===code){setSwMode("group");return}
  gLeave(true);
  const rt=AUTH.rt,uid=AUTH.user.uid;
  try{
    const m=await rt.get(rt.ref("rum/"+code+"/meta"));
    if(!m.exists()){toast("Vi hittar ingen grupp med koden "+qn(code)+".");history.replaceState(null,"",urlFor("upptack"));return}
    await rt.update(rt.ref("rum/"+code+"/folk/"+uid),{name:gMe(),ts:Date.now()});
    const meta=m.val();
    G={code,meta,folk:{},deck:(meta.deck||[]).map(id=>byId[id]).filter(Boolean).map(p=>({p})),i:0,ready:false,hearts:new Set()};
    S.rooms=[{code,name:meta.name,theme:meta.theme,ts:Date.now()},...(S.rooms||[]).filter(r=>r.code!==code)].slice(0,10);save();
    history.replaceState(null,"",urlFor("rum-"+code));
    G.off=rt.onValue(rt.ref("rum/"+code),snap=>{
      if(!G||G.code!==code)return;const v=snap.val()||{};G.meta=v.meta||G.meta;G.folk=v.folk||{};
      if(!G.ready){const mv=(G.folk[uid]&&G.folk[uid].votes)||{};G.i=G.deck.findIndex(c=>mv[c.p.id]==null);if(G.i<0)G.i=G.deck.length;G.ready=true;setSwMode("group")}
      else if(G.i>=G.deck.length&&curView==="upptack"&&swMode==="group")gDone();else renderGroupPanel();
    },gErr);
    if(isNew)setTimeout(gInvite,400);
  }catch(e){gErr(e)}
}
function gLeave(quiet){if(G&&G.off)try{G.off()}catch(e){}G=null;if(!quiet){history.replaceState(null,"",urlFor("upptack"));setSwMode("group")}}
function gSwipe(kind){
  const rt=AUTH.rt,uid=AUTH.user&&AUTH.user.uid;if(!rt||!uid)return;
  const path=p=>rt.ref("rum/"+G.code+"/folk/"+uid+"/votes/"+p.id);
  if(kind==="undo"){if(G.i<=0)return;G.i--;const id=G.deck[G.i].p.id;rt.remove(path(G.deck[G.i].p)).catch(gErr);if(G.hearts.delete(id)){S.favs=S.favs.filter(x=>x!==id);save(true);refreshHearts()}renderDeck();return}
  const c=G.deck[G.i];if(!c)return;
  flyCard(kind);
  rt.set(path(c.p),kind==="save"?2:kind==="yes"?1:-1).catch(gErr);
  if(kind==="save"&&!isFav(c.p.id)){G.hearts.add(c.p.id);S.favs.unshift(c.p.id);save(true);refreshHearts()}
  G.i++;swNext();
}
function gStats(){
  const people=Object.entries(G.folk||{}).map(([uid,f])=>({uid,name:String(f.name||"Gäst"),votes:f.votes||{},me:AUTH.user&&uid===AUTH.user.uid}));
  const n=people.length,len=G.deck.length,w={};
  const items=G.deck.map(({p})=>{let yes=0,love=0,no=0;const who=[],lovers=[];
    people.forEach(f=>{const v=f.votes[p.id];if(v==null)return;const t=tagsOf({p}),k=v===2?1.5:v>0?1:-.6;for(const key in t)w[key]=(w[key]||0)+t[key]*k;
      if(v>0){yes++;who.push(f.me?"dig":qn(f.name.split(" ")[0]))}if(v===2){love++;lovers.push(f.me?"du":qn(f.name.split(" ")[0]))}if(v<0)no++});
    return {p,yes,love,no,who,lovers,score:yes+love*.6-no*.4}});
  return {people,n,len,items,matches:n>=2?items.filter(x=>x.yes===n).sort((a,b)=>b.love-a.love):[],ranked:items.filter(x=>x.yes>0).sort((a,b)=>b.score-a.score),prof:hasStyle(w)?buildProfile(w):null};
}
const lista=a=>a.length<2?a.join(""):a.slice(0,-1).join(", ")+" och "+a[a.length-1];
function renderGroupPanel(){if(G&&curView==="upptack"&&swMode==="group")refocus($("#profile"),drawGroupPanel)}
function drawGroupPanel(){
  const el=$("#profile");if(!el||!G)return;
  const st=gStats(),prog=f=>G.deck.filter(c=>f.votes[c.p.id]!=null).length;
  const row=x=>`<a class="gk-item" href="glas/${x.p.id}/" data-open="${x.p.id}"><img src="${img(x.p,true)}" data-pimg="${x.p.id}" alt=""><div><b>${esc(x.p.name)}</b><small>${kr(per(x.p))} per glas${x.who.length?" · gillas av "+esc(lista(x.who)):""}${x.lovers.length?" · "+esc(lista(x.lovers))+" sparade det":""}</small></div></a>`;
  el.innerHTML=`<span class="mono">Swipea tillsammans</span><h2 class="pc-h">${esc(G.meta.name||"Vår grupp")}</h2>
  <div class="g-code"><span>Kod <b>${esc(G.code)}</b></span><button class="small-btn" data-ginvite>Bjud in</button></div>
  <ul class="g-folk">${st.people.sort((a,b)=>b.me-a.me).map(f=>{const n=prog(f);return `<li><span class="g-av" aria-hidden="true">${esc((f.name[0]||"?").toUpperCase())}</span><span class="g-nm">${esc(f.me?"Du":f.name)}${G.meta.host&&f.uid===G.meta.host?' <small>skapade gruppen</small>':""}</span><span class="g-pr"><i style="--w:${Math.round(n/st.len*100)}%"></i></span><small>${n===st.len?"Klar":f.me?n+" av "+st.len:`<button class="linkbtn" data-gremind="${esc(f.uid)}" aria-label="Påminn ${esc(qn(f.name))}">${n} av ${st.len} · påminn</button>`}</small></li>`}).join("")}</ul>
  ${st.n>=2&&st.people.every(f=>prog(f)===st.len)?`<div class="g-alldone"><b>Alla är klara!</b> ${st.matches.length?(st.matches.length===1?"Ni matchar på ett glas.":"Ni matchar på "+st.matches.length+" glas."):"Här är det ni gillar mest."}</div>`:""}
  ${st.n<2?`<p class="note">Bjud in någon för att se vad ni matchar på. Länken går att skicka i sms, WhatsApp eller mejl.</p>`:""}
  <span class="mono" style="display:block;margin-top:18px">${st.matches.length?"Alla gillar":"Matchningar"}</span>
  ${st.matches.length?`<div class="gk-list g-match">${st.matches.map(row).join("")}</div>`:`<p class="note">${st.n<2?"Matchningarna visas när ni är minst två.":"Inga glas som alla gillar än. Fortsätt swipea."}</p>`}
  ${st.ranked.filter(x=>!st.matches.includes(x)).length?`<span class="mono" style="display:block;margin-top:18px">Flest gillar</span><div class="gk-list">${st.ranked.filter(x=>!st.matches.includes(x)).slice(0,4).map(row).join("")}</div>`:""}
  ${st.prof&&st.n>=2?`<p class="g-prof">Er gemensamma stil: <b>${esc(st.prof.name)}</b>. Ni gillar ${esc(st.prof.summary)}.</p>`:""}
  <div class="pdp-actions" style="margin-top:16px">${st.ranked.length?'<button class="small-btn" data-glist>Gör en önskelista att dela</button><button class="small-btn" data-gsave>Spara i Mitt glasskåp</button>':""}<button class="small-btn" data-gleave>Lämna gruppvyn</button></div>`;
}
function gDone(){
  if(!G)return;const st=gStats(),wait=st.people.filter(f=>!f.me&&G.deck.some(c=>f.votes[c.p.id]==null));
  $("#sprog").style.width="100%";
  $("#deck").innerHTML=`<div class="scard g-done" style="cursor:default"><div><span class="mono">Du är klar</span><h3>${st.matches.length?(st.matches.length===1?"Ni matchar på ett glas.":"Ni matchar på "+st.matches.length+" glas."):st.n<2?"Nu väntar vi på fler.":"Inga gemensamma favoriter än."}</h3><p>${wait.length?esc(wait.map(f=>qn(f.name.split(" ")[0])).join(", "))+" swipear fortfarande. Listan uppdateras direkt.":st.n<2?"Bjud in någon så ser ni vad ni har gemensamt.":"Alla är klara. Se listan bredvid."}</p>${st.n<2?'<button class="btn btn-primary" data-ginvite>Bjud in</button>':""}</div></div>`;
  renderGroupPanel();
}
async function gInvite(){
  if(!G)return;const url=gLink(G.code),text=`Hjälp mig välja glas till ${G.meta.name||"vår grupp"}. Swipea med mig hos SKÅL & CO, så ser vi vilka glas vi båda gillar.`;
  track("share",{method:navigator.share?"dela":"kopiera",content_type:"grupp"});
  if(navigator.share){try{await navigator.share({title:"Swipea glas tillsammans",text,url});return}catch(e){if(e&&e.name==="AbortError")return}}
  copy(text+"\n"+url,"Länken är kopierad. Klistra in den i sms, WhatsApp eller mejl.");
}
document.addEventListener("click",e=>{
  const m=e.target.closest("[data-swmode]");if(m){if(G)history.replaceState(null,"",urlFor(m.dataset.swmode==="solo"?"upptack":"rum-"+G.code));setSwMode(m.dataset.swmode);return}
  const t=e.target.closest("[data-gtheme]");if(t){gTheme=t.dataset.gtheme;$$("[data-gtheme]").forEach(b=>b.setAttribute("aria-pressed",String(b===t)));return}
  if(e.target.closest("[data-ginvite]")){gInvite();return}
  if(e.target.closest("[data-gleave]")){gLeave();return}
  if(e.target.closest("[data-gsave]")&&G){const st=gStats();saveOnce({type:"grupp",title:"Tillsammans: "+(G.meta.name||G.code),data:{code:G.code,ids:(st.matches.length?st.matches:st.ranked).slice(0,6).map(x=>x.p.id)}},"Sparat i Mitt glasskåp");return}
});
document.addEventListener("submit",e=>{
  if(e.target.id==="gNew"){e.preventDefault();const n=$("#gName").value.trim();if(!n){toast("Ge gruppen ett namn");$("#gName").focus();return}gCreate(n,gTheme)}
  if(e.target.id==="gJoin"){e.preventDefault();const c=$("#gCode").value.trim().toUpperCase();if(!gCodeOk(c)){toast("Koden ska vara sex tecken.");return}gOpen(c)}
});
/* Kom någon via en inbjudan innan inloggningen var klar, gå med så fort den är det. */
let gAsked=false;
onState(()=>{if(gPending&&AUTH.user&&AUTH.rt){const c=gPending;gPending=null;
  /* Den som gick vidare utan att logga in får frågan, i stället för att hamna i gruppen senare */
  if(curView==="upptack"&&swMode==="group")gOpen(c);else{try{sessionStorage.removeItem("skal-rum")}catch(e){}if(!(S.rooms||[]).some(r=>r.code===c))showNotis({code:c,k:"inv",v:1,t:"Du är inbjuden till en grupp som väljer glas ihop.",b:"Gå med"})}}else if(gPending&&AUTH.ready&&AUTH.api&&!AUTH.user&&!gAsked&&curView==="upptack"){gAsked=true;openLogin("in",{h:"Du är inbjuden att swipea glas tillsammans.",p:"Logga in med Google eller e-post så är du med direkt. Ni ser vilka glas ni alla gillar."})}else if(swMode==="group"&&!G&&curView==="upptack")renderLobby()});
/* ---------- Delat: önskelistor gäster kan köpa från, dukningar man röstar på, påminnelser i grupper ----------
   listor/{ID}/meta {owner, ownerName, name, type, items:[id], ts}   ägaren skriver. Alla med länken kan läsa.
   listor/{ID}/kopt/{produktid} {name, ts}                           vem som helst kan markera köpt en gång. Ägaren kan ångra.
   bord/{ID}/meta {owner, ownerName, title, data, ts}                ägaren skriver. Inloggade med länken kan läsa.
   bord/{ID}/rost/{uid} {name, v: 1|-1, c, ts}                       var och en skriver sin egen röst.
   rum/{KOD}/paminn/{uid} tidpunkt                                    den som skapade gruppen kan påminna. */
const id10=()=>{const A="ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";let s="";for(let i=0;i<10;i++)s+=A[Math.floor(Math.random()*A.length)];return s};
const idOk=s=>/^[A-Za-z0-9]{10}$/.test(s||"");
const shareLink=h=>urlFor(h);
const firstName=()=>gMe().split(" ")[0];
async function shareOut(title,text,url,msg){
  if(navigator.share){try{await navigator.share({title,text,url});return}catch(e){if(e&&e.name==="AbortError")return}}
  copy(text+"\n"+url,msg||"Länken är kopierad. Klistra in den i sms, WhatsApp eller mejl.");
}
/* Det man höll på med när inloggningen kom i vägen görs klart efteråt */
let afterLogin=null;
function shareReady(h,title,text,url){
  openModal(`<div class="co"><span class="mono">Klart att dela</span><h2 style="margin:8px 0 12px">${esc(h)}</h2><p class="lead" style="font-size:17px">Skicka länken i sms, WhatsApp eller mejl.</p><div class="pdp-actions" style="margin-top:18px"><button class="btn btn-primary" id="shGo">Dela länken</button><button class="btn btn-ghost" data-mclose>Stäng</button></div></div>`,"Dela","dela");
  $("#shGo").addEventListener("click",()=>shareOut(title,text,url));
}
function needLogin(h,p,next){if(next&&!(AUTH.user&&AUTH.rt))afterLogin={fn:next,ts:Date.now()};if(!authOn()){toast("Det här fungerar på den publicerade sajten med inloggning.");return true}if(!AUTH.user||!AUTH.rt){openLogin("in",{h,p});return true}return false}

/* ===== 1. Delade listor ===== */
const listSynced={};
async function pubList(L,late){
  if(needLogin("Logga in för att dela listan.","Då kan gästerna öppna listan, köpa glas och se vad som redan är köpt.",()=>{const x=S.lists.find(l=>l.id===L.id);if(x)pubList(x,true)}))return;
  const rt=AUTH.rt;if(!L.pub){L.pub=id10();save()}
  try{await rt.set(rt.ref("listor/"+L.pub+"/meta"),{owner:AUTH.user.uid,ownerName:firstName(),name:L.name,type:L.type||"egen",items:L.items,ts:Date.now()});listSynced[L.pub]=JSON.stringify([L.name,L.items]);
    track("share",{method:"lank",content_type:"lista"});
    const txt=`${L.name}: här är glasen jag önskar mig hos SKÅL & CO. Du ser vad som redan är köpt.`,url=shareLink("lista-"+L.pub);
    if(late)shareReady("Listan går att dela nu.",L.name,txt,url);else shareOut(L.name,txt,url);
  }catch(e){gErr(e)}
}
/* Håll den delade listan i takt med ändringar i Mitt glasskåp */
onState(()=>{if(!AUTH.user||!AUTH.rt||!cloud.on)return;const uid=AUTH.user.uid;S.lists.forEach(L=>{
  if(!L.pub)return;const pub=L.pub,k=JSON.stringify([L.name,L.items]),was=listSynced[pub];if(was===k)return;listSynced[pub]=k;
  const ref=AUTH.rt.ref("listor/"+pub+"/meta"),put=()=>AUTH.rt.update(ref,{name:L.name,items:L.items,ts:Date.now()});
  /* Första gången: jämför med det gästerna ser, om listan ändrades innan inloggningen var klar */
  (was!==undefined?put():AUTH.rt.get(ref).then(s=>{const m=s.val();if(m&&!m.borta&&m.owner===uid&&JSON.stringify([m.name,m.items||[]])!==k)return put()})).catch(e=>console.warn("Den delade listan",e))})});
const LKOPT={};
function listBought(pub){/* antal köpta, hämtas i bakgrunden */
  if(!AUTH.rt||!pub)return null;const c=LKOPT[pub];
  if(!c||Date.now()-c.t>30000){LKOPT[pub]={n:c?c.n:null,t:Date.now()};AUTH.rt.get(AUTH.rt.ref("listor/"+pub+"/kopt")).then(s=>{const n=s.exists()?Object.keys(s.val()).length:0;const old=LKOPT[pub].n;LKOPT[pub]={n,t:Date.now()};if(old!==n&&curView==="glasskap")keepForm($("#gk"),renderGlasskap);if(old!==n&&curView==="brollop")renderWed()}).catch(()=>{})}
  return LKOPT[pub].n;
}
let LV=null,listPending=null;
function openList(id){
  const el=$("#listaV");if(!el)return;
  if(LV&&LV.id===id){if(LV.meta)renderListView();return}
  if(LV&&LV.off)try{LV.off()}catch(e){}LV=null;
  if(!authOn()){el.innerHTML=`<div class="lv-empty"><h1>Listan kan inte visas här.</h1><p class="lead">Öppna länken på den publicerade sajten.</p></div>`;return}
  if(!AUTH.rt&&AUTH.failed){listPending=null;el.innerHTML=`<div class="lv-empty"><span class="mono">Önskelista</span><h1>Listan kunde inte hämtas.</h1><p class="lead">Kontrollera nätet och ladda om sidan.</p><button type="button" class="btn btn-ghost" onclick="location.reload()">Ladda om</button></div>`;return}
  if(!AUTH.rt){listPending=id;el.innerHTML=`<p class="ai-note" style="padding:40px 0"><i class="spin"></i>Hämtar listan</p>`;return}
  listPending=null;LV={id,meta:null,kopt:{}};
  LV.off=AUTH.rt.onValue(AUTH.rt.ref("listor/"+id),s=>{if(!LV||LV.id!==id)return;const v=s.val();if(!v||!v.meta||v.meta.borta){LV.meta=null;el.innerHTML=`<div class="lv-empty"><span class="mono">Önskelista</span><h1>Vi hittar inte listan.</h1><p class="lead">Länken kan vara fel, eller så har listan tagits bort.</p><a class="btn btn-ghost" href="handla/">Titta på glasen</a></div>`;return}
    LV.meta=v.meta;LV.kopt=v.kopt||{};if(curView==="lista")renderListView()},e=>{el.innerHTML=`<div class="lv-empty"><h1>Listan kunde inte hämtas.</h1><p class="lead">Prova att ladda om sidan.</p></div>`;console.warn(e)});
}
function renderListView(){refocus($("#listaV"),drawListView)}
function drawListView(){
  const el=$("#listaV"),m=LV.meta,k=LV.kopt,mine=AUTH.user&&AUTH.user.uid===m.owner;
  document.title="SKÅL & CO · "+m.name;
  const items=(m.items||[]).map(id=>byId[id]).filter(Boolean),n=items.filter(p=>k[p.id]).length;
  el.innerHTML=`<header class="page-head lv-head"><span class="mono">${m.type==="brollop"?"Bröllopslista":"Önskelista"}</span><h1>${esc(m.name)}</h1><p class="lead">${mine?"Det här är din lista. Dela länken, så ser gästerna vad som redan är köpt.":esc(qn(m.ownerName||"Någon"))+" önskar sig de här glasen. Köp ett och markera det, så köper ingen annan samma."}</p>
    <div class="lv-prog"><span><b>${n}</b> av ${items.length} köpta</span><i style="--w:${items.length?Math.round(n/items.length*100):0}%"></i></div>
    ${mine?`<div class="pdp-actions"><button class="btn btn-primary" data-lvshare>Dela listan</button><a class="btn btn-ghost" href="glasskap/" data-gtab="sparat">Ändra i Mitt glasskåp</a></div>`:""}</header>
  <div class="lv-grid">${items.map(p=>{const b=k[p.id];return `<article class="lv-item${b?" bought":""}"><div class="lv-img" data-open="${p.id}"><img src="${img(p,true)}" data-pimg="${p.id}" alt="${esc(p.name)}" loading="lazy">${b?`<span class="lv-tag">${mine?"Köpt av "+esc(qn(b.name)):"Redan köpt"}</span>`:""}</div>
    <div class="lv-body"><b>${esc(p.name)}</b><small>${esc(p.mat)} · ${packTxt(p)} · ${kr(p.price)}</small>
    <div class="pdp-actions">${b?(mine?`<button class="small-btn" data-lvundo="${p.id}">Ångra köpt</button>`:`<span class="note" style="margin:0">Tack, den är redan köpt.</span>`):`<button class="small-btn" data-add="${p.id}">Lägg i varukorgen</button><button class="small-btn" data-lvbuy="${p.id}">Jag har köpt den</button>`}</div></div></article>`}).join("")||'<p class="lead">Listan är tom än så länge.</p>'}</div>
  <p class="note" style="margin-top:24px">Visningsversion: inget köp görs på riktigt.</p>`;
}
function markBought(pid){
  const p=byId[pid];if(!p||!LV)return;
  openModal(`<div class="co"><span class="mono">Markera som köpt</span><h2 style="margin:8px 0 10px">${esc(p.name)}</h2><p class="lead" style="font-size:17px">Då ser alla andra att den redan är köpt. ${esc(qn(LV.meta.ownerName||"Den som önskar"))} kan se ditt namn.</p>
    <form id="lvForm" style="display:grid;gap:10px;margin-top:14px"><label class="note" for="lvName" style="margin:0">Ditt namn</label><input class="field" id="lvName" maxlength="40" value="${esc(gMe())}" autocomplete="name" required><button class="btn btn-primary">Markera som köpt</button></form></div>`,"Markera som köpt","lvbuy");
  $("#lvForm").addEventListener("submit",async e=>{e.preventDefault();const name=$("#lvName").value.trim().slice(0,40);if(!name){toast("Skriv ditt namn");return}
    try{await AUTH.rt.set(AUTH.rt.ref("listor/"+LV.id+"/kopt/"+pid),{name,ts:Date.now()});closeModal();toast("Tack! Den är markerad som köpt.");track("tool_use",{tool:"delad-lista",action:"kopt"})}
    catch(x){closeModal();toast(/permission/i.test(String(x&&(x.code||x.message)))?"Någon hann markera den före dig.":"Det gick inte. Prova igen.")}});
}

/* ===== 2. Rösta på en dukning ===== */
let BV=null,bordPending=null;
let bordBusy=false;
async function shareBord(late){
  if(needLogin("Logga in för att dela dukningen.","Då kan familj och vänner rösta och kommentera, och du ser svaren i Mitt glasskåp.",()=>shareBord(true))||bordBusy)return;bordBusy=true;
  const id=id10(),title=`${SEASONS[T.season][0]} för ${T.guests}, ${STY[T.style][0].toLowerCase()}`,data={season:T.season,style:T.style,guests:T.guests,on:[...T.on],pick:{...T.pick},table:T.table};
  try{await AUTH.rt.set(AUTH.rt.ref("bord/"+id+"/meta"),{owner:AUTH.user.uid,ownerName:firstName(),title,data,ts:Date.now()});
    S.saved.unshift({type:"dukning",title,data,bord:id,ts:Date.now()});save();
    track("share",{method:"lank",content_type:"dukning"});
    history.replaceState(null,"",urlFor("bord-"+id));openBord(id);
    const h="Vad tycker du om dukningen?",txt=`Vad tycker du om dukningen till ${title.toLowerCase()}? Rösta och kommentera hos SKÅL & CO.`,url=shareLink("bord-"+id);
    if(late)shareReady("Dukningen går att dela nu.",h,txt,url);else shareOut(h,txt,url);
  }catch(e){gErr(e)}finally{bordBusy=false}
}
function openBord(id){
  const el=$("#bordVote");if(!el)return;el.hidden=false;
  if(BV&&BV.id===id)return;
  if(BV&&BV.off)try{BV.off()}catch(e){}BV=null;
  if(!authOn()){el.innerHTML=`<p class="lead">Röstning fungerar på den publicerade sajten.</p>`;return}
  if(!AUTH.user||!AUTH.rt){bordPending=id;el.innerHTML=`<div class="bv"><div><span class="mono">Rösta på dukningen</span><h2>Någon vill veta vad du tycker.</h2><p class="lead" style="font-size:17px">Logga in med Google eller e-post så ser du bordet och kan rösta.</p></div><div class="pdp-actions"><button class="btn btn-google" data-login="google">${GSVG} Fortsätt med Google</button><button class="btn btn-ghost" data-login="in">E-post</button></div></div>`;
    if(AUTH.ready&&AUTH.api&&!AUTH.user&&!bordAsked){bordAsked=true;openLogin("in",{h:"Vad tycker du om dukningen?",p:"Logga in så ser du bordet och kan rösta och kommentera."})}return}
  bordPending=null;bvPick=null;BV={id,meta:null,rost:{},loaded:false};
  BV.off=AUTH.rt.onValue(AUTH.rt.ref("bord/"+id),s=>{if(!BV||BV.id!==id)return;const v=s.val();
    if(!v||!v.meta||v.meta.borta){el.innerHTML=`<div class="bv"><div><h2>Vi hittar inte dukningen.</h2><p class="lead" style="font-size:17px">Länken kan vara fel, eller så har dukningen tagits bort.</p></div><button class="small-btn" data-bvclose>Stäng</button></div>`;return}
    BV.meta=v.meta;BV.rost=v.rost||{};if(!BV.loaded){BV.loaded=true;if(v.meta.data){loadDukning(v.meta.data);if(v.meta.data.table&&TABLES[v.meta.data.table]){T.table=v.meta.data.table;renderTable()}}}
    renderBordVote()},e=>{gErr(e)});
}
let bordAsked=false;
function renderBordVote(){keepForm($("#bordVote"),drawBordVote)}
function drawBordVote(){
  const el=$("#bordVote"),m=BV.meta,uid=AUTH.user.uid,mine=uid===m.owner,R=Object.entries(BV.rost).map(([u,r])=>({u,...r})).sort((a,b)=>b.ts-a.ts),me=BV.rost[uid];
  const up=R.filter(r=>r.v>0).length,dn=R.filter(r=>r.v<0).length;
  el.innerHTML=`<div class="bv"><div class="bv-main"><span class="mono">${mine?"Din delade dukning":"Rösta på dukningen"}</span><h2>${mine?esc(m.title):esc(qn(m.ownerName||"Någon"))+" vill veta vad du tycker."}</h2>
    ${mine?`<p class="lead" style="font-size:17px">Dela länken med familj och vänner. Rösterna syns här direkt.</p>`:`<p class="lead" style="font-size:17px">${esc(m.title)}. Titta på bordet nedanför, byt gärna glas och säg vad du tycker.</p>
    <form id="bvForm"><div class="bv-vote" role="group" aria-label="Din röst"><button type="button" data-bvv="1" aria-pressed="${(bvPick||(me&&me.v)||0)>0}">Snyggt, kör på det</button><button type="button" data-bvv="-1" aria-pressed="${(bvPick||(me&&me.v)||0)<0}">Jag skulle byta något</button></div>
    <label class="note" for="bvC">Kommentar, om du vill</label><textarea class="field" id="bvC" maxlength="200" placeholder="Till exempel: ta coupe i stället för flöjt">${esc(me&&me.c||"")}</textarea><button class="btn btn-primary">${me?"Uppdatera min röst":"Skicka min röst"}</button></form>`}
    </div>
    <div class="bv-side"><div class="bv-tally"><div><b>${up}</b><small>gillar</small></div><div><b>${dn}</b><small>vill byta</small></div></div>
      <ul class="bv-list">${R.map(r=>`<li><span class="g-av" aria-hidden="true">${esc((r.name||"?")[0].toUpperCase())}</span><div><b>${esc(r.u===uid?"Du":r.name||"Gäst")}</b> <small>${r.v>0?"gillar":"vill byta"}</small>${r.c?`<p>${esc(r.c)}</p>`:""}</div></li>`).join("")||'<li class="note">Inga röster än.</li>'}</ul>
      <div class="pdp-actions">${mine?'<button class="small-btn" data-bvshare>Dela igen</button>':""}<button class="small-btn" data-bvclose>Stäng röstningen</button></div></div></div>`;
}
let bvPick=null;
document.addEventListener("click",e=>{
  if(e.target.closest("#tShare")){shareBord();return}
  const v=e.target.closest("[data-bvv]");if(v){bvPick=+v.dataset.bvv;$$("[data-bvv]").forEach(b=>b.setAttribute("aria-pressed",String(b===v)));return}
  if(e.target.closest("[data-bvshare]")&&BV){shareOut("Vad tycker du om dukningen?",`Vad tycker du om dukningen till ${BV.meta.title.toLowerCase()}? Rösta hos SKÅL & CO.`,shareLink("bord-"+BV.id));return}
  if(e.target.closest("[data-bvclose]")){if(BV&&BV.off)try{BV.off()}catch(x){}BV=null;$("#bordVote").hidden=true;$("#bordVote").innerHTML="";history.replaceState(null,"",urlFor("dukning"));return}
  if(e.target.closest("[data-lvshare]")&&LV){const L=S.lists.find(l=>l.pub===LV.id);if(L)pubList(L);else shareOut(LV.meta.name,LV.meta.name+" hos SKÅL & CO",shareLink("lista-"+LV.id));return}
  const lb=e.target.closest("[data-lvbuy]");if(lb){markBought(lb.dataset.lvbuy);return}
  const lu=e.target.closest("[data-lvundo]");if(lu&&LV){AUTH.rt.remove(AUTH.rt.ref("listor/"+LV.id+"/kopt/"+lu.dataset.lvundo)).catch(gErr);return}
  const lp=e.target.closest("[data-lpub]");if(lp){const L=S.lists.find(l=>l.id===lp.dataset.lpub);if(L)pubList(L);return}
  if(e.target.closest("[data-glist]")&&G){const st=gStats(),ids=(st.matches.length?st.matches:st.ranked).slice(0,8).map(x=>x.p.id);if(!ids.length){toast("Swipea lite först, så finns det något att lägga i listan.");return}
    const name=(G.meta.name||"Vår lista").slice(0,40),had=S.lists.find(l=>l.rum===G.code),L=had||{id:"l"+Date.now(),name,type:/bröllop/i.test(name)?"brollop":"egen",items:[],rum:G.code};
    L.items=[...new Set([...L.items,...ids])];if(!had)S.lists.push(L);save();pubList(L);return}
  const rm=e.target.closest("[data-gremind]");if(rm&&G){const f=(G.folk||{})[rm.dataset.gremind],left=G.deck.filter(c=>!(f&&f.votes&&f.votes[c.p.id]!=null)).length;
    if(AUTH.user&&G.meta.host===AUTH.user.uid)AUTH.rt.set(AUTH.rt.ref("rum/"+G.code+"/paminn/"+rm.dataset.gremind),Date.now()).catch(()=>{});
    shareOut("Swipea glas med oss",`Hej ${String(f&&f.name||"").split(" ")[0]}! Du har ${left} glas kvar att swipea i ${G.meta.name||"vår grupp"}. Det tar en minut.`,gLink(G.code),"Påminnelsen är kopierad. Skicka den i sms eller WhatsApp.");return}
});
document.addEventListener("submit",async e=>{
  if(e.target.id!=="bvForm"||!BV)return;e.preventDefault();
  const me=BV.rost[AUTH.user.uid],v=bvPick||(me&&me.v);if(!v){toast("Välj om du gillar dukningen eller vill byta något");return}
  try{await AUTH.rt.set(AUTH.rt.ref("bord/"+BV.id+"/rost/"+AUTH.user.uid),{name:firstName(),v,c:$("#bvC").value.trim().slice(0,200),ts:Date.now()});toast("Tack för din röst!");track("tool_use",{tool:"dukning-rost"})}catch(x){gErr(x)}
});

/* ===== 4. Påminnelser och "alla är klara" ===== */
let roomsChecked=false;
function seenGet(){try{return JSON.parse(localStorage.getItem("skal-rum-sett")||"{}")}catch(e){return {}}}
function seenSet(o){try{localStorage.setItem("skal-rum-sett",JSON.stringify(o))}catch(e){}}
async function checkRooms(){
  if(roomsChecked||!AUTH.user||!AUTH.rt||!(S.rooms||[]).length)return;roomsChecked=true;
  const uid=AUTH.user.uid,seen=seenGet(),notes=[];
  for(const r of S.rooms.slice(0,6)){
    try{const s=await AUTH.rt.get(AUTH.rt.ref("rum/"+r.code));if(!s.exists())continue;const v=s.val(),deck=(v.meta&&v.meta.deck)||[],folk=v.folk||{},me=folk[uid];if(!me)continue;
      const left=f=>deck.filter(id=>!(f.votes&&f.votes[id]!=null)).length,myLeft=left(me),ppl=Object.values(folk),allDone=ppl.length>=2&&ppl.every(f=>left(f)===0);
      const pm=v.paminn&&v.paminn[uid],sn=seen[r.code]||{};
      const matches=allDone?deck.filter(id=>ppl.every(f=>f.votes&&f.votes[id]>0)).length:0;
      if(pm&&myLeft&&pm>(sn.pm||0)){notes.push({code:r.code,k:"pm",v:pm,t:`${esc(qn((v.meta&&v.meta.hostName)||"Någon"))} påminner dig: ${myLeft} glas kvar i ${esc(qn(v.meta.name))}.`,b:"Swipea nu"});continue}
      if(allDone&&!sn.done){notes.push({code:r.code,k:"done",v:1,t:`Alla i ${esc(qn(v.meta.name))} är klara. ${matches?(matches===1?"Ni matchar på ett glas.":"Ni matchar på "+matches+" glas."):"Se vad ni gillar mest."}`,b:"Se resultatet"});continue}
      if(myLeft&&myLeft<deck.length&&!sessionStorage.getItem("skal-rum-left-"+r.code))notes.push({code:r.code,k:"left",v:1,t:`Du har ${myLeft} glas kvar i ${esc(qn(v.meta.name))}.`,b:"Fortsätt"});
    }catch(e){}
  }
  if(notes.length)showNotis(notes[0]);
}
function showNotis(n){
  let el=$("#notis");if(!el){el=document.createElement("div");el.id="notis";el.className="notis";el.setAttribute("role","status");document.body.appendChild(el)}
  el.innerHTML=`<span class="mono">Swipea tillsammans</span><p>${n.t}</p><div class="pdp-actions"><a class="btn btn-primary btn-sm" href="#rum-${esc(n.code)}" data-notisok>${n.b}</a><button class="small-btn" data-notisx>Senare</button></div>`;
  requestAnimationFrame(()=>el.classList.add("on"));
  const done=()=>{const s=seenGet();s[n.code]=s[n.code]||{};if(n.k==="pm")s[n.code].pm=n.v;if(n.k==="done")s[n.code].done=true;seenSet(s);if(n.k==="left")try{sessionStorage.setItem("skal-rum-left-"+n.code,"1")}catch(e){}el.classList.remove("on")};
  $("[data-notisok]",el).addEventListener("click",done);$("[data-notisx]",el).addEventListener("click",done);
}
/* Väntande länkar och påminnelser när inloggningen är klar */
onState(()=>{
  if(afterLogin&&AUTH.user&&AUTH.rt&&cloud.on){const a=afterLogin;afterLogin=null;if(Date.now()-a.ts<6e5)setTimeout(a.fn,0)}
  if(listPending&&(AUTH.rt||AUTH.failed))openList(listPending);else if(LV&&LV.meta&&curView==="lista")renderListView();
  if(bordPending&&AUTH.user&&AUTH.rt)openBord(bordPending);else if(bordPending&&AUTH.ready&&AUTH.api&&!AUTH.user&&curView==="dukning")openBord(bordPending);
  if(AUTH.user&&AUTH.rt&&!roomsChecked)setTimeout(checkRooms,1500);
});

/* ---------- Bröllopslistan (brollop/): en delad lista av typen "brollop" ----------
   Samma lista som i Mitt glasskåp, med en egen sida för att skapa, fylla och dela den. */
const wedList=()=>(S.lists||[]).find(l=>l.type==="brollop");
function renderWed(){keepForm($("#wed"),drawWed)}
function drawWed(){
  const el=$("#wed");if(!el)return;const L=wedList();
  if(!L){el.innerHTML=`<div class="wed-start"><form class="wed-new" id="wedNew" novalidate><h2>Skapa er lista</h2><div class="row"><label>Era namn<input id="wedNames" maxlength="30" placeholder="Till exempel Anna och Kim" autocomplete="off"></label><label>Bröllopsdagen<input id="wedDate" type="date"></label></div><button class="btn btn-primary">Skapa bröllopslistan</button><p class="note">Listan sparas i Mitt glasskåp. För att dela den behöver du logga in.</p></form><img src="assets/w-brollop.webp" srcset="assets/w-brollop-800.webp 800w, assets/w-brollop.webp 1200w" sizes="(max-width:900px) 92vw, 560px" alt="" loading="lazy" width="1200" height="904"></div>`;
    $("#wedDate").min=isoDay();return}
  const items=L.items.map(id=>byId[id]).filter(Boolean),sum=items.reduce((n,p)=>n+p.price,0),bought=L.pub?listBought(L.pub):null;
  
  el.innerHTML=`<section class="wed-head"><div><span class="mono">${L.date?dayTxt(daysTo(L.date),"Dagen har varit")+" · "+esc(dateTxt(L.date)):"Er lista"}</span><h2 data-notr>${esc(L.name)}</h2><p>${items.length?items.length+" glas på listan, "+kr(sum)+" totalt"+(bought!=null?". "+bought+" av "+items.length+" köpta.":"."):"Inga glas än. Välj nedan, eller börja med ett färdigt set."}</p></div>
    <div class="pdp-actions">${items.length?`<button class="btn btn-primary" data-lpub="${esc(L.id)}">${L.pub?"Dela länken igen":"Dela med gästerna"}</button>`:""}${L.pub?`<a class="btn btn-ghost" href="#lista-${esc(L.pub)}">Se listan som gäst</a>`:""}<a class="small-btn" href="glasskap/" data-gtab="sparat">Ändra i Mitt glasskåp</a></div>
    <details class="wed-edit"><summary>Ändra namn eller datum</summary><form class="inline-form" id="wedEdit" novalidate><input class="field" id="weName" maxlength="40" value="${esc(L.name)}" aria-label="Listans namn"><input class="field" id="weDate" type="date" value="${esc(L.date||"")}" aria-label="Bröllopsdagen"><button class="small-btn">Spara</button></form></details></section>
  <section class="wed-sets"><h2>Börja med ett set</h2><div class="wed-chips">${SETS.map((x,i)=>`<button type="button" class="chip" data-wedset="${i}">${esc(x.name)}</button>`).join("")}</div></section>
  <section><h2>Välj glasen</h2><div class="wed-grid">${P.filter(p=>p.avail!==false).map(p=>{const on=L.items.includes(p.id);return `<div class="wed-p"><a href="glas/${p.id}/" data-open="${p.id}"><img src="${img(p,true)}" data-pimg="${p.id}" alt="" loading="lazy"><b>${esc(p.name)}</b><small>${kr(p.price)}</small></a><button type="button" class="small-btn" data-wed="${p.id}" aria-pressed="${on}">${on?"På listan":"Lägg till"}<span class="sr-only"> ${esc(p.name)}</span></button></div>`}).join("")}</div></section>`;
}
document.addEventListener("submit",e=>{if(e.target.id!=="wedEdit")return;e.preventDefault();const L=wedList(),n=$("#weName").value.trim();if(!L)return;
  if(!n){toast("Ge listan ett namn");$("#weName").focus();return}
  L.name=n.slice(0,40);L.date=$("#weDate").value;e.target.parentNode.open=false;$$("input",e.target).forEach(x=>x.defaultValue=x.value);save();toast("Listan är uppdaterad")});
document.addEventListener("submit",e=>{if(e.target.id!=="wedNew")return;e.preventDefault();
  const n=$("#wedNames").value.trim(),d=$("#wedDate").value;
  if(!n){toast("Skriv era namn");$("#wedNames").focus();return}
  if(d&&d<isoDay()){toast("Välj ett datum som inte har varit");return}
  S.lists.push({id:"l"+Date.now(),name:("Bröllop "+n).slice(0,40),type:"brollop",date:d||"",items:[]});save();nudgeLogin("list");
  track("tool_use",{tool:"brollopslistan"});toast("Bröllopslistan är skapad");
  requestAnimationFrame(()=>{const h=$("#wed h2");if(h){h.tabIndex=-1;h.focus({preventScroll:true})}})});
document.addEventListener("click",e=>{
  const w=e.target.closest("[data-wed]");if(w){const L=wedList();if(!L)return;const id=w.dataset.wed;
    if(L.items.includes(id)){L.items=L.items.filter(x=>x!==id);toast(byId[id].name+" är borttaget från listan")}else{L.items.push(id);toast(byId[id].name+" ligger på listan")}save();return}
  const ws=e.target.closest("[data-wedset]");if(ws){const L=wedList(),x=SETS[+ws.dataset.wedset];if(!L||!x)return;
    const add=x.it.map(i=>i[0]).filter(id=>byId[id]&&!L.items.includes(id));L.items.push(...add);save();
    toast(add.length?add.length+" glas från "+qn(x.name)+" ligger på listan":"Allt i setet finns redan på listan")}
});
viewHooks.brollop=renderWed;
onState(()=>{if(curView==="brollop")renderWed()});

/* ---------- Shopify: priser, lager och kassa ----------
   Används bara när SHOPIFY i 01-core.js är ifyllt. Annars är allt som förut (visningsversion).
   Produkternas handle i Shopify = id i P (till exempel "bourgogne"). Skapa dem med npm run shopify:csv.
   Tillägg säljs som egna produkter: "gravyr" och "presentinslagning". Provlådan heter "provlada".
   Kassan är Shopifys egen. Vi tar aldrig emot kortuppgifter i den här koden. */
const SHOP_ADDON={grav:"gravyr",wrap:"presentinslagning"};
const shopVar={};      // handle -> variant-id
let shopReady=false;

async function sf(query,variables){
  const r=await fetch(`https://${SHOPIFY.domain}/api/${SHOPIFY.version}/graphql.json`,{
    method:"POST",
    signal:window.AbortSignal&&AbortSignal.timeout?AbortSignal.timeout(12000):undefined,
    headers:{"Content-Type":"application/json",...(SHOPIFY.token?{"X-Shopify-Storefront-Access-Token":SHOPIFY.token}:{})},
    body:JSON.stringify({query,variables})
  });
  if(!r.ok)throw new Error("Shopify svarade "+r.status);
  const j=await r.json();
  if(j.errors&&j.errors.length)throw new Error(j.errors.map(e=>e.message).join("; "));
  return j.data;
}

// Hämtar pris, jämförpris och lagerstatus för alla produkter och skriver in dem i P.
// Med still=true (från kassan) ritas sidan bara om när något har ändrats, och produktrutan öppnas inte om
const shopSig=()=>JSON.stringify([P.map(p=>[p.price,p.was,p.avail]),ADDP]);
async function syncShop(still){
  const old=shopSig(),found={},add={grav:null,wrap:null};
  let after=null,n=0;
  do{
    const d=await sf(`query($after:String){products(first:100,after:$after){pageInfo{hasNextPage endCursor}nodes{handle availableForSale variants(first:1){nodes{id availableForSale price{amount currencyCode}compareAtPrice{amount}}}}}}`,{after});
    for(const node of d.products.nodes){
      const v=node.variants.nodes[0];if(!v)continue;
      if(v.price.currencyCode!=="SEK")continue;
      found[node.handle]=v.id;
      for(const k in SHOP_ADDON)if(SHOP_ADDON[k]===node.handle)add[k]=Math.round(+v.price.amount);
      const p=byId[node.handle];if(!p)continue;
      p.price=Math.round(+v.price.amount);
      p.was=v.compareAtPrice&&+v.compareAtPrice.amount>+v.price.amount?Math.round(+v.compareAtPrice.amount):undefined;
      p.avail=!!(node.availableForSale&&v.availableForSale);n++;
    }
    after=d.products.pageInfo.hasNextPage?d.products.pageInfo.endCursor:null;
  }while(after);
  Object.keys(shopVar).forEach(k=>delete shopVar[k]);Object.assign(shopVar,found);Object.assign(ADDP,add);
  // Glas som inte finns i Shopify går inte att köpa
  P.forEach(p=>{if(!shopVar[p.id])p.avail=false});
  shopReady=true;
  if(still&&shopSig()===old)return n;
  renderCart();if(viewHooks[curView])viewHooks[curView]();
  const k=keyOf(location.href)||"";
  if(!still&&k.startsWith("p-")&&modal.classList.contains("open")&&modal.dataset.kind==="product")openProduct(k.slice(2));
  return n;
}

// Skapar en Shopify-varukorg och skickar kunden till Shopifys kassa
async function shopCheckout(){
  // Priser och lager kan ha ändrats sedan sidan öppnades. Kunden ska aldrig mötas av en annan summa i kassan
  const before=cartTotal();
  await syncShop(true);
  if(cart.some(l=>byId[l.id]&&!inStock(byId[l.id]))){toast("Något i varukorgen har tagit slut. Ta bort det för att gå vidare.");return}
  if(cartTotal()!==before){toast("Priserna har uppdaterats. Se över summan och gå sedan till kassan.");return}
  const lines=[],missing=[];
  const add=(handle,quantity,attributes)=>{const id=shopVar[handle];if(!id){missing.push(handle);return}lines.push({merchandiseId:id,quantity,...(attributes?{attributes}:{})})};
  for(const l of cart){
    if(l.id==="provlada"){add("provlada",l.q,[{key:"Glas",value:(l.items||[]).map(i=>byId[i]?.name).filter(Boolean).join(", ")}]);continue}
    add(l.id,l.q,l.grav?[{key:"Gravyr",value:l.grav}]:null);
    if(l.grav)add(SHOP_ADDON.grav,l.q,[{key:"Till",value:byId[l.id].name}]);
    if(l.wrap)add(SHOP_ADDON.wrap,l.q,[{key:"Till",value:byId[l.id].name}]);
  }
  if(missing.length){toast("Det här går inte att beställa just nu: "+[...new Set(missing)].map(h=>byId[h]?.name||h).join(", ")+". Ta bort det ur varukorgen.");return}
  const d=await sf(`mutation($input:CartInput!){cartCreate(input:$input){cart{id checkoutUrl lines(first:250){nodes{quantity merchandise{...on ProductVariant{id}}}}}userErrors{message}}}`,{input:{lines,buyerIdentity:{countryCode:"SE"}}});
  const res=d.cartCreate;
  if(res.userErrors&&res.userErrors.length)throw new Error(res.userErrors.map(e=>e.message).join("; "));
  // Räcker inte lagret sänker Shopify antalet och säger det bara i en varning. Säg det här, före kassan
  const got={};res.cart.lines.nodes.forEach(x=>{got[x.merchandise.id]=(got[x.merchandise.id]||0)+x.quantity});
  const few=[];
  new Set(cart.filter(l=>byId[l.id]).map(l=>l.id)).forEach(id=>{
    const mine=cart.filter(l=>l.id===id),have=got[shopVar[id]]||0;let over=mine.reduce((a,l)=>a+l.q,0)-have;
    if(over<=0)return;
    few.push([byId[id].name,have]);
    if(!have){byId[id].avail=false;return}
    for(const l of mine.reverse()){const m=Math.min(over,l.q);l.q-=m;over-=m}
  });
  if(few.length){
    cart=cart.filter(l=>l.q>0);saveCart();renderCart();
    const [name,have]=few[0];
    toast(have?`Det finns bara ${have} förpackningar kvar av ${name}. Varukorgen är ändrad.`.replace("bara 1 förpackningar","bara 1 förpackning"):name+" är slut just nu.");return;
  }
  try{localStorage.setItem(SHOPWAIT,JSON.stringify({id:res.cart.id,ts:Date.now(),total:cartTotal(),lines:cart}))}catch(e){}
  track("begin_checkout",{value:cartTotal(),currency:"SEK"});
  location.href=res.cart.checkoutUrl;
}

/* Efter köpet: Shopify svarar med en tom varukorg (null) när den är betald. Då tömmer vi vår egen
   och lägger glasen i Mitt glasskåp. Gamla väntande köp räknas inte, för då kan varukorgen ha gått ut. */
const SHOPWAIT="skal-shop-kop";
let shopChecking=false;
async function shopDone(){
  if(shopChecking)return;
  let w=null;try{w=JSON.parse(localStorage.getItem(SHOPWAIT)||"null")}catch(e){}
  if(!isObj(w)||!w.id)return;
  const drop=()=>{try{localStorage.removeItem(SHOPWAIT)}catch(e){}};
  if(!(Date.now()-w.ts<3*864e5)){drop();return}
  shopChecking=true;
  try{
    const d=await sf(`query($id:ID!){cart(id:$id){id}}`,{id:w.id});
    if(d.cart)return;
    if(localStorage.getItem(SHOPWAIT)===null)return; // en annan flik hann före
    drop();pullTabs();
    const lines=readCart(JSON.stringify(w.lines));
    lines.forEach(l=>{const c=cart.find(x=>x.key===l.key);if(c)c.q-=l.q});
    cart=cart.filter(l=>l.q>0);saveCart();renderCart();
    addOwned(lines);
    S.orders.unshift({id:"Köp "+new Date(w.ts).toLocaleString("sv-SE",{dateStyle:"short",timeStyle:"short"}),ts:w.ts,total:+w.total||lines.reduce((a,l)=>a+unit(l)*l.q,0),shop:true,lines:lines.map(l=>({id:l.id,q:l.q,grav:l.grav,wrap:l.wrap,items:l.items}))});
    save();
    toast("Tack för köpet! Glasen ligger i Mitt glasskåp.");
  }catch(e){console.warn("Shopify",e)}finally{shopChecking=false}
}

if(shopTest){const b=document.createElement("a");b.className="shoptest";b.href="?testbutik=av";b.textContent="Testbutik. Stäng av";document.body.append(b);b.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();location.href=location.pathname+"?testbutik=av"})}
if(shopOn()){
  shopDone();
  addEventListener("pageshow",e=>{if(e.persisted)shopDone()});
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)shopDone()});
  // Kassan går till Shopify i stället för visningskassan
  $("#checkout").addEventListener("click",e=>{
    e.stopImmediatePropagation();
    if(!cart.length)return;
    const b=e.currentTarget;b.disabled=true;
    shopCheckout().catch(err=>{console.warn(err);toast("Kassan svarar inte just nu. Din varukorg finns kvar.")}).finally(()=>{b.disabled=!cart.length||cart.some(l=>byId[l.id]&&!inStock(byId[l.id]))});
  },true);
  syncShop().catch(err=>{console.warn("Shopify",err);toast("Priserna kunde inte hämtas. Det som visas kan vara inaktuellt.")});
}

/* ---------- Mitt glasskåp ---------- */
const fmtDate=ts=>new Date(ts).toLocaleDateString("sv-SE",{day:"numeric",month:"short"});
const silBox=sh=>`<span class="sil">${sil(sh,"currentColor",6)}</span>`;
let photoState=null;
/* I kväll: Glasguiden baklänges. Välj dryck, få veta vilket av dina egna glas som passar och hur mycket du häller upp.
   Allt kommer ur produktdata (drinks, why, vol) och hällningarna på produktsidan (POUR). Inga nya påståenden. */
const TN_ART={rott:"glas-till-rott-vin",vitt:"glas-till-vitt-vin",champagne:"glas-till-mousserande",whisky:"whiskyglas",cocktail:"glas-till-cocktails",ol:"glas-till-ol",vatten:"glas-till-vatten",kaffe:"glas-till-kaffe",te:"glas-till-te",dessert:"glas-till-dessertvin",karaff:"karaff-och-luftning"};
let tnDrink="";
const tnFit=(dr,d)=>dr.includes(d)?2:(d==="rott"||d==="vitt")&&dr.includes("vin")?1:0;
const shapeDrinks=sh=>[...new Set(P.filter(p=>p.shape===sh&&p.cat!=="karaff").flatMap(p=>p.drinks))];
const pourFor=(p,d)=>{const L=(d==="cocktail"?[...POUR.cocktail,...POUR.vatten.slice(1)]:POUR[d==="rott"||d==="vitt"?"vin":d]||[]).filter(x=>x[1]<=p.vol&&pourOk(p,x[0]));return d==="kaffe"?L.find(x=>x[1]===15)||L[0]:L[0]};
const artBtn=slug=>{const a=artOf(slug);return a?`<a class="small-btn" href="journal/${a[5]}/">${esc(a[2])}</a>`:""};
/* Silhuetten med ett streck där drycken ska stå */
function useSil(p,frac,lab="",drink=""){const gh=112,gw=Math.min(124,gh*p.d/p.h),b=124,y=b-gh*(frac?fillY(p.shape,frac):0);
  return `<svg class="use-sil" viewBox="0 0 150 132" aria-hidden="true"><g transform="${placeSil(SH[p.shape]?p.shape:"tumbler",75,b,gw,gh)}">${frac?`<path fill="${pourC(p,lab,drink)}" d="${liquid(p.shape,fillY(p.shape,frac))}"/>`:""}<path d="${SH[p.shape]||SH.tumbler}" fill="none" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round"/></g>${frac?`<line x1="${75-gw/2-8}" y1="${y}" x2="${75+gw/2+8}" y2="${y}" stroke="var(--accent)" stroke-width="1.5" stroke-dasharray="4 4"/>`:""}</svg>`}
/* Kortet för ett glas: vad det passar till, hur mycket man häller upp, skötsel och varför formen ser ut som den gör */
function useCard(p){
  const pl=pours(p).filter(x=>x[0]!=="Halvfullt"),t=drinkList(p).join(", ");
  const slug=TN_ART[p.cat==="karaff"?"karaff":p.drinks.includes("rott")?"rott":p.drinks.includes("vitt")?"vitt":p.cat];
  return `<div class="use-c"><div class="use-art">${useSil(p,pl.length?Math.min(1,pl[0][1]/p.vol):0,pl.length?pl[0][0]:"")}</div><dl class="use-dl">
    <div><dt class="mono">Passar till</dt><dd>${esc(t[0].toUpperCase()+t.slice(1))}</dd></div>
    ${pl.length?`<div><dt class="mono">Häll upp</dt><dd>${pl.map(([l,c])=>`<span>${pourTxt(p,l,c)}</span>`).join("")}</dd></div>`:""}
    <div><dt class="mono">Diskmaskin</dt><dd>${dishTxt(p)}</dd></div>
    ${p.why?`<div><dt class="mono">Formen</dt><dd>${esc(p.why)}</dd></div>`:""}
  </dl><div class="pdp-actions use-a">${artBtn(slug)}${artBtn("skota-glas")}</div></div>`}
function tonightSec(){
  const own=S.owned.map(o=>{const p=byId[o.id];return {o,p,dr:p?(p.cat==="karaff"?[]:p.drinks):shapeDrinks(o.shape)}});
  let out="";
  if(tnDrink){
    const hit=own.map(x=>({...x,f:tnFit(x.dr,tnDrink)})).filter(x=>x.f).sort((a,b)=>b.f-a.f||(b.p?1:0)-(a.p?1:0)||b.o.count-a.o.count);
    if(hit.length){
      const x=hit[0],p=x.p,pr=p&&pourFor(p,tnDrink),fr=pr?Math.min(1,pr[1]/p.vol):0;
      const kar=(tnDrink==="rott"||tnDrink==="vatten")&&own.some(y=>y.p&&y.p.cat==="karaff");
      out=`<div class="tn-res"><div class="tn-art">${useSil(p||{shape:x.o.shape,d:8,h:15},fr,pr?pr[0]:"",tnDrink)}</div><div class="tn-b"><span class="mono">Ta fram</span><h3 class="gk-h"${p?"":" data-notr"}>${esc(x.o.name)}</h3>
        ${x.f<2?`<p>Det är ett vinglas och fungerar bra. Inget av dina glas är gjort just för den här sorten.</p>`:p&&p.why?`<p>${esc(p.why)}</p>`:p?"":`<p>Formen passar drycken. Måtten på egna glas känner vi inte till.</p>`}
        <ul class="tn-facts">${pr?`<li>${pourTxt(p,pr[0],pr[1])}</li>`:""}<li>Du har ${x.o.count} st hemma</li>${kar?`<li>${tnDrink==="rott"?"Ta fram karaffen också. Den ger vinet luft.":"Ta fram karaffen också, till vattnet på bordet."}</li>`:""}</ul>
        ${hit.length>1?`<p class="note tn-also"><b>Går också:</b> ${hit.slice(1,4).map(y=>`<span${y.p?"":" data-notr"}>${esc(y.o.name)}</span>`).join(", ")}</p>`:""}
        <div class="pdp-actions">${p?`<button type="button" class="small-btn" data-open="${p.id}">Se glaset</button>`:""}${artBtn(TN_ART[tnDrink])}</div></div></div>`;
    }else{
      const has=new Set(own.map(x=>x.o.id)),ser=new Set(own.map(x=>x.p&&x.p.series).filter(Boolean));
      const sug=P.filter(p=>p.cat!=="karaff"&&p.drinks.includes(tnDrink)&&!has.has(p.id)).sort((a,b)=>(ser.has(b.series)?1:0)-(ser.has(a.series)?1:0)||b.pop-a.pop)[0];
      out=`<div class="tn-res none"><div class="tn-b"><h3 class="gk-h">${own.length?"Inget av dina glas är gjort för det.":"Lägg in glasen du har först."}</h3>
        <p>${own.length?"Det här glaset i butiken är gjort för drycken.":"Då letar vi bland dem. Det här glaset i butiken är gjort för drycken."}</p>
        ${sug?`<div class="gk-list"><div class="gk-item"><img src="${img(sug,true)}" data-pimg="${sug.id}" alt=""><div><b>${esc(sug.name)}</b><small>${esc(sug.why||"")}</small></div><button type="button" class="small-btn" data-open="${sug.id}">Se glaset</button></div></div>`:""}
        <div class="pdp-actions">${own.length?"":`<a class="small-btn" href="glasskap/" data-gtab="glas">Lägg till glas</a>`}${artBtn(TN_ART[tnDrink])}</div></div></div>`;
    }
  }
  return `<section class="gk wide gk-tn" id="gkTn"><span class="mono">I kväll</span><h2 class="gk-h">Rätt glas ur ditt eget skåp.</h2><p style="color:var(--ink2)">Välj vad ni ska dricka. Du får veta vilket av dina glas du tar fram och hur mycket du häller upp.</p>
    <div class="chips" role="group" aria-label="Vad ska ni dricka i kväll">${FQ[0].o.map(([k,l])=>`<button type="button" class="chip" data-tn="${k}" aria-pressed="${tnDrink===k}">${l}</button>`).join("")}</div><div class="tn-out" aria-live="polite">${out}</div></section>`}
const GSVG=`<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.6 3.9-5.5 3.9-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.3 14.6 2.3 12 2.3 6.6 2.3 2.3 6.6 2.3 12s4.3 9.7 9.7 9.7c5.6 0 9.3-3.9 9.3-9.5 0-.6-.1-1.1-.2-1.6H12z"/></svg>`;
let gkTab="oversikt";try{gkTab=sessionStorage.getItem("skal-gk-flik")||gkTab}catch(e){}
const setGkTab=k=>{gkTab=k;try{sessionStorage.setItem("skal-gk-flik",k)}catch(e){}};
let gkGuest=false;try{gkGuest=sessionStorage.getItem("skal-gk-guest")==="1"}catch(e){}
const GKTABS=[["oversikt","Översikt"],["glas","Mina glas"],["sparat","Sparat"],["kop","Mina köp"],["konto","Konto"]];
const gkGate=()=>authOn()&&!AUTH.user&&!gkGuest;
function gkLanding(){
  const local=S.favs.length+S.owned.length+S.saved.length+S.lists.reduce((n,l)=>n+l.items.length,0)+(S.profile?1:0)+S.orders.length;
  const arch=["perla","bourgogne","whisky"].map(slot).filter(Boolean);
  const perks=[["Din stil","Swipea eller svara på Glasguiden. Vi lär oss vad du gillar och visar glas som passar dig över hela sidan."],["Dina glas hemma","Lägg in glasen du har. Se vilket glas du tar fram i kväll, vad som saknas i serien och ersätt ett trasigt glas."],["Favoriter och listor","Spara glas, gör en önskelista eller en bröllopslista och dela den med gästerna."],["Dukningar och set","Spara bordet du byggt i Dukningsstudion och seten du vill ha."],["Presentkalendern","Spara födelsedagar och bröllop. Datumen står i ditt glasskåp med dagar kvar."],["Kvitton","Alla köp samlade på ett ställe, med knappen för att ångra."]];
  const roman=["I","II","III","IV","V","VI"];
  return `<section class="gkl">
    <div class="gkl-copy">
      <span class="mono">Mitt glasskåp</span>
      <h1>Ditt eget glasskåp.<em>Alltid med dig.</em></h1>
      <p class="lead">Logga in så lär vi oss din stil, sparar dina glas och listor och visar det som passar just dig. På alla dina enheter.</p>
      <div class="gkl-cta"><button class="btn btn-google" data-login="google">${GSVG} Fortsätt med Google</button><button class="btn btn-ghost" data-login="in">Logga in med e-post</button></div>
      <p class="gkl-small">Ny här? <button class="linkbtn" data-login="up">Skapa ett konto med e-post</button>. Gratis, och bara du ser ditt glasskåp.</p>
      <p class="gkl-small gkl-guest"><button class="linkbtn" data-guest>Fortsätt utan konto</button><span>Allt fungerar, men det du sparar stannar i den här webbläsaren.</span></p>
      ${local?`<p class="gkl-local"><i></i>Du har ${local} ${local===1?"sak":"saker"} sparade i den här webbläsaren. De följer med in när du loggar in.</p>`:""}
    </div>
    <div class="gkl-art" aria-hidden="true">${arch.map((p,i)=>`<div class="arch a${i}"><img src="${img(p,true)}" data-pimg="${p.id}" alt=""></div>`).join("")}<div class="shelf"></div></div>
  </section>
  <section class="gkl-perks"><div class="gkl-perks-head"><span class="mono">Det här finns i ditt glasskåp</span><h2>Allt som gör glasen till dina.</h2></div>
    <ol>${perks.map((p,i)=>`<li><span class="num">${roman[i]}</span><h3>${p[0]}</h3><p>${p[1]}</p></li>`).join("")}</ol>
  </section>`;
}
function renderGlasskap(){
  const el=$("#gk");if(!el)return;
  el.classList.toggle("gk-gate",gkGate());
  if(gkGate()){el.innerHTML=gkLanding();return}
  const prof=S.profile;
  const owned=S.owned;
  const ownedIds=new Set(owned.map(o=>o.id).filter(Boolean));
  const missing=[...new Set(owned.map(o=>byId[o.id]?.series).filter(Boolean))].flatMap(s=>P.filter(p=>p.series===s&&!ownedIds.has(p.id)));
  const recs=recommend(3,[...ownedIds]);
  const upcoming=S.dates.map(d=>({...d,days:daysTo(d.date)})).sort((a,b)=>(a.days<0)-(b.days<0)||a.days-b.days);
  const readNext=ART.map((a,i)=>({a,i})).filter(x=>!S.read.includes(x.i)).sort((x,y)=>score(y.a)-score(x.a)).slice(0,3);
  function score(a){let s=0;if(S.finder&&a[0]===S.finder.drink)s+=2;if(owned.some(o=>byId[o.id]&&(byId[o.id].cat===a[0]||byId[o.id].drinks.includes(a[0]))))s+=1.5;if(a[0]==="skotsel"&&owned.length)s+=1;return s}
  const u=AUTH.user;
  const name=cloud.name?cloud.name.split(" ")[0]:"";
  const status=cloud.on?(cloud.provider==="firebase"?"Sparas på ditt konto":"Sparas på ditt Claude-konto"):"Sparas i den här webbläsaren";
  const nGlas=owned.reduce((n,o)=>n+o.count,0);
  const head=`<header class="gkd-head">
    <div class="gkd-id"><span class="gkd-av" aria-hidden="true">${name?esc(name[0].toUpperCase()):`<svg viewBox="0 0 24 24"><path d="M5.5 21V10.5a6.5 6.5 0 0 1 13 0V21"/><path d="M3.5 21h17"/><path d="M9.8 9.5h4.4c0 2.4-1 3.6-2.2 3.6s-2.2-1.2-2.2-3.6z"/><path d="M12 13.1v3.6M10.4 16.7h3.2"/></svg>`}</span>
      <div><span class="mono">Mitt glasskåp</span><h1>${name?"Hej "+esc(qn(name))+".":"Välkommen."}</h1><p class="gkd-sub ${cloud.on?"on":""}"><i></i>${status}</p></div></div>
    <dl class="gkd-stats"><div><dt>Favoriter</dt><dd>${S.favs.length}</dd></div><div><dt>Glas hemma</dt><dd>${nGlas}</dd></div>${POINTS_ON?`<div><dt>Skålpoäng</dt><dd>${S.points||0}</dd></div>`:`<div><dt>Listor</dt><dd>${S.lists.length}</dd></div>`}</dl>
  </header>`;
  const guestBar=authOn()&&!u?`<div class="gkd-guest"><p><b>Du använder glasskåpet utan konto.</b> Logga in så sparas din stil och allt du sparat på kontot.</p><div class="pdp-actions"><button class="btn btn-google btn-sm" data-login="google">${GSVG} Fortsätt med Google</button><button class="small-btn" data-login="in">E-post</button></div></div>`:"";
  const tabs=`<div class="gkd-tabs" role="group" aria-label="Delar av Mitt glasskåp">${GKTABS.map(([k,v])=>`<button type="button" data-gtab="${k}" aria-pressed="${gkTab===k}">${v}</button>`).join("")}</div>`;
  const T={};
  T.oversikt=`<section class="gk ${POINTS_ON?"span8":"wide"} gk-feature"><span class="mono">Din stil</span>${prof?`<h2 class="gk-h">${esc(prof.name)}</h2><p style="color:var(--ink2)">Du gillar ${esc(prof.summary)}.</p>`:`<h2 class="gk-h">Vi känner dig inte än.</h2><p style="color:var(--ink2)">Svep några glas i Glas-swipe eller svara på Glasguiden. Sedan anpassas förslagen på hela sidan efter dig.</p>`}
    ${S.finder?`<p class="note">Glasguiden: ${esc(finderSummary(S.finder))}. <a href="glasguiden/">Se förslagen</a></p>`:""}
    <div class="pdp-actions"><a class="small-btn" href="upptack/">${prof?"Swipea igen":"Starta Glas-swipe"}</a><a class="small-btn" href="glasguiden/">Glasguiden</a></div>
    ${recs.length&&(prof||S.finder||owned.length)?`<div class="gk-list">${recs.map(r=>`<a class="gk-item" href="glas/${r.p.id}/" data-open="${r.p.id}"><img src="${img(r.p,true)}" data-pimg="${r.p.id}" alt=""><div><b>${esc(r.p.name)}</b><small>${esc(r.why||r.p.why)}</small></div><span>${kr(r.p.price)}</span></a>`).join("")}</div>`:""}
  </section>
  ${owned.length?tonightSec():""}
  ${POINTS_ON?`<section class="gk span4"><span class="mono">Skålpoäng</span><div class="points" style="margin:10px 0 6px">${S.points||0}</div><p style="color:var(--ink2)">500 poäng ger fri gravyr. 300 poäng ger presentinslagning.</p>
    <div class="gk-list">${S.pointsLog.slice(0,3).map(l=>`<div style="display:flex;justify-content:space-between;font-size:14px;color:var(--ink2)"><span>${esc(l.why)}</span><span>${l.n>0?"+"+l.n:"−"+Math.abs(l.n)}</span></div>`).join("")||'<p class="gk-empty">Du får poäng när du handlar, skriver recensioner och delar dukningar.</p>'}</div>
    <p class="note">Poängvärdet är ett exempel i visningsversionen.</p>
  </section>`:""}
  <section class="gk wide g-gk"><div><span class="mono">Swipea tillsammans</span><h2 class="gk-h">${(S.rooms||[]).length?"Dina grupper":"Välj glas ihop med andra."}</h2>${(S.rooms||[]).length?`<div class="g-mine">${S.rooms.slice(0,4).map(r=>`<a class="g-room" href="#rum-${esc(r.code)}"><span><b>${esc(r.name)}</b><small>Kod ${esc(qn(r.code))}</small></span><span aria-hidden="true">→</span></a>`).join("")}</div>`:`<p style="color:var(--ink2)">Bjud in familj eller vänner, swipea samma glas och se vilka ni alla gillar. Perfekt inför bröllop, flytt eller julbord.</p>`}</div><a class="btn btn-ghost" href="#tillsammans">${(S.rooms||[]).length?"Ny grupp":"Starta en grupp"}</a></section>
  <section class="gk"><span class="mono">Ett glas gick sönder?</span><h2 class="gk-h">${owned.length?"Ersätt det på två klick.":"Lägg in glasen du har."}</h2>
    ${owned.length?`<div class="gk-list">${owned.slice(0,4).map(o=>`<div class="gk-item">${byId[o.id]?`<img src="${img(byId[o.id],true)}" data-pimg="${o.id}" alt="">`:silBox(o.shape)}<div><b>${esc(o.name)}</b><small>${o.count} st hemma</small></div><button class="small-btn" data-broke="${S.owned.indexOf(o)}">Ett gick sönder<span class="sr-only">, ${esc(byId[o.id]?o.name:qn(o.name))}</span></button></div>`).join("")}</div>${owned.length>4?`<a class="small-btn" href="glasskap/" data-gtab="glas">Alla ${owned.length} glas</a>`:""}`
    :`<p style="color:var(--ink2)">Då ser du vad som saknas i serien, och går något sönder hittar du samma glas direkt.</p><a class="small-btn" href="glasskap/" data-gtab="glas">Lägg till glas</a>`}
  </section>
  ${missing.length?`<section class="gk"><span class="mono">Komplettera din serie</span><h2 class="gk-h">Hör ihop med det du har.</h2><div class="gk-list">${missing.slice(0,3).map(p=>`<div class="gk-item"><img src="${img(p,true)}" data-pimg="${p.id}" alt="" data-open="${p.id}" style="cursor:pointer"><div><b>${plink(p)}</b><small>Serie ${esc(p.series)} · ${kr(p.price)}</small></div><button class="small-btn" data-add="${p.id}">Köp<span class="sr-only"> ${esc(p.name)}</span></button></div>`).join("")}</div></section>`:""}
  <section class="gk"><span class="mono">Kalender</span><h2 class="gk-h">Kommande presenter</h2>
    <div class="gk-list">${upcoming.map(d=>`<div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><span>${esc(d.name)}<small style="display:block;color:var(--muted)">${dayTxt(d.days,"Har passerat")} · ${esc(dateTxt(d.date))}</small></span><span style="display:flex;gap:6px"><a class="small-btn" href="present/">Hitta present</a><button class="small-btn" data-ddel="${S.dates.indexOf(S.dates.find(x=>x.name===d.name&&x.date===d.date))}" aria-label="Ta bort">×</button></span></div>`).join("")||'<p class="gk-empty">Spara födelsedagar och bröllop i Presentguiden.</p>'}</div>
    <p class="note">Påminnelser skickas inte i visningsversionen. Datumen står här.</p>
  </section>
  <section class="gk"><span class="mono">Läsning för dig</span><h2 class="gk-h">Utvalt utifrån dina glas</h2>
    <div class="gk-list">${readNext.map(x=>`<button class="small-btn" data-art="${x.i}" style="justify-content:flex-start;text-align:left">${esc(x.a[2])}</button>`).join("")||'<p class="gk-empty">Du har läst allt. Snyggt.</p>'}</div>
  </section>`;
  T.glas=tonightSec()+`<section class="gk span7"><span class="mono">Mina glas</span><h2 class="gk-h">Det du redan har.</h2><p style="color:var(--ink2)">Lägg till glasen du har hemma. Då ser du vad som saknas i serien, och om något går sönder ersätter du det på två klick.</p>
    <div class="gk-list">${owned.map((o,i)=>{const p=byId[o.id];return `<div class="gk-own"><div class="gk-item">${p?`<img src="${img(p,true)}" data-pimg="${p.id}" alt="">`:silBox(o.shape)}<div><b>${esc(o.name)}</b><small>${o.count} st${p?" · serie "+esc(p.series):" · "+esc(SHNAME[o.shape]||"eget glas")}</small></div><div class="acts"><button class="small-btn" data-broke="${i}">Ett gick sönder</button><button class="small-btn" data-ocount="${i}~1" aria-label="En till">+</button><button class="small-btn" data-ocount="${i}~-1" aria-label="En färre">−</button></div></div>${p?`<details class="use-d"><summary>Så använder du glaset<span class="sr-only">, ${esc(p.name)}</span></summary>${useCard(p)}</details>`:""}</div>`}).join("")||'<p class="gk-empty">Inga glas än. Lägg till från vårt sortiment eller ett eget glas nedan.</p>'}</div>
    <form class="inline-form" id="ownAdd"><select id="ownSel" aria-label="Välj glas"><option value="">Lägg till ett glas från sortimentet</option>${P.map(p=>`<option value="${p.id}">${esc(p.name)}</option>`).join("")}</select><input id="ownCnt" type="number" min="1" max="48" value="2" aria-label="Antal" style="max-width:90px"><button class="small-btn">Lägg till</button></form>
    <form class="inline-form" id="ownCustom"><input id="ownName" placeholder="Eller ett eget glas, till exempel Mormors vinglas" aria-label="Namn på eget glas"><select id="ownShape" aria-label="Form">${Object.entries(SHNAME).map(([k,v])=>`<option value="${k}">${v}</option>`).join("")}</select><button class="small-btn">Lägg till eget</button></form>
    ${missing.length?`<div style="margin-top:20px"><span class="mono">Saknas i serien</span><div class="gk-list">${missing.map(p=>`<a class="gk-item" href="glas/${p.id}/" data-open="${p.id}"><img src="${img(p,true)}" data-pimg="${p.id}" alt=""><div><b>${esc(p.name)}</b><small>Samma serie som dina glas</small></div><span>${kr(p.price)}</span></a>`).join("")}</div></div>`:""}
  </section>
  <section class="gk span5"><span class="mono">Fotografera ditt glas</span><h2 class="gk-h">Vilket glas är det här?</h2><p style="color:var(--ink2)">Ta en bild på ett glas du har. Vi känner igen formen och föreslår glas som matchar eller kompletterar.</p>
    <div class="photo-drop" id="photoDrop" tabindex="0" role="button">${photoState?.url?`<img src="${photoState.url}" alt="Ditt foto">`:`<span>Klicka för att välja eller ta en bild</span>`}</div>
    <div id="photoOut"></div>
  </section>`;
  T.sparat=`<section class="gk"><span class="mono">Favoriter</span><h2 class="gk-h">${S.favs.length?S.favs.length+" sparade":"Inga favoriter än"}</h2>
    <div class="gk-list">${S.favs.map(id=>byId[id]).filter(Boolean).map(p=>`<div class="gk-item"><img src="${img(p,true)}" data-pimg="${p.id}" alt="" data-open="${p.id}" style="cursor:pointer"><div><b>${plink(p)}</b><small>${kr(p.price)}</small></div><div class="acts"><button class="small-btn" data-add="${p.id}">Köp</button><button class="small-btn" data-fav="${p.id}" aria-pressed="true" aria-label="Ta bort favorit">${heartSvg}</button></div></div>`).join("")||'<p class="gk-empty">Tryck på hjärtat på ett glas, eller swipea uppåt i Glas-swipe.</p>'}</div>
  </section>
  <section class="gk"><span class="mono">Listor</span><h2 class="gk-h">Önskelistor och bröllopslistor.</h2>
    ${S.lists.map(l=>`<div style="margin-top:14px"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b>${esc(l.name)}</b><span class="acts" style="display:flex;gap:6px;flex-wrap:wrap">${l.pub?`<a class="small-btn" href="#lista-${esc(l.pub)}">${(n=>n==null?"Öppna":n+" av "+l.items.length+" köpta")(listBought(l.pub))}</a>`:""}<button class="small-btn" data-lpub="${esc(l.id)}">${l.pub?"Dela igen":"Dela länk"}</button>${l.id!=="onske"?`<button class="small-btn" data-ldel="${esc(l.id)}">Ta bort</button>`:""}</span></div><div class="gk-list">${l.items.map(id=>byId[id]).filter(Boolean).map(p=>`<div class="gk-item"><img src="${img(p,true)}" data-pimg="${p.id}" alt=""><div><b>${esc(p.name)}</b><small>${kr(p.price)}</small></div><button class="small-btn" data-lrm="${esc(l.id)}~${p.id}">Ta bort</button></div>`).join("")||'<p class="gk-empty">Tom. Spara glas hit från produktsidan.</p>'}</div></div>`).join("")}
    <form class="inline-form" id="listNew"><input id="listName" placeholder="Ny lista, till exempel Bröllop 2027" aria-label="Namn på ny lista"><button class="small-btn">Skapa</button></form>
    <p class="note">Dela länken, så kan gästerna köpa glas och markera dem. Alla ser vad som redan är köpt.</p>
  </section>
  <section class="gk"><span class="mono">Sparade val</span><h2 class="gk-h">Dukningar och förslag.</h2>
    <div class="gk-list">${((row,n)=>S.saved.slice(0,n).map(row).join("")+(S.saved.length>n?`<details class="gk-rest"><summary>Visa ${S.saved.length-n} till</summary><div class="gk-list">${S.saved.slice(n).map((s,i)=>row(s,i+n)).join("")}</div></details>`:""))((s,i)=>`<div class="gk-item"><span class="sil">${sil(s.type==="dukning"?"rott":s.type==="kit"?"whisky":s.type==="swipe"?"coupe":"vitt","currentColor",6)}</span><div><b>${esc(s.title)}</b><small>${fmtDate(s.ts)}</small></div><div class="acts">${s.bord?`<a class="small-btn" href="#bord-${esc(s.bord)}">Röster</a>`:""}<button class="small-btn" data-sopen="${i}">Öppna</button><button class="small-btn" data-sdel="${i}" aria-label="Ta bort">×</button></div></div>`,8)||'<p class="gk-empty">Spara en dukning, ett barkit eller dina förslag från Glasguiden.</p>'}</div>
  </section>
  <section class="gk"><span class="mono">Bevakningar</span><h2 class="gk-h">Serier du följer</h2>
    <div class="gk-list">${S.watches.map((w,i)=>`<div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><span>${esc(w.series)}<small style="display:block;color:var(--muted)">Nyheter och prisändringar</small></span><button class="small-btn" data-wdel="${i}">Sluta</button></div>`).join("")||'<p class="gk-empty">Bevaka en serie från produktsidan.</p>'}</div>
    <p class="note">Notiser skickas inte i visningsversionen. Bevakningarna sparas här.</p>
  </section>`;
  T.kop=`<section class="gk wide"><span class="mono">Kvitton</span><h2 class="gk-h">${S.orders.length?"Dina köp":"Inga köp än"}</h2>
    <div class="gk-list">${S.orders.map(o=>`<div style="display:flex;justify-content:space-between;gap:10px;padding:10px 0;border-bottom:1px solid var(--line);font-size:15px"><span><b>${esc(o.id)}</b> · ${fmtDate(o.ts)}<small style="display:block;color:var(--muted)">${o.lines.map(l=>l.id==="provlada"?"Provlåda":esc(byId[l.id]?.name||"")).join(", ")}</small>${o.shop?`<small style="display:block;color:var(--muted)">Frakt och ordernummer står i orderbekräftelsen.</small>`:""}</span><span style="text-align:right">${kr(o.total)}<br>${o.withdrawn?`<small style="color:var(--muted)">Ångrat ${fmtDate(o.withdrawn)}</small>`:Date.now()-o.ts<60*864e5?`<button class="small-btn" data-anger="${esc(o.id)}" style="margin-top:6px">Ångra köpet</button>`:""}</span></div>`).join("")||'<p class="gk-empty">Dina kvitton samlas här, med knappen för att ångra ett köp.</p>'}</div>
  </section>`;
  const acct=authOn()?(u?`<section class="gk wide acct"><div><span class="mono">Ditt konto</span><h2 class="gk-h">${esc(u.displayName||"Inloggad")}</h2><p style="color:var(--ink2)">${esc(u.email||"")}${u.email&&!u.emailVerified&&u.providerData[0]?.providerId==="password"?" · bekräfta e-posten via länken vi skickade":""}</p></div><div class="pdp-actions"><button class="small-btn" data-logout>Logga ut</button><button class="small-btn" data-delacc>Radera konto</button></div></section>`
    :`<section class="gk wide acct acct-out"><div><span class="mono">Konto</span><h2 class="gk-h">Spara ditt glasskåp på alla enheter.</h2><p style="color:var(--ink2)">Logga in med Google eller e-post. Det du redan sparat här följer med in på kontot.</p></div><div class="pdp-actions"><button class="btn btn-google" data-login="google">${GSVG} Fortsätt med Google</button><button class="btn btn-ghost" data-login="in">Logga in med e-post</button></div></section>`)
    :`<section class="gk wide acct"><div><span class="mono">Ditt konto</span><h2 class="gk-h">${window.claude?"Inloggad via Claude":"Inloggning kommer snart"}</h2><p style="color:var(--ink2)">${window.claude?"Glasskåpet sparas på ditt Claude-konto.":"Tills dess sparas allt i den här webbläsaren."}</p></div></section>`;
  T.konto=acct+`<section class="gk wide" style="display:flex;justify-content:space-between;gap:20px;align-items:center;flex-wrap:wrap"><div><span class="mono">Din data</span><p style="color:var(--ink2);margin-top:6px">${cloud.on?"Sparas privat på ditt konto. Bara du kan se den.":"Sparas bara i den här webbläsaren. Logga in för att spara på ditt konto."}</p></div><button class="small-btn" id="gkWipe">Radera all min data</button></section>`;
  el.innerHTML=head+guestBar+tabs+`<div class="gk-grid" id="gkPanel">${T[gkTab]||T.oversikt}</div>`;
  if(gkTab==="glas")renderPhotoOut();
}
document.addEventListener("click",e=>{
  const g=e.target.closest("[data-gtab]");
  if(g){const inGk=!!g.closest("#gk");setGkTab(g.dataset.gtab);if(curView==="glasskap"&&!gkGate()){renderGlasskap();const t=$(`#gk [data-gtab="${gkTab}"]`);if(t&&inGk)t.focus({preventScroll:true})}}
  /* Från kvittot: visa köpet direkt, även för den som handlat som gäst */
  const kg=e.target.closest("[data-gkgo]");if(kg){setGkTab(kg.dataset.gkgo);if(gkGate()){gkGuest=true;try{sessionStorage.setItem("skal-gk-guest","1")}catch(x){}}}
  if(e.target.closest("[data-guest]")){gkGuest=true;try{sessionStorage.setItem("skal-gk-guest","1")}catch(x){}renderGlasskap();scrollTo({top:0,behavior:"smooth"})}
  const m=e.target.closest("[data-mm]");
  if(m){closeMenu();/* Sök öppnas direkt i trycket, annars visar iPhone inget tangentbord */if(m.dataset.mm==="search"){openSearch(true);lastFocus=$("#menuBtn")}else $("#skinBtn").click()}
});
/* Mjuk påminnelse om inloggning när något sparas utan konto. Visas en gång per besök. */
const NUDGE={stil:["Din stil är klar.","Logga in så sparas den på ditt konto och följer med dig. Då anpassas sidan efter dig på alla enheter."],fav:["Spara dina favoriter.","Logga in så finns favoriterna kvar i Mitt glasskåp, på alla dina enheter."],sparat:["Sparat i webbläsaren.","Logga in så följer det med dig till Mitt glasskåp på alla dina enheter."]};
function nudgeLogin(kind){
  if(!authOn()||AUTH.user||!AUTH.api)return;
  try{if(sessionStorage.getItem("skal-nudge"))return;sessionStorage.setItem("skal-nudge","1")}catch(e){}
  const [h,p]=NUDGE[kind]||NUDGE.sparat;
  setTimeout(()=>{if(!modal.classList.contains("open"))openLogin("in",{h,p})},kind==="stil"?900:300);
}
onState(()=>{if(curView==="glasskap")keepForm($("#gk"),renderGlasskap)});
/* Ett tryck till krävs för det som inte går att ångra */
function sure(b,txt){b.dataset.sure="1";const old=b.textContent;b.textContent=txt;setTimeout(()=>{if(document.contains(b)){delete b.dataset.sure;b.textContent=old}},4000)}
$("#gk").addEventListener("click",e=>{
  const t=e.target;
  const tn=t.closest("[data-tn]");if(tn){tnDrink=tnDrink===tn.dataset.tn?"":tn.dataset.tn;if(tnDrink)track("tool_use",{tool:"ikvall",drink:tnDrink});refocus($("#gk"),renderGlasskap);return}
  const br=t.closest("[data-broke]");if(br){breakFlow(+br.dataset.broke);return}
  const oc=t.closest("[data-ocount]");if(oc){const [i,d]=oc.dataset.ocount.split("~").map(Number);const o=S.owned[i];
    if(o.count+d<=0&&!oc.dataset.sure){sure(oc,"Ta bort?");return}
    o.count+=d;if(o.count<=0)S.owned.splice(i,1);save();return}
  const ls=t.closest("[data-lshare]");if(ls){const L=S.lists.find(l=>l.id===ls.dataset.lshare);copy(`${L.name} hos SKÅL & CO:\n`+L.items.map(id=>byId[id]).filter(Boolean).map(p=>`${p.name}, ${kr(p.price)}`).join("\n"),"Listan är kopierad");return}
  const ld=t.closest("[data-ldel]");if(ld){const L=S.lists.find(l=>l.id===ld.dataset.ldel);
    if(L&&L.items.length&&!ld.dataset.sure){sure(ld,L.pub?"Länken slutar fungera. Ta bort?":"Tryck igen för att ta bort");return}
    if(L&&L.pub)unshareList(L.pub).catch(e=>console.warn("Den delade listan",e));
    S.lists=S.lists.filter(l=>l.id!==ld.dataset.ldel);save();toast("Listan är borttagen");return}
  const lr=t.closest("[data-lrm]");if(lr){const [lid,pid]=lr.dataset.lrm.split("~");const L=S.lists.find(l=>l.id===lid);L.items=L.items.filter(x=>x!==pid);save();return}
  const so=t.closest("[data-sopen]");if(so){const s=S.saved[+so.dataset.sopen];
    if(s.type==="dukning"){goto("dukning");setTimeout(()=>loadDukning(s.data),0)}
    else if(s.type==="kit"){const k=KITSET[s.data.kit];if(k){goto("set");const c=$(`#setList [data-set="${k}"]`);if(c)c.scrollIntoView({block:"start"})}else goto("set")}
    else if(s.type==="guide"){openModal(`<div class="co"><span class="mono">Sparade förslag</span><h2 style="margin:8px 0 16px">${esc(s.title)}</h2><div class="gk-list">${s.data.ids.map(id=>byId[id]).filter(Boolean).map(p=>{const packs=Math.ceil(s.data.count/p.pack);return `<div class="gk-item"><img src="${img(p,true)}" alt=""><div><b>${esc(p.name)}</b><small>${packs} × ${packTxt(p)}</small></div><button class="small-btn" data-add="${p.id}" data-qty="${packs}">Köp</button></div>`}).join("")}</div></div>`,"Sparade förslag","saved")}
    else if(s.type==="grupp"&&s.data&&s.data.code)goto("rum-"+s.data.code);
    else goto("upptack");
    return}
  const sd=t.closest("[data-sdel]");if(sd){const [x]=S.saved.splice(+sd.dataset.sdel,1);if(x&&x.bord)unshareBord(x.bord).catch(e=>console.warn("Den delade dukningen",e));save();return}
  const wd=t.closest("[data-wdel]");if(wd){S.watches.splice(+wd.dataset.wdel,1);save();return}
  const dd=t.closest("[data-ddel]");if(dd){S.dates.splice(+dd.dataset.ddel,1);save();return}
  if(t.closest("#photoDrop")){$("#photoIn").click();return}
  const pa=t.closest("[data-photoadd]");if(pa){S.owned.push({name:photoState.name||SHNAME[pa.dataset.photoadd],shape:pa.dataset.photoadd,count:1});save();toast("Glaset finns nu i ditt glasskåp");return}
  const ps=t.closest("[data-pshape]");if(ps){photoState.shape=ps.dataset.pshape;renderPhotoOut();return}
  if(t.closest("#gkWipe")){openModal(`<div class="co"><span class="mono">Radera data</span><h2 style="margin:8px 0 12px">Radera allt i Mitt glasskåp?</h2><p class="lead">Favoriter, listor, glas, sparade val${POINTS_ON?", poäng":""} och kvitton tas bort${cloud.on?" från ditt konto och den här webbläsaren":" från den här webbläsaren"}. Det går inte att ångra.</p><div class="pdp-actions" style="margin-top:20px"><button class="btn btn-primary" id="wipeYes">Ja, radera allt</button><button class="btn btn-ghost" data-mclose>Avbryt</button></div></div>`,"Radera data","wipe");
    $("#wipeYes").addEventListener("click",()=>{if(AUTH.user&&AUTH.rt)unshareAll().catch(e=>console.warn("Något delat",e));S=DEF();save();closeModal();toast("All din data är raderad")});}
});
$("#gk").addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.id==="photoDrop")$("#photoIn").click()});
$("#gk").addEventListener("submit",e=>{e.preventDefault();
  if(e.target.id==="ownAdd"){const id=$("#ownSel").value,n=Math.max(1,+$("#ownCnt").value||1);if(!id){toast("Välj ett glas");return}const p=byId[id],o=S.owned.find(x=>x.id===id);if(o)o.count+=n;else S.owned.push({id,name:p.name,shape:p.shape,count:n});e.target.reset();save()}
  if(e.target.id==="ownCustom"){const n=$("#ownName").value.trim();if(!n){toast("Ge glaset ett namn");return}S.owned.push({name:n.slice(0,50),shape:$("#ownShape").value,count:1});e.target.reset();save()}
  if(e.target.id==="listNew"){const n=$("#listName").value.trim().slice(0,40);if(!n){toast("Ge listan ett namn");$("#listName").focus();return}
    if(S.lists.some(l=>l.name.toLowerCase()===n.toLowerCase())){toast("Du har redan en lista som heter "+qn(n));return}S.lists.push({id:"l"+Date.now(),name:n.slice(0,40),type:/bröllop/i.test(n)?"brollop":"egen",items:[]});e.target.reset();save()}
});
function breakFlow(i){
  const o=S.owned[i],p=byId[o.id];
  const bought=p&&S.orders.some(ord=>!ord.withdrawn&&ord.lines.some(l=>l.id===p.id));
  openModal(`<div class="co"><span class="mono">Ersätt ett glas</span><h2 style="margin:8px 0 12px">Tråkigt med ${esc(p?p.name:qn(o.name))}.</h2>
  ${bought?`<p class="lead">Glaset är köpt hos oss. Med krossgarantin skickar du en bild och får ett nytt glas utan kostnad.</p><div class="pdp-actions" style="margin-top:18px"><button class="btn btn-primary" id="brClaim">Skicka bild och beställ ersättning</button></div>`
  :p?`<p class="lead">${esc(p.name)} finns i butiken. ${p.pack===1?"Lägg ett nytt i varukorgen":"Glasen säljs i "+packTxt(p)+". Lägg en förpackning i varukorgen"}, så blir setet helt igen.</p><div class="pdp-actions" style="margin-top:18px"><button class="btn btn-primary" id="brBuy">Lägg i varukorgen, ${kr(p.price)}</button></div>`
  :`<p class="lead">Det här glaset finns inte i vårt sortiment. Här är glas med samma form.</p><div class="gk-list">${P.filter(x=>FAMILY[x.shape]===FAMILY[o.shape]).slice(0,3).map(x=>`<a class="gk-item" href="glas/${x.id}/" data-open="${x.id}"><img src="${img(x,true)}" alt=""><div><b>${esc(x.name)}</b><small>${kr(per(x))} per glas</small></div></a>`).join("")}</div>`}
  <p style="margin-top:14px"><button type="button" class="linkbtn" id="brLess">Räkna bara bort det från Mina glas</button></p>
  <p class="note" style="margin-top:14px">${bought?"Visningsversion: krossgarantin är ett exempel och ingen beställning skickas.":"Visningsversion: ingen beställning skickas."}</p></div>`,"Ersätt ett glas","break");
  $("#brClaim")?.addEventListener("click",()=>{$("#mbody").innerHTML=`<div class="co" style="text-align:center"><h2 style="margin:12px 0">Ersättningen är beställd.</h2><p class="lead" style="margin:0 auto">Skärvorna behöver vi inte.</p><p class="note" style="margin-top:12px">Visningsversion: inget skickas.</p><div class="pdp-actions" style="justify-content:center;margin-top:20px"><button class="btn btn-ghost" data-mclose>Stäng</button></div></div>`;save()});
  const less=()=>{const k=S.owned.indexOf(o);if(k<0)return;o.count--;if(o.count<=0)S.owned.splice(k,1);save()};
  $("#brLess").addEventListener("click",()=>{less();closeModal();toast(o.count>0?"Borträknat. Du har "+o.count+" kvar.":"Borträknat. Det var det sista.")});
  $("#brBuy")?.addEventListener("click",()=>{less();closeModal();addCart(p.id,1)});
}
/* Foto av eget glas */
$("#photoIn").addEventListener("change",async e=>{
  const f=e.target.files[0];e.target.value="";if(!f)return;
  if(photoState?.url)URL.revokeObjectURL(photoState.url);
  photoState={url:URL.createObjectURL(f),blob:f,shape:null,name:"",busy:true,ai:false};
  renderGlasskap();renderPhotoOut();
  const sample=await getSample();
  if(sample){try{
    const lim=await sample.limits();
    if(lim&&lim.images){
      const out=await sample.json(`Titta på bilden av ett dricksglas eller en kopp. Välj den form som stämmer bäst bland ${JSON.stringify(Object.keys(SHNAME))}. Svara bara med JSON: {"shape":"...","name":"kort svensk beskrivning av glaset, max fem ord","note":"en kort mening på svenska utan tankstreck om vad du ser"}. Om bilden inte visar ett glas, sätt shape till null.`,{images:[f],modelTier:"quick"});
      if(out&&SH[out.shape]){photoState.shape=out.shape;photoState.name=String(out.name||"").slice(0,50);photoState.note=String(out.note||"").slice(0,160);photoState.ai=true}
      else if(out&&out.shape===null)photoState.note="Vi ser inget glas på bilden. Välj formen själv nedan.";
    }
  }catch(err){if(err&&err.code==="not_granted")aiOff=true}}
  photoState.busy=false;track("tool_use",{tool:"fotografera-glas",ai:photoState.ai});renderPhotoOut();
});
function renderPhotoOut(){
  const out=$("#photoOut");if(!out||!photoState)return;
  if(photoState.busy){out.innerHTML='<p class="ai-note"><i class="spin"></i>Tittar på bilden</p>';return}
  const sh=photoState.shape;
  const match=sh?P.filter(p=>p.shape===sh):[];const fam=sh?P.filter(p=>p.shape!==sh&&FAMILY[p.shape]===FAMILY[sh]):[];
  out.innerHTML=`${photoState.note?`<p class="note">${esc(photoState.note)}</p>`:""}
  ${sh?`<p style="margin-top:10px">${photoState.ai?"Det ser ut som":"Du valde"}: <b>${esc(photoState.name||SHNAME[sh])}</b> (${esc(SHNAME[sh].toLowerCase())})</p>`:`<p class="note" style="margin-top:10px">Välj formen som liknar ditt glas mest:</p>`}
  <div class="shape-pick">${["rott","vitt","coupe","cocktail","whisky","tumbler","kaffe","dubbel"].map(k=>`<button data-pshape="${k}" aria-pressed="${k===sh}">${sil(k,"currentColor",6)}${SHNAME[k]}</button>`).join("")}</div>
  ${sh?`<div class="pdp-actions" style="margin-top:12px"><button class="small-btn" data-photoadd="${sh}">Lägg till i Mina glas</button></div>
  ${match.length||fam.length?`<div class="gk-list">${[...match,...fam].slice(0,3).map(p=>`<a class="gk-item" href="glas/${p.id}/" data-open="${p.id}"><img src="${img(p,true)}" alt=""><div><b>${esc(p.name)}</b><small>${p.shape===sh?"Samma form":"Kompletterar"}</small></div><span>${kr(p.price)}</span></a>`).join("")}</div>`:""}`:""}`;
}

/* ---------- Glassommelieren: Claude med verktyg, annars regler ---------- */
let samplePromise=null, aiOff=false;
function getSample(){
  if(aiOff||!window.claude||typeof window.claude.use!=="function")return Promise.resolve(null);
  if(!samplePromise)samplePromise=window.claude.use("sample").catch(()=>null);
  return samplePromise;
}
const conc=$("#conc"),msgs=$("#msgs");
let convo=[],busy=false;
function botBubble(){const d=document.createElement("div");d.className="msg bot";msgs.appendChild(d);return d}
/* Det kunden själv skriver översätts aldrig */
function meSay(t,own){const d=document.createElement("div");d.className="msg me";if(own)d.dataset.notr="";d.textContent=t;msgs.appendChild(d);msgs.scrollTop=msgs.scrollHeight}
function prodMini(p,qty){return `<div class="mp"><img src="${img(p,true)}" alt="" data-open="${p.id}" style="cursor:pointer"><div><b>${plink(p)}</b><small>${esc(p.mat)} · ${cl(p.vol)} · <span>${p.cat==="karaff"?kr(p.price):kr(per(p))+" per glas"}</span>${p.props.includes("diskmaskin")?" · <span>tål diskmaskin</span>":""}</small></div><button class="round" data-add="${p.id}" ${qty?`data-qty="${qty}"`:""} aria-label="Lägg ${esc(p.name)} i varukorgen">+</button></div>`}
function renderAI(text){
  const parts=String(text).split(/\[\[([a-z]+)\]\]/);
  return parts.map((s,i)=>i%2?(byId[s]?prodMini(byId[s]):""):esc(s).trim().replace(/\n{2,}/g,"<br><br>").replace(/\n/g,"<br>").replace(/\*\*(.+?)\*\*/g,"<b>$1</b>")).join("");
}
const NUM={två:2,tre:3,fyra:4,fem:5,sex:6,sju:7,åtta:8,tio:10,tolv:12};
/* Glassommelieren läser stilen och setet från Glasguiden och Glas-swipe */
function setAdvice(){
  const picks=((S.finder&&S.finder.picks)||[]).map(id=>byId[id]).filter(Boolean),owned=S.owned.map(o=>byId[o.id]).filter(Boolean),have=[...picks,...owned],ids=new Set(have.map(p=>p.id)),cats=new Set(have.map(p=>p.cat));
  if(!have.length&&!S.profile)return "Jag vet inte din stil än. Gör Glasguiden eller Glas-swipe, så kan jag komplettera ditt set. Eller berätta vad du dricker, så föreslår jag något direkt.";
  const out=[],add=(p,why)=>{if(p&&!ids.has(p.id)&&!out.some(o=>o.p.id===p.id))out.push({p,why})};
  const best=f=>recommend(P.length,[...ids]).map(r=>r.p).find(f);
  if((cats.has("vin")||cats.has("champagne"))&&!cats.has("karaff"))add(slot("karaff"),"Ger vinet luft och samlar bordet.");
  if(!cats.has("vatten")&&have.length)add(best(p=>p.cat==="vatten"),"Ett vattenglas vid varje kuvert gör setet komplett.");
  if(cats.has("vin")&&!cats.has("champagne")&&S.finder&&(S.finder.occ==="fest"||S.finder.occ==="middag"))add(best(p=>p.cat==="champagne"),"Till skålen innan middagen.");
  if(cats.has("whisky")&&!cats.has("cocktail"))add(best(p=>p.cat==="cocktail"),"För hemmabaren när någon vill ha något annat än whisky.");
  recommend(4,[...ids]).forEach(r=>add(r.p,r.why?r.why+".":"Passar din stil."));
  const intro=picks.length?`Ditt set från Glasguiden är ${picks.map(p=>p.name).join(", ")}${S.profile?`, och din stil är ${S.profile.name.toLowerCase()}`:""}. Det här skulle jag lägga till:`:S.profile?`Din stil är ${S.profile.name.toLowerCase()}. Det här passar dig:`:"Utifrån glasen du har skulle jag lägga till:";
  return esc(intro)+out.slice(0,3).map(o=>prodMini(o.p)+`<p class="note" style="margin:2px 0 8px">${esc(o.why)}</p>`).join("");
}
const careTxt=p=>dish(p)===1?"Tål diskmaskin enligt tillverkaren.":dish(p)===0?"Tillverkaren rekommenderar handdisk.":"Om glaset tål diskmaskin är inte verifierat än.";
/* Frågor om köpet besvaras med det som står på sajten. Löften som är exempel sägs som exempel. */
const lnk=(href,txt,lj)=>`<a class="small-btn" href="${href}"${lj?` data-lj="${lj}"`:""}>${txt}</a>`;
function serviceAnswer(t){
  const broke=/trasig|krossa|gick sönder|gått sönder|slagit sönder|i kras(?![a-zåäö])|går sönder i|sprucke|skadat|tappa(?:t|de)|slog sönder/.test(t);
  if(/spåra|spårning|var är (?:mitt|min|mina|vårt) ?(?:paket|order|beställning|glas|leverans)|orderstatus|status på/.test(t))return `<p>Varje paket får egen spårning, och länken kommer i mejlet när paketet skickas. Dina köp ligger i Mitt glasskåp.</p><p class="note">Visningsversion: inget skickas än.</p>`+lnk("glasskap/","Öppna Mitt glasskåp")+lnk("om/","Kontakta oss");
  if(/presentinslag|present ?papper|slå(?:r)? (?:ni )?in |inslaget|inslagna/.test(t))return ADDP.wrap===null?`<p>Presentinslagning finns inte just nu.</p>`:`<p>Ja. Presentinslagning med kort kostar ${kr(ADDP.wrap)} per förpackning. Du väljer den på glasets sida, innan du lägger glaset i varukorgen.</p><p class="note">Visningsversion: priset är ett exempel.</p>`+lnk("present/","Öppna Presentguiden");
  if(/hämta (?:upp )?(?:i|själv|hos er|på) ?(?:butik|er|lager)?/.test(t)&&/butik|själv|hos er/.test(t))return `<p>Vi har ingen fysisk butik att hämta i. Du hämtar hos ett ombud eller i ett paketskåp nära dig, eller får glasen hem.</p>`+lnk("villkor/","Läs köpvillkoren","l-kop");
  if(/tallrik|bestick|servis(?![a-zåäö]*glas)|porslin(?!s?kopp)|servett|kastrull/.test(t)&&!/glas/.test(t))return `<p>Vi säljer bara glas, koppar och karaffer. Porslinet, besticken och servetterna i Dukningsstudion är till för att visa hur bordet kan se ut.</p>`+lnk("handla/","Se alla glas");
  if(/(?:för|till|via|som|åt|mitt|vårt|ett) (?:mitt |vårt |ett |en )?(?:företag|restaurang|kontor)|företagsköp|företagskund|företagsfaktura|utan moms/.test(t)&&!/företagsgåva|present/.test(t))return `<p>Butiken är gjord för privatpersoner. Vill du köpa till ett företag eller en restaurang, hör av dig till oss.</p>`+lnk("om/","Kontakta oss");
  if(/utomlands|norge|danmark|finland|tyskland|andra länder|inom eu/.test(t))return `<p>Vart vi kan skicka bestäms när avtalen med glasbruken är klara. Just nu är sajten gjord för leverans i Sverige.</p><p class="note">Visningsversion: inget skickas än.</p>`;
  if(/frakt|leveranskostnad|kostar leverans/.test(t))return `<p>Frakten är ${kr(SHIP.skap)} till paketskåp, ${kr(SHIP.ombud)} till ombud och ${kr(SHIP.hem)} för hemleverans på kvällen. Över ${kr(SHIP.free)} är paketskåp och ombud fria.</p><p class="note">Visningsversion: priserna är exempel och inget skickas än.</p>`+lnk("villkor/","Läs köpvillkoren","l-kop");
  if((!broke||/ångra|ångerrätt/.test(t))&&/retur|lämna tillbaka|skicka tillbaka|ångra|ångerrätt|öppet köp|pengarna tillbaka/.test(t))return `${/grav(?:yr|er)|namn på/.test(t)?"<p>Ett glas med gravyr görs efter din beställning. Sådana varor omfattas normalt inte av ångerrätten, så läs texten en extra gång innan du beställer.</p>":""}<p>Du har 14 dagars ångerrätt enligt lag. Du ångrar med knappen Ångra avtalet här i sidfoten, eller vid köpet i Mitt glasskåp.</p><p class="note">60 dagars öppet köp är ett exempel i visningsversionen.</p>`+lnk("villkor/","Läs om ångerrätten","l-anger");
  if(/vad kostar (?:ett|era|de|ert|glasen) ?(?:glas)?(?:en)?(?:\?|$|\.)|samma pris|prisklass|vad ligger priset/.test(t)){const L=P.filter(p=>p.cat!=="karaff").map(per);
    return `<p>Priset är olika för varje glas, från ${kr(Math.min(...L))} till ${kr(Math.max(...L))} per glas. Det står på varje kort, bredvid förpackningens pris.</p>`+lnk("handla/","Se alla glas")}
  if(/bara ett|ett enda|enstaka|styckvis|per styck|lösa glas|lösglas|köpa ett glas/.test(t))return `<p>Glasen säljs i förpackningar. Hur många som ingår står vid priset på varje glas, tillsammans med priset per glas.</p>${broke?"<p>Har du glaset i Mitt glasskåp hittar du samma glas igen under Ett glas gick sönder.</p>":""}`+(broke?lnk("glasskap/","Öppna Mitt glasskåp"):lnk("handla/","Se alla glas"));
  if(broke)return `<p>Har du glaset i Mitt glasskåp hittar du samma glas igen under Ett glas gick sönder. Kom glaset trasigt i paketet har du rätt att reklamera enligt lag.</p><p class="note">Krossgarantin är ett exempel i visningsversionen.</p>`+lnk("glasskap/","Öppna Mitt glasskåp")+lnk("villkor/","Läs om reklamation","l-reklamation");
  if(/leveranstid|hur snabbt|när kommer|hur lång tid|levereras|leverans/.test(t))return `<p>Leveranstiden står på varje glas sida, under köpknappen.</p><p class="note">Visningsversion: tiderna är exempel och inget skickas än.</p>`;
  if(/betal|klarna|swish|faktura/.test(t))return `<p>I kassan väljer du mellan Klarna, Swish och kort.</p><p class="note">Visningsversion: ingen betalning tas.</p>`;
  return "";
}
/* Rätt guide ur Journalen för en fråga: ord i rubriken väger tyngst */
const GSTOP=/^(och|eller|att|det|den|för|med|som|till|vad|hur|när|ska|jag|man|ett|har|inte|glas|glaset|glasen|vilket|vilka|mellan|bör|vid|från|kan|vill|dina|mina|vara|bra)$/;
function guideFor(t){const W=[...new Set(t.split(/[^a-zåäöé]+/).filter(w=>w.length>2&&!GSTOP.test(w)))];let best=null,bs=0;
  const ws=x=>x.toLowerCase().split(/[^a-zåäöé]+/).filter(Boolean),pre=(a,b)=>{let i=0;while(i<a.length&&a[i]===b[i])i++;return i},hit=(w,L)=>L.some(x=>x===w||(w.length>=4&&x.length>=4&&pre(w,x)>=Math.max(4,Math.min(w.length,x.length)-2)));
  ART.forEach(a=>{const ti=ws(a[2]),ing=ws(a[3]),s=W.reduce((n,w)=>n+(hit(w,ti)?(w.length>=5?3:2):hit(w,ing)?1:0),0);if(s>bs){bs=s;best=a}});return bs>=2?best:null}
const guideMsg=a=>`<p><b>${esc(a[2])}</b></p><p>${esc(a[3])}</p>`+lnk("journal/"+a[5]+"/","Läs guiden");
const VOCAB_ART={...TN_ART,vin:"vinglas-till-vilka-viner"};
/* Reserven när ingen AI finns: svarar bara ur produktdatan. Saknas en uppgift säger vi det. */
function answer(raw){
  const t=svQuery(raw);
  const names=namedIn(t,raw),named=names[0];
  /* Det man inte tycker om ska inte föreslås */
  const no=/alkohol/.test(t)?null:t.match(/(?:hatar|gillar (?:verkligen )?inte|tycker inte om|dricker (?:aldrig|inte)|vill inte ha)\s+([a-zåäöé]+(?:\s[a-zåäöé]+)?)/);
  if(no){const bad=VOCAB.filter(([k,,r])=>k==="drink"&&r.test(no[1])).map(x=>x[1]),rest=t.replace(no[0]," ");
    if(bad.length&&!VOCAB.some(([k,,r])=>k==="drink"&&r.test(rest)))return `<p>Då hoppar vi över det. Vad dricker du gärna i stället?</p>`+stockFirst(P.filter(p=>p.cat!=="karaff"&&!bad.some(d=>p.cat===d||p.drinks.includes(d)))).sort((a,b)=>b.pop-a.pop).slice(0,3).map(p=>prodMini(p)).join("");
    if(bad.length&&raw!==rest)return answer(rest)}
  if(/i lager|slutsål|(?:finns|är) .{0,30}(?:slut|kvar)(?![a-zåäö])/.test(t)&&!/skåp|sönder/.test(t)){
    if(names.length)return names.slice(0,3).map(p=>`<p>${esc(p.name)} ${inStock(p)?"finns i lager.":"är slut just nu."}</p>`+prodMini(p)).join("")+`<p class="note">Visningsversion: lagret är ett exempel.</p>`;
    const out=P.filter(p=>!inStock(p));return `<p>${out.length?"Slut just nu är "+esc(qn(out.slice(0,5).map(p=>p.name).join(", ")))+". Resten finns i lager.":"Alla glas i butiken finns i lager."}</p><p class="note">Visningsversion: lagret är ett exempel.</p>`+lnk("handla/","Se alla glas")}
  const pk=/hur många (?:glas )?(?:är det |ingår |finns det |får (?:man|jag) |är )?(?:i|per) (?:en |ett |varje |förpackningen)?\s?(?:förpackning|paket|kartong|låda|ask)?|hur många (?:glas )?ingår|förpackningsstorlek/.test(t)&&/förpackning|paket|kartong|låda|ask(?![a-zåäö])|ingår/.test(t);
  if(pk){if(named)return `<p>${esc(named.name)}: <span>${packTxt(named)}</span>, <span>${kr(named.price)}</span>.</p>`+prodMini(named);
    const n=[...new Set(P.map(p=>p.pack))].sort((a,b)=>a-b);return `<p>Det är olika. Förpackningarna i butiken har ${n.length>1?n.slice(0,-1).join(", ")+" eller "+n[n.length-1]:n[0]} glas. Antalet står vid priset, tillsammans med priset per glas.</p>`+lnk("handla/","Se alla glas")}
  if(/dyrast|högst pris|exklusivaste/.test(t)&&!named)return `<p>Högst pris per glas i sortimentet:</p>`+stockFirst(P.filter(p=>p.cat!=="karaff").sort((a,b)=>per(b)-per(a))).slice(0,3).map(p=>prodMini(p)).join("");
  const kloka=smartAnswer(t,raw);if(kloka)return kloka;
  if(/(?:^|[^a-zåäö])(?:vikt(?:en)?|väger|gram)(?![a-zåäö])/.test(t))return esc(named?"Vikten för "+named.name+" har vi inte verifierad än, så jag vill inte gissa.":"Vikten har vi inte verifierad i produktdatan än, så jag vill inte gissa.")+(named?prodMini(named):"");
  if(/bly(?!g)|ursprung|tillverka(?:s|d|de) i|gjord(?:a|t)? i |varifrån kommer|svenska glas|vilket land/.test(t))return "Den uppgiften har vi inte verifierad i produktdatan än, så jag vill inte gissa. Vi lägger bara upp fakta från tillverkaren.";
  /* En fråga om ett visst glas besvaras först, med det som står i produktdatan */
  if(named){const p=named,head=`<b>${esc(p.name)}</b>`;
    if(/mått|hög|höjd|bred|rymmer|volym|hur stor/.test(t))return head+`<p>${cm(p.h)} hög, ${cm(p.d)} bred och rymmer ${cl(p.vol)}.</p><p class="note">Måtten är exempel i visningsversionen.</p>`+prodMini(p);
    if(/pris|kostar|kosta(?![a-zåäö])/.test(t))return head+`<p>${kr(p.price)} för ${packTxt(p)}.</p>`+prodMini(p);
    if(/diskmaskin|diska|sköt|tvätta|rengör/.test(t)&&!/passar/.test(t))return head+`<p>${careTxt(p)}</p>`+prodMini(p);
    return head+(p.why?`<p>${esc(p.why)}</p>`:"")+`<p><span>Passar till:</span> ${drinkList(p).map(d=>`<span>${esc(d)}</span>`).join(", ")}.</p><p>${careTxt(p)}</p>`+prodMini(p)}
  const drinks=VOCAB.filter(([k,,r])=>k==="drink"&&r.test(t)).map(([,v])=>v);
  const b=priceIn(t),budget=b?+b[1].replace(/\s/g,""):null;
  const gst=guestsIn(t);
  const cnt=countIn(b?t.replace(b[0]," "):t)||gst||null;
  const wantDish=/diskmaskin/.test(t)&&!/(?:inget|ingen|inte|utan)\s(?:en\s|någon\s)?diskmaskin/.test(t), thin=/tunn|tunt|elegant|lätt|munblås/.test(t), gift=/present|bröllop|gåva|gåvor|julklapp|födelsedag/.test(t),farg=/färg|kulört/.test(t)&&!/färglös|vinets färg|färgen på/.test(t), mine=/mitt glasskåp|mina glas|glasen jag har|saknas i/.test(t);
  if(/mitt set|min stil|komplettera|lägga till|vad mer|passar mig/.test(t))return setAdvice();
  /* Frågor om köpet, om ett märke, om många gäster och om kunskap går före förslagen på glas */
  const svc=budget?"":serviceAnswer(t);if(svc)return svc;
  const br=BRANDS.find(b=>new RegExp("(?:^|[^a-zåäö])"+b[0].toLowerCase().replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"(?:$|[^a-zåäö])").test(t));
  if(br){const own=P.filter(p=>(p.brand||"").toLowerCase()===br[0].toLowerCase());
    return own.length?`<p>Från ${esc(qn(br[0]))} har vi:</p>`+own.slice(0,3).map(p=>prodMini(p)).join(""):`<p>${esc(qn(br[0]))} finns inte i sortimentet än. Bevaka märket under Varumärken, så sparas det i Mitt glasskåp.</p>`+lnk("varumarken/","Öppna Varumärken")}
  /* Frågor om sajten och verktygen, och allmänna frågor om glas och dryck, besvaras ur kunskapsbanken (052-kunskap.js).
     Ber kunden om glas till en dryck svarar vi med glasen, om det inte är en fråga om varför eller hur. */
  if(mine&&!/vad är|hur fungerar|vad finns|logga|konto/.test(t)){const r=recommend(3,S.owned.map(o=>o.id));return (S.owned.length?`Du har ${S.owned.length} sorters glas i Mitt glasskåp. Det här kompletterar dem:`:"Du har inga glas i Mitt glasskåp än. Det här är bra att börja med:")+r.map(x=>prodMini(x.p)).join("")}
  if(!budget&&!cnt){const want=drinks.length&&/har ni|vilket glas|vilka glas|föreslå|letar|vill ha|behöver|köpa|tips på/.test(t)&&!/varför|skillnad|vad är|hur (?!många)|temperatur|grader/.test(t);
    const kb=kbAnswer(t,raw,want);if(kb)return kb}
  const many=gst;
  if(!drinks.length&&!budget&&((many>=3)||(/bröllop/.test(t)&&/gäst|vi ska|gifta/.test(t))))return `<p>${many?`För ${many} gäster är Färdiga set enklast.`:"För många gäster är Färdiga set enklast."} Välj ett set och ställ in antalet gäster, så räknas förpackningarna om.</p>${/bröllop|gifta/.test(t)?"<p>Ska ni gifta er kan ni samla önskningarna i Bröllopslistan och dela länken med gästerna.</p>":"<p>Vill du se bordet först dukar du det i 3D i Dukningsstudion.</p>"}`+lnk("set/","Se färdiga set")+(/bröllop|gifta/.test(t)?lnk("brollop/","Öppna Bröllopslistan"):lnk("dukning/","Duka bordet"));
  const ask=/\?|skillnad|varför|hur(?![a-zåäö])|vad är|när ska|ska man|kan man|tips|guide/.test(t);
  const know=/skillnad|varför|hur(?![a-zåäö])|vad är|när ska|ska man|kan man|måste man/.test(t);
  const gf=(/sköt|tvätta|rengör|torka|ta hand om|diska(?!maskin)/.test(t)&&!/diskmaskin/.test(t)?artOf("skota-glas"):null)||guideFor(t);
  const guide=gf||(drinks.length?artOf(VOCAB_ART[drinks[0]]):null);
  if(!budget&&!cnt&&((gf&&know)||(guide&&ask&&!drinks.length)))return guideMsg(gf&&know?gf:guide);
  if(mine){const r=recommend(3,S.owned.map(o=>o.id));return (S.owned.length?`Du har ${S.owned.length} sorters glas i Mitt glasskåp. Det här kompletterar dem:`:"Du har inga glas i Mitt glasskåp än. Det här är bra att börja med:")+r.map(x=>prodMini(x.p)).join("")}
  let L=P.filter(p=>!drinks.length||drinks.some(d=>p.drinks.includes(d)||p.cat===d));
  if(!/karaff|kanna/.test(t))L=L.filter(p=>p.cat!=="karaff");
  /* Glas som är gjorda för just drycken kommer först */
  if(drinks.length){const rk=p=>Math.min(...drinks.map(d=>{const i=p.drinks.indexOf(d);return i<0?9:i}));L.sort((a,b)=>rk(a)-rk(b))}
  /* Rött eller vitt i frågan: glaset som är gjort för just det kommer först */
  const red=V(REDW).test(t),white=V(WHITEW).test(t);
  if(drinks.includes("vin")&&red!==white){const k=red?"rott":"vitt";L.sort((a,b)=>b.drinks.includes(k)-a.drinks.includes(k))}
  if(wantDish)L=L.filter(p=>p.props.includes("diskmaskin"));
  if(farg&&L.some(p=>p.props.includes("fargat")))L=L.filter(p=>p.props.includes("fargat"));
  if(drinks.length&&/mått|hur (?:stor|hög)|storlek/.test(t)&&L.length)return `<p>Så här stora är de:</p>`+stockFirst(L).slice(0,3).map(p=>`<p><b>${esc(p.name)}</b><br><span>${cl(p.vol)}</span>, <span>${cm(p.h)} hög</span>, <span>${cm(p.d)} bred</span></p>`+prodMini(p)).join("")+`<p class="note">Måtten är exempel i visningsversionen.</p>`;
  if(thin)L.sort((a,b)=>(b.props.includes("munblast")+b.props.includes("kristall"))-(a.props.includes("munblast")+a.props.includes("kristall")));
  if(gift)L.sort((a,b)=>b.occ.includes("present")-a.occ.includes("present"));
  const tough=/tålig|hållbar|slitstark|inte går sönder|stryktålig/.test(t);
  if(tough)L.sort((a,b)=>b.occ.includes("vardag")-a.occ.includes("vardag"));
  if(drinks[0]==="champagne"&&!/coupe|skål/.test(t))L.sort((a,b)=>(b.shape==="flojt")-(a.shape==="flojt"));
  const first=(...s)=>L.sort((a,b)=>s.includes(b.shape)-s.includes(a.shape));
  if(/tonic|spritz|highball|mojito|paloma|mule|bloody mary|läsk|julmust/.test(t))first("highball");
  else if(/negroni|old fashioned|med is(?![a-zåäö])/.test(t)&&drinks.includes("cocktail"))first("tumbler");
  else if(/martini|daiquiri|margarita|manhattan|cosmopolitan|sour/.test(t))first("cocktail","coupe");
  L=stockFirst(L);
  if(/billig|lägst pris|lägsta pris/.test(t)&&!budget)return `<p>${drinks.length?"Lägst pris per glas för det du frågar om:":"Lägst pris per glas i sortimentet:"}</p>`+stockFirst([...L].sort((a,b)=>per(a)-per(b))).slice(0,3).map(p=>prodMini(p)).join("");
  if(!drinks.length&&!budget&&!wantDish&&!gift&&!farg&&!thin&&!tough){
    const sh=Object.keys(SHNAME).find(k=>new RegExp("(?:^|[^a-zåäö])(?:"+SHNAME[k].toLowerCase()+(k==="coupe"?"|coupe":"")+")(?:ar|arna|en|er|na|s)?(?:$|[^a-zåäö])").test(t));
    if(sh&&!know){const F=P.filter(p=>p.shape===sh),G=P.filter(p=>p.shape!==sh&&FAMILY[p.shape]===FAMILY[sh]),L3=(F.length?F:G).slice(0,3);
      if(L3.length)return `<p><b>${esc(SHNAME[sh])}</b></p><p>${F.length?"Det här har vi i sortimentet:":"Den formen finns inte i sortimentet än. Närmast är:"}</p>`+L3.map(p=>prodMini(p)).join("")+(guide?`<p style="margin-top:8px">${lnk("journal/"+guide[5]+"/",esc(guide[2]))}</p>`:"")}
    if(/populär|bästsälj|mest sålda|rekommendera|snygg|tips på glas|vad ska jag köpa|något fint/.test(t)&&!guide)return `<p>Här är några av våra favoriter:</p>`+[...P].filter(p=>p.cat!=="karaff").sort((a,b)=>b.pop-a.pop).slice(0,3).map(p=>prodMini(p)).join("")+`<p class="note">Berätta vad du ska dricka, så blir förslaget mer träffsäkert.</p>`;
  }
  if(!drinks.length&&!budget&&!wantDish&&!gift&&!farg&&!thin&&!tough)return guide?guideMsg(guide):`<p>Berätta gärna vad du ska dricka, hur många glas du behöver och ungefär vad du vill lägga. Till exempel: sex champagneglas till nyår för 1 500 kr.</p><p class="note">Jag svarar också på frågor om glas och dryck, om våra verktyg och om frakt, ångerrätt och skötsel.</p>`;
  if(!L.length)return "Det har jag inget bra svar på i visningsversionens sortiment. Prova att beskriva drycken, så hittar jag närmaste alternativ.";
  /* Utan antal räknar vi en förpackning. Det som ryms i budgeten visas först, och bara det om något ryms. */
  const packsOf=p=>Math.ceil((cnt||p.pack)/p.pack),cost=p=>packsOf(p)*p.price,each=p=>p.price/p.pack,fits=p=>!budget||cost(p)<=budget,any=L.some(fits);
  /* Ryms ingen hel förpackning men glasen gör det räknat per glas, visar vi dem och säger det rakt ut. */
  const perGlas=budget&&!any&&!cnt&&L.some(p=>each(p)<=budget);
  L=(perGlas?L.filter(p=>each(p)<=budget):budget&&any?L.filter(fits):budget?[...L].sort((x,y)=>cost(x)-cost(y)):L).slice(0,3);
  const intro=budget?(cnt?`<p>För ${cnt} glas och ${kr(budget)} blir det ${kr(Math.round(budget/cnt))} per glas.</p>`:"")+`<p>${any?(cnt?"Det här passar:":"Det här ryms i budgeten:"):perGlas?"Ingen hel förpackning ryms i budgeten. Räknat per glas ryms de här:":"Inget ryms i budgeten. Närmast är:"}</p>`:`<p>${L.length===1?"Här är ett förslag":"Här är "+L.length+" förslag"}${cnt?" för "+cnt+" glas":""}:</p>`;
  return (tough?`<p class="note">Hur tåligt ett glas är står inte i produktdatan än, så det vill jag inte gissa. De här är gjorda för vardagen.</p>`:"")+intro+L.map(p=>prodMini(p,packsOf(p)).replace("</small>",`${budget||cnt?` · <span>${kr(cost(p))} totalt</span>${fits(p)||perGlas?"":` · <span>över budget</span>`}`:""}</small>`)).join("")+(L[0].why?`<p style="margin-top:8px">${esc(L[0].why)}</p>`:"")+(guide?`<p style="margin-top:8px">${lnk("journal/"+guide[5]+"/",esc(guide[2]))}</p>`:"");
}
const SYS=`Du är Glassommelieren hos SKÅL & CO, en svensk webbutik som säljer glas, koppar och karaffer från europeiska glasbruk. Det här är en visningsversion med ett litet exempelsortiment.
Regler:
1. Svara kort och vänligt på enkel svenska, högst 110 ord. Använd aldrig tankstreck.
2. Använd bara fakta som verktygen ger. Gissa aldrig material, bly, ursprung, vikt eller diskmaskin. Saknas en uppgift, säg att den inte är verifierad än.
3. Visa en produkt genom att skriva [[produkt-id]] på en egen rad, till exempel [[bourgogne]]. Högst tre produkter per svar.
4. Räkna förpackningar: antal glas delat med förpackningens storlek, avrundat uppåt.
5. Lägg bara något i varukorgen när kunden uttryckligen ber om det.
6. Har kunden en stil eller ett set i Mitt glasskåp: hämta det med my_glasskap och utgå från det. Föreslå det som saknas, inte det kunden redan har.
7. Allmänna frågor om glas, dryck, servering, skötsel och dukning får du svara på med allmän kunskap. Säg aldrig att ett visst glas har en egenskap som inte står i produktdatan.
8. Frågor om sajten, verktygen, kontot och köpet: hämta svaret med site_info och länka gärna till rätt sida.
9. Frågor som inte handlar om glas, dryck, dukning eller butiken: svara artigt att du bara kan hjälpa till med det.`;
const pub=p=>({id:p.id,namn:p.name,material:p.mat,serie:p.series,volym_cl:p.vol,hojd_cm:p.h,diameter_cm:p.d,forpackning:p.pack,pris_kr:p.price,pris_per_glas:Math.round(per(p)),i_lager:inStock(p)?"ja":"nej, slut just nu",diskmaskin:dish(p)===1?"ja enligt tillverkaren":dish(p)===0?"nej, handdisk":"inte verifierat",egenskaper:p.props.map(x=>PROPS[x]),passar_till:p.drinks.map(d=>DRINKN[d]),stil:p.style.map(s=>STYLEN[s]),tillfallen:p.occ,varfor:p.why});
const TOOLS_AI=[
 {name:"search_products",description:"Sök i sortimentet. Alla fält är frivilliga.",inputSchema:{type:"object",properties:{drink:{type:"string",enum:Object.keys(DRINKN)},max_per_glass:{type:"number"},dishwasher:{type:"boolean"},style:{type:"string",enum:Object.keys(STYLEN)},occasion:{type:"string",enum:["vardag","middag","fest","hemmabar","frukost","present"]}}},
  execute:(i={})=>{let L=P.filter(p=>(!i.drink||p.drinks.includes(i.drink)||p.cat===i.drink)&&(!i.max_per_glass||per(p)<=i.max_per_glass)&&(i.dishwasher!==true||p.props.includes("diskmaskin"))&&(!i.style||p.style.includes(i.style))&&(!i.occasion||p.occ.includes(i.occasion)));if(i.drink!=="karaff")L=L.filter(p=>p.cat!=="karaff"||i.drink==="karaff");return {antal:L.length,produkter:L.map(pub)}}},
 {name:"get_product",description:"Hämta alla fakta om en produkt med dess id.",inputSchema:{type:"object",properties:{id:{type:"string"}},required:["id"]},execute:i=>{const p=byId[i&&i.id];if(!p)throw new Error("Okänt id");return {...pub(p),berattelse:p.story}}},
 {name:"add_to_cart",description:"Lägg en produkt i kundens varukorg. Använd bara när kunden ber om det. qty är antal förpackningar.",inputSchema:{type:"object",properties:{id:{type:"string"},qty:{type:"integer",minimum:1,maximum:12}},required:["id"]},execute:i=>{const p=byId[i&&i.id];if(!p)throw new Error("Okänt id");const q=Math.min(12,Math.max(1,parseInt(i.qty)||1));addCart(p.id,q,true);return {ok:true,lagt_till:q+" × "+p.name}}},
 {name:"site_info",description:"Fakta om sajten, verktygen (Glasguiden, Glas-swipe, Dukningsstudion, Jämför, Färdiga set, Bröllopslistan, Gissa glaset, Presentguiden, Mitt glasskåp, appen) och allmän kunskap om glas och dryck som sajten står för.",inputSchema:{type:"object",properties:{}},execute:()=>kbText()},
 {name:"my_glasskap",description:"Kundens sparade glas, favoriter och smakprofil från Mitt glasskåp.",inputSchema:{type:"object",properties:{}},execute:()=>({glas_hemma:S.owned.map(o=>({namn:o.name,form:SHNAME[o.shape],antal:o.count,id:o.id||null})),favoriter:S.favs,smakprofil:S.profile?S.profile.name+": "+S.profile.summary:null,glasguiden:S.finder?{sammanfattning:finderSummary(S.finder),valda_glas:S.finder.picks||[],krav:S.finder.must||[],budget_per_glas:S.finder.budget||null}:null})}
];
async function ask(q,raw,own){
  if(busy)return;busy=true;$("#sugg").hidden=true;
  meSay(q,own);const done=()=>{msgs.scrollTop=msgs.scrollHeight;busy=false;$("#sugg").hidden=false};
  const sample=await getSample();track("tool_use",{tool:"glassommelieren",ai:!!sample});
  const bub=botBubble();
  if(!sample){bub.innerHTML='<span class="spin"></span>';await new Promise(r=>setTimeout(r,reduce?0:400));bub.innerHTML=answer(raw||q);done();return}
  convo.push({role:"user",content:q});convo=convo.slice(-10);
  const messages=convo.map((m,i)=>i===0?{role:"user",content:SYS+(typeof lang!=="undefined"&&lang==="en"?"\n\nSidan visas på engelska. Svara på enkel engelska.":"")+"\n\nKunden skriver: "+m.content}:m);
  bub.innerHTML='<span class="spin"></span>';
  try{
    const res=await sample(messages,{tools:TOOLS_AI,cache:false,modelTier:"default",onText:({text})=>{bub.innerHTML=renderAI(text);msgs.scrollTop=msgs.scrollHeight}});
    const text=res&&res.text?res.text:"";
    bub.innerHTML=renderAI(text)||"Jag fick inget svar. Prova att fråga igen.";
    convo.push({role:"assistant",content:text||"(inget svar)"});
  }catch(e){
    convo.pop();
    if(e&&e.code==="not_granted"){aiOff=true;setConcMode()}
    bub.innerHTML=(e&&e.code==="rate_limited"?"Många frågor just nu. Här är ett snabbt svar så länge:<br>":"")+answer(raw||q);
  }
  done();
}
const SUG=["Fyra tunna vinglas för 1 000 kr","Vad passar till glasen jag har?","Present till en whiskyälskare","Är glasen blyfria?"];
function renderSugg(){const own=[];if(S.finder&&S.finder.picks&&S.finder.picks.length)own.push("Vad passar till mitt set?");else if(S.profile)own.push("Glas som passar min stil");$("#sugg").innerHTML=[...own,...SUG].slice(0,4).map(s=>`<button type="button" data-q="${esc(s)}">${s}</button>`).join("")}
renderSugg();
$("#sugg").addEventListener("click",e=>{const b=e.target.closest("button");if(b)ask(b.textContent,b.dataset.q)});
$("#concForm").addEventListener("submit",e=>{e.preventDefault();const v=$("#concIn").value.trim();if(v){ask(v.slice(0,500),null,true);$("#concIn").value=""}});
async function setConcMode(){const s=await getSample();$("#concMode").textContent=s?"Drivs av Claude. Svarar bara utifrån vårt sortiment.":"Svarar utifrån vårt sortiment. Visningsversion."}
let concFrom=null;
function openConc(q,prefill){
  if(!conc.classList.contains("open"))concFrom=document.activeElement;
  conc.inert=false;conc.classList.add("open");conc.setAttribute("aria-hidden","false");$("#concBtn").style.opacity=0;
  if(!msgs.children.length){const b=botBubble(),pk=(S.finder&&S.finder.picks||[]).length;
    b.innerHTML=S.profile||pk?`<span>Hej${cloud.name?" "+esc(qn(cloud.name.split(" ")[0])):""}!</span> ${S.profile?"<span>Din stil är "+esc(S.profile.name.toLowerCase())+".</span> ":""}${pk?"<span>Jag ser ditt set från Glasguiden.</span> ":""}<span>${pk?"Vill du att jag kompletterar det, eller letar du efter något annat?":"Vad letar du efter i dag?"}</span>`:"Hej! Jag hjälper dig hitta rätt glas. Vad ska du dricka, hur många glas behöver du och vad får det kosta?";
    renderSugg();setConcMode()}
  if(q)ask(q);
  const inp=$("#concIn");if(prefill)inp.value=prefill;
  setTimeout(()=>{inp.focus();if(prefill)inp.setSelectionRange(inp.value.length,inp.value.length)},200);
}
function closeConc(){if(!conc.classList.contains("open"))return;const had=conc.contains(document.activeElement);
  conc.classList.remove("open");conc.setAttribute("aria-hidden","true");conc.inert=true;$("#concBtn").style.opacity=1;
  if(had){const t=concFrom&&document.contains(concFrom)&&concFrom.offsetParent!==null?concFrom:$("#concBtn");t.focus({preventScroll:true})}}
$("#concBtn").addEventListener("click",()=>openConc());
$("#concX").addEventListener("click",closeConc);

/* ---------- Mörkt och ljust läge ---------- */
function setSkin(s){root.dataset.skin=s;try{localStorage.setItem("skal-skin",s)}catch(e){}$("#skinBtn").setAttribute("aria-label",s==="dark"?"Byt till ljust läge":"Byt till mörkt läge");document.querySelector('meta[name="theme-color"]').content=s==="dark"?"#141110":"#f3eee6";refreshImages();cmpScale()}
$("#skinBtn").addEventListener("click",()=>{setSkin(root.dataset.skin==="dark"?"light":"dark");if(modal.classList.contains("open")&&modal.dataset.kind==="product"&&pState.tab==="foto"){pState.lightOn=light();renderStage()}});

/* ---------- Meny ---------- */
const mm=$("#mmenu");
function closeMenu(){mm.classList.remove("open");mm.setAttribute("aria-hidden","true");mm.inert=true;$("#menuBtn").setAttribute("aria-expanded","false");root.classList.remove("lock-m")}
$("#menuBtn").addEventListener("click",()=>{const o=!mm.classList.contains("open");mm.classList.toggle("open",o);mm.setAttribute("aria-hidden",String(!o));mm.inert=!o;$("#menuBtn").setAttribute("aria-expanded",String(o));root.classList.toggle("lock-m",o);onScroll()});
mm.addEventListener("click",e=>{if(e.target.closest("a"))closeMenu()});
document.addEventListener("keydown",e=>{if(e.key!=="Escape")return;
  if(!mega.hidden){closeMega();megaBtn.focus()}else if(conc.classList.contains("open")&&conc.contains(document.activeElement))closeConc();else if($("#search").classList.contains("open"))openSearch(false);else if(drawer.classList.contains("open"))openCart(false);else if(modal.classList.contains("open"))closeModal();else if(conc.classList.contains("open"))closeConc();else closeMenu()});

/* ---------- Avslöjanden ---------- */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.12,rootMargin:"0px 0px -6% 0px"});

/* ---------- Hjälte: filmen spelas i slinga, scrollen styr texterna ---------- */
const hero=$("#hero"),video=$("#heroVideo"),bands=$$(".band"),cue=$("#cue"),endImg=$(".hero-media img.end");
// Slutbilden hämtas bara när den visas (stillbildsläget)
function endLoad(){const s=endImg.previousElementSibling;if(s&&s.dataset.srcset){s.srcset=s.dataset.srcset;s.removeAttribute("data-srcset")}if(endImg.dataset.src){endImg.src=endImg.dataset.src;endImg.removeAttribute("data-src")}}
let staticMode=reduce||(navigator.connection&&navigator.connection.saveData)||location.protocol==="file:";
const heroPortrait=()=>matchMedia("(max-aspect-ratio: 1/1)").matches;
/* Filmen och scenen visas vid varje besök. Bara Minska rörelse ger stillbilden. Gamla markeringar från version 27 tas bort. */
try{localStorage.removeItem("skal-film");sessionStorage.removeItem("skal-film-nu")}catch(e){}
let ready=false,heroStarted=false,heroIO=null;const heroMedia=$(".hero-media");
const lastOp=new Map();
function progress(){const r=hero.getBoundingClientRect();return Math.min(1,Math.max(0,-r.top/(hero.offsetHeight-innerHeight)))}
function updateBands(p){
  bands.forEach(b=>{const a=+b.dataset.in,z=+b.dataset.out,w=Math.min((z-a)*.28,.1);
    let o=p<a?0:p<a+w?(p-a)/w:p<z-w?1:p<z?(z-p)/w:0; if(a===0&&p<w)o=1; o=Math.round(o*100)/100;
    if(lastOp.get(b)!==o){lastOp.set(b,o);b.style.opacity=o;const y=Math.round((1-o)*18);b.style.transform=y?"translateY("+y+"px)":"none"}});
  const c=p>.03?"0":"1";if(cue.style.opacity!==c)cue.style.opacity=c;
  if(staticMode)endImg.style.opacity=Math.min(1,Math.max(0,(p-.1)/.6)).toFixed(2);
}
/* Filmen spelas som vanlig video i en slinga (första och sista rutan är samma bild), så att webbläsaren avkodar den jämnt.
   Scrollen styr texterna ovanpå och en lätt inzoomning. Stående skärmar får ett stående utsnitt och en kortare sträcka.
   Reducerad rörelse: en skärm hög med stillbilden och den sista texten med knapparna. */
let heroLoop=false;
function startStill(){
  heroLoop=true;root.classList.add("hero-loop");
  const last=bands.length-1;
  bands.forEach((b,j)=>{const on=j===last;b.style.transition="none";b.style.opacity=on?1:0;b.style.transform=on?"none":"translateY(18px)";
    if(b.classList.contains("settle"))b.inert=!on});
}
function onScroll(){
  const home=curView==="hem";
  nav.classList.toggle("solid",!home||mm.classList.contains("open")||!mega.hidden||scrollY>hero.offsetHeight-innerHeight*.6);
  $("#concBtn").classList.toggle("mini",scrollY>320);
  if(!home||heroLoop)return;
  const p=progress();updateBands(p);
  if(!staticMode)heroMedia.style.transform="scale("+(1+p*.07).toFixed(4)+")";
}
addEventListener("scroll",onScroll,{passive:true});addEventListener("resize",onScroll);
function heroPlay(){const q=video.play();if(q&&q.catch)q.catch(()=>{})}
function loadVideo(){
  if(document.readyState!=="complete"){addEventListener("load",()=>setTimeout(loadVideo,150),{once:true});return}
  // Fysiska pixlar avgör: Retina och stora skärmar får 2560, telefoner ett stående utsnitt i 1080x1920
  const px=innerWidth*(devicePixelRatio||1);
  video.muted=true;video.playsInline=true;video.loop=true;video.preload="auto";
  video.addEventListener("playing",()=>{ready=true;video.classList.add("ready")},{once:true});
  video.addEventListener("error",()=>{staticMode=true;endLoad();root.classList.add("static");heroMedia.style.transform="";onScroll()},{once:true});
  video.src=(heroPortrait()?"assets/hero-m.mp4":px>=2200?"assets/hero-2560.mp4":px>=1400?"assets/hero.mp4":"assets/hero-1280.mp4")+"?v=8";
  heroPlay();
  // Filmen pausar när den inte syns, så att den inte drar batteri längre ner på sidan eller på andra sidor
  if("IntersectionObserver" in window){heroIO=new IntersectionObserver(e=>{if(e[e.length-1].isIntersecting)heroPlay();else video.pause()});heroIO.observe(hero)}
  onScroll();
}
function startHero(){if(heroStarted)return;heroStarted=true;
  // Reducerad rörelse: en skärm hög med stillbilden och den sista texten, på dator och mobil
  /* Mycket låga fönster (kraftig zoom): stillbilden, så att texten får plats */
  if(reduce||innerHeight<340){startStill();return}
  if(staticMode){endLoad();root.classList.add("static")}
  else loadVideo();
}

/* ---------- Svävande partiklar ---------- */
const cv=$("#motes");
if(!reduce&&cv.getContext){
  const ctx=cv.getContext("2d"),dpr=Math.min(1.5,devicePixelRatio||1),N=innerWidth<700?16:34,m=[];let W,H;
  const size=()=>{W=cv.width=innerWidth*dpr;H=cv.height=innerHeight*dpr;cv.style.width=innerWidth+"px";cv.style.height=innerHeight+"px"};
  size();addEventListener("resize",size);
  for(let i=0;i<N;i++)m.push({x:Math.random(),y:Math.random(),r:(Math.random()*1.4+.4)*dpr,v:Math.random()*.00012+.00004,a:Math.random()*.32+.08,ph:Math.random()*6.28});
  let last=0,rgb="214,180,120";
  const mo=new MutationObserver(()=>{rgb=getComputedStyle(root).getPropertyValue("--mote").trim()||rgb});mo.observe(root,{attributes:true,attributeFilter:["data-skin"]});
  rgb=getComputedStyle(root).getPropertyValue("--mote").trim()||rgb;
  const loop=t=>{requestAnimationFrame(loop);if(t-last<33||document.hidden)return;last=t;ctx.clearRect(0,0,W,H);
    for(const p of m){p.y-=p.v;p.x+=Math.sin(t*.0003+p.ph)*.00008;if(p.y<-.02){p.y=1.02;p.x=Math.random()}
      ctx.beginPath();ctx.arc(p.x*W,p.y*H,p.r,0,6.283);ctx.fillStyle=`rgba(${rgb},${p.a*(.6+.4*Math.sin(t*.001+p.ph))})`;ctx.fill()}};
  requestAnimationFrame(loop);
}

/* ---------- Start ---------- */
viewHooks.hem=()=>{startHero();renderForDig();renderRecent()};
viewHooks.handla=renderShop;
viewHooks.glasguiden=()=>{const d=fa.drinks[fa.drinks.length-1]||"rott";if(!$("#gLine").getAttribute("d"))drawShape(...DRINKSHAPE[d]);if(!G3)glass3d(d)};
viewHooks.upptack=()=>{if(swI<SWDECK.length)renderDeck()};

viewHooks.dukning=()=>{if(pendingSeason){applySeason(pendingSeason);pendingSeason=null}else renderTable()};
viewHooks.provladan=renderTrial;
viewHooks.set=renderSets;
viewHooks.present=renderGift;
viewHooks.glasskap=renderGlasskap;
viewHooks.journal=renderJournal;
viewHooks.varumarken=renderBrands;
onState(()=>{if(curView==="hem"){renderForDig()}});
setSkin(root.dataset.skin||"dark");
renderSeason();renderJournal();renderFinder(true);renderCart();refreshHearts();
try{const ld=document.createElement("script");ld.type="application/ld+json";ld.textContent=JSON.stringify({"@context":"https://schema.org","@type":"ItemList","name":"Glas hos SKÅL & CO","itemListElement":P.map((p,i)=>({"@type":"ListItem","position":i+1,"item":{"@type":"Product","name":p.name,"image":new URL("assets/p-"+p.img+".webp",BASE).href,"url":urlFor("p-"+p.id),"description":p.why,"material":p.mat,"category":DRINKN[p.cat]||p.cat,"offers":{"@type":"Offer","price":p.price,"priceCurrency":"SEK","availability":"https://schema.org/InStock"}}}))}).replace(/</g,"\\u003c");document.head.appendChild(ld)}catch(e){}
$$(".rv").forEach(el=>io.observe(el));
loadGTM();
route();
connectCloud();
initAuth();
setConcMode();
/* Funktionen som omsluter allt stängs sist i 06-i18n.js */

/* ---------- Glassommelierens kunskapsbank ----------
   Svar på frågor om sajten och verktygen (s:1) och allmän kunskap om glas och dryck (s:0).
   n är tydliga namn och ämnen som räcker själva. k är svagare ord som bara gäller när det är en fråga.
   Allmän kunskap är allmän kunskap, aldrig produktfakta. Fakta om ett visst glas kommer bara ur P.
   g är en guide i Journalen, d en dryck vars glas visas under svaret, l länkar [adress, text]. */
const KB=[
 /* Sajten och verktygen */
 {s:1,n:/glassommelier|vem är du|vad kan du|vad gör du|är du en (?:ai|robot|människa)/,
  p:["Jag är glassommelieren. Jag föreslår glas ur sortimentet utifrån vad du ska dricka, hur många ni är och vad du vill lägga, och förklarar varför formen spelar roll.","Jag hjälper dig också med sajtens verktyg och frågor om köpet. Fakta om glasen hämtar jag ur sortimentet och gissar aldrig."],
  l:[["hitta/","Se alla verktyg"]]},
 {s:1,n:/visningsversion|på riktigt|riktig butik|kan jag köpa|går det att köpa|säljer ni på riktigt|är det här en riktig/,
  p:["Det här är en visningsversion. Glasen och priserna är exempel, och inget säljs eller skickas än.","Du kan prova allt, även kassan, men ingen betalning tas."]},
 {s:1,n:/glasguiden|glasguide/,
  p:["Glasguiden frågar vad du dricker, när, vilken stil du gillar och vad som är viktigt, till exempel diskmaskin.","Du får ett glas per dryck med skälen utskrivna, och samma glas om det räcker till flera drycker. Svaren sparas i Mitt glasskåp."],
  l:[["glasguiden/","Starta Glasguiden"]]},
 {s:1,n:/glas-?swipe|swipea|swipe/,
  p:["I Glas-swipe drar du höger på glas du gillar, vänster på dem du inte gillar och uppåt för att spara. Tryck på ett glas för att vända det och läsa vad det passar till.","I rundan Det här eller det där väljer du ett av två glas i taget. Efter en runda får du ett namn på din stil, glasen du gillade och tre förslag, och stilen sparas i Mitt glasskåp. Varje runda blandas om.","Under Tillsammans bjuder du in familj eller vänner med en kod och ser vilka glas alla gillar."],
  l:[["upptack/","Öppna Glas-swipe"]]},
 {s:1,n:/swipea tillsammans|tillsammans med (?:vänner|familj)|bjuda in|gruppkod/,k:/grupp|tillsammans/,
  p:["Under Tillsammans i Glas-swipe skapar du en grupp och delar koden eller länken. Alla swipear på samma glas, och de glas som alla gillar blir en matchning.","Grupper kräver att du är inloggad."],
  l:[["upptack/","Öppna Glas-swipe"]]},
 {s:1,n:/dukningsstudio/,k:/dukning|duka bordet|duka upp/,
  p:["I Dukningsstudion väljer du tillfälle, stil och antal gäster och ser bordet från sidan eller ovanifrån.","Du kan byta glas för varje roll, beskriva middagen med egna ord och lägga allt i varukorgen med ett klick. Spara dukningen, eller dela den så att andra kan rösta."],
  l:[["dukning/","Öppna Dukningsstudion"]]},
 {s:1,n:/jämför(?:a|else)?(?:$|[^a-zåäö])/,
  p:["Kryssa i Jämför på två till fyra glas, på korten i butiken eller på glasets sida.","Då ser du måtten sida vid sida och glasen i skala mot en hand, en vinflaska eller en mobil."],
  l:[["handla/","Till butiken"]]},
 {s:1,n:/bröllopslista|önskelista/,k:/bröllop/,
  p:["Under Bröllopslistan skriver ni era namn och datumet. Lägg till glas eller hela set och dela länken.","Gästerna behöver inget konto för att se listan och bocka av det de köper. Listan syns också i Mitt glasskåp."],
  l:[["brollop/","Öppna Bröllopslistan"]]},
 {s:1,n:/färdiga set|färdigt set|veckans set/,k:/(?:^|[^a-zåäö])set(?:et|en)?(?:$|[^a-zåäö])/,
  p:["Färdiga set är glas som hör ihop för en stund, till exempel en vinkväll, julbordet eller hemmabaren.","Ställ in antalet gäster, så räknas förpackningarna om. Lägg hela setet i varukorgen, öppna det i Dukningsstudion eller spara det som en lista. Setet kostar lika mycket som förpackningarna."],
  l:[["set/","Se Färdiga set"]]},
 {s:1,n:/gissa glaset|(?:^|[^a-zåäö])spel(?:et)?(?:$|[^a-zåäö])|quiz/,
  p:["Gissa glaset är ett spel på en minut. Du får fem drycker och väljer bland tre glas vilket som hör till drycken.","Efter svaret ser du glasets namn och varför formen passar. Spelet finns under Hitta ditt glas."],
  l:[["hitta/","Till Hitta ditt glas"]]},
 {s:1,n:/presentguide/,k:/ge bort/,
  p:["Presentguiden frågar om mottagaren, tillfället och budgeten och väljer bland glasen vi har.","Spara datumet, så står det i Mitt glasskåp med dagar kvar."],
  l:[["present/","Öppna Presentguiden"]]},
 {s:1,n:/hitta ditt glas|vilka verktyg|era verktyg|alla verktyg/,
  p:["Hitta ditt glas samlar alla verktyg. Välj om du vet vad du ska dricka, ska ha middag eller fest, eller ska ge bort glas.","Där finns också Glas-swipe, Jämför, spelet Gissa glaset och jag."],
  l:[["hitta/","Till Hitta ditt glas"]]},
 {s:1,n:/i ?kväll-?kortet|funktionen i ?kväll/,k:/i ?kväll/,
  p:["I kväll finns i Mitt glasskåp under Mina glas. Välj vad du ska dricka, så säger vi vilket av dina egna glas du tar fram, hur mycket du häller upp och varför.","Lägg först in glasen du har hemma."],
  l:[["glasskap/","Öppna Mitt glasskåp"]]},
 {s:1,n:/logga in|inloggning|skapa (?:ett )?konto|mitt konto|glömt lösenord|logga ut/,k:/konto/,
  p:["Tryck på Mitt glasskåp i menyraden och logga in med Google eller e-post. Då finns det du sparar kvar på alla dina enheter.","Allt på sajten fungerar också utan konto. Välj Fortsätt utan konto, så sparas det i webbläsaren."],
  l:[["glasskap/","Öppna Mitt glasskåp"]]},
 {s:1,n:/vad är (?:mitt )?glasskåp(?:et)?|hur fungerar (?:mitt )?glasskåp(?:et)?|vad finns i mitt glasskåp|vad kan jag göra i mitt glasskåp/,
  p:["Mitt glasskåp samlar allt du sparar: favoriter, listor, svaren från Glasguiden, din stil från Glas-swipe, glasen du har hemma och dina köp.","Under Mina glas visar I kväll vilket av dina glas du tar fram, och varje glas har ett kort med hällning och skötsel."],
  l:[["glasskap/","Öppna Mitt glasskåp"]]},
 {s:1,n:/lägga in (?:mina|mitt|egna)|glasen jag har hemma|mina egna glas/,
  p:["Under Mina glas i Mitt glasskåp lägger du in glasen du har. Välj ett glas ur sortimentet, eller ge ett eget glas ett namn och välj formen som liknar mest."],
  l:[["glasskap/","Öppna Mitt glasskåp"]]},
 {s:1,n:/spara (?:i )?(?:en )?lista|dela (?:en |min )?lista|delad lista|mina listor/,k:/listor|lista/,
  p:["Spara ett glas i en lista under Mer med glaset på glasets sida. Listorna finns under Sparat i Mitt glasskåp och kan delas som en länk.","Den som får länken kan bocka av glas som köpts, utan konto."],
  l:[["glasskap/","Öppna Mitt glasskåp"]]},
 {s:1,n:/bevaka/,
  p:["Bevaka en serie på glasets sida, eller ett märke under Varumärken. Bevakningen sparas under Sparat i Mitt glasskåp.","I visningsversionen skickas inga notiser."]},
 {s:1,n:/favorit|hjärtat|spara ett glas/,
  p:["Tryck på hjärtat på ett glas, så sparas det som favorit i Mitt glasskåp. Antalet favoriter syns på knappen Mitt glasskåp i menyraden."]},
 {s:1,n:/glasjournal|journalen/,k:/guider|artiklar|läsa om/,
  p:[()=>`Glasjournalen har ${ART.length} korta guider om glas, dryck, dukning och skötsel.`,"Välj ett ämne överst, så blir listan kortare."],
  l:[["journal/","Öppna Glasjournalen"]]},
 {s:1,n:/varumärken|vilka märken|vilka glasbruk|märken säljer|märken har ni/,
  p:["Under Varumärken ser du märkena i bokstavsordning. Glasen kommer från europeiska glasbruk.","Ett märke som inte finns i sortimentet än kan du bevaka, så sparas det i Mitt glasskåp."],
  l:[["varumarken/","Öppna Varumärken"]]},
 {s:1,n:/nyheter|nya glas|något nytt|nyinkommet/,
  p:[()=>P.some(p=>p.isNew)?"Det här är nytt hos oss:":"Inga nya glas just nu."],
  x:()=>P.filter(p=>p.isNew).slice(0,3).map(p=>prodMini(p)).join(""),
  l:[["handla/nyheter/","Se nyheter"]]},
 {s:1,n:/erbjudande|(?:^|[^a-zåäö])rea(?:$|[^a-zåäö])|rabatt|kampanj|rabattkod|på rea|nedsatt/,
  p:[()=>{const r=P.filter(p=>p.was);return r.length?"Just nu är de här glasen nedsatta:":"Inga glas är nedsatta just nu."}],
  x:()=>P.filter(p=>p.was).slice(0,3).map(p=>prodMini(p)).join(""),
  n2:"Priserna är exempel i visningsversionen.",
  l:[["handla/erbjudanden/","Se erbjudanden"],["handla/nyheter/","Se nyheter"]]},
 {s:1,n:/poäng|bonus|medlemsprogram|lojalitet/,
  p:["Vi har inget poängprogram än."]},
 {s:1,n:/provlåda|prova hemma|provglas hem/,
  p:["Provlådan är pausad i visningsversionen. Jämför och Form och storlek visar glasen i skala, så att du ser storleken innan du köper."],
  l:[["handla/","Till butiken"]]},
 {s:1,n:/(?:^|[^a-zåäö])app(?:en)?(?:$|[^a-zåäö])|hemskärm|ladda ner|installera/,
  p:["Sajten fungerar som en app. På iPhone öppnar du sajten i Safari, trycker på Dela och väljer Lägg till på hemskärmen.","I Chrome och Edge trycker du på Hämta appen i sidfoten eller menyn. Sidor du redan har öppnat fungerar sedan utan nät. Någon app i App Store eller Google Play finns inte än."]},
 {s:1,n:/engelska|english|byta språk|språket/,
  p:["Tryck på EN i menyraden, mobilmenyn eller sidfoten, så visas sajten på engelska. SV byter tillbaka."]},
 {s:1,n:/ljust läge|mörkt läge|ljusare|mörkare tema/,
  p:["Knappen med månen i menyraden byter mellan mörkt och ljust läge. På mobil ligger den i menyn."]},
 {s:1,n:/kontakt|kundtjänst|kundservice|ringa er|mejla|telefon|vilka är ni|vad är ni|(?:^|[^a-zåäö])om er(?:$|[^a-zåäö])|om företaget/,
  p:["Om oss berättar vilka vi är, och där finns kontaktuppgifterna. I visningsversionen är de exempel.","Jag svarar gärna direkt här, dygnet runt."],
  l:[["om/","Läs Om oss"]]},
 {s:1,n:/sökrutan|söka efter|hur söker/,
  p:["Sökrutan i menyraden hittar glas, guider och märken. Skriv en dryck, ett glas eller en form, till exempel coupe."]},
 {s:1,n:/cookie|personuppgift|integritet|gdpr|mina uppgifter/,
  p:["Vi mäter bara hur sajten används om du säger ja i samtyckesrutan. E-post och adress från kassan sparas inte i visningsversionen."],
  l:[["villkor/","Läs om integritet","l-integritet"]]},
 {s:1,n:/förpackning|hur många (?:glas )?ingår|säljs (?:de|glasen) (?:i|styck)/,
  p:["Glasen säljs i förpackningar. Hur många som ingår står vid priset på varje glas, tillsammans med priset per glas."],
  l:[["handla/","Till butiken"]]},

 {s:1,n:/^\s*(?:hej|hejsan|hallå|tjena|god (?:kväll|morgon|dag))[\s!.]*$/,
  p:["Hej! Vad vill du dricka, eller vem ska få glasen? Berätta, så letar jag."],
  l:[["hitta/", "Till Hitta ditt glas"]]},
 {s:1,n:/^\s*(?:stort |tusen )?tack(?: så mycket| för hjälpen)?[\s!.]*$/,
  p:["Varsågod! Säg till om du undrar något mer. Skål!"]},
 {s:1,n:/nybörjare|var börjar jag|vet inte vad jag (?:ska|vill)|vad ska jag börja med|kan inget om (?:glas|vin)/,
  p:["Börja med det du dricker oftast. Ett bra glas till den drycken gör störst skillnad.", "Dricker du lite av varje räcker ett vinglas runt 45 cl, en tumbler och ett glas till bubbel långt. Glasguiden ställer sex frågor och föreslår resten."],
  g:"fem-glas-hemma",
  l:[["glasguiden/", "Starta Glasguiden"]]},
 {s:1,n:/till (?:min|mitt|mina|en) (?:mamma|pappa|mormor|farmor|morfar|farfar|fru|man|sambo|flickvän|pojkvän|syster|bror|vän|kompis|chef|kollega)|fyller \d+|gåbortpresent|gå bort-present|värdinnepresent/,
  p:["Glas är en present som används. De här brukar passa att ge bort:"],
  x:()=>P.filter(p=>p.occ.includes("present")&&p.cat!=="karaff").sort((a,b)=>b.pop-a.pop).slice(0,3).map(p=>prodMini(p)).join(""),
  n2:"Berätta vad mottagaren gillar att dricka, så blir förslaget mer träffsäkert.",
  l:[["present/","Öppna Presentguiden"]]},
 {s:1,n:/presentkort|gåvokort/,
  p:["Presentkort har vi inte än.", "Vill du ge bort glas väljer Presentguiden åt dig. Du kan också dela en önskelista, så att mottagaren får precis det hen vill ha."],
  l:[["present/", "Öppna Presentguiden"]]},
 {s:1,n:/instagram|facebook|tiktok|sociala medier|pinterest/,
  p:["Sajten länkar inte till några sociala medier än. Nyheter får du i nyhetsbrevet längst ner på sidan."]},
 {s:1,n:/fysisk butik|besöka er|komma förbi|har ni öppet|öppettid|när öppnar|var ligger ni|har ni (?:en )?butik i/,
  p:["Vi finns bara här på nätet. I Jämför ser du glasen i skala mot en hand, en flaska eller en mobil, så att du får en känsla för storleken."],
  l:[["handla/", "Till butiken"]]},
 {s:1,n:/gravyr|gravera|graverat|inskription/,
  p:["Gravyr väljer du på glasets sida, för de glas där det går. Priset står bredvid valet.", "Ett graverat glas görs bara till dig, så kontrollera texten noga innan du beställer."],
  n2:"Gravyren är ett exempel i visningsversionen.",
  l:[["present/", "Öppna Presentguiden"]]},
 {s:1,n:/störst(?:a)?(?: glas(?:et|en)?)?|rymmer mest/,
  p:["De här rymmer mest i sortimentet:"],
  x:()=>P.filter(p=>p.cat!=="karaff").sort((a,b)=>b.vol-a.vol).slice(0,3).map(p=>prodMini(p)).join("")},
 {s:1,n:/minsta glas(?:et|en)?|glas(?:en|et)? är minst/,
  p:["De här är minst i sortimentet:"],
  x:()=>[...P].sort((a,b)=>a.vol-b.vol).slice(0,3).map(p=>prodMini(p)).join("")},
 {n:/(?:^|[^a-zåäö])ugn(?:en)?(?:$|[^a-zåäö])|mikro(?:n|vågsugn(?:en)?)?(?:$|[^a-zåäö])|frysen/,
  p:["Vanliga dricksglas är inte gjorda för ugn eller mikro. Stora och snabba skillnader i värme kan få glas att spricka.", "Vad ett visst glas tål bestämmer tillverkaren. Saknas uppgiften på glasets sida vet vi inte, och då säger vi det."]},
 {n:/återvinn|sopsorter|slänga (?:ett |mitt )?(?:trasigt )?glas/,
  p:["Dricksglas och kristall ska inte i glasåtervinningen, som bara är till för flaskor och burkar. De har en annan sammansättning och smälter vid en annan temperatur.", "Slå in skärvorna i papper och lägg dem i restavfallet, eller lämna glaset på återvinningscentralen."]},
 {n:/irish coffee|varm choklad/,
  p:["Välj ett glas eller en kopp som är gjord för varma drycker, gärna med öra eller fot så att du slipper bränna dig. 20 till 25 cl är lagom, med plats för grädden.", "Värm glaset med varmt vatten först, så håller sig drycken varm längre."],
  g:"glas-till-kaffe",
  d:"te"},
 {n:/tequila|mezcal/,
  p:["En lagrad tequila eller mezcal får ut mest av ett litet tulpanformat glas, precis som whisky. Doften samlas och spriten sticker mindre.", "I en Margarita passar ett glas på fot eller en coupe."],
  g:"whiskyglas",
  d:"whisky"},
 {n:/(?:^|[^a-zåäö])snaps(?:en|glas)?|nubbe|akvavit|brännvin/,
  p:["Snaps serveras kall och i små mängder, 3 till 4 cl. Ett litet glas på fot är klassiskt till julbord och kräftskiva.", "Är det en lagrad akvavit är ett tulpanformat provglas roligare, för då känner du kryddorna."],
  g:"glas-till-dessertvin",
  d:"whisky"},
 {n:/(?:^|[^a-zåäö])sake(?:$|[^a-zåäö])/,
  p:["Kall sake är god i ett litet vitvinsglas, där doften får plats. Varm sake serveras i små koppar av keramik."],
  g:"glas-till-vitt-vin",
  d:"vitt"},
 {n:/julmust|(?:^|[^a-zåäö])must(?:$|[^a-zåäö])|läsk|glas till saft/,
  p:["Must och läsk trivs i ett högt glas med plats för is, så håller bubblorna längre. Vill du att det ska kännas som fest häller du upp i ett vinglas."],
  g:"glas-till-alkoholfritt",
  d:"vatten"},
 {n:/glas till barn(?:en)?|barnglas|(?:till|för) barn(?:en)?(?:$|[^a-zåäö])/,
  p:["Till barn passar ett lågt, stadigt glas som ligger bra i små händer och gärna tål diskmaskin. Räfflat glas är lättare att hålla i.", "Vill barnen skåla med de vuxna kan de få lite must i ett vattenglas på fot."],
  g:"glas-till-alkoholfritt",
  d:"vatten"},
 /* Allmän kunskap om glas och dryck */
 {n:/olika glas till olika|varför.{0,30}olika (?:vin)?glas|varför (?:finns det |har man )?olika (?:vin)?glas|spelar (?:glasets )?form(?:en)? (?:någon )?roll|påverkar glaset smaken|smakar (?:det|vinet) (?:olika|annorlunda)/,
  p:["Formen styr hur doften samlas och hur drycken når munnen. En stor, bred kupa ger fylliga röda viner luft, och en mindre kupa håller vitt vin svalt och doften samlad.","En smal flöjt bevarar bubblorna. Två eller tre former räcker långt hemma."],
  g:"vinglas-till-vilka-viner"},
 {n:/hålla\b.{0,16}glas|håller man (?:ett |i )?(?:vin)?glas|varför har (?:vin)?glas(?:et)? (?:en )?fot|varför (?:har man )?(?:en )?(?:fot|stjälk)/,
  p:["Håll i foten eller stjälken. Då blir drycken inte varm av handen, och kupan blir fri från fingeravtryck.","Ett glas utan fot håller du längst ner."]},
 {n:/temperatur|hur (?:varmt|kallt)|grader|serveringstemperatur|kyla vinet|rumstemperatur/,
  p:["Fylliga röda viner mår bäst vid 16 till 18 grader, och lätta röda lite svalare. Vita viner och rosé passar vid 8 till 12 grader, och mousserande vid 6 till 8 grader.","Glasets storlek spelar också roll: en mindre kupa håller vitt vin svalt längre."],
  g:"vinglas-till-vilka-viner"},
 {n:/dekanter|lufta(?:s|r|d)?(?:$|[^a-zåäö])|luftning|andas(?:$|[^a-zåäö])|karaff/,
  p:["Unga, fylliga röda viner blir ofta mjukare av en stund i karaff, gärna en halvtimme eller mer.","Gamla viner dekanteras mest för att skilja vinet från fällningen, och då strax före servering. Lätta röda och de flesta vita behöver ingen luftning."],
  g:"karaff-och-luftning",d:"karaff"},
 {n:/hur mycket (?:vin |ska man |ska jag )?häll|hälla upp|hur fullt|hur mycket i glaset|fylla (?:vin)?glaset/,
  p:["Häll till kupans bredaste del. För rött vin blir det ofta ungefär en tredjedel av glaset, så att vinet får luft och doften stannar kvar.","Mousserande fylls till ungefär två tredjedelar. På varje glas sida visar Form och storlek var du häller upp till."],
  g:"hallningen"},
 {n:/flöjt eller coupe|coupe eller flöjt|champagneglas (?:smala|höga)|varför (?:är )?(?:champagne|bubbel)glas|bubblorna|skillnad(?:en)? (?:på|mellan) (?:en )?flöjt/,k:/champagne|bubbel|mousserande|prosecco|cava/,
  p:["Flöjten är smal och hög. Den bevarar bubblorna länge och visar hur de stiger. Coupen är bred och grund och känns festlig, men bubblorna försvinner snabbare.","Till en bra champagne ger ett tulpanformat glas, eller ett vitvinsglas, mer doft."],
  g:"flojt-eller-coupe",d:"champagne"},
 {n:/vad är kristall|skillnad.{0,30}kristall|kristall.{0,30}skillnad|munblås|maskinblås|handblås/,k:/kristall/,
  p:["Kristall innehåller mineraler som gör glaset klarare och starkare, så det kan blåsas tunnare. Vanligt glas är tåligare i vardagen och billigare.","Munblåst glas formas för hand och blir ofta tunnare och lättare. Vad ett visst glas är gjort av står på glasets sida."],
  g:"kristall-eller-glas"},
 {n:/tunn(?:a)? kant|tunt glas|tunna glas|varför tunna/,
  p:["En tunn kant gör att drycken flyter jämnt in i munnen utan en tjock glaskant emellan. Därför känns tunna glas lättare och mer eleganta.","Tjockare glas tål mer i vardagen."]},
 {n:/glencairn|provglas|nosing|whisky ?glas|whiskey ?glas|glas till whisk/,k:/whisk/,
  p:["Ett tulpanformat provglas samlar doften och är bäst när du vill känna whiskyn. Glencairn är ett välkänt glas av den sorten.","En tumbler passar whisky med is och drinkar. Några droppar vatten kan öppna doften, och is kyler men dämpar den."],
  g:"whiskyglas",d:"whisky"},
 {n:/whisky eller whiskey|whiskey eller whisky|stavas whisk|whisky stavas/,
  p:["Skotsk och japansk whisky stavas oftast utan e. Irländsk och amerikansk whiskey stavas oftast med e. Glasen är desamma."],
  g:"whiskyglas",d:"whisky"},
 {n:/(?:^|[^a-zåäö])is i (?:whisky|whiskey|vinet)|vatten i whisky|whisky med is/,
  p:["Några droppar vatten kan öppna doften i whisky. Is kyler och dämpar doften, och då passar en tumbler med plats för isen."],
  g:"whiskyglas",d:"whisky"},
 {n:/glas till öl|ölglas|öl ?glas|glas för öl/,k:/(?:^|[^a-zåäö])öl(?:$|[^a-zåäö])|ipa|lager/,
  p:["Formen spelar roll även för öl. Ett tulpanglas samlar doften i IPA och belgisk öl, och ett högt, smalt glas visar färgen och bubblorna i ljus lager och veteöl.","Ett rakt glas fungerar för det mesta i vardagen."],
  g:"glas-till-ol",d:"ol"},
 {n:/cocktailglas|glas till (?:en )?(?:drink|cocktail)|martiniglas|highball/,k:/cocktail|drink/,
  p:["Drinkar utan is serveras i en coupe eller ett cocktailglas med fot, så att handen inte värmer drinken. Drinkar med mycket is och tonic passar i ett högt highballglas.","Kortare drinkar med is, som en Old Fashioned, passar i en tumbler."],
  g:"glas-till-cocktails",d:"cocktail"},
 {n:/dubbelvägg|latteglas|glas till (?:kaffe|te|latte)|kaffeglas|teglas/,k:/kaffe|latte|cappuccino|(?:^|[^a-zåäö])te(?:et)?(?:$|[^a-zåäö])/,
  p:["Ett dubbelväggat glas håller kaffet eller teet varmt och känns svalt utanpå. Latte serveras ofta i ett högt glas, så att lagren syns."],
  g:"glas-till-kaffe",d:"kaffe"},
 {n:/glögg/,
  p:["Glögg serveras varm i små glas eller muggar. Välj ett glas som tål värme och som går att hålla i när det är varmt."],
  g:"glas-till-glogg"},
 {n:/dessertvin|portvin|madeira|sherry|avec|(?:^|[^a-zåäö])likör/,
  p:["Söta viner, portvin och avec serveras i mindre mängd, så ett mindre glas med smal öppning passar. Det samlar den täta doften."],
  g:"glas-till-dessertvin",d:"vitt"},
 {n:/alkoholfri|dricker inte alkohol|utan alkohol|nykterist/,
  p:["Alkoholfria viner och drinkar blir godare i samma glas som originalet. Formen gör samma nytta för doften."],
  g:"glas-till-alkoholfritt"},
 {n:/vattenglas|glas till vatten/,
  p:["Till vatten vid middagen passar en tumbler eller ett glas med låg fot. Ett vattenglas vid varje kuvert gör bordet komplett."],
  g:"glas-till-vatten",d:"vatten"},
 {n:/hur många glas|vilka glas (?:ska|bör|behöver) (?:jag|man) ha|grundsortiment|bas ?uppsättning|börja med för glas|glasservis/,
  p:["Hemma räcker det långt med några få former: ett vinglas för både rött och vitt, ett glas för bubbel, en tumbler och ett vattenglas.","Till fest räknar du med ett glas per gäst och dryck, och gärna några extra."],
  g:"hur-manga-glas"},
 {n:/handdisk|tvätta glas|rengöra glas|hur diskar|diska (?:glas|kristall|vinglas)|sköt(?:er|a|s) (?:jag |man |du )?(?:mina |min |mitt |ett |en )?\S*glas|sköta kristall/,k:/diska|diskmaskin/,
  p:["Glas som tål diskmaskin diskar du på ett skonsamt program och ställer så att de inte slår i varandra. Finare kristall och munblåst glas mår bäst av handdisk i ljummet vatten med lite diskmedel.","Torka med en luddfri handduk av linne eller mikrofiber. Om ett visst glas tål diskmaskin står på glasets sida."],
  g:"skota-glas"},
 {n:/tål kristall(?:glas)? diskmaskin|kristall i diskmaskin(?:en)?|diska kristall/,
  p:["Mycket kristall tål diskmaskin i dag, men tunna och munblåsta glas mår bäst av handdisk. Följ alltid tillverkarens råd.","Om ett visst glas tål diskmaskin står på glasets sida. Saknas uppgiften säger vi det."],
  g:"tal-kristall-diskmaskin"},
 {n:/fläck|grumlig|beläggning|kalk|matta glas|vita ränder/,
  p:["Vita fläckar är oftast kalk och går bort med lite ättika i vattnet.","Blir ett rent glas grumligt kan ytan vara etsad av diskmaskinen, och då går det inte att få bort. Handdisk skyddar finare glas."],
  g:"flackar-pa-glas"},
 {n:/polera|putsa glas|blanka glas/,
  p:["Polera med en luddfri duk av linne eller mikrofiber. Håll glaset över ånga från varmt vatten först, så går fläckarna lättare bort.","Håll i kupan, inte i foten, när du polerar."],
  g:"skota-glas"},
 {n:/förvara|ställa glasen|upp och ner|i skåpet/,
  p:["Ställ glasen upprätt. Kanten är den tunnaste delen, och står glaset upp och ner kan den skadas och glaset ta lukt från hyllan."],
  g:"skota-glas"},
 {n:/skåla|klinga|skål(?:a)? (?:rätt|med glas)/,
  p:["Skåla kupa mot kupa, inte med de tunna kanterna, så håller glasen längre. Håll i foten och titta varandra i ögonen."]},
 {n:/duka|dukning|var står glasen|placera glasen/,
  p:["Glasen står ovanför kniven till höger om tallriken, i den ordning de används. Ett vattenglas vid varje kuvert gör bordet komplett.","I Dukningsstudion kan du prova dukningen innan du köper."],
  g:"duka-middagsbord",l:[["dukning/","Öppna Dukningsstudion"]]},
 {n:/tulpan ?glas|tulpanform|vad är (?:ett |en )?tulpan/,
  p:["Ett tulpanglas har en rundad kupa som smalnar av upptill. Formen samlar doften, och därför används den till vin, bubbel, whisky och öl med mycket doft."],
  g:"vinglas-till-vilka-viner"},
 {n:/vad är (?:en |ett )?tumbler|tumbler(?:n)? (?:till|för)/,
  p:["En tumbler är ett lågt, rakt glas utan fot. Den passar vatten, whisky med is och korta drinkar, och tål ofta mer i vardagen."],
  g:"fem-glas-hemma",d:"vatten"},
 {n:/vad är (?:en |ett )?(?:coupe|champagneskål)|vad är en flöjt|vad är (?:ett )?highball/,
  p:["En coupe är en bred och grund skål på fot, för bubbel och drinkar utan is. En flöjt är smal och hög och bevarar bubblorna.","Ett highballglas är högt och rakt, för drinkar med mycket is och tonic."],
  g:"glas-till-cocktails"},
 {n:/ballongglas|ballong ?glas|copaglas/,
  p:["Ett ballongglas har en stor, rund kupa. Det används till fylliga röda viner och till gin och tonic med mycket is, eftersom doften samlas i kupan."],
  g:"glas-till-gin-och-tonic"},
 {n:/doften|aromen|varför (?:smal|smalnar)|kupan smalnar/,
  p:["En kupa som smalnar av upptill samlar doften, så att du känner den när du dricker. Därför har bra vinglas och provglas för whisky den formen."],
  g:"vinglas-till-vilka-viner"}
];
const KBQ=/\?|vad är|vad betyder|hur (?:gör|fungerar|funkar|använder|hittar|lägger|loggar|skapar|delar|spelar|ska|mycket|länge|varmt|kallt|håller|diskar|tar|får|vet|många)|var (?:hittar|finns|ligger)|varför|skillnad|kan (?:jag|man|ni)|ska (?:jag|man)|bör (?:jag|man)|måste|finns det|har ni|berätta|förklara|tips|vad (?:finns|innebär|menas)/;
/* Bästa svaret: längsta träffen vinner, så att ett tydligt namn går före ett allmänt ord */
function kbFind(t,raw,siteOnly){
  const q=KBQ.test(t)||KBQ.test(String(raw||"").toLowerCase());let best=null,bs=0;
  KB.forEach(e=>{if(siteOnly&&!e.s)return;const m=t.match(e.n),w=e.k&&q?t.match(e.k):null,s=Math.max(m?m[0].length+4:0,w?w[0].length:0);if(s>bs){bs=s;best=e}});
  return best;
}
function kbAnswer(t,raw,siteOnly){
  const e=kbFind(t,raw,siteOnly);if(!e)return "";
  const txt=x=>typeof x==="function"?x():x;
  let h=e.p.map(x=>`<p>${esc(txt(x))}</p>`).join("");
  if(e.x)h+=e.x();
  if(e.n2)h+=`<p class="note">${esc(e.n2)}</p>`;
  if(e.d){const L=P.filter(p=>inStock(p)&&(p.drinks.includes(e.d)||p.cat===e.d)).sort((a,b)=>a.drinks.indexOf(e.d)-b.drinks.indexOf(e.d)).slice(0,2);
    if(L.length)h+=`<p class="note" style="margin-top:10px">Hos oss passar:</p>`+L.map(p=>prodMini(p)).join("")}
  const a=e.g?artOf(e.g):null,links=(e.l||[]).map(x=>lnk(x[0],x[1],x[2]));
  if(a)links.push(lnk("journal/"+a[5]+"/","<span>Läs guiden:</span> <span>"+esc(a[2])+"</span>"));
  return h+(links.length?`<p style="margin-top:8px">${links.join(" ")}</p>`:"");
}
/* Vanliga kundfrågor som kräver en titt i produktdatan: jämförelser, tunnast, stapla, ett glas till allt,
   hinner det fram till fredag, lyxigt men inte för dyrt. Allt som sägs om ett glas kommer ur P. */
const guestsIn=t=>{const m=t.match(new RegExp("(?:^|[^a-zåäö\\d])(\\d{1,3}|"+Object.keys(NUMSV).join("|")+")\\s*(?:st\\s)?(?:gäst|person|kuvert|vuxna|vänner|kompisar|pers"+Z+")"));return m?(+m[1]||NUMSV[m[1]]||0):0};
const VDAG=["söndag","måndag","tisdag","onsdag","torsdag","fredag","lördag"];
/* Glas som nämns med namn. Längsta namnet först, så att "Serie Bistro" inte också räknas som "Serie" */
/* Ett glas kan också nämnas med första ordet: "Tål Nora diskmaskin?". Bara om ordet är ensamt om sitt namn, och inte är ett vanligt ord i våra texter
   (Svala, Humle). Ett vanligt ord räknas när det är skrivet med stor bokstav inne i meningen */
let NICK=null;
function nicks(){if(NICK&&NICK.n===P.length)return NICK;
  const w=x=>x.toLowerCase().split(/[^a-zåäöé]+/).filter(Boolean),c={},m=new Map(),common=new Set([...ART.flatMap(a=>w(a[2]+" "+a[3]+" "+a[4].join(" "))),...P.flatMap(p=>w((p.why||"")+" "+(p.mat||"")))]);
  P.forEach(p=>{const f=w(p.name)[0]||"";c[f]=(c[f]||0)+1});
  P.forEach(p=>{const f=w(p.name)[0]||"";if(f.length>3&&c[f]===1&&!VOCAB.some(([,,r])=>r.test(f))&&!Object.values(SHNAME).some(s=>s.toLowerCase().includes(f)))m.set(f,[p,common.has(f)])});
  return NICK={n:P.length,m}}
function namedIn(t,raw){let s=" "+t+" ";const f=new Set();
  [...P].sort((a,b)=>b.name.length-a.name.length).forEach(p=>{const n=p.name.toLowerCase();if(!s.includes(n))return;
    const re=new RegExp("(^|[^a-zåäöé0-9])"+n.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"(?=(?:et|en|t|n|s|ets|ens)?(?:$|[^a-zåäöé0-9]))","g");if(re.test(s)){f.add(p);s=s.replace(re,"$1 | ")}});
  nicks().m.forEach(([p,common],n)=>{if(f.has(p))return;const re=new RegExp("(?:^|[^a-zåäöé0-9])"+n+"(?:s|n|t)?(?:$|[^a-zåäöé0-9])");
    if(re.test(s)&&(!common||new RegExp("[a-zåäö,] "+n[0].toUpperCase()+n.slice(1)+"(?![a-zåäö])").test(String(raw||""))))f.add(p)});
  return P.filter(p=>f.has(p))}
function smartAnswer(t,raw){
  const L=namedIn(t,raw),cup=p=>p.cat!=="karaff";
  if(L.length>1){
    const row=p=>`<p><b>${esc(p.name)}</b><br><span>${cl(p.vol)}</span>, <span>${cm(p.h)} hög</span>, <span>${cm(p.d)} bred</span>. <span>${p.cat==="karaff"?kr(p.price):kr(per(p))+" per glas"}</span>.</p>${p.why?`<p>${esc(p.why)}</p>`:""}<p class="note"><span>Passar till:</span> ${drinkList(p).map(d=>`<span>${esc(d)}</span>`).join(", ")}. <span>${careTxt(p)}</span></p>${prodMini(p)}`;
    return `<p>Här är skillnaden:</p>`+L.slice(0,3).map(row).join("")}
  if(/tunnast|tunnare än|hur tunn|väggtjocklek/.test(t)){
    const m=stockFirst(P.filter(p=>cup(p)&&p.props.includes("munblast"))).slice(0,3);
    return `<p>Hur tunna glasen är står inte i produktdatan än, så jag vill inte peka ut det tunnaste.</p>`+(m.length?`<p>De här är munblåsta, och munblåst glas är ofta tunnare än maskingjort:</p>`+m.map(p=>prodMini(p)).join(""):"")}
  if(/stapl|stapelbar|litet kök|liten plats|ont om plats/.test(t)){
    const m=stockFirst(P.filter(p=>p.props.includes("stapelbart")));
    return m.length?`<p>De här går att stapla:</p>`+m.slice(0,3).map(p=>prodMini(p)).join("")+`<p class="note">Glas på fot staplar man inte. Ställ dem upprätt i skåpet.</p>`:`<p>Inget glas i sortimentet är märkt som stapelbart än.</p>`}
  if(/(?:ett|en|samma) (?:enda )?(?:sorts )?(?:glas|sort)(?: som)?(?: (?:kan |ska )?(?:funkar?|fungerar?|passar?|räcker?|duger?|användas?|klarar?))?(?: bra)?(?: (?:till|för))? (?:nästan |typ )?(?:allt(?! öl| vin| te)|alla (?:drycker|sorters drycker|dryckerna|tillfällen)|det mesta)(?![a-zåäö])|allroundglas|universalglas/.test(t)){
    const v=stockFirst(P.filter(p=>p.cat==="vin")).sort((a,b)=>b.drinks.length-a.drinks.length)[0],w=stockFirst(P.filter(p=>p.cat==="vatten"))[0];
    return `<p>Ett vinglas med rundad kupa som smalnar av upptill klarar rött, vitt och bubbel. Det är det närmaste man kommer ett glas till allt.</p>`+(v?prodMini(v):"")+(w?`<p style="margin-top:8px">Vill du lägga till ett enda glas till, ta ett lågt glas till vatten och drinkar:</p>`+prodMini(w):"")}
  const dag=t.match(/(söndag|måndag|tisdag|onsdag|torsdag|fredag|lördag|helgen|i ?morgon)/);
  const dryck=VOCAB.some(([k,,r])=>k==="drink"&&r.test(t));
  /* Redan beställt, ångrat, öppettider och erbjudanden är andra frågor, även när en veckodag nämns */
  const annat=/i (?:sön|mån|tis|ons|tors|fre|lör)dags|beställde|ångra|retur|lämna tillbaka|öppet|öppettid|förbi|besök|erbjudand|(?:^|\s)rea(?![a-zåäö])/.test(t);
  if(dag&&!annat&&(/hinn|levere|leverans|skicka|fram till/.test(t)||(!dryck&&/(?:till|innan|före|senast)\s+(?:på\s+)?(?:söndag|måndag|tisdag|onsdag|torsdag|fredag|lördag|helgen|i ?morgon)|få (?:glas|dem|det|hem|paket)|kommer (?:de|den|det|glasen|paketet) (?:på|till|i)/.test(t)))){
    const goal=new Date();goal.setHours(0,0,0,0);
    if(/morgon/.test(dag[1]))goal.setDate(goal.getDate()+1);else{const w=dag[1]==="helgen"?6:VDAG.indexOf(dag[1]);do goal.setDate(goal.getDate()+1);while(goal.getDay()!==w);if(/nästa vecka/.test(t)&&(goal-new Date())/864e5<(8-(new Date().getDay()||7)))goal.setDate(goal.getDate()+7)}
    /* Räknar med den längre leveranstiden, så att svaret håller. En vardag är inte en röd dag */
    let n=0;const d=new Date();d.setHours(0,0,0,0);while(d<goal){d.setDate(d.getDate()+1);if(workday(d))n++}
    const m=stockFirst(P.filter(p=>cup(p)&&inStock(p)&&SUP[p.sup][1]<=n)).sort((a,b)=>b.pop-a.pop),nar=goal.toLocaleDateString("sv-SE",{weekday:"long",day:"numeric",month:"long"});
    return (m.length?`<p>Beställer du i dag hinner de här fram till ${nar}:</p>`+m.slice(0,3).map(p=>prodMini(p)).join(""):`<p>Nej, inget glas hinner säkert fram till ${nar}. Snabbast går det till ${deliveryDate(Math.min(...P.map(p=>SUP[p.sup][1])))}.</p>`)+`<p>Leveranstiden står på varje glas sida, under köpknappen.</p><p class="note">Visningsversion: tiderna är exempel och inget skickas än.</p>`}
  const dr=dryck,lyx=/lyx|exklusiv|festlig|flott/.test(t),pris=/inte (?:för|så|alltför) dyr|prisvär|rimlig|överkomlig/.test(t);
  if(!dr&&(lyx||pris)&&!/\d{2,}|present|bröllop|frakt|leverans|förpackning|inslag|diska|tvätta|sköt|rengör|butik|kvalitet på/.test(t)){
    let m=P.filter(p=>cup(p)&&(!lyx||p.style.includes("lyx")));m.sort((a,b)=>pris?per(a)-per(b):b.pop-a.pop);m=stockFirst(m).slice(0,3);
    if(m.length)return `<p>${lyx&&pris?"Lyxig stil, med lägst pris per glas först:":lyx?"De här har en lyxig stil:":"Lägst pris per glas i sortimentet:"}</p>`+m.map(p=>prodMini(p)).join("")+`<p class="note">Berätta vad du ska dricka, så blir förslaget mer träffsäkert.</p>`}
  return ""}
/* Mat: vilken dryck man brukar välja, och glaset till den. Allmän kunskap, inga produktfakta */
KB.push(
 {n:/sushi|sashimi|maki(?:rullar)?/,p:["Till sushi passar friskt vitt vin, bubbel, en lätt öl eller sake. Ett vinglas med smal kupa klarar alla fyra."],d:"vitt",g:"vinglas-till-vilka-viner"},
 {n:/skaldjur|ostron|räkor|hummer|musslor|(?:till|äta|med|for|with) fisk|lax(?:en)?(?![a-zåäö])/,p:["Till fisk och skaldjur är friskt vitt vin eller bubbel vanligast. Då passar ett smalare vinglas eller en flöjt, som håller drycken sval."],d:"vitt",g:"vinglas-till-vilka-viner"},
 {n:/(?:till|äta|med|for|with) (?:kött|biff|lamm|vilt|gryta|grillat)|biff|entrecote|lammstek/,p:["Till kött och grytor väljer många ett fylligt rött vin. Det mår bra av en bred kupa, som ger vinet luft."],d:"rott",g:"vinglas-till-vilka-viner"},
 {n:/ostbricka|(?:till|äta|med|for|with) ost(?:ar|en)?(?![a-zåäö])/,p:["Till ost passar både rött vin, vitt vin, portvin och öl. Till portvin tar du ett litet vinglas som smalnar av upptill."],d:"vitt",g:"vinglas-till-vilka-viner"},
 {n:/(?:till|äta|med|for|with) (?:pizza|pasta|taco|tacos|hamburgare)/,p:["Till pizza, pasta och tacos passar ett rött vin eller en öl. Välj glasen efter drycken, så blir vardagsmaten lite mer middag."],d:"rott"}
);
/* Samma kunskap för glassommelieren när den drivs av Claude */
const kbText=()=>KB.map(e=>({om:e.s?"sajten":"glas och dryck",svar:e.p.map(x=>typeof x==="function"?x():x).join(" "),guide:e.g||null}));

/* ---------- Känslan: sidbyten, bilder som glider in, bildvisning, snabbmeny och bakåtknappen ----------
   Allt här är lager ovanpå sajten. Med reducerad rörelse hoppar vi över animationerna. */

/* Sidbyte: den nya sidan tonar in och lyfter lite. Körs av showView. */
function viewEnter(v){
  if(luxFirst){luxFirst=false;return}
  if(reduce)return;
  const el=$(`[data-view="${v}"]`);if(el&&el.animate)el.animate([{opacity:0,transform:"translateY(14px)"},{opacity:1,transform:"none"}],{duration:FINE?560:380,easing:EASE});
}

/* Bilder tonar in när de är avkodade, i stället för att ritas uppifrån */
const FADE=".card .ph img:not(.alt),.cat img,.coll img,.setc-img img,.mstage>img,.lb-img";
const fadeOk=im=>im.classList.add("ok");
document.addEventListener("load",e=>{const t=e.target;if(t.tagName==="IMG"&&(t.matches(FADE)||t.matches(".card .ph .alt")))fadeOk(t)},true);
document.addEventListener("error",e=>{const t=e.target;if(t.tagName==="IMG")fadeOk(t)},true);
const markImgs=r=>$$("img",r).forEach(im=>{if(im.complete&&im.matches(FADE))fadeOk(im)});
new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>{if(n.nodeType===1)n.tagName==="IMG"?(n.complete&&n.matches(FADE)&&fadeOk(n)):markImgs(n)}))).observe(document.body,{childList:true,subtree:true});
markImgs(document);
document.documentElement.classList.add("lux");

/* Produktbilden glider från kortet in i produktsidan */
let morphFrom=null;
document.addEventListener("click",e=>{
  const o=e.target.closest("[data-open]");if(!o||e.target.closest("button:not([data-open]),a"))return;
  const scope=o.closest(".card,.hit,.setc-l li,.line")||o;
  const im=$("img[data-pimg],img",scope);
  morphFrom=im&&im.offsetWidth?{src:im.currentSrc||im.src,r:im.getBoundingClientRect(),at:Date.now()}:null;
},true);
function morphIn(){
  const f=morphFrom;morphFrom=null;
  if(!f||reduce||Date.now()-f.at>900)return;
  const box=$("#modal .box"),target=$("#mstage>img");if(!box||!target)return;
  // Rutan visas direkt på plats, så att bildens mål går att mäta
  modal.classList.add("morph");
  const t=target.getBoundingClientRect();if(!t.width)return modal.classList.remove("morph");
  const c=document.createElement("img");c.src=f.src;c.alt="";c.className="morph-img";
  Object.assign(c.style,{left:t.left+"px",top:t.top+"px",width:t.width+"px",height:t.height+"px"});
  document.body.appendChild(c);target.style.opacity="0";
  const sx=f.r.width/t.width,sy=f.r.height/t.height;
  const a=c.animate([{transform:`translate(${f.r.left-t.left}px,${f.r.top-t.top}px) scale(${sx},${sy})`,borderRadius:"18px"},{transform:"none",borderRadius:"0px"}],{duration:FINE?620:480,easing:EASE});
  box.animate([{opacity:0},{opacity:1}],{duration:420,easing:"ease-out"});
  const done=()=>{target.style.opacity="";c.animate([{opacity:1},{opacity:0}],{duration:260}).onfinish=()=>c.remove();modal.classList.remove("morph")};
  a.onfinish=done;a.oncancel=()=>{c.remove();target.style.opacity="";modal.classList.remove("morph")};
}

/* Bildvisning i helskärm: nyp, dubbeltryck, hjul, dra, svep och tangenter */
const LB=(()=>{
  const el=document.createElement("div");
  el.className="lb";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-label","Bildvisning");el.inert=true;
  el.innerHTML=`<div class="lb-top"><div class="lb-t"><b class="lb-title"></b><span class="lb-count mono"></span></div><div class="lb-ctrl"><button class="icon-btn" type="button" data-lz="-1" aria-label="Zooma ut"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5M8.5 11h5"/></svg></button><button class="icon-btn" type="button" data-lz="1" aria-label="Zooma in"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5M11 8.5v5M8.5 11h5"/></svg></button><button class="icon-btn lb-x" type="button" aria-label="Stäng bildvisningen"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div></div>
  <div class="lb-stage"><img class="lb-img" alt=""><p class="lb-hint">${FINE?"Scrolla eller dubbelklicka för att zooma":"Dubbeltryck eller nyp för att zooma. Svep ner för att stänga."}</p></div>
  <button class="lb-nav prev" type="button" aria-label="Föregående bild"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><button class="lb-nav next" type="button" aria-label="Nästa bild"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>
  <div class="lb-foot"></div>`;
  document.body.appendChild(el);
  const stage=$(".lb-stage",el),im=$(".lb-img",el),foot=$(".lb-foot",el),count=$(".lb-count",el),title=$(".lb-title",el),hint=$(".lb-hint",el);
  let list=[],i=0,s=1,x=0,y=0,bw=0,bh=0,back=null,sw=null,pinch=null,lastTap=0,moved=false;const pts=new Map(),MAX=4;
  const fit=()=>{const W=stage.clientWidth,H=stage.clientHeight,nw=im.naturalWidth||880,nh=im.naturalHeight||1100,k=Math.min(W/nw,H/nh,1.6);bw=nw*k;bh=nh*k;im.style.width=bw+"px";im.style.height=bh+"px"};
  const clamp=()=>{const mx=Math.max(0,(bw*s-stage.clientWidth)/2),my=Math.max(0,(bh*s-stage.clientHeight)/2);x=Math.min(mx,Math.max(-mx,x));y=Math.min(my,Math.max(-my,y))};
  const paint=a=>{im.classList.toggle("anim",!!a);im.style.transform=`translate(${x-bw*s/2}px,${y-bh*s/2}px) scale(${s})`;el.classList.toggle("zoomed",s>1.01)};
  const zoomAt=(ns,cx,cy,a)=>{const r=stage.getBoundingClientRect(),px=cx-r.left-r.width/2,py=cy-r.top-r.height/2;ns=Math.min(MAX,Math.max(1,ns));x=px-(px-x)*(ns/s);y=py-(py-y)*(ns/s);s=ns;if(s===1){x=0;y=0}clamp();paint(a)};
  const mid=()=>{const r=stage.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]};
  const show=k=>{
    i=(k+list.length)%list.length;const g=list[i];s=1;x=0;y=0;im.alt=g.alt||"";im.style.opacity=0;im.classList.remove("ok");
    const done=()=>{fit();paint(false);im.style.opacity="";im.classList.add("ok")};
    im.onload=done;im.src=g.src;if(im.complete&&im.naturalWidth)done();
    count.textContent=list.length>1?`${i+1} / ${list.length}`:"";
    $$("button",foot).forEach((b,n)=>b.setAttribute("aria-current",String(n===i)));
  };
  const open=(items,start,name)=>{
    list=items;back=document.activeElement;title.textContent=name||"";
    foot.innerHTML=list.length>1?list.map((g,n)=>`<button type="button" aria-label="Bild ${n+1}: ${esc(g.alt||"")}"><img src="${g.thumb||g.src}" alt=""></button>`).join(""):"";
    foot.hidden=list.length<2;$$(".lb-nav",el).forEach(b=>b.hidden=list.length<2);
    el.inert=false;el.classList.add("open");document.documentElement.classList.add("lb-on");
    hint.classList.add("on");setTimeout(()=>hint.classList.remove("on"),2600);
    show(start||0);setTimeout(()=>$(".lb-x",el).focus({preventScroll:true}),60);
  };
  const close=()=>{if(!el.classList.contains("open"))return;el.classList.remove("open");el.inert=true;document.documentElement.classList.remove("lb-on");pts.clear();el.style.background="";if(back&&document.contains(back))back.focus({preventScroll:true})};
  el.addEventListener("click",e=>{
    if(e.target.closest(".lb-x"))return close();
    if(e.target.closest(".lb-nav.prev"))return show(i-1);
    if(e.target.closest(".lb-nav.next"))return show(i+1);
    const z=e.target.closest("[data-lz]");if(z){const [cx,cy]=mid();zoomAt(+z.dataset.lz>0?s*1.6:s/1.6,cx,cy,true);return}
    const t=e.target.closest(".lb-foot button");if(t)show($$("button",foot).indexOf(t));
  });
  stage.addEventListener("wheel",e=>{e.preventDefault();zoomAt(s*(e.deltaY<0?1.15:1/1.15),e.clientX,e.clientY,false)},{passive:false});
  stage.addEventListener("pointerdown",e=>{
    try{stage.setPointerCapture(e.pointerId)}catch(_){}pts.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=false;
    if(pts.size===2){const [a,b]=[...pts.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y),s};sw=null}
    else sw={x0:e.clientX,y0:e.clientY,x,y,t:Date.now()};
    if(s>1)stage.classList.add("drag");
  });
  stage.addEventListener("pointermove",e=>{
    if(!pts.has(e.pointerId))return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pinch&&pts.size===2){const [a,b]=[...pts.values()];zoomAt(pinch.s*Math.hypot(a.x-b.x,a.y-b.y)/pinch.d,(a.x+b.x)/2,(a.y+b.y)/2,false);moved=true;return}
    if(!sw)return;const dx=e.clientX-sw.x0,dy=e.clientY-sw.y0;if(Math.abs(dx)+Math.abs(dy)>6)moved=true;
    if(s>1){x=sw.x+dx;y=sw.y+dy;clamp();paint(false)}
    else{const d=Math.max(0,dy);im.style.transform=`translate(${dx-bw/2}px,${d-bh/2}px) scale(${1-Math.min(.15,d/1600)})`;el.style.background=`rgba(12,10,9,${.97-Math.min(.5,d/600)})`}
  });
  const end=e=>{
    if(!pts.has(e.pointerId))return;pts.delete(e.pointerId);stage.classList.remove("drag");
    if(pinch){if(pts.size<2){pinch=null;const r=[...pts.values()][0];sw=r?{x0:r.x,y0:r.y,x,y,t:Date.now()}:null}return}
    if(!sw)return;const dx=e.clientX-sw.x0,dy=e.clientY-sw.y0,dt=Date.now()-sw.t;sw=null;el.style.background="";
    if(s===1&&moved){if(dy>110&&Math.abs(dy)>Math.abs(dx))return close();if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy))return show(i+(dx<0?1:-1));paint(true);return}
    if(!moved&&dt<300){const now=Date.now();if(now-lastTap<320){zoomAt(s>1.01?1:2.5,e.clientX,e.clientY,true);lastTap=0}else lastTap=now}
  };
  stage.addEventListener("pointerup",end);stage.addEventListener("pointercancel",end);
  stage.addEventListener("dblclick",e=>e.preventDefault());
  document.addEventListener("keydown",e=>{
    if(!el.classList.contains("open"))return;
    if(e.key==="Escape"){e.stopImmediatePropagation();e.preventDefault();close()}
    else if(e.key==="ArrowRight")show(i+1);
    else if(e.key==="ArrowLeft")show(i-1);
    else if(e.key==="+"||e.key==="="){const [cx,cy]=mid();zoomAt(s*1.5,cx,cy,true)}
    else if(e.key==="-"){const [cx,cy]=mid();zoomAt(s/1.5,cx,cy,true)}
    else if(e.key==="0")zoomAt(1,0,0,true);
    else if(e.key==="Tab"){const f=$$("button:not([hidden])",el).filter(b=>b.offsetParent);const k=f.indexOf(document.activeElement);if(e.shiftKey&&k<=0){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&k===f.length-1){e.preventDefault();f[0].focus()}}
  },true);
  addEventListener("resize",()=>{if(el.classList.contains("open")){fit();clamp();paint(false)}});
  return {open,close,el};
})();

/* Produktbilderna: alla vyer i bildvisningen, lupp med mus, svep mellan bilder på mobil */
function productShots(p){return [
  {src:"assets/p-"+p.img+".webp",thumb:img(p,true),alt:p.name+", kvällsljus"},
  ...(hasDay(p)?[{src:"assets/d-"+p.img+".webp",thumb:"assets/d-"+p.img+"-480.webp",alt:p.name+", dagsljus"}]:[]),
  ...(p.gallery||[]).map((u,i)=>({src:u,thumb:u,alt:p.name+", bild "+(i+2)})),
  {src:"assets/s-ask.webp",thumb:"assets/s-ask-800.webp",alt:"Så packas det"}]}
function shotIndex(){const d=hasDay(byId[pState.id]);return pState.shot===0?(pState.lightOn&&d?1:0):pState.shot+(d?1:0)}
function luxStage(){
  const st=$("#mstage"),p=byId[pState.id];if(!st||!p||pState.tab!=="foto")return;
  const im=$(":scope>img",st);if(!im)return;
  im.setAttribute("role","button");im.tabIndex=0;im.setAttribute("aria-label",`Förstora bilden av ${p.name}`);
  if(!$(".zhint",st))st.insertAdjacentHTML("beforeend",`<span class="zhint" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5M11 8.5v5M8.5 11h5"/></svg>Förstora</span>`);
}
document.addEventListener("click",e=>{
  const im=e.target.closest("#mstage>img");if(!im||luxSwiped)return;
  const p=byId[pState.id];if(p){$("#mstage").classList.remove("loupe");LB.open(productShots(p),shotIndex(),p.name)}
});
document.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.matches&&e.target.matches("#mstage>img")){e.preventDefault();e.target.click()}});
// Lupp: håll musen still en stund över bilden, så förstoras den där pekaren är
if(FINE){
  let lt=0;
  document.addEventListener("mousemove",e=>{
    const st=e.target.closest&&e.target.closest("#mstage");if(!st||pState.tab!=="foto")return;
    const im=$(":scope>img",st);if(!im)return;const r=st.getBoundingClientRect();
    im.style.transformOrigin=`${(e.clientX-r.left)/r.width*100}% ${(e.clientY-r.top)/r.height*100}%`;
    if(!st.classList.contains("loupe")&&!lt)lt=setTimeout(()=>{lt=0;if(st.matches(":hover"))st.classList.add("loupe")},420);
  },{passive:true});
  document.addEventListener("mouseout",e=>{const st=e.target.closest&&e.target.closest("#mstage");if(st&&!st.contains(e.relatedTarget)){clearTimeout(lt);lt=0;st.classList.remove("loupe")}});
}
// Svep åt sidan på produktbilden för att byta bild
let luxSwiped=false;
(()=>{
  let sx=0,sy=0,on=false;
  document.addEventListener("pointerdown",e=>{if(e.pointerType==="mouse"||!e.target.closest("#mstage>img"))return;sx=e.clientX;sy=e.clientY;on=true;luxSwiped=false},{passive:true});
  document.addEventListener("pointerup",e=>{
    if(!on)return;on=false;const dx=e.clientX-sx,dy=e.clientY-sy;
    if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.4){
      luxSwiped=true;setTimeout(()=>luxSwiped=false,350);
      const n=Math.max(0,Math.min(pShots(byId[pState.id]).length-1,pState.shot+(dx<0?1:-1)));const b=$(`[data-shot="${n}"]`);if(b&&n!==pState.shot){b.click();const im=$("#mstage>img");if(im&&im.animate&&!reduce)im.animate([{opacity:.3,transform:`translateX(${dx<0?24:-24}px)`},{opacity:1,transform:"none"}],{duration:380,easing:EASE})}
    }
  },{passive:true});
  document.addEventListener("pointercancel",()=>{on=false},{passive:true});
})();
new MutationObserver(()=>luxStage()).observe($("#mbody"),{childList:true,subtree:true});

// Produktsidan öppnas: kör övergången när innehållet finns på plats
new MutationObserver(()=>{if(modal.classList.contains("open")&&modal.dataset.kind==="product"&&!modal.dataset.luxIn){modal.dataset.luxIn="1";morphIn()}else if(!modal.classList.contains("open"))delete modal.dataset.luxIn}).observe(modal,{attributes:true,attributeFilter:["class"]});

/* Snabbmeny i botten på mobilen. Glider undan när man scrollar ner och tillbaka när man scrollar upp. */
const dock=document.createElement("nav");
dock.className="dock";dock.id="dock";dock.setAttribute("aria-label","Snabbmeny");
dock.innerHTML=[
  ["","Start",'<path d="M4 20V10.5l8-6 8 6V20"/><path d="M9.5 20v-5.5h5V20"/>'],
  ["handla/","Handla",'<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>'],
  ["hitta/","Hitta",'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>'],
  ["glasskap/","Glasskåp",'<path d="M6 21V10a6 6 0 0 1 12 0v11z"/><path d="M6 15h12"/>'],
].map(([h,l,ic])=>`<a href="${h||"./"}" data-dock="${h.replace("/","")||"hem"}"><svg viewBox="0 0 24 24" aria-hidden="true">${ic}</svg><span>${l}</span></a>`).join("");
dock.insertAdjacentHTML("beforeend",'<button type="button" id="dockCart" aria-label="Varukorg"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1.2 11.2a1.5 1.5 0 0 1-1.5 1.3H7.7a1.5 1.5 0 0 1-1.5-1.3z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/></svg><span>Varukorg</span><i class="dock-n" id="dockN" hidden></i></button>');
document.body.appendChild(dock);
$("#dockCart").addEventListener("click",()=>openCart(true));
/* Antalet i varukorgen följer märket i menyraden */
const dockN=$("#dockN"),syncDockN=()=>{const n=+$("#badge").textContent||0;dockN.textContent=n;dockN.hidden=!n;$("#dockCart").setAttribute("aria-label",`Varukorg, ${n} varor`)};
new MutationObserver(syncDockN).observe($("#badge"),{childList:true,characterData:true,subtree:true});syncDockN();
const DOCKTOOLS=["glasguiden","upptack","dukning","present","set","brollop"];
function dockMark(){$$("a",dock).forEach(a=>{if(a.dataset.dock===curView||(a.dataset.dock==="hitta"&&DOCKTOOLS.includes(curView)))a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")})}
(()=>{
  let lastY=scrollY,acc=0;
  const tick=()=>{
    const y=scrollY,d=y-lastY;lastY=y;
    // Startsidan: filmen får vara ifred. Snabbmenyn kommer med filmens sista text och knapparna
    if(curView==="hem"&&y<hero.offsetHeight-innerHeight*.6){dock.classList.toggle("away",y<(hero.offsetHeight-innerHeight)*.78);acc=0;return}
    acc=(d>0)===(acc>0)?acc+d:d;
    if(acc>40&&y>120)dock.classList.add("away");else if(acc<-30||y<60)dock.classList.remove("away");
  };
  addEventListener("scroll",()=>requestAnimationFrame(tick),{passive:true});
  luxAfterView=()=>{acc=0;lastY=scrollY;dockMark();if(curView!=="hem")dock.classList.remove("away");tick()};
  luxAfterView();
})();

/* Bakåtknappen (och svepet från kanten på mobilen) stänger det som är öppet i stället för att lämna sidan.
   Varukorg, sök, meny, sommelieren, bildvisningen och rutor som inte är produktsidan lägger en rad i historiken. */
const LAYERS=()=>[$("#drawer"),$("#search"),$("#mmenu"),$("#conc"),LB.el,modal].filter(Boolean);
const layerOpen=el=>el===modal?modal.classList.contains("open")&&modal.dataset.kind!=="product":el.classList.contains("open");
const anyLayer=()=>LAYERS().some(layerOpen);
let layerHref=null,skipPop=false;
function layerSync(){
  const top=history.state&&history.state.skLayer;
  if(anyLayer()){if(!top){try{history.pushState({skLayer:1},"",location.href);layerHref=location.href}catch(_){}}}
  // Vänta en stund: stängdes rutan av en länk har den nya sidan redan lagt sig överst, och då ska vi inte backa
  else if(top)setTimeout(()=>{if(!anyLayer()&&history.state&&history.state.skLayer&&location.href===layerHref){skipPop=true;history.back()}},80);
}
function closeLayers(){
  if(LB.el.classList.contains("open"))return LB.close(); // bildvisningen först, produktsidan under ligger kvar
  if($("#conc").classList.contains("open"))$("#concX").click();
  if($("#drawer").classList.contains("open"))openCart(false);
  if($("#search").classList.contains("open"))openSearch(false);
  if($("#mmenu").classList.contains("open"))closeMenu();
  if(layerOpen(modal))closeModal();
}
/* Hjulet eller fingret på den mörka ytan runt en ruta ska inte flytta sidan bakom */
["wheel","touchmove"].forEach(n=>modal.addEventListener(n,e=>{if(!e.target.closest(".box")&&e.cancelable)e.preventDefault()},{passive:false}));
const layerMo=new MutationObserver(()=>queueMicrotask(layerSync));
LAYERS().forEach(el=>layerMo.observe(el,{attributes:true,attributeFilter:["class"]}));
popGuard=()=>{
  if(skipPop){skipPop=false;queueMicrotask(layerSync);return true}
  if(anyLayer()){closeLayers();queueMicrotask(()=>{if(anyLayer())layerSync()});return true}
  popNav=true;return false;
};

/* ---------- Rörelsen: scrollstyrda avsnitt på startsidan och små rörelser på hela sajten ----------
   Kapitlen "Från dryck till glas", glaset som vrider sig, siffror som räknar upp, parallax,
   kort som lutar efter pekaren och linjen som visar hur långt man har scrollat.
   Med reducerad rörelse visas allt som vanliga, stilla avsnitt. */
const clamp01=x=>x<0?0:x>1?1:x, smooth=x=>{x=clamp01(x);return x*x*(3-2*x)};
const showEl=$("#show"), barEl=document.createElement("i");
barEl.className="sbar";barEl.setAttribute("aria-hidden","true");document.body.append(barEl);

/* Kapitlen: ett glas per dryck. Nästa bild dras upp över den förra medan man scrollar. */
const showChs=showEl?$$(".show-ch",showEl):[], showBtns=showEl?$$("[data-showgo]",showEl):[];
let showAt=-1;
function showSpan(){const r=showEl.getBoundingClientRect();return{top:r.top+scrollY,len:Math.max(1,r.height-innerHeight)}}
function showTick(){
  if(!showEl.offsetParent)return;
  const s=showSpan(), n=showChs.length, p=clamp01((scrollY-s.top)/s.len)*n, i=Math.min(n-1,Math.floor(p+.19)); /* texten byts när nästa bild täcker halva rutan */
  showChs.forEach((c,k)=>{
    const im=c.firstElementChild, inn=k===0?1:smooth((p-(k-1)-.62)/.38), life=clamp01(p-k+.38);
    im.style.clipPath=inn>=1?"none":`inset(${((1-inn)*100).toFixed(2)}% 0 0 0)`;
    im.style.transform=`scale(${(1.16-.16*smooth(life/1.38)).toFixed(4)})`;
  });
  if(i!==showAt){
    showAt=i;
    showChs.forEach((c,k)=>c.classList.toggle("on",k===i));
    showBtns.forEach((b,k)=>k===i?b.setAttribute("aria-current","true"):b.removeAttribute("aria-current"));
  }
}
function showGo(k){const s=showSpan();scrollTo({top:s.top+s.len*(k+.3)/showChs.length,behavior:reduce?"auto":"smooth"})}
if(showEl)showEl.style.setProperty("--n",showChs.length);
const sceneOn=showEl&&!reduce;
if(sceneOn){
  root.classList.add("show-on");
  showEl.addEventListener("click",e=>{const b=e.target.closest("[data-showgo]");if(b)showGo(+b.dataset.showgo)});
  /* Tangentbord: en länk i ett kapitel som inte visas tar fram sitt kapitel */
  showEl.addEventListener("focusin",e=>{const c=e.target.closest(".show-ch");if(c&&!c.classList.contains("on"))showGo(+c.dataset.ch)});
}

/* Parallax: bilder märkta data-plx rör sig lite långsammare än sidan */
const plx=reduce?[]:$$("[data-plx]");
function plxTick(){plx.forEach(el=>{
  const b=el.parentElement;if(!b.offsetParent)return;
  const r=b.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;
  el.style.transform=`translate3d(0,${(((r.top+r.height/2)/innerHeight-.5)*-9).toFixed(2)}%,0) scale(1.2)`;
})}

/* Allt scrollstyrt i en och samma bildruta */
let motionRaf=0;
function motionTick(){
  motionRaf=0;
  const max=root.scrollHeight-innerHeight;
  barEl.style.transform=`scaleX(${max>0?clamp01(scrollY/max).toFixed(4):0})`;
  /* I en scen som ligger fast ska inget ligga ovanpå: sommelierknappen glider undan på mobil */
  const pinned=curView==="hem"&&sceneOn&&[showEl].some(el=>{if(!el||!el.offsetParent)return false;const r=el.getBoundingClientRect();return r.top<=innerHeight*.35&&r.bottom>=innerHeight*.65});
  root.classList.toggle("in-scene",pinned);
  if(curView!=="hem")return;
  if(sceneOn)showTick();
  plxTick();
}
const motionAsk=()=>{if(!motionRaf)motionRaf=requestAnimationFrame(motionTick)};
addEventListener("scroll",motionAsk,{passive:true});addEventListener("resize",motionAsk);
const hemHook=viewHooks.hem;viewHooks.hem=()=>{hemHook&&hemHook();motionAsk()};
motionAsk();

/* Kort och kategorier lutar lite efter pekaren */
if(FINE&&!reduce){
  let tilt=null;
  const untilt=()=>{if(tilt){tilt.style.transform="";tilt.classList.remove("tilt");tilt=null}};
  document.addEventListener("pointermove",e=>{
    const el=e.target.closest&&e.target.closest(".card .ph,.cat,.coll");
    if(el!==tilt)untilt();
    if(!el)return;
    const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    tilt=el;el.classList.add("tilt");
    el.style.transform=`perspective(900px) rotateX(${(-y*5).toFixed(2)}deg) rotateY(${(x*6).toFixed(2)}deg)`;
    el.style.setProperty("--gx",((x+.5)*100).toFixed(1)+"%");el.style.setProperty("--gy",((y+.5)*100).toFixed(1)+"%");
  },{passive:true});
  document.addEventListener("pointerleave",untilt);addEventListener("blur",untilt);
}
root.classList.add("motion");
/* ===== Appen: service worker, Hämta appen och besked utan nät ===== */
const appMode=()=>matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
const isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
let installEv=null;
if(appMode())document.documentElement.classList.add("app");
/* Startbilden: visas första gången per besök, i appen och på sajten (dator och mobil), och med ?splash.
   Sökmotorer, mätverktyg och automatiska tester får ingen. På sajten går den snabbare (splash-quick).
   Den ligger kvar tills loggan hunnit ritas och sidan har laddat, dock högst 4 sekunder (3 på sajten). */
(()=>{
  const h=document.documentElement,sp=$("#splash");
  if(!sp)return;
  if(!h.classList.contains("splash-on")){sp.remove();return}
  const calm=matchMedia("(prefers-reduced-motion: reduce)").matches,quick=h.classList.contains("splash-quick");
  let gone=false,drawn=calm,loaded=document.readyState==="complete";
  const done=()=>{if(gone)return;gone=true;h.classList.add("splash-out");
    setTimeout(()=>{h.classList.remove("splash-on","splash-out","splash-quick");sp.remove()},quick?550:700)};
  /* Stäng när drycken är fylld (animationen räknas från när stilen ritats) och sidan har laddat */
  const check=()=>{if(drawn&&loaded)setTimeout(done,calm?(quick?300:500):(quick?220:350))};
  $(".sp-drink",sp)?.addEventListener("animationend",()=>{drawn=true;check()},{once:true});
  if(!loaded)addEventListener("load",()=>{loaded=true;check()},{once:true});
  check();
  setTimeout(done,quick?3000:4000);
})();
/* Knappen syns där appen går att lägga till: Chrome och Edge (beforeinstallprompt) och iPhone (instruktion). */
function installUI(){
  const show=!appMode()&&(!!installEv||isIOS);
  $$("[data-install]").forEach(b=>b.hidden=!show);
}
if("serviceWorker" in navigator&&/^https?:$/.test(location.protocol)&&!window.claude){
  addEventListener("load",()=>navigator.serviceWorker.register(new URL("sw.js",document.baseURI)).catch(()=>{}));
}
addEventListener("beforeinstallprompt",e=>{e.preventDefault();installEv=e;installUI()});
addEventListener("appinstalled",()=>{installEv=null;installUI();toast("SKÅL & CO ligger nu bland dina appar.")});
document.addEventListener("click",async e=>{
  const b=e.target.closest("[data-install]");
  if(b){
    if(installEv){const ev=installEv;installEv=null;ev.prompt();try{await ev.userChoice}catch(x){}installUI()}
    else{const d=$("#appHelp");if(d&&d.showModal){const inMenu=!!b.closest("#mmenu");if(inMenu)closeMenu();lastFocus=inMenu?$("#menuBtn"):b;d.showModal()}}
    return}
  if(e.target.closest("[data-app-close]"))$("#appHelp").close();
});
$("#appHelp")?.addEventListener("close",()=>{if(lastFocus&&lastFocus.isConnected)lastFocus.focus()});
$("#appHelp")?.addEventListener("click",e=>{if(e.target.id==="appHelp")e.target.close()});
addEventListener("offline",()=>toast("Du är utan nät. Det du redan har öppnat fungerar ändå."));
addEventListener("online",()=>toast("Nätet är tillbaka."));
installUI();

/* ---------- Språk: svenska och engelska ----------
   Svenska är grundspråket i all kod. Väljer besökaren engelska hämtas ordlistan
   (docs/assets/i18n-en.json, byggd av scripts/i18n-merge.py) och varje text som visas byts ut,
   även text som funktionerna skapar senare. Originalet sparas, så att det går att byta tillbaka.
   Siffror, glasnamn, veckodagar och månader blir platshållare ({n0}, {p0}, {d0}, {m0}),
   samma regler som i scripts/i18n-keys.py. Egna namn (listor, varumärken, serier) märks med qn()
   i 01-core.js och blir {q0}. Saknas en hel mening delas den vid " · ", ". " och ": ", listor vid ", "
   och " och ". Saknas en text visas den på svenska. */
const LANG_KEY="skal-lang";
let lang="sv";try{lang=localStorage.getItem(LANG_KEY)==="en"?"en":"sv"}catch(e){}
let I18N=null,i18nLoading=null;
const I18N_ATTR=["placeholder","aria-label","title","alt"];
const tOrig=new WeakMap(),tDone=new WeakMap(),aOrig=new WeakMap();
const NAMES_RE=new RegExp(P.map(p=>p.name).sort((a,b)=>b.length-a.length).map(n=>n.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).join("|"),"g");
const NUM_RE=/\d+(?:[  ]\d{3})*(?:,\d+)?/g;
const QNUM_RE=new RegExp("\\{q\\d+\\}|"+NUM_RE.source,"g");
const DAYS={måndag:"Monday",tisdag:"Tuesday",onsdag:"Wednesday",torsdag:"Thursday",fredag:"Friday",lördag:"Saturday",söndag:"Sunday"};
const MONTHS={januari:"January",februari:"February",mars:"March",april:"April",maj:"May",juni:"June",juli:"July",augusti:"August",september:"September",oktober:"October",november:"November",december:"December"};
const DAY_RE=new RegExp("\\b("+Object.keys(DAYS).join("|")+")\\b"),MONTH_RE=new RegExp("\\b("+Object.keys(MONTHS).join("|")+")\\b");
// 1 398 blir 1,398 och 4,9 blir 4.9
const enNum=x=>x.replace(/[  ](?=\d{3}\b)/g,",").replace(/,(\d{1,2})$/,".$1");
function tKey(s){
  const v={n:[],p:[],q:[],d:null,m:null};
  // Egna namn först, så att siffror och glasnamn i dem får vara som de är
  let k=s.replace(/\u2060([^\u2060]*)\u2060/g,(_,x)=>"{q"+(v.q.push(x)-1)+"}");
  k=k.replace(QNUM_RE,x=>x[0]==="{"?x:"{n"+(v.n.push(x)-1)+"}");
  k=k.replace(DAY_RE,x=>{v.d=x;return "{d0}"}).replace(MONTH_RE,x=>{v.m=x;return "{m0}"});
  k=k.replace(NAMES_RE,x=>"{p"+(v.p.push(x)-1)+"}");
  return [k,v];
}
const tFill=(t,v)=>t.replace(/\{([npqdm])(\d+)\}/g,(_,c,i)=>c==="n"?enNum(v.n[+i]||""):c==="p"?(v.p[+i]||""):c==="q"?(v.q[+i]||""):c==="d"?(DAYS[v.d]||v.d||""):(MONTHS[v.m]||v.m||""));
function tOne(s){
  const [k,v]=tKey(s);
  const hit=I18N.full[k]||I18N.parts[k];
  if(hit)return tFill(hit,v);
  if(!/[A-Za-zÅÄÖåäö]/.test(k.replace(/\{[npqdm]\d+\}|\b(kr|cl|cm|ml|st|min|pack|D)\b/g,"")))return tFill(k,v);
  if(/\.$/.test(k)){const h=I18N.full[k.slice(0,-1)]||I18N.parts[k.slice(0,-1)];if(h)return tFill(h,v)+"."}
  return null;
}
// Uppräkningar: "a, b och c" översätts del för del, och bara om alla delar finns
function tAnd(s){
  const t=tOne(s);if(t!=null)return t;
  if(s.includes(" och ")){const a=s.split(" och ").map(tOne);if(a.every(x=>x!=null))return a.join(" and ")}
  return null;
}
function tList(s){
  const t=tAnd(s);if(t!=null)return t;
  if(s.includes(", ")){const a=s.split(", ").map(tAnd);if(a.every(x=>x!=null))return a.join(", ")}
  return null;
}
// Hela texten först, annars delarna vid " · ", vid meningsslut och vid kolon
function translate(s){
  const t=tList(s);if(t!=null)return t;
  // Ingen lookbehind i regexen: den saknas i Safari före 16.4
  const seg=s.split(/( · |\. |: )/);
  if(seg.length>1){let any=false;const out=seg.map(x=>{if(x===" · "||x===". "||x===": "||!x.trim())return x;const end=x.endsWith(".");const y=tList(end?x.slice(0,-1):x);if(y!=null){any=true;return y+(end?".":"")}return x});if(any)return out.join("")}
  return null;
}
function tText(n){
  const cur=n.nodeValue;
  if(tDone.get(n)===cur)return;               // vår egen översättning
  const src=cur;if(!src.trim()||!/[A-Za-zÅÄÖåäö\d]/.test(src)){return}
  tOrig.set(n,src);
  if(lang!=="en"||!I18N)return;
  const m=src.match(/^(\s*)([\s\S]*?)(\s*)$/),t=translate(m[2].replace(/\s+/g," "));
  if(t!=null&&t!==m[2]){const out=m[1]+t+m[3];tDone.set(n,out);n.nodeValue=out}
  else if(t==null)(window.__i18nMiss=window.__i18nMiss||new Set).add(m[2].replace(/\s+/g," "));
}
function tAttr(el,a){
  const v=el.getAttribute(a);if(!v)return;
  let o=aOrig.get(el);if(!o){o={};aOrig.set(el,o)}
  if(o[a]&&o[a].en===v)return;
  o[a]={sv:v};
  if(lang!=="en"||!I18N)return;
  const t=translate(v.replace(/\s+/g," ").trim());
  if(t!=null&&t!==v){o[a].en=t;el.setAttribute(a,t)}
}
function tWalk(n){
  if(n.nodeType===3){const p=n.parentElement;if(p&&!/^(SCRIPT|STYLE|TEXTAREA)$/i.test(p.tagName)&&!p.closest("[data-notr]"))tText(n);return}
  if(n.nodeType!==1||n.hasAttribute("data-notr"))return;
  for(const a of I18N_ATTR)if(n.hasAttribute(a))tAttr(n,a);
  n.childNodes.forEach(tWalk);
}
// Tillbaka till svenska: originalen läggs tillbaka
function tRestore(n){
  if(n.nodeType===3){const o=tOrig.get(n);if(o!=null&&tDone.get(n)===n.nodeValue){n.nodeValue=o;tDone.delete(n)}return}
  if(n.nodeType!==1)return;
  const o=aOrig.get(n);if(o)for(const a in o)if(o[a].en&&n.getAttribute(a)===o[a].en){n.setAttribute(a,o[a].sv);delete o[a].en}
  n.childNodes.forEach(tRestore);
}
let tTitleSv=document.title;
function tTitle(){
  const cur=document.title;
  if(lang==="en"&&I18N){if(cur===tTitleEn)return;tTitleSv=cur;const t=translate(cur);if(t){tTitleEn=t;document.title=t}}
  else tTitleSv=cur;
}
let tTitleEn="";
new MutationObserver(ms=>{for(const m of ms){
  if(m.type==="characterData")tText(m.target);
  else if(m.type==="attributes")tAttr(m.target,m.attributeName);
  else m.addedNodes.forEach(tWalk);
}}).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:I18N_ATTR});
const titleEl=$("title");if(titleEl)new MutationObserver(tTitle).observe(titleEl,{childList:true,characterData:true,subtree:true});
function loadI18n(){
  if(I18N)return Promise.resolve();
  if(!i18nLoading)i18nLoading=fetch("assets/i18n-en.json?v=d91967f7").then(r=>{if(!r.ok)throw new Error("i18n "+r.status);return r.json()}).then(j=>{I18N=j});
  return i18nLoading;
}
async function setLang(l,quiet){
  lang=l==="en"?"en":"sv";try{localStorage.setItem(LANG_KEY,lang)}catch(e){}
  root.lang=lang;
  // Knappen visar alltid språket man byter till, på det språket
  $$("[data-lang]").forEach(b=>{b.textContent=b.hasAttribute("data-long")?(lang==="en"?"På svenska":"In English"):(lang==="en"?"SV":"EN");b.setAttribute("aria-label",b.hasAttribute("data-long")?(lang==="en"?"På svenska":"In English"):(lang==="en"?"SV, på svenska":"EN, in English"));b.setAttribute("lang",lang==="en"?"sv":"en")});
  if(lang==="en"){
    try{await loadI18n()}catch(e){lang="sv";root.lang="sv";root.classList.remove("lang-wait");if(!quiet)toast("Översättningen kunde inte laddas.");return}
    tWalk(document.body);tTitle();
  }else{tRestore(document.body);if(tTitleEn&&document.title===tTitleEn)document.title=tTitleSv}
  root.classList.remove("lang-wait");
  if(!quiet)track("language",{language:lang});
}
document.addEventListener("click",e=>{const b=e.target.closest("[data-lang]");if(!b)return;e.preventDefault();closeMenu();setLang(lang==="en"?"sv":"en")});
setLang(lang,true);
setTimeout(()=>root.classList.remove("lang-wait"),2500);
})();
