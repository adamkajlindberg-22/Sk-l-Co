
/* ---------- Vardagsspråk ----------
   Folk stavar fel, skriver som de pratar och frågar om sådant som inte är en dryck. stava() rättar ord som liknar våra sökord,
   och används av både sökrutan och glassommelieren. vardag() svarar på frågorna som annars fick standardsvaret. */
const STAVORD="vinglas vitvin rödvin rosévin champagne champagneglas bubbel flöjt coupe whisky whiskey whiskyglas cognac konjak cocktail cocktailglas martini margarita negroni tumbler highball vattenglas dricksglas drinkglas kaffe kaffekopp espresso cappuccino latte teglas tekopp ölglas dessert dessertglas karaff karaffer dekanter kristall kristallglas diskmaskin munblåst present presentkort bröllop färgat färgade stapelbart frakt leverans retur ångra ångerrätt dekantera glasguiden glögg dukning kontakt glasskåp bröllopslista riesling chardonnay bourgogne bordeaux prosecco beställning rabatt gravyr".split(" ");
const STAVEN="champagne whisky whiskey cocktail cocktails coffee espresso cappuccino crystal decanter carafe dishwasher delivery shipping returns wedding present dessert bourgogne riesling chardonnay prosecco discount engraving glasses".split(" ");
/* Riktiga ord som liknar sökorden men betyder något annat. De rättas aldrig */
const STAVSTOPP=new Set("martin martina kontant frukt procent dubbel dubbla diskning matte platte skaffa klass natur retro krakt kaka vinna vinnas leverera leverar presens fladder kristen kristin konkret coop dessa clean toffee office glass classes classic".split(" "));
let KANDA=null;
/* Alla ord som redan står på sajten är rättstavade */
function kanda(){if(KANDA&&KANDA.n===P.length)return KANDA.s;const s=new Set([...STAVORD,...STAVEN,...STAVSTOPP]),add=x=>String(x||"").toLowerCase().split(/[^a-zåäöéü]+/).forEach(w=>w.length>3&&s.add(w));
  P.forEach(p=>add(p.name+" "+p.mat+" "+(p.series||"")+" "+(p.why||"")+" "+(p.story||"")+" "+(p.brand||"")));ART.forEach(a=>add(a[2]+" "+a[3]+" "+a[4].join(" ")));KB.forEach(e=>e.p.forEach(x=>typeof x==="string"&&add(x)));SITEIX.forEach(x=>add(x[0]+" "+x[1]));BRANDS.forEach(b=>add(b[0]));Object.values(SHNAME).forEach(add);Object.keys(NUMSV).forEach(add);
  KANDA={n:P.length,s};return s}
/* Antal fel mellan två ord. Två bokstäver som bytt plats räknas som ett fel */
function lev(a,b){const m=a.length,n=b.length;if(Math.abs(m-n)>2)return 9;const D=Array.from({length:m+1},(_,i)=>[i]);for(let j=1;j<=n;j++)D[0][j]=j;
  for(let i=1;i<=m;i++)for(let j=1;j<=n;j++){D[i][j]=Math.min(D[i-1][j]+1,D[i][j-1]+1,D[i-1][j-1]+(a[i-1]===b[j-1]?0:1));if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])D[i][j]=Math.min(D[i][j],D[i-2][j-2]+1)}
  return D[m][n]}
/* names: ta också med glasens namn (sökrutan). Glassommelieren rättar bara långa namn, annars blir "norra" till Nora */
function stava(q,names){
  const K=kanda(),D=[...(isEn()?STAVEN:STAVORD),...P.flatMap(p=>(p.name+" "+(p.series||"")).toLowerCase().split(/\s+/)).filter(w=>w.length>(names?3:6))];let changed=false;
  const out=String(q).replace(/[A-Za-zÅÄÖåäöéÉ]+/g,x=>{let w=x.toLowerCase();
    if(/^[vw]h?isk(?:e?y|i|ie)$/.test(w)&&w!=="whisky"&&w!=="whiskey"){changed=true;return "whisky"}
    if(w.length<4||K.has(w)||VOCAB.some(([,,r])=>r.test(w)))return x;
    let best=null,bd=9;D.forEach(d=>{const n=lev(w,d);if(n<bd){bd=n;best=d}});
    if(best&&bd<=(w.length>6?2:1)){changed=true;return best}return x});
  return changed?out:null}
/* Talspråk i chatten: "ja vill ha nåt", "va kostar" */
const TAL=[[/(^|\s)ja (?=(?:vill|ska|behöver|har|letar|söker|undrar|tänkte)(?:\s|$))/gi,"$1jag "],[/(kan|ska|får|vill|om) ja (?=[a-zåäö])/gi,"$1 jag "],[/(^|\s)(?:nåt|nå)(?=\s|$)/gi,"$1något"],[/(^|\s)va (?=(?:kostar|är|ska|har|gör|kan|rekommenderar)(?:\s|$))/gi,"$1vad "],[/(^|\s)me (?=[a-zåäö])/gi,"$1med "],[/(^|\s)(?:oxå|åxå)(?=\W|$)/gi,"$1också"],[/(^|\s)(?:öl|vin|whisky|cocktail|champagne|drink|kaffe|te) glas(?=\W|$)/gi,(m)=>m.replace(/ glas$/i,"glas")]];
function tolka(raw){let t=String(raw);if(!isEn())TAL.forEach(([r,v])=>{t=t.replace(r,v)});return stava(t)||t}

/* Drinkens form går först: gin och tonic i ett högt glas, negroni i ett lågt. Används av sökrutan och glassommelieren */
const formTill=t=>/tonic|spritz|highball|mojito|paloma|mule|bloody mary|läsk|julmust/.test(t)?["highball"]:/negroni|old fashioned|med is(?![a-zåäö])/.test(t)?["tumbler"]:/martini|daiquiri|margarita|manhattan|cosmopolitan|sour/.test(t)?["cocktail","coupe"]:null;
/* Ordningen i sökrutan: "billiga vinglas", "stora glas", "höga glas" */
const SORTORD=[
 [/(?:^|\s)billig(?:a|t|ast|aste)?(?![a-zåäö])|lägst pris|prisvärd/,"Lägst pris per glas först",(a,b)=>per(a)-per(b)],
 [/dyrast|(?:^|\s)dyra(?![a-zåäö])/,"Högst pris per glas först",(a,b)=>per(b)-per(a)],
 [/(?:^|\s)stor(?:a|t)?(?![a-zåäö])|störst/,"Störst volym först",(a,b)=>b.vol-a.vol],
 [/(?:^|\s)(?:små|liten|litet)(?![a-zåäö])|minst(?:a)?(?![a-zåäö])/,"Minst volym först",(a,b)=>a.vol-b.vol],
 [/(?:^|\s)höga?(?![a-zåäö])|högst(?:a)?(?![a-zåäö])/,"Högst först",(a,b)=>b.h-a.h],
 [/(?:^|\s)låga?(?![a-zåäö])|lägst(?:a)?(?![a-zåäö])/,"Lägst först",(a,b)=>a.h-b.h]];
const sortOf=t=>priceIn(t)?null:SORTORD.find(s=>s[0].test(t))||null;
/* Ord för ord i det som står om glaset, när hela frasen inte finns: "räfflade glas" */
const TOMORD=/^(?:och|eller|med|för|till|som|har|ett|den|det|glas(?:et|en)?|jag|vill|söker|letar|nya|fina?|snygga?|alla|visa|något|några)$/;
function wordHits(t){
  const W=t.replace(/ribba(?:de|t|d)?/g,"räfflat").split(/[^a-zåäöé0-9]+/).filter(w=>w.length>2&&!TOMORD.test(w)&&!SORTORD.some(s=>s[0].test(w)));if(!W.length)return [];
  const R=W.map(w=>V(w.length>6?w.slice(0,-2):w.length>4?w.slice(0,-1):w+Z));
  return P.filter(p=>{const x=[p.name,p.mat,p.series,p.brand,SHNAME[p.shape],p.why,p.story,...p.props.map(k=>PROPS[k]),...p.style.map(k=>STYLEN[k])].join(" ").toLowerCase();return R.every(r=>r.test(x))})}

/* Frågor om köpet och butiken som inte fanns med. Bara det som står på sajten, och exempel sägs som exempel */
function vardagKop(t){
  if(/(?:fått|fick|kom|skickat|skickade|got|received|sent) .{0,14}(?:fel|annat) (?:glas|vara|varor|färg|storlek|antal|modell)|^fel (?:glas|vara|antal)|(?:saknas|fattas) .{0,20}(?:paket|leverans|låda|beställning)/.test(t))return `<p>Då ska du få rätt glas. Hör av dig med ordernumret och gärna en bild. Du har rätt att reklamera enligt lag.</p><p class="note">Visningsversion: inget skickas än.</p>`+lnk("om/","Kontakta oss")+lnk("villkor/","Läs om reklamation","l-reklamation");
  if(/(?:ändra|avboka|avbeställ|lägga till i|byta adress).{0,24}(?:beställning|order|köp|adress|leverans)|(?:beställning|order).{0,16}(?:ändra|avboka)|avbeställ/.test(t))return `<p>Hör av dig så snart du kan, med ordernumret. Då ser vi om ordern går att ändra innan den packas.</p><p>Du har också 14 dagars ångerrätt enligt lag.</p>`+lnk("om/","Kontakta oss")+lnk("villkor/","Läs om ångerrätten","l-anger");
  if(/(?:student|pensionär|mängd|förening)s?rabatt|rabattkod|kampanjkod/.test(t))return `<p>Vi har ingen rabattkod eller särskild rabatt. Glas som är nedsatta just nu ligger under Erbjudanden.</p>`+lnk("handla/erbjudanden/","Se erbjudanden");
  if(/klimat|koldioxid|fossil|miljövän/.test(t))return `<p>Hur frakten och tillverkningen påverkar klimatet har vi inga verifierade uppgifter om än, så det vill jag inte lova något om.</p>`;
  if(/prata med (?:en |någon |er)|riktig person|mänsklig|(?:till|med|av) (?:en )?människa/.test(t))return `<p>När butiken är öppen når du oss med uppgifterna på Om oss. Där står öppettiderna också.</p><p class="note">Kontaktuppgifterna är exempel i visningsversionen.</p>`+lnk("om/","Kontakta oss");
  if(/(?:är|känns) .{0,24}(?:säker|säkert|seriös|äkta|riktigt företag)|bluff|lita på|vågar (?:man|jag)/.test(t)&&!/diskmaskin|kristall/.test(t))return `<p>Det här är en visningsversion. Inget säljs, ingen betalning tas och inga kortuppgifter efterfrågas. E-post och adress från kassan sparas inte.</p>`+lnk("villkor/","Läs om integritet","l-integritet");
  if(/komm(?:er|a) .{0,16}(?:hela|helt|oskadd)|(?:går|gå) sönder (?:i|på|under) (?:posten|frakten|vägen|transporten|leveransen)|hur (?:packas|packar|skyddas)|(?:väl|säkert) (?:packade?|förpackade?)/.test(t))return `<p>Kommer ett glas trasigt har du rätt att reklamera enligt lag. Ta en bild och hör av dig, så löser vi det.</p><p class="note">Krossgarantin är ett exempel i visningsversionen.</p>`+lnk("villkor/","Läs om reklamation","l-reklamation");
  return ""}
/* En färg i frågan. Vi vet att glaset är färgat, men färgens namn står inte i produktdatan */
const KULOR=/(?:^|[^a-zåäö])(?:blåa?|blått|rosa|gul(?:a|t)?|turkos|lila|svarta?|orange|gröna?)(?![a-zåäö])/;
const VALDRYCK=[["Rött vin","Glas till rött vin"],["Vitt vin","Glas till vitt vin"],["Bubbel","Glas till bubbel"],["Whisky","Glas till whisky"],["Drinkar","Glas till cocktails"],["Öl","Glas till öl"],["Kaffe","Glas till kaffe"]];
const valjDryck=()=>`<div class="conc-val">${VALDRYCK.map(([b,q])=>`<button type="button" class="small-btn" data-cq="${esc(q)}">${esc(b)}</button>`).join("")}</div>`;
/* När frågan inte går att tolka: säg det, och ge en väg vidare med ett tryck */
const forstarInte=()=>`<p>Jag är inte säker på att jag förstod. Vad ska du dricka?</p>`+valjDryck()+`<p class="note">Du kan också skriva hela önskan, till exempel: sex champagneglas till nyår för 1 500 kr. Jag svarar på frågor om glas, dryck, frakt och våra verktyg.</p>`;
/* Frågor om glasen utan dryck */
function vardagGlas(t){
  if(/behöver (?:man|jag|vi) (?:verkligen )?(?:olika|flera|många)|måste man ha olika/.test(t))return kbAnswer(t,"?",false);
  if(/fyller|present|julklapp|gåva|ge bort|(?:till|åt) (?:min|mina|mitt|en) (?!glas|hem|kök)/.test(t))return "";
  const dryck=drinkKeys(t).length>0,L=P.filter(p=>p.cat!=="karaff"),visa=(txt,M,not)=>M.length?`<p>${txt}</p>`+stockFirst(M).slice(0,3).map(p=>prodMini(p)).join("")+(not?`<p class="note">${not}</p>`:""):"";
  if(/utan (?:fot|stjälk|skaft|ben)|(?:^|\s)stemless/.test(t))return visa("De här står utan fot:",L.filter(p=>(p.shape==="tumbler"||p.shape==="highball"||p.shape==="dubbel")&&(!dryck||drinkKeys(t).some(k=>p.drinks.includes(k)||p.cat===k))))||(dryck?"":visa("De lägsta glasen vi har:",[...L].sort((a,b)=>a.h-b.h)));
  if(dryck)return "";
  if(/handgjor|(?:är|vilka) .{0,20}munblås/.test(t))return visa("Några av dem är munblåsta. De här är det enligt produktdatan:",L.filter(p=>p.props.includes("munblast")))||`<p>Inget glas i sortimentet är märkt som munblåst än.</p>`;
  if(/(?:högsta|längsta) glas|vilke[tn]a? .{0,20}(?:är )?högst(?![a-zåäö])/.test(t)&&!/pris/.test(t)){const M=[...L].sort((a,b)=>b.h-a.h);return visa(`Högst är ${esc(qn(M[0].name))}, <span>${cm(M[0].h)}</span>.`,M,"Måtten är exempel i visningsversionen.")}
  if(/(?:tål|klarar) .{0,20}(?:varmt|hett|kokande|värme)|ha varm(?:t|a)|varm(?:t|a)? (?:dryck|vatten|i glas)|häll(?:a|er) .{0,12}(?:varmt|kokande)/.test(t))return visa("Välj ett glas som är gjort för varm dryck. Ett vanligt dricksglas kan spricka av hett vatten.",L.filter(p=>p.drinks.includes("kaffe")||p.drinks.includes("te")));
  if(/(?:finast|snyggast|vackrast|häftigast|coolast)|(?:speciell|unik|ovanlig)|samlar på glas/.test(t))return visa("Vad som är finast är en smaksak. De här är munblåsta eller har en lyxig stil:",L.filter(p=>p.props.includes("munblast")||p.style.includes("lyx")).sort((a,b)=>b.style.includes("lyx")-a.style.includes("lyx")),"Svep några glas i Glas-swipe, så hittar vi din stil.");
  if(/(?:vilket|vilka) .{0,16}(?:bäst|bästa)(?![a-zåäö])|(?:bästa|bra) glas(?:en|et)?[?!. ]*$/.test(t))return `<p>Det beror på vad du ska dricka. Formen gör mest skillnad. Vad ska du ha i glaset?</p>`+valjDryck();
  if(/^(?:hjälp|hjälp mig|kan du hjälpa mig|jag behöver hjälp)[?!. ]*$|vad ska (?:jag|vi|man) (?:välja|ta|köpa|ha)[?!. ]*$|(?:vet inte|osäker på) (?:vad|vilk)|svårt att välja|kan inte bestämma/.test(t))return `<p>Vi börjar med drycken. Vad ska du ha i glaset?</p>`+valjDryck()+`<p style="margin-top:8px">${lnk("glasguiden/","Starta Glasguiden")} ${lnk("upptack/","Svep fram din stil")}</p>`;
  return ""}
/* Mat, fler rätter. Allmän kunskap, inga produktfakta */
KB.push(
 {n:/tacos?(?![a-zåäö])|tacokväll/,p:["Till tacos passar en kall öl, en margarita eller bara iskallt vatten. Ett tåligt glas i handen räcker långt, och ett ölglas ger skummet plats."],d:"ol"},
 {n:/pizza|lasagne|hamburgare|burgare/,p:["Till pizza och hamburgare passar ett rött vin eller en öl. Välj glasen efter drycken, så blir vardagsmaten lite mer middag."],d:"rott"},
 {n:/grill(?:a|at|kväll|fest|ning)(?![a-zåäö])|barbecue/,p:["Till grillat väljer många ett fylligt rött vin eller en öl. Sitter ni ute är låga glas stadigare än glas på hög fot."],d:"rott"},
 {n:/curry|indisk|thaimat|asiatisk|kryddstark|stark mat/,p:["Till kryddig mat passar en lätt öl eller ett friskt vitt vin med lite sötma. Kolsyran och kylan lugnar hettan."],d:"ol"},
 {n:/tapas|charkuteri|plockmat|tilltugg/,p:["Till plockmat passar bubbel, friskt vitt vin eller ett lätt rött. Ett vinglas med rundad kupa klarar alla tre."],d:"vin",g:"vinglas-till-vilka-viner"},
 {n:/kyckling|kalkon|(?:^|\s)anka(?![a-zåäö])|(?:till|äta|med) fågel/,p:["Till kyckling och kalkon passar ett fylligare vitt vin eller ett lätt rött. Till anka är ett rött vin med frisk syra vanligast."],d:"vin",g:"vinglas-till-vilka-viner"},
 {n:/vegetarisk|vegansk|(?:till|äta|med) (?:sallad|svamp|grönsaker)/,p:["Till grönsaker och sallad passar friskt vitt vin. Till svamp och rotfrukter går ett lätt rött vin lika bra."],d:"vitt",g:"vinglas-till-vilka-viner"},
 {n:/behöver (?:man|jag|vi) (?:verkligen )?(?:olika|flera|många sorters) glas|måste man ha olika/,p:["Nej, det behöver du inte. Ett vinglas med rundad kupa som smalnar av upptill klarar både rött och vitt. Vill du ha två sorter ger en bred kupa det röda vinet luft, och en smalare håller det vita svalt."],g:"vinglas-till-vilka-viner"}
);
