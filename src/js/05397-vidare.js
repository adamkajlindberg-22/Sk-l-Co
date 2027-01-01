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
    const p=fok||huvud(shown);if(p&&inStock(p))return laggI([[p,CH.ask&&(CH.ask.glas||CH.ask.packs)?CH.ask:radPk(p,{})]],{wrap})+(fok?"":huvudNot(p))}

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
  if((o.har("kop")||nyss&&/^(?:och|samt|plus|and|also) /.test(s0))&&rad.length>1&&rad.length===o.rad.length&&rad.some(x=>x.dryck&&(x.n||x.pk||o.har("kop"))||x.ref)&&rad.some(x=>x.n||x.pk||x.en)&&!o.u.length){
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
  if(CH.egen&&CH.tur-CH.egen.tur<=2&&glasR.length===1&&/^(?:och|men|and|what about|how about|hur är det med|and what about)(?= )/.test(s0)&&words<=6&&!o.har("kop")&&!o.har("tal")){const L=glasR[0].L.slice(0,4),e=egenF(CH.egen.b);if(e){CH.egenNy=1;if(L.length===1)CH.focus=L[0].id;return (e[2]?FP(e[2]):"")+egenRader(L,e[0])+minis(L.slice(0,3),CH.cnt)}}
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

/* Något vi inte säljer, när inget annat svar passade: "säljer ni ishinkar" */
function saljerEj(raw){return /^(?:(?:hej|hi|hello)[, ]+)?(?:säljer ni|do you (?:guys )?sell|har ni till salu) (?:några |nån |något |nåt |any |some |also |även |också )?[a-zåäöé -]{3,30}[?!. ]*$/i.test(String(raw).trim())?FP("Nej, vi säljer bara glas, koppar och karaffer.","Berätta vad du ska dricka, så hittar jag rätt glas till det."):""}
/* Meningar som först behöver skrivas om, så att de andra lagren förstår dem */
function vidareText(raw){let r=String(raw).trim();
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
  const h=vidareAmne(t,raw,o,words,s0)||vidareKop(t,raw,o,words,s0)||vidareEgen(t,raw,o,words,s0);if(h)return h;
  /* Vardagsfrågor som delar ord med något annat */
  if(/(?:vita?|vitt|white|små|matta|matt|cloudy) (?:prick\S*|fläck\S*|hinna|film|spots?|marks?|stains?)|gla(?:s|sen|sses) (?:får|har|har fått|blir|get|have) (?:\S+ )?(?:prick\S*|fläck\S*|spots?|stains?)/.test(s0)&&!/recept|drink/.test(s0))return somFraga("grumliga glas");
  if(/flöjt|flute/.test(s0)&&/coupe/.test(s0)&&/skillnad|difference/.test(s0))return somFraga("flöjt eller coupe");
  if(/faktura|invoice/.test(b)&&!/present|order|kvitto/.test(b))return somFraga("kan man betala med faktura");
  if(!shown.length&&/^(?:är|tål|kan|klarar|går|are|is|do|can) (?:de|dem|dom|glasen|era glas|they|the glasses|your glasses|these)(?= ).*(?:disk|dishwash)/.test(s0))return somFraga("tål alla glas diskmaskin");
  {const ks=drinkKeys(t),m=ks.length===1&&!o.rad.some(x=>x.L)&&!namedIn(t,raw).length&&!priceIn(t)&&/(?:dricker|gillar|älskar|tycker om|drinks?|loves?|likes?)(?= )/.test(s0)&&/(?:vad|va|nåt|något|what|something).{0,24}(?:ge(?:r)?|köpa?|hitta|present|buy|get|give)(?=\s|$)/.test(s0)&&/mormor|morfar|farmor|farfar|mamma|pappa|syster|bror|vän|kompis|chef|svär|moster|faster|morbror|farbror|kollega|granne|sambo|flickvän|pojkvän|(?:^| )(?:fru|man|tjej|kille|hon|han|she|he|mum|mom|dad|sister|brother|friend|boss|wife|husband|grandma|grandpa)(?= |$)/.test(s0);
    if(m)return answer("present till någon som gillar "+DWORD[ks[0]])}
  /* "Hur många av varje?" om bordet vi räknar på */
  if(CH.bord&&/(?:hur många|how many) (?:av varje|av vardera|vardera|blir det av varje|of each|each)/.test(s0))return bordSumma(CH.bord);
  /* Summan med frakt */
  if(cart.length&&/(?:med|inklusive|inkl|plus|with|including|incl) (?:frakt(?:en)?|shipping|delivery)(?![a-zåäö])/.test(s0)&&!/present|kort|faktura/.test(s0)){const s=cart.reduce((n,l)=>n+(byId[l.id]?l.q*unit(l):0),0),fri=s>=SHIP.free;
    return FP("Glasen och frakten blir tillsammans:")+[["Till paketskåp",fri?0:SHIP.skap],["Till ombud",fri?0:SHIP.ombud],["Hem på kvällen",SHIP.hem]].map(([n,f])=>`<p><b>${n}</b><br><span>${kr(s+f)}</span></p>`).join("")+`[[v:<p class="note">Visningsversion: inget skickas än.</p>|]]`}
  /* Billigaste frakten är inte ett billigare glas */
  if(/(?:billig|cheap)\S* (?:sätt |way )?(?:frakt|leverans|shipping|delivery|ship)|(?:frakt|shipping|delivery)\S* .{0,12}(?:billig|cheap)/.test(s0))return somFraga("vad kostar frakten");
  /* "Och espresso till lika många": en rad till på samma önskan */
  if(/lika många|samma antal|same (?:number|amount)|as many/.test(s0)&&CH.cnt&&shown.length){const x=o.rad.find(y=>y.L||y.dryck),ks=drinkKeys(t),esp=/espresso/.test(s0),ny=esp?P.find(p=>p.cat==="kaffe"&&p.vol<=12):x?radPekar(x):ks.length?stockFirst(poolOf(ks))[0]:null,B=CH.bord?bordL(CH.bord):[CH.focus&&byId[CH.focus]||huvud(shown)||shown[0]];
    if(ny&&inStock(ny)&&!B.includes(ny)){const L=[...B,ny];CH.bord={keys:L.map(p=>p.drinks[0]),n:CH.cnt,par:L.map(p=>[p.id,[p.drinks[0]]])};CH.bordNy=1;return minis(L,CH.cnt)+`<p style="margin-top:10px">Tillsammans: <b>${kr(L.reduce((n,p)=>n+packsFor(p,CH.cnt)*p.price,0))}</b></p>`}}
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
  const a=AMNEN.find(x=>x[1].test(h));if(a)CH.amne={k:a[0],tur:CH.tur};
  const s0=renT(String(raw).toLowerCase());if(!CH.egenNy&&egenF(t+" "+s0)&&(ordna(raw).rad.some(x=>x.L)||CH.ids.length))CH.egen={b:t+" "+s0,tur:CH.tur};else if(CH.egenNy&&CH.egen)CH.egen.tur=CH.tur;CH.egenNy=0;
  return h}
