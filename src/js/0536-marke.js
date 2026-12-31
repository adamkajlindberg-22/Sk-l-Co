/* ---------- Serier, märken, länder och färger (version 68) ----------
   Med riktiga glas frågar kunden efter namn: "har ni Vinova 11?", "vilka färger finns Riva i?", "italienska vinglas",
   "vem tillverkar Peat?". Sökrutan (serierI, landI) och glassommelieren (markeSvar) läser namnen ur P, och allt svar står i P. */
/* Utan prickar, accenter och apostrofer: "bruket afors" är Bruket Åfors och "oneill" är O'Neill */
const vik=x=>String(x||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[’'´`]/g,"").replace(/ø/g,"o").replace(/æ/g,"ae").replace(/ß/g,"ss").replace(/[^a-z0-9]+/g," ").trim();
/* Serienamn som också är vanliga ord ("Prova", "Classic") räknas bara när det är tydligt att serien menas */
let SERIX=null;
function serIx(){if(SERIX&&SERIX.n===P.length)return SERIX.L;
  const ord=new Set(vik(ART.map(a=>a[2]+" "+a[3]+" "+a[4].join(" ")).join(" ")+" "+KB.map(e=>e.p.filter(x=>typeof x==="string").join(" ")).join(" ")+" "+SITEIX.map(x=>x[0]+" "+x[1]).join(" ")+" "+DRINKAR.map(d=>d.n).join(" ")+" classic classico premium design style line series home bar one basic pure prova glöd fest vardag").split(" ")),m=new Map();
  P.filter(p=>p.series).forEach(p=>{const k=serK(p);if(!m.has(k)){const v=vik(p.series),b=v.split(" ").filter(w=>!/^\d+$/.test(w)).join(" ");m.set(k,{k,s:p.series,b:p.brand||"",v,bas:b.length>3&&b!==v?b:"",L:[],van:v.length<4||(ord.has(v)||VOCAB.some(([,,r])=>r.test(" "+p.series.toLowerCase()+" ")))&&!v.includes(" ")})}m.get(k).L.push(p)});
  SERIX={n:P.length,L:[...m.values()].sort((a,b)=>b.v.length-a.v.length)};return SERIX.L}
/* Serierna som nämns i en mening, längsta namnet först */
function serierI(raw){let t=" "+vik(raw)+" ";const ut=[],hela=t.trim();
  serIx().forEach(S=>{const n=[S.v,S.bas].find(x=>x&&(t.includes(" "+x+" ")||t.includes(" "+x+"s ")||t.includes(" "+x+"serien ")||t.includes(" "+x+"glas")));if(!n)return;
    if(S.van&&hela!==n&&!new RegExp("serien? "+n+"|"+n+" ?serie").test(t)&&!(S.b&&t.includes(" "+vik(S.b)+" "))&&!new RegExp("[a-zåäö0-9,] "+S.s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"(?![a-zåäö])").test(String(raw)))return;
    ut.push(S);if(!ut.some(x=>x!==S&&x.v===S.v))t=t.split(" "+n).join(" | ")});
  return ut}
/* Tillverkningslandet: "italienska glas", "glas från Italien". Frågor om vart vi skickar räknas inte */
const LANDORD={Sverige:"svensk",Norge:"norsk",Danmark:"dansk",Finland:"finsk",Island:"isländsk",Tyskland:"tysk",Österrike:"österrikisk",Schweiz:"schweizisk",Frankrike:"fransk",Italien:"italiensk",Spanien:"spansk",Portugal:"portugisisk",Belgien:"belgisk",Nederländerna:"holländsk|nederländsk",Skottland:"skotsk",England:"engelsk",Storbritannien:"brittisk",Irland:"irländsk",Polen:"polsk",Tjeckien:"tjeckisk|böhmisk",Slovakien:"slovakisk",Slovenien:"slovensk",Kroatien:"kroatisk",Ungern:"ungersk",Rumänien:"rumänsk",Bulgarien:"bulgarisk",Estland:"estnisk",Lettland:"lettisk",Litauen:"litauisk",Turkiet:"turkisk",Grekland:"grekisk",Japan:"japansk",Kina:"kinesisk",Indien:"indisk",USA:"amerikansk"};
const LANDFR=/skicka|leverera|leverans|frakt|beställa (?:till|från)|(?:^|\s)bor i|flytta|tull(?![a-zåäö])/;
function landI(t){t=" "+t.toLowerCase()+" ";if(LANDFR.test(t))return "";
  {const e=Object.keys(LANDORD).find(l=>l.toLowerCase()===t.trim());if(e)return e}
  const G="(?:\\S+ )?(?:\\S*glas|\\S*kopp|\\S*mugg|\\S*karaff|märke|design|\\S*bruk|kristall|tillverk|coupe|flöjt|tumbler|serie)",korta=t.trim().split(/\s+/).length<4,om=/glas|kopp|mugg|karaff|serie|märke|tillverk|gjord|ursprung/.test(t);
  return Object.keys(LANDORD).find(l=>new RegExp("(?:^|[^a-zåäö])(?:"+LANDORD[l]+")(?:a|t)? "+G).test(t)||(om||korta)&&new RegExp("(?:från|i|ursprung) "+l.toLowerCase()+"(?![a-zåäö])").test(t))||""}
/* "från 98 till 939 kr" */
const spann=(L,f,u)=>{const v=L.map(f),a=Math.min(...v),b=Math.max(...v);return a===b?u(a):u(a)+" till "+u(b)};
const hela=(k,v)=>`<p style="margin-top:8px"><a class="small-btn" href="handla/" data-go="${k}:${esc(v)}">${k==="serie"?"Se hela serien":"Se alla i butiken"}</a></p>`;
/* Säljs något glas styckvis? */
const styckFinns=()=>P.some(p=>p.pack===1&&p.cat!=="karaff");
/* Ett svar om en hel serie, när inget enskilt glas nämns */
function serieFakta(t,S){
  const L=S.L,G=L.some(p=>p.cat!=="karaff")?L.filter(p=>p.cat!=="karaff"):L,n=L.length,ut=(...x)=>`<p><b data-notr>${esc(S.k)}</b></p>`+x.filter(Boolean).map(s=>`<p>${s}</p>`).join("");
  const vis=(M,antal)=>stockFirst(M).slice(0,antal||3).map(p=>prodMini(p)).join("")+(n>1?hela("serie",S.k):"");
  if(/(?:varm|het|kok)(?:t|a|ande|het)?(?![a-zåäö])|ugn|mikro|frys/.test(t))return "";
  if(/färg|kulör/.test(t)||KULOR.test(t)){const F=L.filter(p=>p.props.includes("fargat")),f=fargAlla(F),ord=fargOrd(t),med=ord?F.filter(p=>fargHar(p,ord)):[];
    if(!F.length)return ut("Glasen i serien är inte färgade, enligt produktdatan.")+vis(L,2);
    if(ord&&f)return ut(med.length?"Ja, den färgen finns.":"Den färgen finns inte.",`Finns i <span>${esc(f)}</span>.`)+vis(med.length?med:F,3);
    return ut(f?`Finns i <span>${esc(f)}</span>.`:"Vilka färger som finns ser du på glasets sida.")+vis(F,3)}
  if(/bly(?!g)/.test(t)){const F=L.filter(p=>p.lead==="fritt"),B=L.filter(p=>p.lead==="innehaller");
    return ut(F.length===n?"Alla glas i serien är blyfria enligt tillverkaren.":B.length===n?"Glasen i serien innehåller bly, enligt tillverkaren.":F.length?`${F.length} av ${n} glas i serien är blyfria enligt tillverkaren.`:"",B.length&&B.length<n?`${B.length} av ${n} glas i serien innehåller bly, enligt tillverkaren.`:"",F.length+B.length<n?(F.length+B.length?"För de andra saknas uppgiften.":"Den uppgiften har vi inte fått av tillverkaren än, så jag vill inte gissa."):"")+vis(F.length?F:L,F.length&&F.length<n?3:1)}
  if(/(?:vem|vilka|vilket (?:märke|företag|bruk)|vad .{0,8}märke).{0,20}(?:gör|tillverka|gjort|står bakom|är|kommer)|tillverka|ursprung|varifrån|var (?:görs|är|kommer)|vilket land|gjord(?:a|t)? i |från vilket/.test(t)&&!/munbl|hand/.test(t)){const O=[...new Set(L.map(p=>p.origin).filter(Boolean))];
    return ut(S.b?`Märket är <span data-notr>${esc(S.b)}</span>.`:"",O.length?`Tillverkas i <span>${esc(listJoin(O))}</span>.`:"Tillverkningslandet är inte verifierat än.")+vis(L,2)}
  if(/munblås|handgjo|blåst för hand|handblås|handtillverk/.test(t)){const M=L.filter(p=>harProp(p,"munblast"));
    return ut(M.length===n?"Ja, hela serien är munblåst enligt produktdatan.":M.length?`${M.length} av ${n} glas i serien är munblåsta, enligt produktdatan.`:"Om serien är munblåst står inte i produktdatan.")+vis(M.length?M:L,M.length?3:1)}
  if(/diskmaskin|(?:tål|klarar) .{0,20}(?:disk|maskin)|handdisk/.test(t)){const J=L.filter(p=>dish(p)===1),N=L.filter(p=>dish(p)===0);
    return ut(J.length===n?"Tål diskmaskin enligt tillverkaren.":N.length===n?"Tillverkaren rekommenderar handdisk.":J.length?`${J.length} av ${n} glas i serien tål diskmaskin, enligt tillverkaren.`:"Om glaset tål diskmaskin är inte verifierat än.")+vis(J.length?J:L,J.length&&J.length<n?3:1)}
  if(/i lager|slut(?:såld|sålt)?(?![a-zåäö])|finns .{0,20}(?:inne|kvar|hemma)/.test(t)){const X=L.filter(p=>!inStock(p));
    return ut(!X.length?"Hela serien är i lager.":X.length===n?"Hela serien är slut just nu.":`<span>Det här är slut just nu:</span> ${esc(qn(listJoin(X.map(p=>p.name))))}. <span>Resten är i lager.</span>`)+vis(L.filter(inStock),3)}
  if(/väger|(?:^|\s)vikt|tung(?:a|t)?(?![a-zåäö])/.test(t)){const W=G.filter(p=>p.weight);
    return ut(W.length?`Glasen väger ${spann(W,p=>p.weight,x=>x+" g")}, enligt tillverkaren.`:"Vikten är inte verifierad än.")+vis(W.length?W:L,2)}
  if(/leveranstid|hur (?:snabbt|fort)|(?:hur lång tid|hur länge) .{0,20}(?:tar|innan|dröj)|när kommer|hemma (?:till|senast)/.test(t)){const I=L.filter(inStock);
    if(I.length)return ut(`<span>Beställer du i dag är glasen hemma senast</span> <span>${deliveryDate(SUP[I.map(p=>p.sup).sort().pop()][1])}</span>.`)+vis(I,2)+`[[v:<p class="note">Visningsversion: tiderna är exempel och inget skickas än.</p>|]]`}
  if(/kosta|pris|dyr|hur mycket (?:är|blir)/.test(t)&&!priceIn(t)&&!/billigare|liknande/.test(t))return ut(`Priset är ${spann(G,per,kr)} per glas.`)+vis([...L].sort((a,b)=>per(a)-per(b)),4);
  if(/kristall|material|gjord(?:a|t)? av/.test(t)){const M=[...new Set(L.map(p=>p.mat).filter(Boolean))];if(M.length)return ut(`<span>Material:</span> <span>${M.map(esc).join("</span>, <span>")}</span>.`)+vis(L,2)}
  if(/stapl|stapel/.test(t)){const M=L.filter(p=>p.props.includes("stapelbart"));return ut(M.length===n?"Ja, glasen går att stapla.":M.length?`${M.length} av ${n} glas i serien går att stapla.`:"Nej, glasen är inte märkta som stapelbara.")+vis(M.length?M:L,M.length?3:1)}
  if(/styckvis|förpackning|\d ?-?pack|hur många (?:glas )?(?:ingår|är det i)/.test(t)){const A=[...new Set(G.map(p=>p.pack))].sort((a,b)=>a-b).map(x=>packTxt({pack:x,cat:"vin"}));return ut(A.length===1&&G[0].pack===1?"Glasen säljs styckvis.":`<span>Säljs i</span> <span>${listJoin(A)}</span>.`)+vis(G,2)}
  /* "Liknande men billigare": samma stil ur andra serier */
  if(/liknande|i stil med|påminner om|alternativ till|som .{0,20}(?:fast|men) /.test(t)){const st=new Set(L.flatMap(p=>p.style)),mitt=[...G].map(per).sort((a,b)=>a-b)[G.length>>1],bil=/billig|lägre pris|mindre dyr/.test(t),
      M=stockFirst(P.filter(p=>!L.includes(p)&&p.cat!=="karaff"&&p.style.some(x=>st.has(x))&&(!bil||per(p)<mitt))).sort((a,b)=>harProp(b,"munblast")-harProp(a,"munblast")||per(b)-per(a));
    if(M.length)return `<p><span>De här har liknande stil${bil?" till lägre pris":""} som</span> <b data-notr>${esc(S.k)}</b>:</p>`+varva(M,12).slice(0,3).map(p=>prodMini(p)).join("")}
  /* Annars glasen i serien: de som passar drycken i frågan, eller alla */
  const ks=drinkKeys(t),M=ks.length?L.filter(p=>ks.some(k=>p.drinks.includes(k)||p.cat===k)):[],tyst=/hur (?:många|dukar|skriver)|present|liknande|passar .{0,16}(?:till|ihop|med)|matcha|billigare|gravyr/.test(t);
  if(ks.length&&!M.length)return ut("Det glaset finns inte i serien.",`Serien har <span>${esc(listJoin([...new Set(L.map(p=>SHNAME[p.shape].toLowerCase()))]))}</span>.`)+vis(L,3);
  if(M.length&&!tyst){const m=stockFirst(M);return `<p><b data-notr>${esc(S.k)}</b> <span>har det här till</span> <span>${({rott:"rött vin",vitt:"vitt vin"})[ks[0]]||(DRINKN[ks[0]]||ks[0]).toLowerCase()}</span>:</p>`+m.slice(0,4).map(p=>prodMini(p)).join("")+hela("serie",S.k)}
  if(tyst)return "";
  return `<p><b data-notr>${esc(S.k)}</b> <span>är en serie med ${n===1?"ett glas":n+" glas"}.</span></p>`+[G.some(p=>dish(p)!==1)?"":"Tål diskmaskin enligt tillverkaren."].filter(Boolean).map(x=>`<p>${x}</p>`).join("")+vis(L,4)}
function markeSvar(t,raw,names){
  const p=names[0];
  if(names.length>1&&/skillnad|jämför|(?:^|\s)(?:eller|mot|vs)(?![a-zåäö])/.test(t))return jmfSvar(names);
  /* Ett visst glas: vem som gör det, hur fort det kommer, när det kommer tillbaka */
  if(p&&names.length===1){const ut=(...x)=>`<p><b>${esc(p.name)}</b></p>`+x.filter(Boolean).map(s=>`<p>${s}</p>`).join("")+prodMini(p);
    if(/vem (?:har )?(?:gör|gjort|tillverka)|vilket (?:märke|företag|bruk)|vilken tillverkare/.test(t)&&(p.brand||p.origin))return ut(p.brand?`Märket är <span data-notr>${esc(p.brand)}</span>.`:"",p.origin?`Tillverkas i <span>${esc(p.origin)}</span>.`:"Tillverkningslandet är inte verifierat än.");
    if(/leveranstid|hur (?:snabbt|fort)|när (?:kommer|får|är) .{0,30}(?:hem|fram|leverer)|(?:hur lång tid|hur länge) .{0,20}(?:tar|innan|dröj)/.test(t)&&!/tillbaka|igen/.test(t))
      return ut(inStock(p)?`<span>I lager.</span> <span>Beställer du i dag är det hemma senast</span> <span>${deliveryDate(SUP[p.sup][1])}</span>.`:"Slut just nu.")+(inStock(p)?`[[v:<p class="note">Visningsversion: tiderna är exempel och inget skickas än.</p>|]]`:"")}
  if(p&&names.length===1&&/\d+ ?-?pack|(?:större|mindre|andra?|annan) (?:förpackning|pack)|säljs .{0,14}(?:i|som)(?![a-zåäö])/.test(t))return `<p><b>${esc(p.name)}</b></p><p>${p.pack===1?"Det säljs styckvis.":`<span>Säljs i</span> <span>${packTxt(p)}</span>.`}</p>`+prodMini(p);
  const inIgen=/(?:när|vet ni|kommer|får ni).{0,30}(?:tillbaka|in igen|åter|i lager igen|på lager)|(?:kommer|får ni) .{0,12}in igen|åter i lager/.test(t)&&!/pengar|skicka/.test(t);
  if(inIgen){const u=p||(CH.focus&&byId[CH.focus]),L=u?stockFirst(P.filter(x=>x!==u&&x.shape===u.shape&&inStock(x))).sort((a,b)=>sameSer(b,u)-sameSer(a,u)||Math.abs(per(a)-per(u))-Math.abs(per(b)-per(u))).slice(0,2):[];
    if(u&&inStock(u))return `<p><b>${esc(u.name)}</b> <span>är i lager.</span></p>`+prodMini(u);
    return FP("När det kommer in igen vet vi inte, det beror på glasbruket.","Spara glaset eller bevaka serien, så ligger det kvar i Mitt glasskåp.")+(L.length?FP("Det här liknar det mest och finns i lager:")+L.map(x=>prodMini(x)).join(""):"")}
  if(!names.length){
    const S=serierI(raw);
    if(S.length===1){const h=serieFakta(t,S[0]);if(h)return h}
    if(S.length>1&&S.length<4&&/skillnad|jämför|eller|ihop|tillsammans|mot|och|bäst|bättre/.test(t))
      return S.map(x=>{const G=x.L.some(p=>p.cat!=="karaff")?x.L.filter(p=>p.cat!=="karaff"):x.L,M=[...new Set(x.L.map(p=>p.mat).filter(Boolean))],O=[...new Set(x.L.map(p=>p.origin).filter(Boolean))],J=x.L.every(p=>dish(p)===1),N=x.L.every(p=>dish(p)===0);
        return `<p><b data-notr>${esc(x.k)}</b> <span>är en serie med ${x.L.length===1?"ett glas":x.L.length+" glas"}.</span></p><p><span>${M.map(esc).join("</span>, <span>")}</span>. <span>Priset är ${spann(G,per,kr)} per glas.</span>${O.length?` <span>Tillverkas i <span>${esc(listJoin(O))}</span>.</span>`:""}${J?" <span>Tål diskmaskin enligt tillverkaren.</span>":N?" <span>Tillverkaren rekommenderar handdisk.</span>":""}</p>`+stockFirst(x.L).slice(0,2).map(p=>prodMini(p)).join("")}).join("")+`<p class="note">Kryssa i Jämför på glasen, så ser du dem bredvid varandra i rätt skala.</p>`;
    /* Vilka serier finns: märke för märke */
    if(/vilka (?:olika )?(?:glas)?serier|(?:lista|visa|se) (?:alla |era )?serier/.test(t)){const M=new Map();serIx().forEach(x=>{const b=x.b||"";if(!M.has(b))M.set(b,[]);M.get(b).push(x.s)});
      if(M.size)return FP("Det här är serierna i sortimentet:")+[...M].sort((a,b)=>a[0].localeCompare(b[0],"sv")).map(([b,L])=>`<p data-notr>${b?`<b>${esc(b)}</b>: `:""}${L.sort((x,y)=>x.localeCompare(y,"sv")).map(esc).join(", ")}</p>`).join("")+lnk("handla/","Se alla glas")}
    /* Länder */
    const l=landI(t);
    if(l){const O=P.filter(x=>x.origin);if(!O.length)return FP("Var glasen är tillverkade är inte verifierat än, så jag vill inte gissa.");
      const A=O.filter(x=>x.origin===l),ks=drinkKeys(t),M=ks.length?A.filter(x=>ks.some(k=>x.drinks.includes(k)||x.cat===k)):A;
      if(!A.length)return `<p><span>Inget glas i butiken tillverkas i</span> <span>${esc(l)}</span>, <span>så vitt vi vet.</span></p><p><span>Glasen kommer från:</span> <span>${esc(listJoin([...new Set(O.map(x=>x.origin))]))}</span>.</p>`;
      return `<p><span>De här tillverkas i</span> <span>${esc(l)}</span>:</p>`+varva(stockFirst(M.length?M:A).filter(x=>x.cat!=="karaff"||ks.includes("karaff"))).slice(0,3).map(x=>prodMini(x)).join("")+hela("land",l)}
    /* Glas i kristall, när frågan gäller glasen och inte vad kristall är */
    if(/(?:glas|koppar|karaff(?:er)?) (?:i|av) (?:äkta |riktig |tunn )?kristall|kristall ?glas(?:en)?(?![a-zåäö])/.test(t)&&!/vad är|skillnad|varför|bly|sköt|disk|farlig|hur |värt|bättre|bäst/.test(t)&&!drinkKeys(t).length&&!priceIn(t)){const K=P.filter(x=>harProp(x,"kristall")&&x.cat!=="karaff");
      if(K.length)return FP("De här är i kristall, enligt produktdatan:")+varva(stockFirst(K)).slice(0,3).map(x=>prodMini(x)).join("")+hela("egenskap","kristall")}
    /* Ett glas i taget */
    if(/(?:^|\s)(?:köpa|beställa|säljs|säljer|finns|har|går det att köpa) .{0,24}(?:styckvis|enstaka|lösa? glas|(?:ett|1) (?:st(?:yck)?|glas|i taget|enda|ensamt)(?![a-zåäö]))|bara ett (?:\S*glas|\S*kopp)|(?:ett|1) glas i taget|styckvis|enstaka glas/.test(t)&&!/gick sönder|trasig|tappa|kvar av|saknas/.test(t)){const E=P.filter(x=>x.pack===1&&x.cat!=="karaff"),ks=drinkKeys(t),M=ks.length?E.filter(x=>ks.some(k=>x.drinks.includes(k)||x.cat===k)):E;
      if(M.length)return FP("Ja, de här säljs styckvis:")+varva(stockFirst(M)).slice(0,3).map(x=>prodMini(x)).join("")+FP("Resten säljs i förpackningar. Hur många som ingår står vid priset.")+hela("antal","1")}}
  return ""}
