/* ---------- Samtalet vidare (version 69) ----------
   Repliker som bara går att förstå av det som sades nyss. vidare() körs först av allt i talk().
   1. Mer i varukorgen      "och bölja tumbler", "och den andra också", "add 1 highball and 2 beer", "en och två paket rödvinsglas"
   2. Byta i varukorgen     "byt ut dem mot ölglasen", "swap the beer for tumblers"
   3. Hälften och dubbelt   "eller vänta, hälften då"
   4. Ett ja som är ett köp "okej vi kör", "toppen köp"
   5. Jämföra det som visas "which is cheaper", "vilken är bäst till barnen", "och highballen?" efter en fråga om en egenskap
   6. Ämnet ligger kvar     "hur lång tid har jag?" efter ångerrätten, "hur gör man?" efter Bröllopslistan
   Varje köp i chatten går att ta tillbaka med ett tryck (chAngra). Lägg nya regler här bara om de gäller vilket glas som helst. */
const BARNBRA=p=>!MEDFOT.includes(p.shape)&&p.cat==="vatten"&&p.h<=12,
  KORTFRAGA=/^(?:och |men |så |and |but |so )?/;
/* Samma svar som när kunden själv hade ställt frågan så */
const somFraga=x=>{const t=svQuery(x);const h=trad(t,x)||rakt(t,x)||avDirekt(t,x)||fragaForst(t,x);if(h)return h;const r=avReserv(t,x);return r||answer(x)};
/* Det glas en rad i meningen gäller: namnet, sorten, drycken eller "den" */
function radPekar(x){const fok=CH.focus&&byId[CH.focus];
  if(x.L)return radGlas(x)||huvudSort(x);
  if(x.dryck){const L=P.filter(p=>p.cat===x.dryck||tnMain(p.drinks,x.dryck)).filter(inStock);return L.length?L.sort((a,b)=>tnMain(b.drinks,x.dryck)-tnMain(a.drinks,x.dryck))[0]:null}
  return (x.ref==="den"||x.ref==="dem")?fok||(CH.ids.length===1?byId[CH.ids[0]]:null):null}
const radAnt=(x,p)=>x.pk||x.n||x.en?radPk(p,x):{packs:1};

/* ---------- 1 till 4: varukorgen ---------- */
function vidareKop(t,raw,o,words,s0){
  const u=CH.put,shown=CH.ids.map(i=>byId[i]).filter(Boolean),fok=CH.focus&&byId[CH.focus]||(shown.length===1?shown[0]:null),nyss=cart.length&&CH.kop&&CH.tur-CH.kop<=2,glasR=o.rad.filter(x=>x.L);

  /* Byt ett glas mot ett annat i varukorgen. Antalet glas följer med */
  const by=s0.match(/^(?:(?:kan|får|vill|can|could) (?:du|jag|vi|ni|man|you|i|we) )?(?:please )?(?:byta?|byter|ersätta?|swap|change|switch|replace)(?: ut)? (.+?) (?:mot|till|med|for|with|to) (.+)$/);
  if(by&&cart.length){const A=ordna(by[1]),B=ordna(by[2]),b0=B.rad.find(x=>x.L||x.dryck),till=b0?radPekar(b0):pekar(B,true),a0=A.rad.find(x=>x.L||x.dryck),ligger=[...new Set(cart.map(l=>l.id))].map(i=>byId[i]).filter(Boolean),
      fran=a0?ligger.filter(p=>a0.L?a0.L.includes(p):p.cat===a0.dryck||p.drinks.includes(a0.dryck)):u&&u.L.some(p=>ligger.includes(p))?u.L.filter(p=>ligger.includes(p)):ligger.length===1?ligger:[];
    if(fran.length&&b0&&!till){const V1=stockFirst(b0.L||[]).slice(0,3);if(V1.length)return FP("Vad ska jag byta till? Skriv namnet, så byter jag.")+minis(V1)}
    if(fran.length&&till&&!fran.includes(till)){const n=cart.filter(l=>fran.some(p=>p.id===l.id)).reduce((m,l)=>m+l.q*byId[l.id].pack,0);
      cart=cart.filter(l=>!fran.some(p=>p.id===l.id));CH.put=null;saveCart();return laggI([[till,b0&&(b0.n||b0.pk)?radPk(till,b0):{glas:n}]],{})}}

  /* Hälften eller dubbelt så många */
  const hd=s0.match(/^(?:(?:eller|vänta|nej|nä|ok|okej|men|äh|förresten|or|wait|no|actually|hmm*|make it|gör det till|ta|bara|just)[, ]+)*(hälften|halva|half|dubbelt|dubbla|double|twice)(?: (?:av|så|as|of|dem|dom|det|den|them|that|it|this|antalet|many|många|mycket|då|räcker|tack|please|the|amount|number|nu|instead|istället))*$/);
  if(hd){const k=/h[aä]l/.test(hd[1])?.5:2;
    if(u&&u.L.length===1&&nyss&&cart.some(l=>l.id===u.L[0].id)){const q=Math.max(1,Math.ceil(u.Q[0]*k));putBort(u);return putCart(u.L,{...u.c,per:null,glas:0,packs:q})}
    if(fok||shown.length){const n=Math.max(1,Math.ceil((CH.cnt||((CH.ask||{}).packs||1)*(fok||shown[0]).pack)*k));CH.cnt=n;CH.pk=null;if(CH.bord)CH.bord={...CH.bord,n,pk:undefined};CH.vill=[];const L=CH.bord?bordL(CH.bord):fok?[fok]:shown.slice(0,3);CH.ask={glas:n};return FP(`Det blir ${n} glas.`)+minis(L,n)}}

  if(o.har("bort")||o.har("nej")||o.har("byt")||o.har("rätt"))return "";
  /* "Skriv ett ja": köp av det som ligger framme */
  const ja=/^(?:(?:ok|okej|okay|ja|jo|japp|yes|yeah|yep|bra|toppen|perfekt|super|kanon|great|perfect|sure|nice|fine|då|den blir bra|det blir bra|sounds good|låter bra)[ ,]+)*(?:(?:då |så )?(?:vi|jag|i|we) )?(?:kör|köp|köper|beställ|beställer|slår till|deal|done deal|do it|order|buy|så gör vi|let'?s (?:do it|go(?: for it)?)|go for it|kör (?:vi|jag)|då kör (?:vi|jag)|gör (?:vi|jag) så)(?: (?:på )?(?:det|den|dem|dom|då|nu|så|it|them|now|that|tack|please))*$/.test(s0);
  if(ja&&!o.fraga&&!glasR.length&&!priceIn(t)){const B=CH.bord&&bordL(CH.bord),wrap=!!CH.wrapv&&CH.tur-CH.wrapv<=2;
    if(u&&nyss&&!shown.some(p=>!u.L.includes(p)))return korgSvar();
    if(B&&B.length&&(!fok||B.includes(fok)))return kopBord(CH.bord);
    const p=fok||huvud(shown);if(p&&inStock(p))return laggI([[p,CH.ask&&(CH.ask.glas||CH.ask.packs)?CH.ask:radPk(p,{})]],{wrap})+(fok?"":huvudNot(p));
    if(!p&&shown.length>1&&!nyss){CH.ask={wrap,...(CH.cnt?{glas:CH.cnt}:{packs:1})};return `<p>Vilket av dem?</p>`+valRader(shown.slice(0,3),CH.ask)}}

  /* "Ok that one, 6 glasses": glaset och antalet. Vi frågar en gång innan det läggs i varukorgen */
  {const m=s0.match(/^(?:(?:ok|okej|okay|ja|yes|sure|bra|fine|då)[ ,]+)*(?:den|det|that one|this one|that|those|dem|dom|de)(?: då| then)?[ ,]+(?:till |for |x )?(\S+)(?: (?:glas|st|stycken|glasses|pcs|pieces|personer|people))?$/),n=m&&tal(m[1]);
    if(n&&fok&&!u){CH.cnt=n;return fragaEtt(fok)}}
  /* "Ett paket nora, tack": antal, glas och ett tack */
  if(!o.fraga&&glasR.length&&glasR.length===o.rad.length&&glasR.every(x=>x.pk||x.n)&&!o.u.length&&!priceIn(t)&&/(?:^|[ ,])(?:tack|please|pls)$/.test(s0)&&/^(?:(?:ok|okej|ja|yes|och|and)[ ,]+)*(?:\d|en? |ett |två|tre|fyra|fem|sex|an? |one|two|three|four|five|six)/.test(s0)){const par=glasR.map(x=>[radPekar(x),x]);if(par.every(([p])=>p&&inStock(p)))return laggI(par.map(([p,x])=>[p,radAnt(x,p)]),{})}
  /* "I want the carafe": ett enda glas av den sorten */
  if(!nyss&&glasR.length===1&&o.rad.length===1&&!o.u.length&&!glasR[0].n&&!glasR[0].pk&&/^(?:jag vill (?:gärna )?ha|vi vill ha|kan jag få|i want|i'd like|i would like|can i (?:get|have))(?: (?:den|det|the|that|this) \S+| \S+(?:en|et))/.test(s0)){const p=glasR[0].L.length===1?glasR[0].L[0]:null;if(p&&inStock(p)){CH.cnt=0;return fragaEtt(p)}}
  if(o.fraga||priceIn(t)||o.u.length>1)return "";
  /* Flera rader på en gång, med drycker eller "den" bland dem */
  const rad=o.rad.filter(x=>x.L||x.dryck||(x.ref==="den"||x.ref==="dem"));
  if((o.har("kop")||nyss&&/^(?:och|samt|plus|and|also) /.test(s0))&&rad.length>1&&rad.length===o.rad.length&&rad.some(x=>x.dryck&&(x.n||x.pk||o.har("kop"))||x.ref)&&(rad.some(x=>x.n||x.pk||x.en)||o.har("kop"))&&!o.u.length){
    const par=rad.map(x=>[radPekar(x),x]).filter(([p])=>p&&inStock(p));if(par.length===rad.length&&new Set(par.map(x=>x[0])).size===par.length)return laggI(par.map(([p,x])=>[p,radAnt(x,p)]),{})}
  /* "Och bölja tumbler" och "and the red wine glasses too" direkt efter ett köp */
  if(nyss&&glasR.length&&glasR.length===o.rad.length&&(/^(?:och|samt|plus|and|also|även|lägg även) /.test(s0)||o.har("med"))&&!o.u.length&&words<=8){
    const par=glasR.map(x=>[radPekar(x),x]),vag=par.find(([p])=>!p);
    if(vag){const V1=stockFirst(vag[1].L).slice(0,3);CH.ask=vag[1].n?radPk(V1[0],vag[1]):{};return `<p>Vilket av dem?</p>`+valRader(V1,CH.ask)}
    /* Ett namn eller ett "också" är ett köp. En ensam sort kan vara en fråga, så då frågar vi en gång */
    const tydligt=o.har("med")||o.har("kop")||par.every(([p,x])=>x.n||x.pk||x.en||x.L.length===1&&p.name.toLowerCase().includes(x.ord.replace(/(?:et|en|t|n|s)$/,"")));
    if(tydligt)return laggI(par.map(([p,x])=>[p,radAnt(x,p)]),{});
    if(par.length===1){CH.cnt=0;return fragaEtt(par[0][0])}}
  return ""}

/* ---------- 5: egenskaper och jämförelser för det vi pratar om ---------- */
const JMFTXT=[[/billig|cheap|dyr|expensive|pric/,p=>`${kr(per(p))} per glas`],[/stor|större|störst|små|mindre|minst|big|large|small/,p=>`Rymmer ${cl(p.vol)}`],[/hög|låg|lägre|kort|tall|short|low/,p=>`${cm(p.h)} hög`],[/bred|smal|wide|narrow|slim/,p=>`${cm(p.d)} bred`]];
/* Går drycken i glaset? Varm dryck kräver ett glas som är gjort för det, allt annat är en smaksak */
function passarI(p,k,varm){const hem=p.drinks.some(d=>d==="kaffe"||d==="te");
  if(varm)return hem?"Ja, det är gjort för varm dryck.":"Nej, det är inte gjort för varm dryck och kan spricka.";
  return p.drinks.includes(k)||p.cat===k||p.cat==="vin"&&["rott","vitt","vin"].includes(k)?"Ja, det passar bra.":"Det går, men glaset är gjort för något annat."}
function vidareEgen(t,raw,o,words,s0){
  const b=t+" "+s0,shown=CH.ids.map(i=>byId[i]).filter(Boolean),fok=CH.focus&&byId[CH.focus]||(shown.length===1?shown[0]:null),glasR=o.rad.filter(x=>x.L),N=namedIn(t,raw),ks=drinkKeys(t),C=pekLista();
  /* "Och highballen?" efter "är tumblern stapelbar?" */
  const teR=glasR.length?glasR[0].L:ks.length===1&&/(?:^| )(?:ones?|glasen|kopparna|cups|glasses)(?= |$)/.test(s0)?stockFirst(P.filter(p=>tnMain(p.drinks,ks[0]))):null;
  if(CH.egen&&CH.tur-CH.egen.tur<=2&&teR&&teR.length&&glasR.length<2&&/^(?:och|men|and|what about|how about|hur är det med|and what about)(?= )/.test(s0)&&words<=6&&!o.har("kop")&&!o.har("tal")){const L=teR.slice(0,4),e=egenF(CH.egen.b);if(e){CH.egenNy=1;if(L.length===1)CH.focus=L[0].id;return (e[2]?FP(e[2]):"")+egenRader(L,e[0])+minis(L.slice(0,3),CH.cnt)}}
  /* Barn: ett lågt glas utan fot. Gäller frågan ett visst glas får det ett rakt ja eller nej */
  if(/(?:^|\s)(?:barn(?:en|et)?|småbarn\S*|unga?rna|kids?|child(?:ren)?|toddlers?)(?=\s|$)/.test(b)&&/(?:^|\s)(?:bra|bättre|bäst|säker\S*|funkar|fungerar|passar?|okej|ok|good|better|best|safe\S*|suitable|work)(?=\s|$)/.test(b)&&words<=9&&!ks.some(k=>k!=="vatten")&&(fok||shown.length||glasR.length)){
    const ett=glasR.length===1&&glasR[0].L.length===1?glasR[0].L[0]:N.length===1?N[0]:null,lag=stockFirst(P.filter(BARNBRA));
    if(!ett&&/vilk(?:en|et|a)|which|bättre|bäst|better|best/.test(b)||!ett&&!fok){const L=[...new Set([...C,...namn2()])].filter(BARNBRA),p=L[0]||lag[0];if(p){CH.focus=p.id;return FP("Ett lågt glas utan fot är bäst för barn. Det står stadigt.")+minis([p],CH.cnt)}}
    const p=ett||fok;if(p)return BARNBRA(p)?FP("Ja, det är lågt och utan fot, så det står stadigt.")+minis([p],CH.cnt):FP("Nej, ett lågt glas utan fot är säkrare för barn. Det står stadigt.")+minis(lag.slice(0,1))}
  /* "Kan man ha kaffe i teglaset?", "funkar flöjten till prosecco?" */
  {const R=glasR.length===1&&glasR[0].L.length<=2?glasR[0].L:null,rest=" "+o.tok.filter(x=>x[0]!=="glas").map(x=>x[1]).join(" ")+" ",varm=/kaffe|(?:^| )te(?= )|varm|glögg|choklad|latte|cappuccino|coffee|(?:^| )tea(?= )|hot |mulled|kokande|kokhet|boiling/.test(rest),k=drinkKeys(svQuery(rest))[0]||(varm?"kaffe":"");
    if(R&&k&&!(varm&&k==="vatten")&&!/förutom|annat än|besides|other than|except|(?:^| )(?:vad|what)(?= )|hur |varför|vilk|how |why|which|eller|skillnad|diska|kostar?|köp/.test(rest)&&(o.fraga||/^(?:och |men |fast )?(?:kan|går|får|funkar|fungerar|passar|är|can|could|do|does|is|are|will|would)(?= )/.test(s0))&&/(?:^| )(?:i|ur|till|för|med|ha|in|for|with|from|out of|dricka|servera|serve|drink)(?= )/.test(rest)&&!rakt(t,raw)&&!fragaForst(t,raw)&&!fragaGlas(t,raw,N)&&!(R[0].cat==="vin"&&/^(?:vin|rott|vitt|rose)$/.test(k))){
      const p=R[0],f=q=>passarI(q,k,varm),ut=!p.props.includes("dubbelvaggat")&&/bränn|varmt utanpå|hålla i|hålla|burn|hold/.test(b);CH.hall=null;CH.focus=p.id;
      const nej=!/^Ja/.test(f(p)),x=nej?stockFirst(P.filter(q=>tnMain(q.drinks,k)||q.cat===k))[0]:null;
      return egenRader(R,f)+(ut&&!nej?FP("Glaset har enkel vägg, så det blir varmt utanpå. Ett dubbelväggat glas känns svalt."):"")+minis(R,CH.cnt)+(x&&!R.includes(x)?FP("Det här är gjort för drycken:")+minis([x]):"")}}
  /* Färgerna på glasen i varukorgen, när inget annat glas är på tal */
  if(!shown.length&&cart.length&&/vilka färger finns de i/.test(t)&&!glasR.length&&!N.length){const L=[...new Set(cart.map(l=>l.id))].map(i=>byId[i]).filter(Boolean).slice(0,4);
    return L.map(p=>`<p><b>${esc(p.name)}</b><br><span>${fargLista(p)?`Finns i <span>${esc(fargLista(p))}</span>.`:"Finns i en färg, den på bilden."}</span></p>`).join("")+minis(L.slice(0,3))}
  if(!shown.length)return "";
  /* "Vilket är det då?" */
  if(/^(?:och |men |ok )?(?:vilk(?:en|et|a)|which(?: ones?)?)(?: är| is| are| var)?(?: det| de| that| it| they| those)?(?: då| then| nu)?$/.test(s0)){if(fok)CH.focus=fok.id;return fok?visaEtt(fok):rader(shown.slice(0,4),p=>`${cl(p.vol)}, ${packTxt(p)} ${kr(p.price)}`)+minis(shown.slice(0,4),CH.cnt)}
  /* Volymen: "hur många cl?", "räcker det till en stor stark?" */
  if(words<=8&&/hur (?:många|mycket) (?:cl|centiliter|dl|deciliter)|how many (?:cl|ml|oz|ounces)|stor stark/.test(b)&&!glasR.length&&!N.length){const L=fok?[fok]:shown.slice(0,3);CH.hall=CH.ids[0];
    return rader(L,p=>`Rymmer ${cl(p.vol)}`)+(/stor stark/.test(b)?FP("En stor stark är oftast 40 cl, ibland 50."):"")+minis(L,CH.cnt)}
  /* "Vilken är billigast?", "which is cheaper?": bland dem som visas */
  const jm=C.length>1&&words<=7&&!glasR.length&&!N.length&&!ks.length&&!priceIn(t)&&s0.match(new RegExp("^(?:och |men |så |and |but |so )?(?:vilk(?:en|et|a)|which)(?: one| ones| av dem| av dom| of them| of those)?(?: är| is| are|'s| blir)? (?:den |det |de |the )?("+ADJL.map(x=>x[0]).join("|")+")(?: (?:av dem|av dom|då|one|of them|of the two))?$"));
  if(jm){const a=ADJL.find(y=>new RegExp("^(?:"+y[0]+")$").test(jm[1])),pris=/billig|cheap|dyr|expens|pric/.test(jm[1]),L=[...C].sort(pris?(x,y)=>(/dyr|expens|pric/.test(jm[1])?-1:1)*(per(x)-per(y)):a[1]).slice(0,4),f=(JMFTXT.find(x=>x[0].test(jm[1]))||JMFTXT[1])[1];
    CH.hall=CH.ids.includes(L[0].id)?CH.ids[0]:null;CH.focus=L[0].id;return rader(L,f)+minis(L.slice(0,1),CH.cnt)}
  /* Bubblorna: det smala glaset */
  if(C.length>1&&/bubbl|kolsyra|fizz/.test(b)&&/läng|håller|behåller|bevarar|keep|hold|longe/.test(b)&&words<=10){const p=[...C].filter(x=>x.cat==="champagne"||x.shape==="highball").sort((x,y)=>x.d-y.d)[0];if(p){CH.hall=CH.ids.includes(p.id)?CH.ids[0]:null;CH.focus=p.id;return visaEtt(p)}}
  return ""}

/* ---------- 6: ämnet ligger kvar ---------- */
const AMNEN=[["anger",/Ångra avtalet här|ångerrätt/,"hur ångrar jag ett köp"],["brollop",/Bröllopslistan/,"hur fungerar bröllopslistan"],["dukning",/Dukningsstudion/,"hur fungerar dukningsstudion"],["guide",/Glasguiden/,"hur fungerar glasguiden"],["present",/Presentguiden/,"hur fungerar presentguiden"],["swipe",/Glas-swipe/,"hur fungerar glas-swipe"],["skap",/Mitt glasskåp/,"hur fungerar mitt glasskåp"]];
function vidareAmne(t,raw,o,words,s0){const a=CH.amne&&CH.tur-CH.amne.tur<=2?AMNEN.find(x=>x[0]===CH.amne.k):null;
  if(!CH.ask&&/^(?:(?:ok|okej|okay|bra|toppen|fint|super|perfekt|great|nice|cool)[ ,]+)*(?:tack|tackar|thanks?(?: you)?|thx|ty)(?: (?:då|ska du ha|så mycket|snälla|för hjälpen|för svaret|hej|hejdå|a lot|so much|for (?:the|your) help|bye))*$/.test(s0))return FP("Varsågod! Säg till om du undrar något mer. Skål!");
  if(!a||words>8||namedIn(t,raw).length||o.rad.some(x=>x.L)||o.har("kop"))return "";
  if(a[0]==="anger"&&/hur (?:lång tid|länge)|när senast|till när|how long|until when|deadline/.test(s0)&&!/lever|frakt|kom|pengar|deliver|refund/.test(s0))return somFraga("hur länge har jag ångerrätt");
  if(/^(?:(?:men |och |ok |okej )?(?:hur|how)) (?:gör|funkar|fungerar|använder|do|does|can)(?: (?:man|jag|vi|det|den|dem|dom|i|we|you|it|that|this|do|work|use|då|nu|så))*$/.test(s0))return somFraga(a[2]);
  return ""}

/* ---------- 6: ett glas som pekas ut med ett ord, två frågor på en gång, och följdfrågor om det som nyss sades ---------- */
/* "Bourgogneglaset" och "the bourgogne one": sista ordet i ett enda glas namn */
function enskilt(s0,o){const r=o.rad.filter(x=>x.L&&x.L.length===1);if(r.length===1)return r[0].L[0];
  const L=P.filter(p=>{const w=p.name.toLowerCase().split(" ").pop();return w.length>4&&P.filter(q=>q.name.toLowerCase().split(" ").pop()===w).length===1&&new RegExp("(^|\\s)"+w.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"(?:glas|glaset|n|et|en)?(?=\\s|$)").test(s0)});return L.length===1?L[0]:null}
/* Lagren i samma ordning som i samtalet, för en del av en mening */
const delSvar=x=>{const t=svQuery(x).trim(),a=[t,x,ordna(x),x.split(" ").length,renT(x.toLowerCase())];return saker(t,x)||vidareFler(...a)||vidareMer(...a)||grund(t,x)||trad(t,x)||rakt(t,x)||avDirekt(t,x)||fragaForst(t,x)||(h=>h.startsWith(FORSTAR0)?"":h)(answer(x))};
const STADER=/(?:^| )(?:göteborg|gothenburg|stockholm|malmö|malmo|uppsala|västerås|örebro|linköping|helsingborg|jönköping|norrköping|lund|umeå|gävle|borås|södertälje|eskilstuna|halmstad|växjö|karlstad|sundsvall|östersund|luleå|kiruna|kalmar|falun|skellefteå|kristianstad|visby|gotland|öland|norrland|skåne|dalarna|sweden|sverige)(?= |$)/;
function vidareFler(t,raw,o,words,s0){
  const shown=CH.ids.map(i=>byId[i]).filter(Boolean),fok=CH.focus&&byId[CH.focus]||(shown.length===1?shown[0]:null),ks=drinkKeys(t),nyss=CH.amne&&CH.tur-CH.amne.tur<=3?CH.amne.k:"";
  /* Två frågor i samma mening: "vad kostar sex vitvinsglas och hur snabbt kommer de" */
  const tva=String(raw).trim().replace(/[?.! ]+$/,"").match(/^(.{8,}?)(?:,| \?)? (?:och|and) ((?:hur|när|vad|kan|går|skickar|har|tål|är|finns|ingår|how|when|what|can|do|does|is|are|will) (?:\S+ )+\S+)$/i);
  if(tva&&!CH.delar&&!o.har("kop")&&ordna(tva[1]).tok.length>1&&/^(?:vad|vilk|hur|har|kan|finns|går|är|tål|när|skickar|what|which|how|do|does|can|is|are|when|have) /i.test(tva[1])){CH.delar=1;let a="",b="";try{a=delSvar(tva[1]);b=a?delSvar(tva[2]):""}finally{CH.delar=0}
    if(a&&b&&a!==b){const i=[...b.matchAll(/data-add="([^"]+)"/g)].map(m=>m[1]);return i.some(x=>a.includes(`data-add="${x}"`))?a+b.replace(/<div class="mp">[\s\S]*?<\/button><\/div>/g,""):a+b}}
  /* Priset för ett visst antal */
  {const r=o.rad.filter(x=>x.L||x.dryck);if(/(?:vad|va) kostar|hur mycket (?:kostar|blir)|pris(?:et)? (?:på|för)|how much (?:is|are|for|would)|what (?:do|does|would) .{0,30}cost/.test(s0)&&r.length===1&&(r[0].n||r[0].pk)&&!r[0].folk){const p=radPekar(r[0]);if(p){const c=radPk(p,r[0]),q=c.packs||packsFor(p,c.glas||r[0].n||1);CH.focus=p.id;if(r[0].n&&!r[0].pk)CH.cnt=r[0].n;return rader([p],x=>`${q} × ${packTxt(x)}, ${kr(q*x.price)}`)+minis([p])}}}
  /* Vad glaset är gjort av */
  if(/(?:gjor(?:d|t|da)|tillverka(?:d|t|de)|made) (?:av|i|of|from|out of)(?= |$)|(?:vilket|vad för|what) material/.test(s0)){const p=enskilt(s0,o)||fok,L=p?[p]:shown.slice(0,3);if(L.length){if(p)CH.focus=p.id;return rader(L,x=>x.mat)+(p?minis([p]):"")}}
  /* Ett av glasen gick sönder hemma: vilket det var, och om det går att köpa ett ensamt */
  if(nyss==="sonder"){const p=words<=5&&!o.har("kop")?enskilt(s0,o):null;if(p){CH.amne.tur=CH.tur;return rader([p],x=>`1 × ${packTxt(x)}, ${kr(x.price)}`)+minis([p])}
    if(fok&&fok.pack>1&&/(?:bara|just|only|single|enstaka)(?= ).{0,12}(?:ett|en|one|1)(?= |$)|(?:ett|en) (?:enda|ensamt)/.test(s0)&&!o.har("pk"))return FP("Nej, glasen säljs i förpackningar.")+rader([fok],x=>`1 × ${packTxt(x)}, ${kr(x.price)}`)+minis([fok])}
  /* Dimmigt glas */
  if(nyss==="dimma"){if(/går det (?:bort|att få bort)|är det (?:kört|försent|permanent)|kan man rädda|(?:come|goes?) (?:off|away)|permanent|ruined|too late|be saved/.test(s0))return FP("Är det kalk går det bort med ättika. Är ytan etsad av diskmaskinen är den det för alltid.");
    if(/inte i? ?(?:disk)?maskin|handdiska|diska för hand|not (?:in )?the dishwasher|hand ?wash|by hand/.test(s0))return answer("hur diskar man glas för hand")}
  /* Priset ifrågasätts */
  if(/(?:dyr(?:a|t)?|expensive|pricey|overpriced|mycket pengar)(?= |$)/.test(s0)&&/varför|why|jämfört|compared|(?:^| )än(?= )|(?:^| )than(?= )/.test(s0)||/skojar|driver (?:du|ni)|ockerpris|kidding|(?:are you )?joking|serious\?|rip ?off/.test(s0)&&/\d{3}|dyr|pris|expensive|price/.test(s0))return answer("varför är glasen så dyra");
  /* Orten i Sverige */
  if(STADER.test(" "+s0)&&/skicka|leverer|levere|frakt|post|ship|deliver|send|what about|(?:^| )då(?= |$)|till/.test(s0)&&words<=16&&!ks.length&&!o.rad.some(x=>x.L))return FP("[[v:Ja, sajten är gjord för leverans i hela Sverige.|Ja, vi skickar i hela Sverige.]]")+somFraga("vad kostar frakten");
  /* Whisky utan is */
  if(CH.keys.includes("whisky")&&words<=7&&/no ice|neat|(?:^| )ren(?= |$)|(?:^| )rent(?= |$)/.test(s0)&&!/utan is/.test(s0)){const p=P.find(x=>x.cat==="whisky"&&inStock(x));if(p){CH.focus=p.id;return FP("Då passar ett glas som smalnar av uppåt bäst. Det samlar doften.")+minis([p],CH.cnt)}}
  /* "Min budget är 500 kr, räcker det?" när vi pratar om ett glas */
  {const m=priceIn(t),n=m&&+m[1].replace(/\s/g,"");if(n&&fok&&!ks.length&&/räcker|enough|går det|budget/.test(s0)&&!o.har("kop")&&!o.rad.some(x=>x.L)){const q=packsFor(fok,CH.cnt||1),s=q*fok.price;CH.b=n;CH.hall=CH.ids[0]||null;return FP(s<=n?"Ja, det räcker.":`Nej, det fattas ${kr(s-n)}.`)+rader([fok],x=>`${q} × ${packTxt(x)}, ${kr(s)}`)+minis([fok])}}
  /* Snaps är något vi säger rakt ut att vi inte har */
  if(/(?:^| )(?:inga|inget|no|any) (?:snaps|schnapps|shot)/.test(s0))return somFraga("har ni snapsglas");
  /* Glasen man får i en bar */
  if(/(?:hotell?|cocktail)?bar(?:en|er|erna)?(?= |$)|hotellbar|hotel bars?|speakeasy/.test(s0)&&/som|liknar|like|similar|känsla/.test(s0)&&!ks.length){const L=["tumbler","highball","martini","coupe"].map(f=>P.find(p=>p.shape===f&&inStock(p))).filter(Boolean).slice(0,3);if(L.length>1)return FP("De vanligaste glasen i en bar är låga och höga drinkglas och glas på fot.")+minis(L)+lnk("set/","Se setet Hemmabaren")}
  /* Får isen plats? */
  if(/(?:plats|ryms|rymmer|room|fit|får).{0,24}(?:isbit|iskub|ice|(?:^| )is(?= |$))/.test(s0)){const p=(o.rad.find(x=>x.L&&x.L.length===1)||{L:[]}).L[0]||fok;if(p&&!/stor|large|big/.test(s0)){CH.focus=p.id;return rader([p],x=>`${cl(x.vol)}, ${cm(x.d)} bred`)+FP("En vanlig isbit är 2 till 3 cl.")+minis([p])}}
  /* "Strunta i de röda": bort bland glasen som visas, när inget av dem ligger i varukorgen */
  if(o.har("bort")&&ks.length===1&&shown.length>1&&!(CH.bord&&!CH.bord.lika)&&!cart.some(l=>shown.some(p=>p.id===l.id))){const K=shown.filter(p=>!tnMain(p.drinks,ks[0]));if(K.length&&K.length<shown.length){CH.keys=K[0].drinks.filter(d=>d!=="vin").slice(0,1);CH.utan=1;CH.bord=null;if(K.length===1)CH.focus=K[0].id;return FP(K.length>1?"Då är de här glasen kvar:":"Då är det här glaset kvar:")+minis(K,CH.cnt)}}
  return ""}

/* ---------- 7: antalet ändras, korgen ändras, och ärenden om ett köp ---------- */
function vidareMer(t,raw,o,words,s0){
  const shown=CH.ids.map(i=>byId[i]).filter(Boolean),fok=CH.focus&&byId[CH.focus]||(shown.length===1?shown[0]:null),u=CH.put,nyss=u&&cart.length&&CH.tur-CH.kop<=3,ks=drinkKeys(t),T="(\\d{1,3}|"+Object.keys(NUMSV).join("|")+"|one|two|three|four|five|six|seven|eight|nine|ten|twelve)",N=x=>+x||tal(x);
  /* "Gör om flöjterna till tre paket" och "nä, vi kör på två": nytt antal, inte fler */
  const g=s0.match(new RegExp("^(?:(?:kan du|kan ni|can you|please) )?(?:gör om|ändra|justera|change|make|update)(?: om)? (?:the )?(.+?) (?:till|to) "+T+"(?: (?:paket|förpackningar|packs?|st|glas|glasses))?(?: istället| instead| tack| please)?$"));
  if(g&&cart.length){const A=ordna(g[1]),x=A.rad.find(y=>y.L||y.dryck),L=x?[...new Set(cart.map(l=>l.id))].map(i=>byId[i]).filter(p=>p&&(x.L?x.L.includes(p):p.cat===x.dryck||p.drinks.includes(x.dryck))):[];
    if(L.length===1){const p=L[0],n=N(g[2]),q=/ (?:st|glas|glasses)(?= |$)/.test(s0)?Math.ceil(n/p.pack):n;cart=cart.filter(l=>l.id!==p.id);CH.put=null;return laggI([[p,{packs:q}]],{})}}
  const k=s0.match(new RegExp("^(?:(?:nä|nej|nä nä|ok|okej|no|nah|then|då)[ ,]+)*(?:vi |jag |we |i |let's |we'll |i'll )?(?:kör|håller (?:oss|mig)|stannar|nöjer (?:oss|mig)|stick|keep|go)(?: kvar)? (?:på|till|vid|med|with|to|it at|for) "+T+"(?: (?:paket|förpackningar|packs?))?(?: då| ändå| then| anyway)?$"));
  if(k&&nyss&&u.L.length===1&&cart.some(l=>l.id===u.L[0].id)){const p=u.L[0];cart=cart.filter(l=>l.id!==p.id);CH.put=null;return laggI([[p,{packs:N(k[1])}]],{})}
  /* "Vad kostar det om jag bara tar ett?" */
  if(/(?:om|if) .{0,12}(?:bara|only|just) .{0,12}(?:tar|köper|take|buy|get) (?:ett|en|one|1)(?: paket| pack)?(?: då)?$/.test(s0)||/(?:om|if) .{0,12}(?:tar|köper|take|buy|get) (?:bara|only|just) (?:ett|en|one|1)(?: paket| pack)?$/.test(s0)){const p=nyss&&u.L.length===1?u.L[0]:fok;if(p){CH.hall=CH.ids[0]||null;return rader([p],q=>`1 × ${packTxt(q)}, ${kr(q.price)}`)}}
  /* Nytt antal personer: "sex menade jag", "vi blir 10 pers", "make it 12 people", "what if we only get for 20" */
  const a=s0.replace(/^(?:(?:nej|förlåt|sorry|oj|fel|vänta|actually|no|wait|hm+|too expensive|för dyrt|ok|okej|men|but)[ ,]+)+/,"").match(new RegExp("^(?:(?:jag menade|i meant?|make it|what if (?:we|i) (?:only |just )?(?:get|buy|order|do)(?: it)?(?: for)?|om vi bara (?:köper|tar)(?: till| för)?|vi (?:är|blir)|det (?:är|blir) bara|det blir|we are|we're|we'll be|there (?:are|will be)|for|till|för) )?(?:bara |only |just )?"+T+"( (?:pers(?:oner)?|gäster|people|guests|of us|personer|stycken som \\S+(?: \\S+)*|som ska \\S+(?: \\S+)?))?(?: (?:menade|menar) jag| istället| instead| då| then| förresten)*$")),
    mark=a&&(a[2]||/menade|menar|meant?|vi (?:är|blir)|we(?: are|'re|'ll)|what if|om vi bara|there (?:are|will)/.test(s0));
  if(mark&&!ks.length&&!o.rad.some(x=>x.L)){const n=N(a[1]);if(n){CH.cnt=n;CH.pk=null;CH.vill=[];
    if(nyss&&a[2]&&u.L.length===1&&cart.some(l=>l.id===u.L[0].id)&&(!shown.length||shown.includes(u.L[0]))){const p=u.L[0];cart=cart.filter(l=>l.id!==p.id);CH.put=null;return laggI([[p,{glas:n}]],{})}
    if(CH.bord)CH.bord={...CH.bord,n,pk:undefined};
    const L=CH.bord?bordL(CH.bord):fok?[fok]:shown.slice(0,3);if(L.length){CH.ask=CH.ask&&L.length===1?{glas:n,wrap:CH.ask.wrap,grav:CH.ask.grav}:null;return FP(`Så här många glas behövs till ${n} personer:`)+minis(L,n)}
    const om=CH.om&&CH.tur-CH.om.tur<=3?CH.om.k:null;if(om)return answer("glas till "+om.map(x=>DWORD[x]).join(" och ")+" för "+n+" personer")}}
  /* "Glas till bubblet har vi redan": bort från bordet vi räknar på */
  if(CH.bord&&CH.bord.par.length>1&&ks.length===1&&/har (?:vi|jag) redan|(?:vi|jag) har redan|(?:we|i) (?:already have|have already|got)|have .{0,16}already/.test(s0)){const kv=CH.bord.par.filter(([,d])=>!d.includes(ks[0]));if(kv.length&&kv.length<CH.bord.par.length){CH.bord=kv.length>1?{...CH.bord,par:kv,keys:kv.map(y=>y[1][0])}:null;const K=kv.map(([i])=>byId[i]);return FP(K.length>1?"Då är de här glasen kvar:":"Då är det här glaset kvar:")+minis(K,CH.cnt)}}
  /* "Finns det inget under 400?" när vi pratar om vinglas */
  {const m=priceIn(t),n=m&&+m[1].replace(/\s/g,"");if(n&&!ks.length&&!CH.gift&&words<=8&&CH.keys.length&&!CH.keys.includes("present")&&/inget|nothing|isn'?t there/.test(s0)&&!o.har("kop")){const L=poolOf(CH.keys).filter(inStock);if(L.length&&L.length<P.length*.6){const inne=L.filter(p=>p.price<=n),b=[...L].sort((x,y)=>x.price-y.price)[0];CH.b=n;
    return inne.length?FP("Det här ryms i budgeten:")+minis(inne.slice(0,3)):FP(`Ingen förpackning till det ryms under ${kr(n)}. Lägst pris har:`)+rader([b],p=>`1 × ${packTxt(p)}, ${kr(p.price)}`)+minis([b])}}}
  /* "Blir det fri frakt om jag tar två paket?" */
  if(/fri frakt|free shipping|frakten fri/.test(s0)&&/(?:om|if) .{0,10}(?:tar|köper|take|buy|get|add)/.test(s0)){const g0=o.rad.find(y=>y.L),p=g0?radPekar(g0):fok||nyss&&u.L[0],x=s0.match(new RegExp("(?:^| )"+T+"(?= (?:paket|förpackningar|packs?)|$)")),q=x?N(x[1]):1;if(p){const s=q*p.price;CH.hall=CH.ids[0]||null;return rader([p],y=>`${q} × ${packTxt(y)}, ${kr(s)}`)+(s>=SHIP.free?FP("Ja, då är frakten till paketskåp och ombud fri."):FP(`Nej, det fattas ${kr(SHIP.free-s)} till fri frakt.`))}}
  /* Går hela drinken i glaset? */
  {const d=CH.dr&&DRINKAR.find(y=>y.id===CH.dr),p=fok||(d&&drGlas(d,true));if(d&&p&&/(?:går|ryms|får|blir).{0,24}(?:drinken|plats|den|allt).{0,20}(?:glaset|plats|i den|i det)|does (?:it|the drink) fit|fit(?:s)? in (?:it|that|the glass)/.test(s0)&&words<=14){const v=drRum(d);CH.hall=CH.ids[0]||null;CH.focus=p.id;return rader([p],q=>`Rymmer ${cl(q.vol)}`)+FP(+p.vol*.96>=v?`Ja, drinken med is tar ungefär ${cl(Math.round(v))}.`:`Nej, drinken med is tar ungefär ${cl(Math.round(v))}.`)}}
  /* Stora isbitar */
  if(fok&&/(?:stora? )?(?:isbit|iskub|ice cube|ice ball|isboll)/.test(s0)){const lag=P.find(p=>p.shape==="tumbler"&&inStock(p));CH.hall=CH.ids[0]||null;return rader([fok],p=>`${cm(p.d)} bred`)+FP("En stor iskub är ofta runt 5 cm, så mät din form först.")+(lag&&lag!==fok?FP("Till drycker med is passar en tumbler:")+minis([lag]):"")}
  /* Samma glas till en annan dryck */
  if(fok&&ks.length===1&&words<=9&&/samma|same/.test(s0)&&!o.har("kop")&&!o.har("tal")&&!/lika många|antal|number/.test(s0)){const varm=/kaffe|^te$/.test(ks[0]);CH.hall=CH.ids[0]||null;CH.focus=fok.id;return egenRader([fok],q=>passarI(q,ks[0],varm))+minis([fok],CH.cnt)}
  /* "De där med dubbla väggar": ett av glasen som visas */
  if(shown.length>1&&/^(?:de|dem|dom|den|the ones?|those)(?: där)? (?:med|with) (?:dubbla väggar|dubbel vägg|double walls?)/.test(s0)){const L=shown.filter(p=>p.props.includes("dubbelvaggat"));if(L.length){CH.focus=L.length===1?L[0].id:null;return L.length===1?visaEtt(L[0]):minis(L,CH.cnt)}}
  /* En present man lägger ihop till: budgeten är summan, och antalet är inte gäster */
  {const m=s0.match(/(\d{1,2}|två|tre|fyra|fem|sex|sju|åtta|nio|tio|two|three|four|five|six|seven|eight|nine|ten)(?= ).{0,40}(?:lägger|ger|samlar|skramlar|betalar|bidrar|chip(?:ping)? in|put(?:ting)? in|giv(?:e|ing)).{0,12}?(hundra|tvåhundra|trehundra|\d{2,4})(?: kr| kronor)? (?:var|each|per person|vardera)/);
    if(m){const n=N(m[1]),b=({hundra:100,tvåhundra:200,trehundra:300})[m[2]]||+m[2],s=n*b;if(n&&s){CH.ejAnt=1;CH.b=s;CH.gift=true;return FP(`Tillsammans blir det ${kr(s)}.`)+answer(`present för ${s} kr`)}}}
  /* Ärenden om ett köp */
  const trasig=CH.tema==="trasig"||CH.amne&&CH.amne.k==="trasig"&&CH.tur-CH.amne.tur<=3,anger=CH.amne&&CH.amne.k==="anger"&&CH.tur-CH.amne.tur<=3;
  if(trasig&&/göra åt|pengar|money|refund|ersätt|nytt glas|new one|replace|vad händer|what (?:will|are) you/.test(s0)&&!/köpa|köper|buy|order/.test(s0))return FP("Är glaset trasigt när det kommer har du rätt att få ett nytt, eller pengarna tillbaka om det inte går att byta.","Vill du bara ha pengarna kan du också ångra köpet inom 14 dagar.")+lnk("om/","Kontakta oss");
  if(/(?:lämna|skicka|ge|få) (?:\S+ )?tillbaka|returnera|send (?:\S+ )?(?:\S+ )?back|return (?:it|them|one)/.test(s0)&&/beställde|köpte|beställt|köpt|ordered|bought|(?:^| )sen(?= |$)|sedan|hälften|half|resten|the rest/.test(s0)){if(/hälften|half|resten|the rest|en del|några av/.test(s0))return FP("Ja. Du kan ångra hela köpet eller bara en del av det.")+somFraga("hur ångrar jag ett köp");return somFraga("hur ångrar jag ett köp")}
  if(anger||trasig){
    if(/öppn|open/.test(s0))return FP("Ja, du får öppna paketet och titta på glasen, som du hade gjort i en butik.","Har glasen använts eller blivit skadade kan vi dra av för det.")+lnk("villkor/","Läs om ångerrätten");
    if(/(?:vem|who) .{0,16}(?:betalar|står för|pays?)/.test(s0)||/(?:vad|what|hur mycket|how much).{0,16}(?:kostar|costs?)/.test(s0)&&/retur|tillbaka|frakt|skicka|return|shipping|back/.test(s0))return somFraga("vad kostar det att skicka tillbaka");
    if(/(?:hur (?:länge|snabbt|lång)|när|how long|when).{0,30}(?:pengar|money|refund|tillbaka)/.test(s0))return answer("när får jag pengarna tillbaka")}
  return ""}

/* Något vi inte säljer, när inget annat svar passade: "säljer ni ishinkar" */
function saljerEj(raw){return /^(?:(?:hej|hi|hello)[, ]+)?(?:säljer ni|do you (?:guys )?sell|har ni till salu) (?:några |nån |något |nåt |any |some |also |även |också )?[a-zåäöé -]{3,30}[?!. ]*$/i.test(String(raw).trim())?FP("Nej, vi säljer bara glas, koppar och karaffer.","Berätta vad du ska dricka, så hittar jag rätt glas till det."):""}
/* Meningar som först behöver skrivas om, så att de andra lagren förstår dem */
const SLANG=[[/\bbubblet\b/gi,"bubbel"],[/(?:något|nåt|ett|glas) med plats för is(?:en|bitar)?/gi,"tumblern"],[/(?:something|one|a glass) with (?:room|space) for ice/gi,"the tumbler"],[/\bstrunt i(?= )/gi,"strunta i"],[/(paket|förpackning(?:ar)?|packs? of) (te|tea|kaffe|coffee|öl|beer)(?=[ ,.!?]|$)/gi,(m,a,b)=>a+" "+({t:"teglas",k:"kaffekoppar",c:"coffee cups",ö:"ölglas",b:"beer glasses"})[b[0].toLowerCase()]],
  [/(?:dricka|ha) allt(?:ing)? (?:ur|i)(?= |$)/gi,"ha till allt"],[/drink (?:everything|anything) (?:from|out of)/gi,"use for everything"],[/\b(?:oxå|okså|osså)(?![a-zåäö])/gi,"också"],[/\bmkt\b/gi,"mycket"],[/\brymer\b/gi,"rymmer"],[/\bdubla\b/gi,"dubbla"],[/\bdär me(?= )/gi,"där med"],[/(^|[ ,])ja (?=(?:tar?|ska|vill|skulle|behöver|köper|har|är|får|kan) )/gi,"$1jag "],[/ (?:typ|asså|liksom)(?= )/gi,""],[/\bpallar\b/gi,"tål"],[/\bspänn\b/gi,"kr"],
  [/vad (?:går|landar|hamnar|slutar) (?:det|de|allt|allting)(?: här)?(?: loss)? på/gi,"vad kostar det"],[/(?:då )?får det bli(?= )/gi,"jag tar"],[/ så (?:att )?det räcker(?: (?:till|för) (?:alla|oss))?/gi,""],[/(ett|en|two|one|a) (?:sådant|sådan|sånt|sån|such)(?= )/gi,"$1"],[/\bburgundy\b/gi,"bourgogne"],
  [/den som (?:höll|håller) bubblorna (?:bäst|längst|längre)/gi,"flöjten"],[/the one (?:that|which) (?:keeps|holds|kept) the bubbles(?: \w+)?/gi,"the flute"],
  [/how much (?:(?:wine|beer|coffee|water|tea|liquid) )?(?:fits?|goes|can (?:you |i )?(?:fit|pour|get)) in(?:to)? (?:it|them|one|that)/gi,"how much does it hold"],[/hur (?:mycket|många) (?:\S+ )?(?:går|får|ryms) (?:det )?(?:plats )?i (?:den|det|dem|dom)(?=[?!. ]*$)/gi,"hur mycket rymmer den"],
  [/(?:holds|rymmer) (?:the )?(?:more|most|mest)/gi,x=>/^h/i.test(x)?"is bigger":"är störst"],[/(one|two|three|four|five|six|a|an|\d+) (?:box(?:es)?|sets?|cases?)(?=(?: of (?:that|those|them|it|these))?(?: then| please| as well| too)*[?!. ]*$)/gi,"$1 packs"],[/ of (?:that|those|them|it|these)(?= as well| too|[?!. ]*$)/gi,""],
  [/vilket av era glas ska (?:den|det|drinken) (?:i|ha)|which glass (?:should|do|would) (?:i|we|you) (?:use|need|want)(?: for (?:that|it|this))?/gi,x=>/^v/i.test(x)?"vilket glas ska man ha":"what glass"],[/(har bara|budgeten är|budget är|only have|budget is) (\d{3,4})(?! ?(?:kr|sek|euro|€|\$|dollar|pound|£|gäst|pers|glas|cl))/gi,"$1 $2 kr"]];
function vidareText(raw){let r=String(raw).trim();
  SLANG.forEach(([a,b])=>{r=r.replace(a,b)});
  /* Utrop först i meningen säger inget om glasen: "haha ok, lägg i den", "fine add them" */
  r=r.replace(/^(?:(?:haha+|hehe+|lol|ugh|hm+|äsch|aja|jaha|jaja|oj|wow|yo|alright|aight)[ ,.!]+)+(?=\S+ \S)/i,"").replace(/^(?:(?:cool|fine|great|awesome|nice|sweet|perfect|perfekt|toppen|super|kanon|grymt|najs)(?:[,.!]+ ?| (?=(?:ok|add|put|take|i|i'?ll|lägg|ta|tar|jag|we|let|then|då|buy|köp|jag) )))+(?=\S+ \S)/i,"").replace(/[ ,]+(?:lol|haha+|hehe+|tho|though)[.!?]*$/i,"");
  r=r.replace(/^(?:(?:ok|okej|okay|jaha|ja|jo|oj|yes|yeah)[ ,]+)+(?:men|but) (?=\S+ \S)/i,"");
  /* "Middag på fredag för 8" är åtta personer. "The white wine glasses, 4 of them" är fyra glas */
  r=r.replace(/((?:middag|fest|kalas|mat|brunch|dinner|party|lunch)(?= ).{0,40}? (?:för|for)) (\d{1,2})(?=[,.!? ]|$)(?! (?:kr|sek|pers|gäst|people|guests|euro|dagar|år))/i,(m,a,n)=>drinkKeys(svQuery(r)).length?`${a} ${n} ${/för$/i.test(a)?"personer":"people"}`:m);
  r=r.replace(/^(.*?)(?:the )?((?:[a-zåäöé]+ ){0,2}(?:glasses|flutes|cups|[a-zåäöé]*glas(?:en)?|[a-zåäöé]*koppar(?:na)?|flöjter(?:na)?)), (\S+)(?: (?:of them|av dem|av dom|stycken|st))?[.!? ]*$/i,(m,a,g,n)=>tal(n.toLowerCase())?`${a}${n} ${g}`:m);
  /* "Lägg till den och glasen till rödvinet" */
  if(/^(?:\S+,? ){0,4}(?:lägg|ta|tar|köp|köper|add|take|buy|jag vill|vi vill|i'll)(?= )/i.test(r)&&/ (?:och|and) /i.test(r))r=r.replace(/(?:glasen|glas) till (?:det )?(rödvin(?:et)?|röda|rött|vitvin(?:et)?|vita|vitt|bubbel|bubblet|champagnen?|öl(?:en)?)(?![a-zåäö])/gi,(m,x)=>({r:"rödvinsglasen",v:"vitvinsglasen",b:"champagneglasen",c:"champagneglasen"})[x[0].toLowerCase()]||"ölglasen").replace(/(?:the )?glasses for (?:the )?(red|white)(?: wine)?(?![a-z])/gi,"the $1 wine glasses");
  /* "Jag tar tumblern, ett paket": antalet hör till glaset före kommat. Och det som står efter "men" ändrar inte köpet */
  r=r.replace(/^(.*?\b(?:tar(?: jag| vi)?|köper|take|get) )([^,]{3,30}), (\S+(?: (?:paket|förpackning(?:ar)?|stycken|st|glas|packs?|glasses))?)[.! ]*$/i,(m,a,g,n)=>tal(n.split(" ")[0].toLowerCase())||/^(?:ett?|one|a) (?:paket|förp|pack)/i.test(n)?`${a}${n} ${g}`:m);
  r=r.replace(/^((?:(?:ok|okej|då|så)[ ,]+)*(?:(?:jag|vi) tar |ta |tar )?(?:en|ett|två|tre|fyra|\d+) (?:paket|förpackning(?:ar)?)(?: då)?) men .+$/i,"$1");
  /* "Lägg i en och två paket rödvinsglas": "en" är glaset vi pratar om */
  {const f=CH.focus&&byId[CH.focus];if(f)r=r.replace(/((?:^|\s)(?:lägg(?: i| till)?|tar?|köper?|add|take)) (?:en|ett|one) (och|and) (?=\S+ \S)/i,(m,a,c)=>`${a} 1 ${f.name} ${c} `)}
  r=r.replace(/^(v|V)(?:a|ad) e(?= )/,"$1ad är").replace(/(^|\s)(?:va|vad) e(?= )/gi,"$1vad är").replace(/(\S) o (?=\S)/g,"$1 och ").replace(/^o (?=\S)/,"och ");
  /* "Noraglas" och "ett paket nora glas": ordet glas hör till namnet */
  nicks().m.forEach(([p,common],n)=>{if(!common&&n.length>3&&r.toLowerCase().includes(n))r=r.replace(new RegExp("(^|\\s)("+n+")[ -]?glas(?:en|et)?(?=[\\s,.!?]|$)","i"),"$1$2")});
  {const g=P.map(p=>p.name.split(" ")[0]).filter((w,i,A)=>w.length>3&&A.indexOf(w)!==i);g.forEach(w=>{r=r.replace(new RegExp("(^|\\s)("+w.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+")-?glas(?:en|et)?(?=[\\s,.!?]|$)","i"),"$1$2")})}
  /* "4 till ifall nån går sönder": skälet ändrar inte beställningen */
  r=r.replace(/^((?:och |and |plus )?\S+(?: (?:st|glas|paket|glasses|packs))? (?:till|extra|more)),? (?:ifall|utifall|om|för att|för säkerhets skull|in case|just in case|if)(?= |$).*$/i,"$1");
  r=r.replace(/(?:säljer ni|do you (?:guys )?(?:sell|have|carry|stock)) (?:det|den|dem|dom|de|it|them|those|that|these)(?=[?!. ]*$)/i,x=>/^s/i.test(x)?"har ni det":"is it in stock");
  r=r.replace(/vil(?:ken|ka) färg(?:er)? (?:har|är|finns) (?:det|de|den|dem|dom)?(?: (?:de|den|andra))*(?: i)?(?=[?!. ]*$)/i,"vilka färger finns de i");
  r=r.replace(/finns (?:det|de|den|dem|dom) i (?:fler|andra|flera|olika|några andra) färger/i,"vilka färger finns de i").replace(/(?:do (?:they|you have (?:them|it|these|those))|does it|are they|is it) (?:come |available )?in (?:other|more|different|any other) colou?rs/i,"what colours do they come in").replace(/^(?:any )?(?:other|more) colou?rs(?=[?!. ]*$)/i,"what colours do they come in");
  /* "Mest rött" och "red mostly" mitt i ett samtal om vin */
  if(CH.ids.some(i=>byId[i]&&byId[i].cat==="vin")){const m=r.toLowerCase().match(/^(?:mest |oftast |helst |mostly |mainly |usually )?(rött|röda|rödvin|red|vitt|vita|vitvin|white|rosé|rose)(?: (?:vin|wine|ones?))?(?: (?:mest|oftast|helst|för det mesta|mostly|mainly|usually|for the most part))?[?!. ]*$/);
    if(m)r="glas till "+(/^r(?:ö|ed)/.test(m[1])?"rött vin":/^r/.test(m[1])?"rosé":"vitt vin")}
  return r}

function vidare(t,raw){
  const o=ordna(raw),s0=renT(String(raw).toLowerCase().replace(/[’`]/g,"'")),words=s0.split(" ").length,b=t+" "+s0,shown=CH.ids.map(i=>byId[i]).filter(Boolean);
  /* "Nej, glöm det" direkt efter ett köp: tillbaka som det var */
  if(CH.fore&&CH.kop===CH.tur-1&&/^(?:(?:nej|nä|no|äh|oj|vänta)[ ,]+)*(?:glöm (?:det|den|dem|dom)|strunta i (?:det|den|dem|dom)|skit i det|låt bli|forget (?:it|that|them)|never ?mind|undo(?: (?:it|that))?)(?: (?:tack|då|förresten|please|thanks))*$/.test(s0))return chAngra();
  const h=vidareAmne(t,raw,o,words,s0)||vidareFler(t,raw,o,words,s0)||vidareMer(t,raw,o,words,s0)||vidareKop(t,raw,o,words,s0)||vidareEgen(t,raw,o,words,s0);if(h)return h;
  /* Vardagsfrågor som delar ord med något annat */
  if(/aldrig (?:har )?(?:handlat|köpt|beställt) (?:något |nåt )?(?:på nätet|online|på internet)|första gången jag (?:handlar|köper|beställer)|never (?:bought|shopped|ordered) (?:anything )?online/.test(s0))return FP("Välkommen! Jag hjälper dig, en sak i taget.","Skriv vad du ska dricka ur glasen, så visar jag ett som passar. Tryck på plustecknet bredvid glaset, så ligger det i varukorgen. Sedan trycker du på Till kassan och fyller i namn och adress.","[[v:Det här är en visningsversion, så inget säljs än.|Du ser hela summan innan du betalar.]]");
  if(/rabatt|discount/.test(s0)&&/student|pensionär|senior|handlat|redan köpt|spent/.test(s0))return somFraga("har ni rabattkod");
  if(/(?:son|dotter|pojke|flicka|barnbarn|kid|daughter|grandson|granddaughter|toddler)(?:en|n|s)? (?:på |som är |är |is |who is )?\d{1,2}(?= (?:år|years?|ska|$)|$)|\d(?:-| )?åring/.test(s0)&&/glas|dricka|drink/.test(s0)&&!/bet |bit(?:en|ten)|svalt|svälj|skar|skär|blod|krossa|tappa|swallow|(?:^| )cut |bleed|ont/.test(s0)){const r=saker("kan små barn dricka ur glasen","kan små barn dricka ur glasen");if(r)return r}
  if(/frys|freezer/.test(s0)&&/(?:tål|klarar|kan|går|can|safe|ok)/.test(s0))return answer("kan glasen stå i frysen");
  if(/hur (?:långt innan|långt före|länge innan|tidigt) .{0,20}(?:öppna|lufta|korka upp)|how (?:long|early|far) (?:before|ahead|in advance).{0,24}open/.test(s0))return somFraga("hur länge ska rödvin stå i karaff");
  if(/hur många drinkar .{0,20}(?:flaska|liter)|how many (?:drinks|cocktails) .{0,20}bottle/.test(s0))return FP("En flaska sprit på 70 cl räcker till 14 drinkar med 5 cl i varje, eller 17 drinkar med 4 cl.")+lnk("drinkar/","Öppna Drinkboken");
  if(/(?:kommer det|blir det|får ni in|will you (?:have|get|add)|are there) (?:fler|flera|mer|more)(?: glas| glasses)?|bara \d+ glas(?= |$)/.test(s0)&&!/gäst|pers|guest|people|hur många/.test(s0)&&words<=12)return FP("[[v:Ja. Glasen du ser nu är exempel. Riktiga glas kommer när butiken öppnar.|Nya glas läggs in efter hand. De visas under Nyheter.]]")+lnk("handla/nyheter/","Se nyheterna");
  if(/(?:^|\s)(?:broke|smashed|dropped|cracked|krossade|tappade|slog sönder)(?= |$)/.test(s0)&&/glass|glas|kupa/.test(s0)&&!shown.length){const r=somFraga("kan jag köpa bara ett glas, ett gick sönder");const q=namedIn(t,raw)[0]||(o.rad.find(x=>x.L&&x.L.length===1)||{L:[]}).L[0];return (r||"")+(q?minis([q]):"")}
  if(/tips|råd|advice/.test(s0)&&/disk|tvätt|wash|clean/.test(s0))return somFraga("hur diskar man glas för hand");
  if(/(?:vita?|vitt|white|små|matta|matt|cloudy) (?:prick\S*|fläck\S*|hinna|film|spots?|marks?|stains?)|gla(?:s|sen|sses) (?:får|har|har fått|blir|get|have) (?:\S+ )?(?:prick\S*|fläck\S*|spots?|stains?)/.test(s0)&&!/recept|drink/.test(s0))return somFraga("grumliga glas");
  if(/flöjt|flute/.test(s0)&&/coupe/.test(s0)&&/skillnad|difference/.test(s0))return somFraga("flöjt eller coupe");
  if(/faktura|invoice/.test(b)&&!/present|order|kvitto/.test(b))return somFraga("kan man betala med faktura");
  if(!shown.length&&/^(?:är|tål|kan|klarar|går|are|is|do|can) (?:de|dem|dom|glasen|era glas|they|the glasses|your glasses|these)(?= ).*(?:disk|dishwash)/.test(s0))return somFraga("tål alla glas diskmaskin");
  {const ks=drinkKeys(t),m=ks.length===1&&!o.rad.some(x=>x.L)&&!namedIn(t,raw).length&&!priceIn(t)&&/(?:dricker|gillar|älskar|tycker om|drinks?|loves?|likes?)(?= )/.test(s0)&&/(?:vad|va|nåt|något|what|something).{0,24}(?:ge(?:r)?|köpa?|hitta|present|buy|get|give)(?=\s|$)/.test(s0)&&/mormor|morfar|farmor|farfar|mamma|pappa|syster|bror|vän|kompis|chef|svär|moster|faster|morbror|farbror|kollega|granne|sambo|flickvän|pojkvän|(?:^| )(?:fru|man|tjej|kille|hon|han|she|he|mum|mom|dad|sister|brother|friend|boss|wife|husband|grandma|grandpa)(?= |$)/.test(s0);
    if(m)return answer("present till någon som gillar "+DWORD[ks[0]])}
  /* "Hur många av varje?" om bordet vi räknar på */
  if(CH.bord&&/(?:hur många|how many) (?:av varje|av vardera|vardera|blir det av varje|of each|each)/.test(s0))return bordSumma(CH.bord);
  /* Summan med frakt */
  const visad=!cart.length&&shown.length?(CH.focus&&byId[CH.focus]||shown[0]):null;
  if((cart.length||visad)&&/(?:med|inklusive|inkl|plus|with|including|incl) (?:frakt(?:en)?|shipping|delivery)(?![a-zåäö])/.test(s0)&&!/present|kort|faktura/.test(s0)){const s=visad?packsFor(visad,CH.cnt||1)*visad.price:cart.reduce((n,l)=>n+(byId[l.id]?l.q*unit(l):0),0),fri=s>=SHIP.free;
    return (visad?`<p><b>${esc(visad.name)}</b><br><span>${packsFor(visad,CH.cnt||1)} × ${packTxt(visad)}</span></p>`:"")+FP("Glasen och frakten blir tillsammans:")+[["Till paketskåp",fri?0:SHIP.skap],["Till ombud",fri?0:SHIP.ombud],["Hem på kvällen",SHIP.hem]].map(([n,f])=>`<p><b>${n}</b><br><span>${kr(s+f)}</span></p>`).join("")+`[[v:<p class="note">Visningsversion: inget skickas än.</p>|]]`}
  /* Billigaste frakten är inte ett billigare glas */
  if(/(?:billig|cheap)\S* (?:sätt |way )?(?:frakt|leverans|shipping|delivery|ship)|(?:frakt|shipping|delivery)\S* .{0,12}(?:billig|cheap)/.test(s0))return somFraga("vad kostar frakten");
  /* "Och espresso till lika många": en rad till på samma önskan */
  if(/lika många|samma antal|same (?:number|amount)|as many/.test(s0)&&CH.cnt&&shown.length){const x=o.rad.find(y=>y.L||y.dryck),ks=drinkKeys(t),esp=/espresso/.test(s0),ny=esp?P.find(p=>p.cat==="kaffe"&&p.vol<=12):x?radPekar(x):ks.length?stockFirst(poolOf(ks))[0]:null,B=CH.bord?bordL(CH.bord):[CH.focus&&byId[CH.focus]||huvud(shown)||shown[0]];
    if(ny&&inStock(ny)&&!B.includes(ny)){const L=[...B,ny];CH.bord={keys:L.map(p=>p.drinks[0]),n:CH.cnt,par:L.map(p=>[p.id,[p.drinks[0]]]),lika:1};CH.bordNy=1;return minis(L,CH.cnt)+`<p style="margin-top:10px">Tillsammans: <b>${kr(L.reduce((n,p)=>n+packsFor(p,CH.cnt)*p.price,0))}</b></p>`}}
  /* "Skippa espresson" när två glas till samma dryck står på listan */
  if(CH.bord&&CH.bord.par.length>1&&o.har("bort")&&words<=5){const L=bordL(CH.bord),x=o.rad.find(y=>y.L),ut=/espresso/.test(s0)?L.filter(p=>p.cat==="kaffe"&&p.vol<=12):x?L.filter(p=>x.L.includes(p)):[];
    if(ut.length===1){const kv=CH.bord.par.filter(([i])=>i!==ut[0].id);CH.bord=kv.length>1?{...CH.bord,par:kv,keys:kv.map(y=>y[1][0])}:null;CH.hall=null;const K=L.filter(p=>!ut.includes(p));return FP(K.length>1?"Då är de här glasen kvar:":"Då är det här glaset kvar:")+minis(K,CH.cnt)}}
  /* Det sista i meningen är ett ja: "ja den blir bra, köp" */
  if(/[,.!]/.test(String(raw).replace(/[.!? ]+$/,""))&&!o.fraga&&shown.length){const d=s0===""?[]:String(raw).replace(/[.!? ]+$/,"").split(/[,.!]+/).map(x=>x.trim()).filter(Boolean),sl=d[d.length-1],f=ordna(d.slice(0,-1).join(" "));
    if(d.length>1&&sl.split(" ").length<=3&&!f.har("glas")&&!f.har("nej")&&!f.har("tal")){const o2=ordna(sl);return vidareKop(svQuery(sl),sl,o2,sl.split(/\s+/).length,renT(sl.toLowerCase()))}}
  return ""}

/* ---------- Ta tillbaka det chatten nyss gjorde i varukorgen ---------- */
const angraKn=`<button type="button" class="small-btn" data-cq="§angra">Ångra</button>`;
function chAngra(){
  if(!CH.fore||JSON.stringify(cart)!==CH.efter)return FP("Varukorgen har ändrats sedan dess. Öppna den och ändra där.")+btnCart;
  cart=JSON.parse(CH.fore);CH.fore=null;CH.put=null;CH.ask=null;CH.kop=CH.tur;saveCart();renderCart();return FP("Klart, det är ångrat.")+korgSvar()}
/* Efter varje svar: knappen Ångra när varukorgen ändrades, beskedet om förpackningen, ämnet och egenskapen som nästa fråga kan gälla */
function vidareEfter(t,raw,h,fore,put0){
  const nu=JSON.stringify(cart);
  if(nu!==fore&&!/^<p>Klart, det är ångrat/.test(h)){CH.fore=fore;CH.efter=nu;h=h.replace("Öppna varukorgen</button>","Öppna varukorgen</button> "+angraKn)}
  if(CH.put&&CH.put!==put0&&CH.put.L.length===1){const o=ordna(raw),x=o.rad.concat(o.svans).find(y=>y.n),p=CH.put.L[0],m=CH.put.Q[0]*p.pack;
    if(x&&!x.pk&&!x.folk&&p.pack>1&&x.n<m&&m-x.n<p.pack)h=h.replace('<p style="margin-top:8px"><button class="small-btn" data-chcart>',`<p class="note">De säljs i ${p.pack}-pack, så det blir ${m} glas.</p>$&`)}
  const a=/Skriv vilket glas det var, så säger jag vad det kostar/.test(h)?["sonder"]:/har ytan etsats/.test(h)?["dimma"]:/rätt att reklamera enligt lag/.test(h)?["trasig"]:AMNEN.find(x=>x[1].test(h));if(a)CH.amne={k:a[0],tur:CH.tur};
  /* Snaps nämnt bredvid något annat: säg att det inte finns */
  if(/snapsglas|(?:till|för|for) (?:the )?(?:snaps|schnapps)/i.test(raw)&&!/snaps/i.test(h)&&h.includes("data-add="))h+=FP("Snapsglas finns inte i sortimentet än.");
  {const k=drinkKeys(t);if(k.length)CH.om={k,tur:CH.tur}}
  const s0=renT(String(raw).toLowerCase());if(!CH.egenNy&&egenF(t+" "+s0)&&(ordna(raw).rad.some(x=>x.L)||CH.ids.length))CH.egen={b:t+" "+s0,tur:CH.tur};else if(CH.egenNy&&CH.egen)CH.egen.tur=CH.tur;CH.egenNy=0;
  return h}
