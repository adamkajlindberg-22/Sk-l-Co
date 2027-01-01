/* ---------- Grunden i samtalet (version 69) ----------
   Regler som inte handlar om vissa meningar utan om hur ett samtal hänger ihop. grund() körs i talk() före trad().
   1. pekar()    vilket glas kunden menar: "den i mitten", "de låga", "den andra", "de gröna", "the other one". Räknas på glasen som visas.
   2. huvud()    glaset som ensamt är gjort för drycken man pratar om. "Ta det" gäller det, inte frågan "Vilket av dem?" en gång till.
   3. egenF()    en egenskap (disk, kokande, stapla, höjd, vikt) för en grupp glas: ett namn, en sort, en färg eller det man pratar om.
   4. behallGlas()  ett allmänt svar byter aldrig ut glasen man pratade om.
   5. vetInte()  förstår chatten inte säger den det, men glömmer inte glaset. Den frågar aldrig om från början mitt i ett samtal.
   Ett nytt ord för att peka läggs i ADJL eller ORDL (0539), en ny egenskap i egenF, ett nytt sätt att småprata i SMAP. */
const ADJL=[["hög(?:a|e|re|sta)|tall(?:er|est)?",(a,b)=>b.h-a.h],["låga|låge|lägre|lägsta|korta|kortaste|short(?:er|est)?|low(?:er|est)?",(a,b)=>a.h-b.h],["stora|store|större|största|big(?:ger|gest)?|large(?:r|st)?",(a,b)=>b.vol-a.vol],["små|lilla|lille|mindre|minsta|small(?:er|est)?|little",(a,b)=>a.vol-b.vol],
 ["billig(?:a|e|are|aste)|cheap(?:er|est)?",(a,b)=>a.price-b.price],["dyr(?:a|e|are|aste)|(?:more |most )?expensive|pric(?:y|ier|iest)",(a,b)=>b.price-a.price],["bred(?:a|e|are|aste)|wide(?:r|st)?",(a,b)=>b.d-a.d],["smal(?:a|e|are|aste)|narrow(?:er|est)?|slim(?:mer|mest)?",(a,b)=>a.d-b.d]];
ORDL.push(["form","(?:den|det|de|dom|dem|the) (?:"+ADJL.map(x=>x[0]).join("|")+")(?: (?:one|ones|glaset|glasen|varianten|sorten))?"],
 ["mitt","(?:(?:den|det|de|dom|the) )?(?:(?:one |ones )?(?:i|in the) (?:mitten|middle)|mittersta|middle one)"],
 ["ann","the other (?:ones?|two|glass(?:es)?)|(?:den|det) andra"],["rest","resten(?: av (?:dem|dom|det|glasen))?|the rest(?: of (?:them|it))?|(?:det|de) övriga"],
 ["gil","(?:är |ser |verkar |var |are |is |looks? |seems? )?(?:jätte|riktigt |väldigt |very |really )?(?:fin(?:t|a|ast)?|snygg(?:t|a|ast)?|vack(?:er|ert|ra)|söt(?:t|a)?|nice|pretty|lovely|beautiful|cute)(?: ut)?|gillar(?: jag)?|(?:jag )?gillar|(?:i )?(?:like|love)"],
 ["tilld","(?:för|till|åt|for|to) (?:det |the )?(?:rött|röda|rödvin(?:et)?|vitt|vita|vitvin(?:et)?|red|white)(?: (?:vin(?:et)?|wine))?"],["utom","utom|förutom|except(?: for)?|but not"],["fyll","ändå|iallafall|åt (?:mig|oss)|verkligen|anyway|alright|fine|jaja|nåja|åtminstone|helt enkelt|direkt"],
 ["kop","(?:tar|köper|beställer|väljer|kör) (?:jag|vi)(?: på)?|(?:då )?kör vi på|let'?s (?:go with|take|get)|(?:i|we)'ll go with|(?:i|we)'ll buy|välj(?:er)?|behåll(?:er)?"]);

/* Glasen man pekar bland: de som visas, annars den senaste listan med fler än ett glas */
function pekLista(){const L=CH.ids.map(i=>byId[i]).filter(Boolean);if(L.length>1)return L;
  const x=(CH.listor||[]).find(y=>!L.length||y.includes(L[0].id));return x?x.map(i=>byId[i]).filter(Boolean):L}
/* Glaset en rad ord pekar på, eller null. "den" räknas bara när bara=false */
function pekar(o,bara){
  const C=pekLista(),f=CH.focus&&byId[CH.focus]||(CH.ids.length===1?byId[CH.ids[0]]:null);if(!C.length)return null;
  const ta=typ=>o.tok.find(x=>x[0]===typ);let x;
  if(C.length>1){
    if(ta("mitt"))return C[C.length>2?Math.floor(C.length/2):1];
    if(x=ta("form")){const a=ADJL.find(y=>new RegExp(" (?:"+y[0]+")(?= |$)").test(x[1]));if(a)return [...C].sort(a[1])[0]}
    if(x=ta("sup")){const a=ADJL.find(y=>new RegExp("(?:^| )(?:"+y[0]+")(?= |$)").test(x[1]));if(a)return [...C].sort(a[1])[0]}
    if(x=ta("tilld")){const k=drinkKeys(svQuery(x[1]))[0],R=k?C.filter(p=>tnMain(p.drinks,k)):[];if(R.length===1)return R[0]}
    if(x=ta("ann")){const R=C.filter(p=>p!==f);return /other/.test(x[1])||C.length===2||CH.ids.length===1?f?R[0]:C[1]:C[1]}
    /* Visas ett enda glas är "den första" det glaset, och det sköts av de andra lagren */
    if((x=ta("ord"))&&!(CH.rel&&/första|first/.test(x[1]))&&(CH.ids.length>1||/andra|second/.test(x[1])))return /första|first/.test(x[1])?C[0]:/andra|second/.test(x[1])?f&&C.length===2&&f===C[1]?C[0]:C[1]:/tredje|third/.test(x[1])?C[2]||null:C[C.length-1];
    if((x=ta("farg"))&&!o.rad.some(y=>y.L)){const g=fargOrd(svQuery(x[1])),R=g?C.filter(p=>fargHar(p,g)):[];if(R.length===1)return R[0]}}
  if(!bara&&(ta("den")||ta("dem")))return f||huvud(C);
  return null}
/* Glaset som ensamt är gjort för drycken. Finns det flera är det kundens val, och då frågar vi */
function huvud(L){const d=CH.dr&&drOf(CH.dr),g=d?drGlas(d,true):null;if(g&&L.length>1&&L[0]===g)return g;
  const k=CH.keys.length===1?CH.keys[0]:"";if(!k||L.length<2)return null;const M=L.filter(p=>tnMain(p.drinks,k));return M.length===1&&M[0]===L[0]?L[0]:null}
const huvudNot=p=>`<p class="note">Jag tog glaset jag rekommenderar först. Menade du ett annat skriver du namnet.</p>`;

/* Ett glas i taget: måtten, skälet och priset för så många som behövs */
const visaEtt=p=>`<p><b>${esc(p.name)}</b><br><span>${cl(p.vol)}, ${cm(p.h)} hög, ${cm(p.d)} bred</span></p>`+(p.why?`<p>${esc(p.why)}</p>`:"")+minis([p],CH.cnt);
const fragaEtt=p=>{CH.ask=CH.cnt?{glas:CH.cnt}:{};return `<p>Ska jag lägga ${esc(p.name)} i varukorgen?</p>`+minis([p],CH.cnt)};

/* ---------- En egenskap för vilken grupp av glas som helst ---------- */
function egenF(b){
  const varm=p=>p.drinks.some(d=>d==="kaffe"||d==="te");
  if(/mikro|micro|micra|mikra|(?:^|\s)ugn|oven/.test(b))return [()=>"Om det tål ugn eller mikro står inte i produktdatan än, så jag vill inte gissa. Vanliga dricksglas är inte gjorda för det."];
  if(/kokande|kokhet|hett vatten|varm\S* (?:dryck|kaffe|te|choklad|vatten)|(?:tål|klarar|håller för|funkar med|ha) (?:\S+ ){0,2}(?:värme|varmt|hett)(?![a-zåäö])|boiling|hot (?:water|drinks?|coffee|tea|stuff)/.test(b))return [p=>varm(p)?"Ja, det är gjort för varm dryck.":"Nej, det är inte gjort för varm dryck och kan spricka."];
  if(/varm\S* (?:på utsidan|utanpå|utvändigt|att hålla)|hot (?:on the outside|to hold|to touch)|bränn(?:a|er) (?:mig|sig|fingrarna)/.test(b))return [p=>p.props.includes("dubbelvaggat")?"Dubbla väggar, så det känns svalt utanpå.":"Har enkel vägg, så det blir varmt utanpå av varm dryck.",0,"",p=>p.props.includes("dubbelvaggat"),"Det här känns svalt utanpå:"];
  if(/dubbelväg|dubbla väggar|double.?wall/.test(b))return [p=>p.props.includes("dubbelvaggat")?"Är dubbelväggat. Det håller drycken varm och känns svalt utanpå.":"Har enkel vägg.",0,"",p=>p.props.includes("dubbelvaggat"),"Det här är dubbelväggat:"];
  if(/stapl|(?:^|\s)stack/.test(b))return [p=>p.props.includes("stapelbart")?"Går att stapla.":MEDFOT.includes(p.shape)?"Glas på fot staplar man inte.":"Är inte märkt som stapelbart."];
  if(/sönder|tålig|ömtålig|hållbar|stadig|välter|fragile|break|sturdy|durable|delicate/.test(b))return [p=>MEDFOT.includes(p.shape)?"Ett glas på fot är känsligare än ett lågt glas.":"Lågt och utan fot, så det står stadigt.",1,"Hur mycket ett glas tål står inte i produktdatan, så jag vill inte gissa."];
  if(/lättare|(?:^|\s)tung|tyngre|väger|(?:^|\s)vikt(?:en)?(?![a-zåäö])|heavy|heavier|weigh|lighter/.test(b))return [p=>p.weight?`Väger ${p.weight} g.`:"Vikten har vi inte verifierad i produktdatan än, så jag vill inte gissa."];
  if(/(?:får|finns|blir|är) (?:\S+ )?plats|ryms(?! i)|får (?:den|det|de|dom) in|(?:does|do|will|would|can) (?:it|they) fit|passar (?:den|det|de|dom) i (?:skåp|hyll|maskin|disk)/.test(b))return [p=>`${cm(p.h)} hög och ${cm(p.d)} bred.`,1,"Mät höjden i skåpet eller diskkorgen först."];
  const f=factOf(b);return f?[f,/mått|hög|stor|bred|rymmer|volym/.test(b)?1:0]:null}
/* Gäller samma svar alla sägs det en gång */
const egenRader=(L,f)=>L.length>1&&L.every(p=>f(p)===f(L[0]))?L.map(p=>`<p><b>${esc(p.name)}</b></p>`).join("")+FP(f(L[0])):rader(L,f);
function grundEgen(t,raw,o,words){
  const b=t+" "+String(raw).toLowerCase();if(!(o.fraga||/^(?:och |men |fast )?(?:tål|klarar|går|kan|får|är|funkar|fungerar|passar|rymmer|ryms|har|blir|does|do|is|are|can|will|would)(?= )/.test(t)||/lättare|lighter/.test(b)&&words<=4))return "";
  if(namedIn(t,raw).length||o.har("bort")||o.har("tal")||/\d|liknande|likadan|annat|andra|similar|(?:hel|full|en) flaska|bottle|burk|in igen|tillbaka i lager|(?:back )?in stock|i lager|(?:st[öo]r|min|hög|läg|billig|dyr|bred|smal|lätt|tall|big|small|light|cheap|large|short)(?:e?st)(?![a-zåäö]{3})|viktig|varför|hur (?:diskar|tvättar|sköter|gör|får man)|skillnad|jämför|why|how (?:do|should|can) (?:i|you|we) (?:wash|clean)|(?:^|\s)eller(?= )|ångra|retur|frakt|paket|leverans|kom(?:mer)? (?:fram|hem)|gick|gått|tappa/.test(b))return "";
  const G=o.rad.filter(x=>x.L),f=fargOrd(t),put=CH.put&&CH.tur-CH.kop<=3?CH.put.L.filter(p=>cart.some(l=>l.id===p.id)):[],
    /* "Hur höga är de?" direkt efter ett köp gäller glasen i varukorgen */
    shown=CH.ids.length?CH.ids.map(i=>byId[i]).filter(Boolean):put,pk=pekar(o,true);let L=null;
  if(G.length)L=[...new Set(G.flatMap(x=>x.L))];
  else if(f&&/glas|ones?(?= |$)|kopp|(?:de|den|dom|the) /.test(b))L=P.filter(p=>p.props.includes("fargat")&&fargHar(p,f));
  else if(/vilk(?:en|et|a)(?= )|which|utan |inte av|without/.test(b))return "";
  else if(pk)L=[pk];
  /* Utan ord för glasen gäller frågan det vi pratar om, när det är en kort fråga om just det */
  else if(shown.length&&words<=7&&!drinkKeys(t).length&&!priceIn(t)&&!/(?:^|\s)(?:ni|er|era|ert|you|your|man|glas(?:en)?|alla|visa|tips|barn\S*)(?=\s|$|\?)/.test(b)){const fk=CH.focus&&byId[CH.focus];L=fk?[fk]:shown.slice(0,3);
    /* "Hur stora är de?" när två glas nyss ställdes bredvid varandra */
    if(CH.tur-(CH.parTur||-9)===1&&/(?:^|\s)(?:de|dem|dom|they|them|båda|both)(?=\s|$)/.test(b))L=CH.listor[0].map(i=>byId[i]).filter(Boolean)}
  if(!L||!L.length||L.length>6)return "";
  const e=egenF(b);if(!e)return "";
  /* Vattnets värme och materialet: samma svar som i de andra lagren */
  if(L.length===1&&/kokande|kokhet|boiling/.test(b)&&/borosilikat/i.test(L[0].mat))return kokSvar(L[0]);
  /* Frågor om priset på glasen vi pratar om har egna svar i de andra lagren */
  if(/kosta|pris|price|cost/.test(b)&&!G.length)return "";
  CH.hall=L.every(p=>CH.ids.includes(p.id))?CH.ids[0]:null;if(L.length===1)CH.focus=L[0].id;
  /* Har inget av dem egenskapen visas det glas som har den, så att nästa fråga kan gälla det */
  if(e[3]&&!L.some(e[3])){const x=stockFirst(P.filter(e[3])).slice(0,2);if(x.length){CH.hall=null;CH.focus=x.length===1?x[0].id:null;return egenRader(L,e[0])+FP(e[4])+minis(x,CH.cnt)}}
  return (e[2]?FP(e[2]):"")+egenRader(L,e[0])+minis(L.slice(0,3),CH.cnt)+(e[1]?`[[v:<p class="note">Måtten är exempel i visningsversionen.</p>|]]`:"")}

/* "Kaffekopp som rymmer minst 3 dl", "ölglas större än 45 cl", "vinglas under 20 cm" */
function grundKrav(t,raw,o){
  const b=t+" "+String(raw).toLowerCase(),m=b.match(/(minst|över|mer än|större än|högre än|at least|over|more than|bigger than|larger than|taller than|max(?:imalt)?|högst|under|mindre än|lägre än|less than|smaller than|shorter than|up to|upp till) (\d{1,3}(?:[.,]\d)?) ?(dl|deciliter|cl|centiliter|ml|cm|centimeter)(?![a-zåäö])/);
  if(!m||namedIn(t,raw).length||/gäst|person|skåp|hylla|shelf|cupboard|cabinet|ryms|plats/.test(b))return "";
  const G=o.rad.filter(x=>x.L),ks=drinkKeys(t),L=(G.length?[...new Set(G.flatMap(x=>x.L))]:ks.length?poolOf(ks).filter(p=>p.cat!=="karaff"):P.filter(p=>p.cat!=="karaff")).filter(inStock);if(!L.length)return "";
  const hojd=/^c(?:m|entim)/.test(m[3]),v=+m[2].replace(",",".")*(/^d/.test(m[3])?10:m[3]==="ml"?.1:1),upp=/minst|över|mer|större|högre än|least|over|more|bigger|larger|taller/.test(m[1]),g=p=>hojd?p.h:p.vol,vis=p=>hojd?`${cm(p.h)} hög`:`Rymmer ${cl(p.vol)}`,
    J=L.filter(p=>upp?g(p)>=v:g(p)<=v).sort((x,y)=>upp?g(x)-g(y):g(y)-g(x)).slice(0,3);
  if(J.length)return FP("De här passar in på det:")+rader(J,vis)+minis(J,antalI(t)||CH.cnt);
  const n=[...L].sort((x,y)=>upp?g(y)-g(x):g(x)-g(y))[0];return FP("Inget av dem gör det. Närmast är:")+rader([n],vis)+minis([n],CH.cnt)}

/* ---------- Färdiga set i samtalet ---------- */
const setRad=(x,n)=>x.it.map(([id,g])=>{const p=byId[id]||slot(id);return p?[p,g==="gäst"?packsFor(p,n):g*Math.ceil(n/6)]:null}).filter(Boolean),
  setSum=(x,n)=>setRad(x,n).reduce((s,[p,q])=>s+q*p.price,0);
function setSvar(x,n){n=Math.min(GMAX,n||CH.cnt||x.guests);const R=setRad(x,n);if(!R.length)return "";
  CH.set=x.k;CH.setTur=CH.tur;CH.bord={keys:R.map(([p])=>p.drinks[0]),par:R.map(([p])=>[p.id,[p.drinks[0]]]),n,pk:Object.fromEntries(R.map(([p,q])=>[p.id,Math.min(QMAX,q)]))};CH.bordNy=1;
  return `<p><b>${esc(x.name)}</b><br><span>${n} personer</span></p>`+R.map(([p,q])=>`<p><b>${esc(p.name)}</b><br><span>${q} × ${packTxt(p)}</span>, <span>${kr(q*p.price)}</span></p>`).join("")+`<p style="margin-top:10px">Tillsammans: <b>${kr(R.reduce((s,[p,q])=>s+q*p.price,0))}</b></p>`+lnk("set/","Se Färdiga set")}
function grundSet(t,raw,words){
  const b=t+" "+String(raw).toLowerCase(),nyss=CH.tur-(CH.setTur||-9)<=4,stam=x=>x.name.toLowerCase().split(" ")[0].replace(/(?:en|et|an)$/,""),
    x=SETS.find(y=>stam(y).length>6&&b.includes(stam(y)))||(/home bar/.test(b)?SETS.find(y=>y.k==="hemmabaren"):null)||(m=>m?SETS.find(y=>y.name.toLowerCase().includes(m[1])):null)(b.match(/(whisky|cocktail|bubbel|frukost|jul)(?:bords?)?[ -]?set(?:et)?(?![a-zåäö])/)),n=antalI(t);
  if(x&&(nyss||/(?:^|\s)set(?:et|en)?(?![a-zåäö])/.test(b))&&words<=12&&!/vad är|what is/.test(b))return setSvar(x,n);
  if(!nyss||namedIn(t,raw).length||drinkKeys(t).length)return "";
  const nu=SETS.find(y=>y.k===CH.set);
  if(/ingår|innehåller|vad är det (?:för glas|i)|vilka glas|included|what'?s in|comes? with/.test(b)&&!/paket|förpackning|korg|kassen|(?:^|\s)(?:cart|basket|bag)(?![a-z])/.test(b))return nu?setSvar(nu,n):SETS.map(y=>`<p><b>${esc(y.name)}</b><br>${setRad(y,y.guests).map(([p])=>`<span data-notr>${esc(p.name)}</span>`).join(", ")}</p>`).join("")+lnk("set/","Se Färdiga set");
  if(/byta|byt |ändra|välja själv|swap|change|replace/.test(b))return FP("Ja. Öppna setet i Dukningsstudion, där byter du glas ett i taget. Du kan också lägga bara de glas du vill ha i varukorgen.")+lnk("dukning/","Öppna Dukningsstudion")+lnk("set/","Se Färdiga set");
  if(/kosta|pris|cost|price|how much/.test(b)&&!/frakt/.test(b))return nu?setSvar(nu,n):SETS.map(y=>`<p><b>${esc(y.name)}</b><br><span>${y.guests} personer</span>, <span>${kr(setSum(y,y.guests))}</span></p>`).join("")+lnk("set/","Se Färdiga set");
  if(nu&&n&&words<=6)return setSvar(nu,n);
  return ""}

/* ---------- Småprat mitt i ett samtal ---------- */
const SMAP=[
 [/(?:tänka|fundera|sova) (?:lite )?(?:på|över)|(?:ska|måste|får) fundera|återkommer|kommer tillbaka(?! till)|(?:bara|mest) (?:kolla|titta|kika|spana|tittar|kollar|kikar)|inte köpa (?:något|nåt|någonting)?|just (?:looking|browsing)|think (?:about|it over)|(?:come|be) back (?:later|tomorrow)|not (?:buying|ready|sure yet)|maybe later|kanske senare/,
  ()=>FP("Ingen brådska. Tryck på hjärtat på glasen du gillar, så ligger de kvar i Mitt glasskåp.")+lnk("glasskap/","Öppna Mitt glasskåp")],
 [/^(?:(?:oj|aj|usch|shit|wow|gud|jösses|ojdå|hoppsan|hm+) )*(?:vad |det (?:var|blev|är) |så |that'?s |it'?s )?(?:mycket|sjukt|väldigt|för|lite|a lot of|too|so|quite|way too)? ?(?:mycket |much |för )?(?:pengar|dyrt?|money|expensive|pricey|much)(?: pengar)?$/,
  ()=>CH.bord&&CH.bord.keys.length>1?trad("något billigare","något billigare"):CH.ids.length?followUp("något billigare","något billigare"):""],
 [/^(?:(?:jag|vi) är )?(?:klar|klara|klart|färdig|färdiga)(?: nu)?$|^(?:det (?:var|är|blir)|that'?s|that will be) (?:allt|bra så|det|all|it|everything)(?: (?:för i ?dag|tack|för mig|for now|for today|thanks))*$|^(?:inget|inte något|nothing) (?:mer|annat|more|else)$|^(?:i'?m |we'?re )?(?:done|all set|finished)$/,
  ()=>cart.length?korgSvar():FP("Varsågod! Säg till om du undrar något mer. Skål!")],
 [/^(?:annars|då) (?:får det|låter (?:jag|vi) det|skiter (?:jag|vi) i det)(?: (?:va|vara|bli))?$|^(?:strunt samma|glöm det|skit i det|nej glöm det|(?:det )?kvittar|never ?mind|forget it|nah)$/,
  ()=>FP("Då låter vi det vara. Säg till om du vill titta på något annat.")]];
function grundSmaprat(t,raw,s){const r=renT(String(raw).toLowerCase().replace(/[’`]/g,"'")),x=SMAP.find(([m])=>m.test(r)||m.test(s));if(!x||namedIn(t,raw).length||drinkKeys(t).length||priceIn(t)||/glas|kopp/.test(t)&&!/köpa|buying/.test(r))return "";
  const h=x[1]();if(h&&CH.ids.length&&!h.includes("data-add"))CH.hall=CH.ids[0];return h||""}

/* ---------- Det kunden redan har hemma ---------- */
function grundHemma(t,raw,o,words){
  const b=t+" "+String(raw).toLowerCase(),N=namedIn(t,raw),x=o.rad.find(y=>y.L),p=N.length===1?N[0]:x&&x.L.length===1?x.L[0]:null;
  const fyll=b.match(new RegExp("(?:fylla?|kompletter\\S*|köpa till|top(?:ping)? up|add to).{0,40}?(?:till|upp till|so (?:i|we) have|to) "+NUMO+"(?![a-zåäö\\d])")),hem=CH.hemma||{};
  if(fyll&&Object.keys(hem).length){const q=p&&hem[p.id]?p:Object.keys(hem).length===1||!x?byId[Object.keys(hem).pop()]:x.L.find(y=>hem[y.id])||(/röd|red/.test(b)?P.find(y=>hem[y.id]&&y.drinks.includes("rott")):null),vill=tal(fyll[1]);
    if(q&&vill>hem[q.id]){const fel=vill-hem[q.id],k=Math.ceil(fel/q.pack);CH.ask={packs:k};CH.focus=q.id;return FP(`Du har ${hem[q.id]} och behöver ${fel} till. Det blir ${k} × ${packTxt(q)}, ${kr(k*q.price)}.`)+valRader([q],{packs:k})}
    if(q)return FP("Då räcker det du har.")}
  const har=/(?:^|\s)(?:har|äger|have|own|got)(?: (?:ju|nog|already|got))* (?:redan )?(?:\S+ ){0,2}/.test(b)&&/redan|already|hemma|at home/.test(b)&&!/\?|(?:^|\s)(?:ni|you)(?= )/.test(b);
  if(!har||o.har("kop")&&!/vad (?:köper|ska)/.test(b))return "";
  /* "Jag har redan vinglas men inget till öl": det som saknas */
  {const m=b.match(/(?:men|but)(?= ).{0,24}?(?:inget|inga|inte|saknar|behöver|nothing|none|no|need|missing)(?: \S+){0,2}? (?:till|för|for) (?:min |mitt |mina |my )?([a-zåäöé]{2,20})/);if(m&&drinkKeys(svQuery(m[1])).length===1)return answer("glas till "+m[1])}
  const pres=/present|gåva|julklapp|ge bort|vad (?:köper|ger|ska jag (?:köpa|ge))|what (?:do|should|can) i (?:buy|get|give)|gift/.test(b),ks=drinkKeys(t);
  if(pres&&(x||p)){const ut=new Set(x?x.L:[p]),k=ks[0],bud=priceIn(t),max=bud?+bud[1].replace(/\s/g,""):1e9;
    let L=P.filter(y=>!ut.has(y)&&inStock(y)&&y.price<=max&&k&&(y.drinks.includes(k)||k==="whisky"&&y.shape==="tumbler"));if(!L.length)L=P.filter(y=>!ut.has(y)&&inStock(y)&&y.price<=max&&y.occ.includes("present")).sort((a,c)=>c.pop-a.pop);
    if(k==="whisky"&&L.some(y=>y.shape==="tumbler"))return FP("Då är en tumbler nästa glas. Den passar whisky med is, och drinkar.")+minis(L.slice(0,2));
    if(L.length)return FP("Då tar vi något som inte finns där redan:")+minis(L.slice(0,3))}
  if(p&&words<=10){const r=o.rad.find(y=>y.L),n=r&&r.n||(o.rad.find(y=>y.n)||o.svans).n||p.pack;CH.hemma={...hem,[p.id]:n};CH.focus=p.id;
    return FP(`Bra. Då räknar jag med att du har ${n} av dem.`,"Vill du ha fler av samma, eller något som passar till?")+minis([p])}
  return ""}

/* ---------- Köpet: peka, byta och ta resten ---------- */
function grundKop(t,raw,o,words){
  const C=pekLista(),shown=CH.ids.map(i=>byId[i]).filter(Boolean),glasR=o.rad.filter(x=>x.L),lugn=!o.u.length,n=(o.rad.find(x=>x.n)||o.svans).n||0,pk=o.rad.concat(o.svans).some(x=>x.pk),pris=priceIn(t),u=CH.put,
    ja=/^(?:ok|okej|okay|ja|jo|japp|yes|yeah|sure|fine|bra|perfekt|toppen|då|alright|nåja|jaja|visst|great|perfect)(?= )/.test(o.s),
    antal=n?pk?{packs:n}:{glas:n}:pk&&o.rad.concat(o.svans).some(x=>x.en)?{packs:1}:null;

  /* "Vilket glas vill du lägga i varukorgen?" väntar på ett svar: "av ölglasen" */
  if(CH.vant&&CH.tur-CH.vant.tur===1&&lugn&&glasR.length===1&&!o.fraga&&!o.har("bort")){const x=glasR[0],p=radGlas(x)||huvudSort(x),c=antal||(CH.vant.packs?{packs:CH.vant.packs}:CH.vant.glas?{glas:CH.vant.glas}:{});
    if(p&&inStock(p))return laggI([[p,c.glas||c.packs?c:{packs:1}]],{});
    const V1=stockFirst(x.L).slice(0,3);if(V1.length){CH.ask=c;CH.ids=V1.map(y=>y.id);CH.focus=null;CH.hall=CH.ids[0];return `<p>Vilket av dem?</p>`+valRader(V1,c)}}
  /* Ett antal till glaset vi just frågade om: "vi är 6" */
  if(!u&&CH.ask&&shown.length===1&&words<=5&&antalI(t)&&!glasR.length&&!pris){CH.cnt=antalI(t);return fragaEtt(shown[0])}
  if(CH.vant&&CH.tur-CH.vant.tur===1&&o.har("nej")&&words<=3&&!glasR.length)return FP("Då låter vi det vara. Säg till om du vill titta på något annat.");
  if(!lugn||o.fraga&&!/^(?:kan|får|can|could|may) /.test(o.s)||pris)return "";

  /* "Ta bort allt utom whiskyglasen" */
  if(o.har("bort")&&o.har("utom")&&glasR.length&&cart.length){const i=o.tok.findIndex(x=>x[0]==="utom"),K=o.tok.slice(i).filter(x=>x[0]==="glas").flatMap(x=>x[2]),B=cart.filter(l=>!K.some(p=>p.id===l.id));
    if(!cart.some(l=>K.some(p=>p.id===l.id)))return FP("Det glaset ligger inte i varukorgen, så jag tog inte bort något.")+korgSvar();
    if(B.length){track("remove_from_cart",{items:B.filter(l=>byId[l.id]).map(l=>itemOf(byId[l.id],l.q))});cart=cart.filter(l=>!B.includes(l));CH.put=null;CH.kop=CH.tur;saveCart();renderCart()}return korgSvar(1)}
  if(o.har("bort"))return "";

  /* Ett annat av glasen i stället för det som just köptes: "nej förresten, ta de låga istället" */
  const p0=pekar(o,true);
  if(u&&u.L.length===1&&p0&&p0!==u.L[0]&&!glasR.length&&(o.har("nej")||o.har("rätt")||o.har("byt"))&&!o.har("och")&&!o.har("med")){
    const a=antal||(u.c.per&&u.c.per[u.L[0].id])||(u.c.glas||u.c.packs?{glas:u.c.glas,packs:u.c.packs}:CH.cnt?{glas:CH.cnt}:{packs:u.Q[0]});putBort({L:[u.L[0]],Q:[u.Q[0]],wrap:u.wrap});saveCart();return laggI([[p0,a]],{wrap:u.wrap})}
  /* "Och den andra också" */
  if(u&&p0&&!u.L.includes(p0)&&!glasR.length&&(o.har("med")||/^(?:och|plus|and) /.test(o.s))&&!o.har("nej"))return laggI([[p0,antal||radPk(p0,{})]],{wrap:false});
  /* "Lägg i resten": det som står kvar av förslaget */
  if(o.har("rest")&&o.har("kop")&&!glasR.length){const B=CH.bord?bordL(CH.bord):null,L=(B&&B.length>1&&(!shown.length||shown.every(p=>B.includes(p)))?B:shown).filter(p=>inStock(p)&&!cart.some(l=>l.id===p.id));if(L.length)return laggI(L.map(p=>[p,CH.bord&&B&&B.includes(p)?{packs:bordQ(CH.bord,p)}:radPk(p,{})]),{})}
  /* Köp av det man pekar på, också när köpordet står sist: "då tar vi den lilla", "jag tar de för rött" */
  if(o.har("kop")&&p0&&!glasR.length&&!o.har("nej")&&!o.har("byt")&&!(CH.bord&&CH.bord.par.length>1&&(o.har("sup")||o.har("form"))))return laggI([[p0,antal||CH.ask&&(CH.ask.glas||CH.ask.packs)&&CH.ask||radPk(p0,{})]],{wrap:o.har("ask")&&!o.har("utanask")});
  /* "Nä, då kör vi på den ändå", "ok i'll buy it": glaset vi pratar om, om det inte redan är köpt */
  if(o.har("kop")&&!p0&&!glasR.length&&!o.har("byt")&&!o.har("rätt")&&!CH.allt&&(!u||!u.L.some(p=>p.id===CH.focus))&&CH.focus&&byId[CH.focus]&&shown.some(p=>p.id===CH.focus)&&o.har("den")&&!o.rad.some(x=>/^(?:bada|allt|de2)$/.test(x.ref)))return laggI([[byId[CH.focus],antal||CH.ask&&(CH.ask.glas||CH.ask.packs)&&CH.ask||radPk(byId[CH.focus],{})]],{wrap:o.har("ask")&&!o.har("utanask")});
  /* "Ta det" när ett av glasen är gjort för drycken man bad om */
  if(o.har("kop")&&!glasR.length&&!CH.focus&&shown.length>1&&!CH.allt&&!(CH.bord&&CH.bord.par.length>1)&&!o.har("nej")&&!o.har("byt")&&!o.rad.some(x=>/^(?:bada|allt|ord|sup|de2)$/.test(x.ref))&&!o.har("rest")&&!/behöver|vill ha$|ska ha|need|want$/.test(o.s)&&!o.har("farg")&&!CH.farg&&(antal||o.rad.some(x=>x.ref==="den"||x.ref==="dem"))){
    const h=huvud(shown);if(h&&inStock(h))return laggI([[h,antal||CH.ask&&(CH.ask.glas||CH.ask.packs)&&CH.ask||radPk(h,{})]],{wrap:o.har("ask")&&!o.har("utanask")})+huvudNot(h)}
  /* "Ok ett paket då" om glaset som just köptes: antalet, inte ett till */
  if(u&&u.L.length===1&&antal&&(pk||o.rad.concat(o.svans).some(x=>x.gl))&&!glasR.length&&!p0&&!o.har("kop")&&!o.har("till")&&!o.har("med")&&!/^(?:och|plus|and) /.test(o.s)&&!CH.putGam&&words<=5){putBort(u);return putCart(u.L,{...u.c,per:null,glas:antal.glas||0,packs:antal.packs||0})}
  /* Ett ja till ett glas: fråga en gång innan det läggs i varukorgen */
  if(ja&&!o.har("kop")&&!CH.ask&&!u&&shown.length&&words<=6&&!antal&&!o.har("nej")&&!o.har("farg")){const p=p0||(glasR.length===1&&glasR[0].L.some(q=>shown.includes(q)||q===C[0])?radGlas(glasR[0]):null)||(o.har("den")||o.har("dem")?pekar(o):null);if(p&&inStock(p))return fragaEtt(p)}
  /* Ett antal till glaset vi pratar om, före köpet: "vi är 6", "nej 8" */
  if(!u&&CH.ask&&shown.length===1&&!glasR.length&&!p0&&(antal&&antal.glas||antalI(t))&&!o.har("kop")){CH.cnt=antal&&antal.glas||antalI(t);return fragaEtt(shown[0])}
  if(!u&&!CH.ask&&shown.length&&o.har("nej")&&antal&&antal.glas&&!glasR.length&&!p0&&words<=4&&!o.har("kop")){CH.cnt=antal.glas;const f=CH.focus&&byId[CH.focus];return `<p>Så här många glas behövs till ${CH.cnt} personer:</p>`+minis(f?[f]:shown.slice(0,3),CH.cnt)}
  /* Bara pekat, inget köp: "den i mitten verkar fin", "the other one" */
  if(p0&&!o.har("kop")&&!glasR.length&&!antal&&!o.har("byt")&&!o.rad.some(x=>/^(?:bada|allt|de2)$/.test(x.ref))&&words<=8&&(!u||o.har("gil"))&&!(CH.sup&&o.har("sup"))){
    /* "Vilket av dem?" väntar på just det här svaret */
    if(CH.ask&&shown.length>1&&!o.har("gil"))return laggI([[p0,CH.ask.glas||CH.ask.packs?CH.ask:radPk(p0,{})]],{wrap:!!CH.ask.wrap});
    CH.hall=CH.ids.includes(p0.id)?CH.ids[0]:null;CH.focus=p0.id;return visaEtt(p0)}
  return ""}
/* Ur en sort: glaset som ensamt är gjort för den */
const huvudSort=x=>{const L=x.L.filter(inStock),k=x.k||"",M=k?L.filter(p=>tnMain(p.drinks,k)):[];return L.length===1?L[0]:M.length===1?M[0]:null};

const DAGO="måndag|tisdag|onsdag|torsdag|fredag|lördag|söndag|i ?morgon|helgen|\\d{1,2} (?:jan|feb|mars|april|maj|jun|jul|aug|sep|okt|nov|dec)[a-z]*|julafton|midsommar|nyår";
function grund(t,raw){
  const o=ordna(raw),s=kortT(String(raw).toLowerCase().replace(/[’`]/g,"'")),words=renT(String(raw)).split(" ").length,b=t+" "+String(raw).toLowerCase(),shown=CH.ids.map(i=>byId[i]).filter(Boolean),fok=CH.focus&&byId[CH.focus]||(shown.length===1?shown[0]:null),ks=drinkKeys(t),N=namedIn(t,raw);
  let h=grundSet(t,raw,words)||grundHemma(t,raw,o,words)||grundKop(t,raw,o,words);if(h)return h;
  /* Det viktiga ligger i den sista satsen: "hmm får inte plats, den andra då" */
  if(shown.length&&/[,.!]/.test(raw.replace(/[.!? ]+$/,""))&&!N.length){const d=raw.replace(/[.!? ]+$/,"").split(/[,.!]+/).map(x=>x.trim()).filter(Boolean),f=ordna(d.slice(0,-1).join(" ")),sl=d[d.length-1],o2=ordna(sl);
    if(d.length>1&&!o2.u.length&&!f.har("tal")&&!f.har("glas")&&!f.har("dryck")&&!f.har("kop")&&!f.fraga&&!drinkKeys(svQuery(d.slice(0,-1).join(" "))).length){h=grundKop(svQuery(sl),sl,o2,sl.split(/\s+/).length);if(h)return h}}
  h=grundSmaprat(t,raw,s)||grundKrav(t,raw,o);if(h)return h;

  /* "Vad är billigast av vinglasen", "vilket ölglas är störst" */
  const G=o.rad.filter(x=>x.L);
  if(!N.length&&G.length===1&&G[0].L.length>1&&words<=10&&!priceIn(t)){const S1=SKILL.find(x=>x[0].test(b));if(S1){/* Priset jämförs per glas, eftersom förpackningarna är olika stora */
    const lag=/billig|cheap/.test(b),pris=lag||/dyrast|expensive/.test(b),L=[...G[0].L].filter(inStock).sort(pris?(x,y)=>(lag?1:-1)*(per(x)-per(y)):S1[1]);if(L.length){CH.sup=1;CH.supK=[L[0].cat];return (pris?FP(lag?"Lägst pris per glas först:":"Högst pris per glas först:"):"")+L.slice(0,4).map(p=>`<p><b>${esc(p.name)}</b><br><span>${pris?`${kr(per(p))} per glas`:S1[2](p)}</span></p>`).join("")+minis(L.slice(0,1),CH.cnt)}}}
  /* Darriga händer: samma råd som den som frågar efter ett lätt grepp */
  if(/skak\S* (?:på |i |lite )*(?:händerna|handen)|dar\S* (?:på |i )*(?:händerna|handen)|(?:dålig|svag|sämre) (?:styrka|kraft) i händerna|shaky hands|hands (?:shake|tremble)|weak grip/.test(b)&&!ks.length)return answer("darriga händer");

  /* Leveransen, sagd på vilket sätt som helst */
  if(!N.length&&words<=10&&!/beställ(?:t|de)|(?:min|mitt|my) (?:order|paket|beställning|package|parcel)|spår|ordered|track|gotland|norge|utomlands|snabbaste|in igen|i lager|in stock/.test(b)&&!o.har("kop")){const dag=t.match(new RegExp("(?:^|\\s)("+DAGO+")(?![a-zåäö])"));
    if(dag&&/behöver|måste ha|vill ha|ska ha|need|want|must have/.test(b)&&/(?:^|\s)(?:dem|dom|den|det|de|glasen|them|it|the glasses)(?=\s)/.test(b)&&!ks.length){CH.hinn=shown.filter(inStock).slice(0,4);try{return answer("hinner glasen fram till "+dag[1])}finally{CH.hinn=null}}
    if(!dag&&!ks.length&&/(?:hur (?:fort|snabbt|länge|lång tid)|när|how (?:fast|soon|quick\S*|long)|when) .{0,24}(?:komm|lever|fram|hem(?:ma)?(?![a-zåäö])|får (?:jag|vi|man)|skick|arriv|deliver|get (?:here|them|it)|ship)/.test(b)&&!/pengar|retur|tillbaka|refund|back|varma?|kalla?/.test(b))return snabbast(t)}
  /* Två frågor som annars får svar om något helt annat */
  if(/(?:samma|likadana|same) (?:glas|glasses?) (?:som|as) (?:på|i|hos|de|dom|at|in|they|the)/.test(b)&&!N.length)return FP("Vilka glas de använder vet jag inte. Berätta hur glaset såg ut, till exempel högt eller lågt, tunt eller färgat, så letar jag efter något som liknar.")+valjDryck();
  if(/karaff|decanter|carafe/.test(b)&&/(?:förutom|utom|annat än|mer än|other than|besides|apart from)(?: bara)? (?:vin|wine)|vad (?:mer )?kan man (?:ha|använda) (?:i )?(?:en |till )?karaff/.test(b)){const L=P.filter(p=>p.cat==="karaff").slice(0,1);return FP("Vatten med citron eller gurka, must, saft och iste. En karaff är också fin till blandad dryck på ett stort bord.","Häll aldrig något hett i den.")+minis(L)}
  if(fok&&/^(?:berätta|säg) (?:lite )?mer(?: om (?:glaset|den|det))?$|^tell me more(?: about (?:it|the glass|this one))?$/.test(s))return visaEtt(fok)+(fok.story?`<p>${esc(fok.story)}</p>`:"")+`<p>${esc(careTxt(fok))}</p>`;
  /* Räknat på varukorgen: hur långt till fri frakt, och vad rean gav */
  const sum=cart.reduce((n,l)=>n+(byId[l.id]?l.q*unit(l):0),0);
  if(cart.length&&/fri frakt|free (?:shipping|delivery)/.test(b)&&/kvar|fattas|saknas|hur (?:långt|mycket)|behöver|left|more|missing|far|need/.test(b))return sum>=SHIP.free?FP(`Ja. Glasen kostar ${kr(sum)}, och från ${kr(SHIP.free)} är frakten till paketskåp och ombud fri.`)+VISN:FP(`Nej, inte än. Glasen kostar ${kr(sum)}, och det fattas ${kr(SHIP.free-sum)} till fri frakt.`)+VISN;
  if(cart.length&&/spara[dtr]?(?![a-zåäö])|sparat|saved?(?![a-z])|saving/.test(b)&&/rea|erbjud|nedsatt|rabatt|pengar|hur mycket|sale|offer|how much/.test(b)&&!/lista|skåp|konto|om jag|om vi|if (?:i|we)|bara/.test(b)){const v=cart.reduce((n,l)=>{const p=byId[l.id];return n+(p&&p.was>p.price?(p.was-p.price)*l.q:0)},0);
    return (v?FP(`Du sparar ${kr(v)} jämfört med det lägsta priset de senaste 30 dagarna före sänkningen.`):FP("Inget av glasen i varukorgen är nedsatt just nu."))+`[[v:<p class="note">Priserna är exempel i visningsversionen.</p>|]]`}
  /* "Går inte det?" när två glas blev en förpackning med fyra */
  if(CH.put&&CH.put.L.length===1&&CH.put.L[0].pack>1&&/^(?:går|funkar|kan|får) (?:inte det|det inte|man inte det)$|^(?:can'?t i(?: do that)?|is(?:n'?t)? that (?:not )?possible|why not)$/.test(s)){CH.hall=CH.ids[0];return FP("Glasen säljs i förpackningar, så en förpackning är det minsta du kan köpa.")+korgSvar()}
  /* "4 gröna och 4 bruna": tillsammans, och färgen sägs rakt ut */
  {const m=t.match(new RegExp("(?:^| )"+NUMO+" (?:i |st )?(grön|blå|rök|brun|bärnsten|rosa|gul|röd|klar)[a-zåäö]*(?: och| and|,)+ "+NUMO+" (?:i |st )?(grön|blå|rök|brun|bärnsten|rosa|gul|röd|klar)"));
    if(m&&!N.length){const L=(G.length?G[0].L:shown.length?shown:P).filter(p=>p.props.includes("fargat")&&inStock(p)).slice(0,3),n=tal(m[1])+tal(m[3]);if(L.length&&n){CH.cnt=n;CH.farg="";return FP(`Det blir ${n} glas.`)+`<p class="note">Färgen går inte att välja i varukorgen än. Skriv den till oss när du har beställt.</p>`+minis(L,n)}}}
  /* Ett glas gick sönder nyss, och kunden frågar vad som händer nu */
  if(CH.tema!=="trasig"&&CH.tur-(CH.sond||-9)<3&&words<=7&&/^(?:vad|hur) (?:gör|ska) (?:jag|vi|man)(?: (?:göra|nu|då))*$|^vad händer(?: nu)?$|^what (?:do|should|can) (?:i|we) do(?: now| then)?$/.test(s))return FP("Kom glaset trasigt i paketet tar du en bild och hör av dig, så löser vi det. Det är din rätt enligt lag.","Gick det sönder hemma skriver du vilket glas det var, så säger jag vad ett nytt kostar.")+reklam();
  /* Vad som passar ihop med glaset: samma serie först, sedan det vi brukar para det med */
  if(fok&&!N.length&&!ks.length&&words<=9&&/(?:vad|något|nåt|vilka|vilket).{0,16}(?:passar|går|hör) (?:bra )?(?:ihop|till (?:den|det|dem|dom)|med)|matchar? (?:den|det|dem)|(?:what|anything|something).{0,16}(?:go(?:es)?|matches|match|fits?|pairs?) (?:well |nicely )?(?:with|together)/.test(b)){
    const L=[...new Set([...P.filter(p=>p!==fok&&sameSer(p,fok)),...(PAIRS[fok.cat]||[]).map(i=>byId[i]||slot(i)).filter(Boolean)])].filter(p=>p!==fok&&inStock(p)).slice(0,3);if(L.length)return `<p>Till ${esc(fok.name)} passar:</p>`+minis(L,CH.cnt)}
  return grundEgen(t,raw,o,words)}

/* ---------- Efter svaret ---------- */
/* Ett allmänt svar ("måste man ha is först?") får inte byta ut glasen vi pratar om. Korten tas bort och minnet ligger kvar */
function behallGlas(t,raw,h,fore){
  if(!fore.length||CH.tur-(CH.visad||-9)>3||!h.includes("data-add=")||/^<p>(?:Här är|Det här (?:ryms|har)|De här|Ett glas till)/.test(h))return h;
  const r=" "+String(raw).toLowerCase()+" ",o=ordna(raw);
  if(drinkKeys(t).length||namedIn(t,raw).length||drNamnd(t)||priceIn(t)||o.rad.some(x=>x.L)||antalI(t)||/visa|har ni|finns|något|nåt|några|nån|vilk[ae]|vilket|rekommend|tips|förslag|(?:dyr|billig|stör|min|hög|läg)st|present|gåva|(?:till|åt|för) (?:en|min|mitt|mina|barn)|drick|dryck|servera|drink|serve|show|do you|have you|got any|(?:^| )any(?= )|which|recommend|suggest|gift|(?:^| )ni(?= )|färg|kristall|serie|glas till|stapl/.test(t+r))return h;
  const m=document.createElement("template");m.innerHTML=h;const ny=[...m.content.querySelectorAll(".mp")].filter(x=>{const k=x.querySelector("[data-add]");return k&&!fore.includes(k.dataset.add)});if(!ny.length)return h;
  ny.forEach(x=>x.remove());/* "Hos oss passar:" hör till korten. Andra rubriker med kolon betyder att glasen är svaret, och då får de stå kvar */
  for(const x of m.content.querySelectorAll("p"))if(/:$/.test(x.textContent.trim())&&!(x.nextElementSibling&&x.nextElementSibling.matches(".mp,p,a,.conc-val"))){if(!/^Hos oss passar:$/.test(x.textContent.trim()))return h;x.remove()}
  for(const x of m.content.querySelectorAll("p"))if(/^Hos oss passar:$/.test(x.textContent.trim())&&!(x.nextElementSibling&&x.nextElementSibling.matches(".mp")))x.remove();else if(/:$/.test(x.textContent.trim())&&!/^Läs guiden:$/.test(x.textContent.trim())&&!(x.nextElementSibling&&x.nextElementSibling.matches(".mp")))return h;
  const d=document.createElement("div");d.append(m.content);if(!d.textContent.trim())return h;CH.hall=fore[0];return d.innerHTML}
/* En mening av bara småord ("går inte det?") säger för lite för att liknas vid en fråga */
const SMAORD=ordset("går inte det är de den dem dom detta samma ja nej ok okej men då så vad hur gör man jag vi du ni nu här där också bara just än va ju väl alltså is it that this the same not can do does i we you then what how so but really no yes and och blir bli sen kan ska"),
  smatt=raw=>{const w=renT(String(raw).toLowerCase()).split(" ");return CH.ids.length>0&&CH.tur-(CH.visad||-9)<=4&&w.length<=6&&w.every(x=>SMAORD.has(x))};
/* Förstår vi inte, men pratar om ett glas: säg det, behåll glaset och visa vägarna vidare */
function vetInte(){const L=CH.ids.map(i=>byId[i]).filter(Boolean);if(!L.length||CH.tur-(CH.visad||-9)>4)return "";
  const f=CH.focus&&byId[CH.focus]||(L.length===1?L[0]:null);CH.hall=CH.ids[0];
  const V1=[...(f?[["Lägg den i varukorgen"],["Berätta mer om glaset"]]:[["Vilken skulle du välja?"]]),["Något billigare"],["Visa fler"]];
  return `${FORSTAR0} Vi pratar om ${f?`<b data-notr>${esc(f.name)}</b>`:"de här glasen"}.</p>`+minis(f?[f]:L.slice(0,3),CH.cnt)+`<div class="conc-val" style="margin-top:10px">${V1.map(([x])=>`<button type="button" class="small-btn" data-cq="${esc(x)}">${esc(x)}</button>`).join("")}</div>`}
/* "Ill take two" och "whats in my cart": apostrofen som folk hoppar över. Och "vad ska man ha till rosé" är en fråga om glaset */
function rattaUt(raw){let r=String(raw).replace(/(^|\s)(i|we|you|they)ll(?= (?:take|buy|have|get|go|order|need|be|pick|just)(?![a-z]))/gi,"$1$2'll").replace(/(^|\s)(i|we|you|they)ve(?= )/gi,"$1$2've").replace(/(^|\s)(what|that|who|where|how)s(?= )/gi,"$1$2's").replace(/(^|\s)its(?= (?:too|a|the|for|not|very|so)(?= ))/gi,"$1it's").replace(/(^|\s)(do|does|is|are|can|wo)nt(?=\s)/gi,"$1$2n't").replace(/(^|\s)cann't/gi,"$1can't").replace(/(^|\s)im(?= (?:just|looking|not|done|buying|having|a |going))/gi,"$1i'm").replace(/(^|\s)were(?= (?:having|going|\d|a party|hosting))/gi,"$1we're").replace(/(^|\s)id(?= (?:like|love))/gi,"$1i'd");
  r=r.replace(/(^|\s)(te|kaffe)(?:bjudning|kalas|fest|party|träff)(?:en|et)?(?![a-zåäö])/gi,"$1$2 fest");
  const m=r.match(/^(?:(?:och|men|hej|ok) )?(?:vad|vilket|vilka|what)(?: glas| glass)? (?:ska|bör|kan|brukar|should|do|can) (?:man|jag|vi|i|we|you) (?:ha|använda|ta|välja|dricka|servera|use|have|drink)(?: (?:ur|i|from))? ?(?:till|för|i|for|with) (.{2,24}?)[?!. ]*$/i);
  return m&&drinkKeys(svQuery(m[1])).length===1&&!/mat|lax|kött|fisk|ost|pizza/.test(m[1])&&!drNamnd(svQuery(m[1]))?"glas till "+m[1]:r}
