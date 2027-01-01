/* ---------- Tråden i samtalet (version 69) ----------
   Ett eget lager före de andra (trad() körs direkt efter saker() i talk()). Det gör två saker:
   1. ordna() delar upp meningen i ord den känner: köp, ta bort, ändra, antal, förpackning, glas, "den", "båda". Finns ett enda
      okänt ord är det inte ett köp, och då läggs inget i varukorgen här. Glasen hittas på namn, en del av namnet eller sorten
      ("champagneflöjter", "teglaset", "flutes"), så nya glas fungerar utan nya ord.
   2. Minnet vet vad kunden har pekat ut och bett om:
        CH.namn   [[id, tur]]        glasen i tur och ordning ("vad kostar nora", "och näsa", "ta båda")
        CH.vill   [{id, glas|packs}] det kunden bett om ("dessertskålar", "fyra räcker", "och en karaff", "hur mycket blir allt")
        CH.kop    turen när varukorgen senast var på tal, CH.tur räknar replikerna
   Ett nytt sätt att säga köp, ta bort eller ändra läggs i ORDL. En ny sorts glas läggs i SORTL. */
const TALORD={...NUMSV,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,twenty:20};
const SORTL=[
 ["röd(?:a|t)? ?vins? ?glas(?:et|en)?|red wine glass(?:es)?",p=>p.shape==="rott","rott"],["vit(?:a|t)? ?vins? ?glas(?:et|en)?|white wine glass(?:es)?",p=>p.shape==="vitt","vitt"],["vin ?glas(?:et|en)?|wine glass(?:es)?",p=>p.cat==="vin"],
 ["(?:champagne|bubbel|skumpa|prosecco)? ?flöjt(?:en|er|erna)?|(?:champagne |prosecco )?flutes?",p=>p.shape==="flojt"],["(?:champagne|bubbel|skumpa|prosecco) ?glas(?:et|en)?|(?:champagne|prosecco|bubbly) glass(?:es)?",p=>p.cat==="champagne","champagne"],
 ["(?:champagne)?coupe(?:n|r|rna|s|glas|glaset|glasen)?|champagneskål(?:en|ar|arna)?|champagne saucers?",p=>p.shape==="coupe"],["(?:whiske?y|prov)glas(?:et|en)?|(?:whiske?y|tasting) glass(?:es)?",p=>p.cat==="whisky"],
 ["öl(?:glas(?:et|en)?|sejd(?:el|eln|lar|larna))|(?:beer|pint) glass(?:es)?",p=>p.cat==="ol","ol"],["(?:vatten|dricks)glas(?:et|en)?|water glass(?:es)?",p=>p.cat==="vatten","vatten"],["tumbler(?:n|na|s|glas|glaset|glasen)?",p=>p.shape==="tumbler"],
 ["high ?ball(?:en|s|glas|glaset|glasen)?(?: glass(?:es)?)?|long ?drink(?:s)? ?glas(?:et|en)?",p=>p.shape==="highball"],["(?:cocktail|martini)glas(?:et|en)?|(?:cocktail|martini) glass(?:es)?",p=>p.shape==="cocktail"],
 ["espresso(?:kopp(?:en|ar|arna)?|glas(?:et|en)?|mugg(?:en|ar|arna)?)|espresso (?:cup|glass)(?:e?s)?",p=>p.cat==="kaffe"&&p.vol<=12],["kaffe(?:kopp(?:en|ar|arna)?|mugg(?:en|ar|arna)?)|coffee (?:cup|mug)s?",p=>p.cat==="kaffe"&&p.vol>12&&/kopp|mugg/i.test(p.name)],["(?:kaffe)?(?:kopp(?:en|arna)?|koppar|mugg(?:en|ar|arna)?)|(?:coffee )?(?:cups?|mugs?)",p=>p.cat==="kaffe"&&p.vol>12],
 ["te(?:glas(?:et|en)?|kopp(?:en|ar|arna)?|mugg(?:en|ar|arna)?)|tea (?:glass|cup)(?:e?s)?",p=>p.cat==="te"],["(?:dessert|efterrätts|glass)(?:skål(?:en|ar|arna)?|glas(?:et|en)?)|dessert (?:bowl|glass|dish)(?:e?s)?",p=>p.cat==="dessert"],
 ["karaff(?:en|er|erna)?|carafes?|decanters?",p=>p.cat==="karaff"]];
/* Ett ensamt dryckesord räknas bara när något ska bort: "ta bort ölen" */
const DRYL=[["ölen|öl|beers?","ol"],["bubblet|bubbel|champagnen?|bubbly","champagne"],["vinet|viner(?:na)?","vin"],["rödvinet|det röda(?: vinet)?|the red","rott"],["vitvinet|det vita(?: vinet)?|the white","vitt"],["whiskyn?|whisky","whisky"],["vattnet","vatten"],["kaffet","kaffe"],["teet","te"]];
const ORDL=[
 ["kop","(?:jag|vi) (?:tar|köper|beställer|kör på|vill (?:gärna )?(?:ha|köpa|beställa|ta)|ska (?:ha|köpa|ta|beställa)|skulle vilja (?:ha|köpa|beställa|ta))|ta med|tar?|köp(?:er|a)?|beställ(?:er|a)?|ge (?:mig|oss)|lägg(?:a|er)?(?: (?:till|i|ner|ned))?|släng i|stoppa i|kör på|(?:i|we)(?:'ll| will) (?:take|have|get)|(?:i|we) (?:want|take)|(?:i|we)'d like|buy|take|get (?:me|us)|give (?:me|us)|add|order|put"],
 ["bort","(?:ta|plocka|släng|tag) (?:bort|ut|ur)|stryk|skippa|slopa|strunta i|hoppa över|remove|delete|take (?:out|away|off)|drop|skip|lose"],
 ["byt","(?:kan (?:jag|vi|du|ni) )?(?:få )?(?:ändrar?|byta?|göra?(?: om)?|minska|öka|sätt|change|make|switch|swap|replace|set)(?: (?:antalet|det|den|dem|dom|it|that|them))?(?: (?:till|to|mot|with))?"],
 ["nej","nej|nää?|oj|vänta|förlåt|sorry|wait|no"],["rätt","(?:jag |vi )?(?:menade?|menar|tänkte)|istället|i stället|hellre|förresten|actually|(?:i |we )?meant?|instead|rather"],
 ["varje","(?:av|of) (?:varje|vardera|each)|varsin"],["av","av|of"],["en","en|ett|a|an|one"],
 ["pk","paket(?:en|et)?|förpackning(?:en|ar|arna)?|låd(?:a|an|or|orna)|kartong(?:er|en)?|packs?|box(?:es)?|packages?"],["gl","st|stycken|styck|glas(?:en|et)?|glass(?:es)?|koppar|pieces?|pcs"],
 ["de2","(?:de|dom|the) (?:två|2) (?:första|sista)|the (?:first|last) two"],["ord","(?:(?:den|det|de|dom|the) )?(?:första|andra|tredje|sista|first|second|third|last)(?: one)?"],
 ["sup","(?:den|det|de|dom|the) (?:billigare|dyrare|större|mindre|cheaper|bigger|larger|smaller)(?: one)?|(?:(?:den|det|de|dom|the) )?(?:billigaste|dyraste|största|minsta|cheapest|biggest|largest|smallest|most expensive)(?: one)?"],
 ["den","(?:den|det)(?: (?:där|här))?|(?:it|that|this)(?: one)?"],["dem","dem|dom|de|dessa|those|these|them|såna|sådana|sånt"],["bada","båda(?: två)?|bägge|both"],["allt","allt(?:ihop|ihopa)?|alla|allihopa?|allting|everything|all"],
 ["utanask","utan (?:presentinslagning|inslagning|inslag)|without (?:gift ?)?wrap(?:ping)?"],["ask","(?:med |with )?(?:presentinslagning|presentinslag(?:en|et|na)|inslag(?:en|et|na)|gift ?wrap(?:ped|ping)?|wrapped)|som (?:en )?present|as a (?:gift|present)"],
 ["korg","(?:i|ur|från|in|from|to|into|out of) (?:min |mina |my |the )?(?:varukorg(?:en)?|korg(?:en)?|kundvagn(?:en)?|vagnen|cart|basket|bag)"],
 ["och","och|samt|plus|,|and|&"],["med","också|även|med|too|also|as well|likaså|dessutom"],["till","till|extra|more"],["bara","bara|endast|only|just"],["farg","(?:i |in )?(?:färgen )?(?:gröna?|grönt|bärnsten|rök|blåa?|blått|rosa|röda?|rött|gula?|gult|lila|svarta?|svart|vita?|klara?|green|amber|smoke|blue|pink|red|yellow|black|clear)(?: (?:ones?|color|colour))?"],
 ["fyll","tack(?: så mycket)?|please|snälla|då|nu|now|ok|okej|okay|ja|jo|japp|yes|yeah|gärna|så|alltså|va|ju|väl|i|in|the|mig|oss|me|us|for|för|perfekt|bra|toppen|great|perfect|fint|super|absolut|sure|sen|sedan|then|hmm*|iaf|i alla fall|my|min|mina"]
];
let LEX=null;
const FOLKEFTER=/^ ?(?:pers(?:oner|on)?|gäster|gäst|people|persons?|guests?|vänner|kompisar|kollegor|friends)(?![a-zåäö])/;
const rx=x=>x.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),SLUT="(?![a-zåäöéü0-9])";
/* Ordlistan byggs ur sortimentet: hela namnet, första ordet om bara ett glas har det, sista ordet och sorten */
function lex(){if(LEX&&LEX.n===P.length&&LEX.p===P[0])return LEX.L;
  const L=[],w=p=>p.name.toLowerCase().split(/\s+/),c={},d={};P.forEach(p=>{const x=w(p);c[x[0]]=(c[x[0]]||0)+1;const y=x[x.length-1];(d[y]=d[y]||[]).push(p)});
  const nytt=(typ,src,v,k)=>L.push([typ,new RegExp("(?:"+src+")"+SLUT,"y"),v,k]);
  P.forEach(p=>{nytt("glas",rx(p.name.toLowerCase())+"(?:et|en|t|n|s|er|ar)?",[p]);const x=w(p);if(x.length>1&&c[x[0]]===1&&x[0].length>3)nytt("glas",rx(x[0])+"(?:n|t|s)?",[p])});
  Object.entries(d).forEach(([y,v])=>{if(y.length>3&&!/^\d/.test(y))nytt("glas",rx(y)+"(?:et|en|t|n|s|er|ar|erna|arna)?",v)});
  SORTL.forEach(([s,f,k])=>{const v=P.filter(f);if(v.length)nytt("glas","(?:(?:the|these|those|your|de|dom|den|era) )?(?:"+s+")",v,k)});
  DRYL.forEach(([s,k])=>nytt("dryck",s,k));ORDL.forEach(([typ,s])=>nytt(typ,s));
  LEX={n:P.length,p:P[0],L};return L}
/* Meningen som en rad ord med typ. u är orden vi inte känner, rad är glasen med sina antal, svans ett antal utan glas */
function ordna(raw){
  const s=String(raw).toLowerCase().replace(/[’`]/g,"'").replace(/[.!;:"()]+/g," ").replace(/,/g," , ").replace(/\?/g," ").replace(/\s+/g," ").trim().replace(/^, | ,$/g,""),L=lex(),tok=[];
  for(let i=0;i<s.length;){if(s[i]===" "){i++;continue}
    const m=/\d{1,3}(?![\d.,])/y;m.lastIndex=i;const t=m.exec(s);if(t){tok.push(["tal",t[0],+t[0]]);i+=t[0].length;continue}
    let b=null;for(const [typ,r,v,k] of L){r.lastIndex=i;const x=r.exec(s);if(x&&x[0].length&&(!b||x[0].length>b[1].length))b=[typ,x[0],v,k]}
    const o=s.slice(i).split(" ")[0];if(o in TALORD&&(!b||b[1].length<=o.length))b=["tal",o,TALORD[o]];
    if(!b)b=["?",o];tok.push(b);i+=b[1].length}
  const rad=[];let pe={},pos=0;
  tok.forEach(([typ,x,v,k])=>{if(typ==="tal"){/* "Hur många paket för 10 pers": tio är gäster, inte paket */const folk=FOLKEFTER.test(s.slice(s.indexOf(x,pos)+x.length));pos=s.indexOf(x,pos)+x.length;if(folk&&pe.pk){pe.folk=v}else{pe.n=v;pe.fk=folk}}else if(typ==="en"&&!pe.n)pe.en=1;else if(typ==="pk"){pe.pk=1;if(pe.fk&&pe.n){pe.folk=pe.n;delete pe.n}}else if(typ==="gl")pe.gl=1;
    else if(typ==="glas"){rad.push({L:v,k,ord:x,...pe,fl:/(?:s|er|ar|erna|arna)$/.test(x)||/glasen$/.test(x)});pe={}}
    else if(typ==="dryck"){rad.push({dryck:v,ord:x,...pe});pe={}}
    else if(/^(?:den|dem|bada|allt|ord|sup|de2)$/.test(typ)){rad.push({ref:typ,ord:x,...pe});pe={}}
    else if(typ==="och"&&!pe.n)pe={}});
  return {s,tok,rad,svans:pe,u:tok.filter(x=>x[0]==="?").map(x=>x[1]),har:t=>tok.some(x=>x[0]===t),fraga:/\?/.test(raw)||/(?:^|\s)(?:hur|vad|vilk(?:en|et|a)|varför|när|om|how|what|which|why|when|does|do|is|are)(?=\s|$)/.test(s)}}

/* Hur många förpackningar en rad blir. Har kunden redan räknat ut dem för bordet gäller det */
function radPk(p,x){if(x.pk&&(x.n||x.en))return {packs:x.n||1};if(x.n)return p.cat==="karaff"?{packs:x.n}:{glas:x.n};if(x.pk)return {packs:1};
  const b=CH.bord;if(b&&b.par.some(([i])=>i===p.id))return {packs:bordQ(b,p)};
  const v=(CH.vill||[]).find(y=>y.id===p.id);if(v&&(v.packs||v.glas))return v.packs?{packs:v.packs}:{glas:v.glas};
  if(p.cat==="karaff"||x.en&&!CH.cnt)return {packs:1};return CH.cnt?{glas:CH.cnt}:{packs:1}}
/* Ett glas ur en sort. Har kunden nyss sett ett av dem är det det, annars det som är gjort för sorten */
function radGlas(x){if(!x.L)return null;
  {const y=CH.bord&&x.k&&CH.bord.par.find(([,k])=>(k||[]).includes(x.k));if(y&&byId[y[0]])return byId[y[0]]}
  if(x.L.length===1)return x.L[0];
  const F=CH.focus&&x.L.find(p=>p.id===CH.focus);if(F)return F;const b=CH.bord&&x.L.filter(p=>CH.bord.par.some(([i])=>i===p.id));if(b&&b.length===1)return b[0];
  const S=x.L.filter(p=>CH.ids.includes(p.id));if(S.length===1)return S[0];return null}
/* Flera glas med var sitt antal i varukorgen. Ligger det annat där visas hela varukorgen, så att summan stämmer */
function laggI(par,c){const annat=cart.some(l=>!par.some(([p])=>p.id===l.id)),h=putCart(par.map(x=>x[0]),{...c,per:Object.fromEntries(par.map(([p,a])=>[p.id,a]))});
  CH.kop=CH.tur;return annat&&CH.put&&!/slut just nu|[Hh]ögst/.test(h)?korgSvar(1):h}
/* De två glas som senast pekades ut */
const namn2=()=>{const L=[];for(const [i] of [...(CH.namn||[])].reverse()){if(byId[i]&&!L.includes(byId[i]))L.push(byId[i]);if(L.length===2)break}return L.reverse()};
const villB=()=>({par:CH.vill.map(x=>[x.id]),n:0,pk:Object.fromEntries(CH.vill.filter(x=>byId[x.id]).map(x=>[x.id,villPk(x)]))}),
  villPk=x=>Math.min(QMAX,x.packs||packsFor(byId[x.id],byId[x.id].cat==="karaff"?0:x.glas||CH.cnt||0));
/* Samma drycker för lägsta summa. Ett glas får gärna räcka till två av dem */
function billigtBord(b){
  const K=b.keys.map(k=>poolOf([k]).filter(p=>inStock(p)&&(k==="karaff"||p.cat!=="karaff")&&(p.drinks.includes(k)||p.cat===k||p.cat==="vin"&&["rott","vitt","vin"].includes(k))).sort((x,y)=>packsFor(x,b.n)*x.price-packsFor(y,b.n)*y.price).slice(0,5));
  if(K.some(L=>!L.length))return null;let best=null;const ga=(i,val)=>{if(i===K.length){const S=[...new Set(val)],s=S.reduce((n,p)=>n+packsFor(p,b.n)*p.price,0);if(!best||s<best.s)best={s,val:val.slice()};return}K[i].forEach(p=>{val.push(p);ga(i+1,val);val.pop()})};ga(0,[]);
  const m=new Map();b.keys.forEach((k,i)=>m.set(best.val[i],[...(m.get(best.val[i])||[]),k]));return {keys:b.keys.slice(),n:b.n,par:[...m].map(([p,k])=>[p.id,k]),s:best.s}}
const KOSTF=/^(?:(?:hur mycket|vad|how much|what)(?:'s)?(?: (?:kostar|kosta|blir|är|landar|is|are|does|would|will|that|it|be|cost|come to|vi|på|det|the|total|price|summan|totalen|allt|alla|alltihop|allihop|tillsammans|ihop|totalt|sammanlagt|hela|slutsumman|kalaset|rasket|klabbet|köpet|beställningen|everything|together|in|altogether|all|for|för|med|då|dom|de|dem|them|they|these|those|nu|now))+|summan?|totalt|totalen|(?:the )?total)$/,
  ALLTF=/allt|alla|hela|(?:^| )all(?= |$)|ihop|tillsammans|total|summa|sammanlagt|everything|together/;
const SKILL=[[/billigast|cheapest/,(a,b)=>a.price-b.price,p=>`${packTxt(p)}, ${kr(p.price)}`],[/dyrast|most expensive/,(a,b)=>b.price-a.price,p=>`${packTxt(p)}, ${kr(p.price)}`],[/störst|rymmer mest|biggest|largest|holds the most/,(a,b)=>b.vol-a.vol,p=>`Rymmer ${cl(p.vol)}`],[/minst|smallest/,(a,b)=>a.vol-b.vol,p=>`Rymmer ${cl(p.vol)}`],[/högst|tallest/,(a,b)=>b.h-a.h,p=>`${cm(p.h)} hög`],[/lägst|shortest/,(a,b)=>a.h-b.h,p=>`${cm(p.h)} hög`]];

/* ---------- Raka svar på vanliga frågor som förr gled förbi ----------
   Allt räknas ur sortimentet eller står redan i villkoren. Går före köpet, eftersom ingen av dem är ett köp. */
const rader=(L,f)=>L.map(p=>`<p><b>${esc(p.name)}</b><br><span>${esc(f(p))}</span></p>`).join(""),
  RADPK=p=>`${packsFor(p,CH.cnt)} × ${packTxt(p)}, ${kr(packsFor(p,CH.cnt)*p.price)}`;
/* Ett första skåp för en viss summa: vin, vatten, bubbel, öl och kaffe i den ordningen, så länge pengarna räcker */
function forstaSkap(bud){let s=0;const par=[];[["vin",["vin"]],["vatten",["vatten"]],["champagne",["champagne"]],["ol",["ol"]],["kaffe",["kaffe"]]].forEach(([c,k])=>{const p=P.filter(x=>inStock(x)&&x.cat===c&&!par.some(y=>y[0]===x.id)).sort((a,b)=>a.price-b.price)[0];if(p&&s+p.price<=bud){s+=p.price;par.push([p.id,k])}});
  return par.length>1?{keys:par.map(x=>x[1][0]),par,n:0,pk:Object.fromEntries(par.map(x=>[x[0],1])),s}:null}
function enkelt(t,raw,o,N,ks,pris){
  const b=t+" "+String(raw).toLowerCase(),unik=!N.length&&o.rad.filter(x=>x.L).length===1&&o.rad.find(x=>x.L).L.length===1?o.rad.find(x=>x.L).L[0]:null,p1=N.length===1?N[0]:unik,shown=CH.ids.map(i=>byId[i]).filter(Boolean);
  /* Ryms glaset i skåpet? */
  {const m=b.match(/(\d{1,3}(?:[.,]\d)?) ?(?:cm|centimeter|centimetre)/);if(p1&&m&&/ryms|plats|passar|går|får|fits?|room|har bara|skåp|hylla|only have|shelf|cupboard/.test(b)){const v=+m[1].replace(",","."),bred=/bre[dt]|djup|wide|deep/.test(b)&&!/hög|tall|high/.test(b),mat=bred?p1.d:p1.h,ok=mat<=v;
    return `<p><b>${esc(p1.name)}</b><br><span>${bred?`${cm(mat)} bred`:`${cm(mat)} hög`}</span></p>`+FP(ok?(v-mat<1?"Ja, men det är trångt. Mät hyllan en gång till innan du köper.":"Ja, det får plats."):"Nej, det får inte plats.")+minis([p1],CH.cnt)+`[[v:<p class="note">Måtten är exempel i visningsversionen.</p>|]]`}}
  /* Öl på 33 cl i ölglaset */
  {const m=b.match(/(?:^|\s)(\d{2,3})(?: ?cl|:an?|an)(?= |$|[?.,!])/);if(unik&&m&&/ryms|plats|rymmer|går|får|fits?|hold/.test(b))return rymSvar(+m[1],unik)}
  /* Måttet eller priset på ett glas som nämns med sin sort: "how tall is the champagne flute" */
  if(unik&&o.fraga&&!/disk|wash|clean|rengör|skillnad|difference|eller|(?:^|\s)or(?= )|cm(?= |$)|behöver|need/.test(b)&&/hur (?:hög|bred|stor|mycket (?:rymmer|kostar))|vad kostar|how (?:tall|wide|big|much)|what(?:'s| is) the (?:price|size|height)/.test(b)){const f=factOf(t);if(f)return rader([unik],f)+minis([unik],CH.cnt)+`[[v:<p class="note">Uppgifterna är exempel i visningsversionen.</p>|]]`}
  /* Alla glas och diskmaskinen */
  if(!N.length&&/disk ?maskin|dishwasher/.test(b)&&/(?:^|\s)(?:alla|allt|samtliga|all|every|any)(?= )/.test(b)&&/glas|ni har|ert|sortiment|glasses|your/.test(b)){const nej=P.filter(p=>dish(p)===0||p.props.includes("handdisk")),vet=P.filter(p=>!p.props.includes("diskmaskin")&&!p.props.includes("handdisk")),ja=P.filter(p=>p.props.includes("diskmaskin"));
    if(ja.length)return (nej.length+vet.length?FP("Nej, inte alla."):FP("Ja, alla våra glas tål diskmaskin enligt tillverkarna."))+(nej.length?FP("De här rekommenderar tillverkaren att du diskar för hand:")+nej.slice(0,6).map(p=>`<p><b>${esc(p.name)}</b></p>`).join(""):"")+(vet.length?FP("För några glas saknas uppgiften. Det står på glasets sida."):"")+(nej.length+vet.length?FP("Resten tål diskmaskin enligt tillverkaren."):"")+lnk("handla/","Se alla glas")}
  /* Pengarna när man ångrar sig */
  if(/(?:får|ger|betalar|back|refund|tillbaka).{0,40}frakt|frakt.{0,40}(?:tillbaka|åter)|shipping .{0,24}(?:back|refund)|refund .{0,24}shipping/.test(b)&&/ångra|retur|lämna|skicka tillbaka|return|withdraw|change my mind|refund/.test(b)&&!/kostar|vem betalar|who pays/.test(b))return FP("Ja, om du ångrar hela köpet. Då får du tillbaka frakten, räknad som vårt billigaste leveranssätt.","Själva returen betalar du.")+lnk("villkor/","Läs om ångerrätten","l-anger");
  if(/ångra|retur|lämna tillbaka|skicka tillbaka|return|send (?:it|them) back/.test(b)&&/(?:har |redan |already )(?:\S+ )?(?:disk|använ|öppna|prova|druck|wash|used|opened)|diskat|använt|öppnat|packat upp|washed|used (?:it|them|the)|opened/.test(b)&&!/grav/.test(b))return FP("Ja. Du har 14 dagars ångerrätt enligt lag, även när du har öppnat paketet och provat glasen.","Har de använts mer än vad som behövs för att pröva dem kan vi göra ett avdrag för värdeminskningen.")+lnk("villkor/","Läs om ångerrätten","l-anger");
  if(/(?:när|snart|nästa|next|when).{0,24}(?:(?:^|\s)rea(?![a-zåäö])|(?:^|\s)sale(?![a-z])|utförsäljning|black ?friday|mellandagsrea)|(?:^|\s)rea(?:n)? .{0,16}(?:när|snart)/.test(b))return FP("Nästa rea är inte bestämd. Det som är nedsatt just nu ligger under Erbjudanden.")+lnk("handla/erbjudanden/","Se erbjudanden");
  /* Glaset som gick sönder hemma, när man vill ha ett nytt */
  {const sond=/tappa[td]|(?:gick|gått|slog|slagit) sönder|krossa[td]|har sönder|i golvet|sprack(?![a-zåäö])|broke(?:n)?(?![a-z])|smashed|dropped/.test(b),nytt=/(?:köpa?|beställa?|få|ersätta|byta ut|buy|order|get|replace)\S*.{0,24}(?:ny(?:tt|a)?|löst?|ett(?: enda)?(?= |$|\?)|till(?= |$|\?)|ensamt|single|one|another|replacement|new)|replacement|ersättning/.test(b);
    if(nytt&&(sond||CH.tur-(CH.sond||-9)<3)&&!/paket|leverans|frakt|kom fram|arriv|deliver/.test(b)){
      const g=p1||(CH.tur-(CH.sond||-9)<4&&!N.length&&!o.rad.some(x=>x.L)?byId[CH.focus]||byId[CH.sondId]:null);
      if(g)return FP(g.pack>1?`${esc(g.name)} säljs i ${g.pack}-pack och kostar ${kr(g.price)}. Ett ensamt glas går inte att köpa.`:`Ja. ${esc(g.name)} säljs styckvis och kostar ${kr(g.price)}.`)+minis([g]);
      return FP("Glasen säljs i förpackningar. Skriv vilket glas det var, så säger jag vad det kostar.","Har du det i Mitt glasskåp trycker du på det och väljer Ett gick sönder.")+lnk("glasskap/","Öppna Mitt glasskåp")}}
  if(/spr(?:ack|ucki)|cracked|gick sönder/.test(b)&&/varmt|hett|kokande|(?:^|\s)te(?:et)?(?![a-zåäö])|kaffe|glögg|hot |boiling|tea|coffee/.test(b)&&!/undvik|varför|hur|how|avoid/.test(b)){const L=stockFirst(P.filter(p=>p.cat==="te"||p.props.includes("dubbelvaggat"))).slice(0,2);return FP("Ett vanligt dricksglas kan spricka när det blir varmt fort. Sluta använda glaset och slå in det i papper.","Var det ett glas som är gjort för varm dryck ska det klara det. Då kan du reklamera.")+minis(L)+lnk("villkor/","Läs om reklamation","l-reklamation")}
  /* Ett enda glas av en sort */
  if(!N.length&&!/sönder|tappa|krossa|broke/.test(b)&&/(?:ett enda|bara ett|endast ett|ett ensamt|ett löst|only one|just one|a single)(?: \S+)? ?(?:glas|vin|champagne|öl|whisky|glass|wine|beer)/.test(b)&&/köp|sälj|beställ|buy|sell|order|get/.test(b)){const x=o.rad.find(y=>y.L),L=(x?x.L:P).filter(p=>p.cat!=="karaff"&&inStock(p)),m=Math.min(...L.map(p=>p.pack));
    if(L.length)return (m>1?FP(`Nej, glasen säljs i förpackningar. Den minsta har ${m} glas.`):FP("Ja, det här säljs styckvis:"))+minis(L.filter(p=>p.pack===m).sort((p,q)=>p.price-q.price).slice(0,2))}
  /* Gåvan */
  if(/(?:redan )?(?:har|äger) (?:redan )?allt(?:ing)?(?![a-zåäö])|has everything|got everything/.test(b)&&!ks.length){const L=["cocktail","whisky","coupe"].map(f=>stockFirst(P.filter(p=>p.shape===f))[0]).filter(Boolean).slice(0,3);if(L.length)return FP("Ge något som blir använt, i en form som inte alla har hemma:")+minis(L)+FP("Det går att få inslaget, och i Presentguiden väljer du efter vad personen dricker.")+lnk("present/","Öppna Presentguiden")}
  if(/studenten|student(?:present|examen)|examen|graduat/.test(b)&&/(?:^|\s)(?:ge|köpa|present|gåva|gift|give|get)(?:r|n)?(?= |$|[?.])/.test(b)&&!ks.length&&!pris){const L=[glasTill("champagne",1)[0],utanSkaft()[0]].filter(Boolean);return FP("Ett par fina glas till skålen, eller de första glasen till ett eget hem:")+minis(L)+lnk("present/","Öppna Presentguiden")}
  if(/önskelist|wish ?list|registry/.test(b)&&/bröllop|gift(?:a|er) |wedding/.test(b))return FP("Ja. Med Bröllopslistan önskar ni er glas och delar en länk. Gästerna ser vad som är kvar och markerar det de har köpt.")+lnk("brollop/","Öppna Bröllopslistan");
  /* Vinet */
  if(/bag.?in.?box|lådvin|boxvin|billigt vin|cheap wine|boxed wine/.test(b)&&/glas|glass/.test(b)&&/lön|värt|någon (?:idé|mening)|spelar|behöv|worth|matter|point/.test(b))return FP("Ja. Kupan samlar doften, och doften är en stor del av smaken. Det märks i ett enkelt vin också.")+minis(stockFirst(P.filter(p=>p.cat==="vin")).sort((x,y)=>y.drinks.length-x.drinks.length||x.price-y.price).slice(0,1));
  if(/blomm|flower|(?:som|as a) vas/.test(b)&&/karaff|carafe|decanter/.test(b)){const L=P.filter(p=>p.cat==="karaff").slice(0,1);return FP("Ja, en karaff blir en fin vas.","Diska den noga innan du häller upp dryck ur den igen. En del blommor är giftiga.")+minis(L)}
  /* De första glasen hemma, för en viss summa */
  if(pris&&/första (?:lägenhet|hem|boende|egna)|flyttat? (?:hemifrån|ihop|in)|nyinflytt|fylla skåpet|grunduppsättning|first (?:apartment|flat|home|place)|moved out|moving out/.test(b)&&!ks.length){const bud=+pris[1].replace(/\s/g,""),B1=forstaSkap(bud);
    if(B1){CH.bord=B1;CH.bordNy=1;return FP(`Det här ryms i ${kr(bud)}:`)+B1.par.map(([i,k])=>`<p class="note" style="margin:10px 0 0">${DWORD[k[0]][0].toUpperCase()+DWORD[k[0]].slice(1)}</p>`+prodMini(byId[i],1)).join("")+`<p style="margin-top:10px">Tillsammans: <b>${kr(B1.s)}</b></p><p class="note">En förpackning av varje. Frakten tillkommer.</p>`}}
  /* Hur många förpackningar av dem vi just såg */
  if(shown.length&&CH.cnt>1&&!N.length&&!unik&&/^(?:och |så |and |so )?(?:hur många (?:paket|förpackningar) (?:behöver|ska|krävs|går)|how many (?:packs|boxes))/.test(renT(String(raw).toLowerCase()))){CH.hall=CH.ids[0];return rader(shown.slice(0,3),RADPK)+`<p class="note">Räknat för ${CH.cnt} personer. Frakten tillkommer.</p>`}
  return ""}
/* Samma svar i sökrutan, utan att röra minnet i samtalet */
function enkeltFri(t,q){const k=CH;CH=CH0();try{return enkelt(t,q,ordna(q),namedIn(t,q),drinkKeys(t),priceIn(t))}finally{CH=k}}
/* Belopp i andra valutor blir ungefärliga kronor, annars läses 50 euro som 50 kronor */
function valuta(raw){CH.val2="";const K={euro:11,pund:13,dollar:10};
  return String(raw).replace(/(?:([€£$]) ?(\d{1,4})|(\d{1,4}) ?(€|£|\$|euros?|eur|pund|pounds?|quid|gbp|dollars?|usd|bucks))(?![a-zåäö\d])/gi,(m,a,x,y,c)=>{const v=String(a||c).toLowerCase(),k=/€|eur/.test(v)?"euro":/£|p|q|gbp/.test(v)&&!/usd/.test(v)?"pund":"dollar",s=Math.round(+(x||y)*K[k]/50)*50;CH.val2=`Räknat på ungefär ${K[k]} kr per ${k}. Priserna i butiken är i svenska kronor.`;return s+" kr"})}

function trad(t,raw){
  const o=ordna(raw),s=kortT(String(raw).toLowerCase().replace(/[’`]/g,"'")),s0=renT(String(raw).toLowerCase()),words=s0.split(" ").length,shown=CH.ids.map(i=>byId[i]).filter(Boolean),has=shown.length>0,ks=drinkKeys(t),N=namedIn(t,raw),
    fok=CH.focus&&byId[CH.focus]||(shown.length===1?shown[0]:null),nyss=CH.tur-(CH.kop||-99)<=5,lugn=!o.u.length,pris=priceIn(t),glasR=o.rad.filter(x=>x.L),b=CH.bord;

  {const e=enkelt(t,raw,o,N,ks,pris);if(e)return e}

  /* 1. Varukorgen: "vad är kvar", "hur många har jag nu", "what do I have now" */
  if(words<=9&&!N.length&&/^(?:vad|vilka|vilket|hur (?:mycket|många)|what|how (?:much|many))(?:'s)?(?: (?:glas|paket|förpackningar|packs))?(?: (?:har (?:jag|vi)|ligger(?: det)?|är|finns(?: det)?|blev det|do (?:i|we) have|have (?:i|we) got|is|are|det|i|in|min|my|the|kvar|nu|där|beställt|lagt|fått|left|now|there|hittills|so far|varukorgen|korgen|cart|basket|then|då))+$/.test(s)&&(/korg|cart|basket/.test(s)||nyss&&/kvar|nu(?= |$)|now|left|hittills|so far|lagt|beställt|(?:har (?:jag|vi)|do i have)$/.test(s)))return korgSvar();

  /* 2. Ta bort: "ta bort bourgogne", "remove the flutes", "ta bort ölen" */
  /* "Ta bort ett paket" innan kunden valt vilket glas: ett mindre av det som väljs */
  if(o.har("bort")&&lugn&&CH.ask&&CH.ask.packs>1&&!cart.length&&!o.rad.length&&o.svans.pk){CH.ask={...CH.ask,packs:Math.max(1,CH.ask.packs-(o.svans.n||1))};CH.kop=CH.tur;return `<p>Vilket av dem?</p>`+valRader(shown,CH.ask)}
  /* "Ta bort den" direkt efter att något togs bort: det är redan borta */
  if(o.har("bort")&&lugn&&o.rad.length===1&&o.rad[0].ref==="den"&&!CH.put&&CH.tur-(CH.bort||-9)<3&&cart.length)return FP("Det är redan borta. Skriv namnet på det som ska bort.")+korgSvar();
  if(o.har("bort")&&lugn&&!pris&&o.rad.length){
    const x=o.rad[0],iK=p=>cart.some(l=>l.id===p.id),egna=[...new Set(cart.map(l=>byId[l.id]).filter(Boolean))];
    let T=null;const allaR=o.rad.filter(y=>y.L||y.dryck);
    if(allaR.length)T=[...new Set(allaR.flatMap(y=>y.L?y.L.filter(iK):egna.filter(p=>p.cat===y.dryck||p.drinks[0]===y.dryck||y.dryck==="vin"&&p.cat==="vin"||p.drinks.includes(y.dryck)&&!egna.some(q=>q!==p&&(q.cat===y.dryck||q.drinks[0]===y.dryck)))))];
    else if(x.ref==="ord"||x.ref==="sup"){const Q=CH.put&&CH.put.L.filter(iK).length>1?CH.put.L.filter(iK):egna,i=/första|first/.test(x.ord)?0:/andra|second/.test(x.ord)?1:/tredje|third/.test(x.ord)?2:/sista|last/.test(x.ord)?Q.length-1:-1;
      T=x.ref==="ord"?[Q[i]].filter(Boolean):[[...Q].sort((p,q)=>/billig|cheap/.test(x.ord)?p.price-q.price:/dyr|expens/.test(x.ord)?q.price-p.price:/st[öo]r|big|larg/.test(x.ord)?q.vol-p.vol:p.vol-q.vol)[0]].filter(Boolean)}
    if(T&&T.length){CH.kop=CH.tur;CH.bort=CH.tur;const k=x.n||x.en&&x.pk?x.n||1:0;
      if(k&&T.length===1){let q=x.pk||T[0].pack===1?k:Math.ceil(k/T[0].pack);for(const l of [...cart].reverse()){if(!q)break;if(l.id!==T[0].id)continue;const d=Math.min(q,l.q);l.q-=d;q-=d}track("remove_from_cart",{items:[itemOf(T[0],k)]});cart=cart.filter(l=>l.q>0)}
      else{track("remove_from_cart",{items:T.map(p=>itemOf(p,cart.filter(l=>l.id===p.id).reduce((n,l)=>n+l.q,0)))});cart=cart.filter(l=>!T.some(p=>p.id===l.id))}
      if(CH.put){const i=CH.put.L.map((p,j)=>iK(p)?j:-1).filter(j=>j>=0);CH.put=i.length?{...CH.put,L:i.map(j=>CH.put.L[j]),Q:i.map(j=>Math.min(CH.put.Q[j],cart.filter(l=>l.id===CH.put.L[j].id).reduce((n,l)=>n+l.q,0)))}:null}
      if(!k)CH.put=null;CH.vill=(CH.vill||[]).filter(y=>!T.some(p=>p.id===y.id));saveCart();renderCart();
      return k&&T.length===1?korgSvar(1):`<p>Klart. Det här är borttaget ur varukorgen:</p>`+T.map(p=>`<p><b>${esc(p.name)}</b></p>`).join("")+(cart.length?korgSvar():`<p>Varukorgen är tom.</p>`)}
    /* Inget sådant ligger i varukorgen. Håller kunden på att välja till flera drycker gäller det bordet (0538) */
    if(T&&glasR.length&&!CH.ask&&!(b&&b.keys.length>1&&!cart.length)){const p=radGlas(glasR[0])||glasR[0].L[0];return FP(`${esc(p.name)} ligger inte i varukorgen.`)+korgSvar()}}

  /* 3. Nytt antal innan kunden valt glas: "jag menade 4 paket", "actually make it three" */
  if(CH.ask&&has&&lugn&&!o.rad.some(x=>x.L||/^(?:ord|sup|bada|allt|de2)$/.test(x.ref))&&(o.har("rätt")||o.har("byt")||o.har("nej")||o.tok.length<=3&&!o.har("kop"))){const y=o.rad.find(x=>x.n)||o.svans;
    if(y.n){CH.ask=y.pk||CH.ask.packs&&!y.gl?{packs:y.n}:{glas:y.n};CH.kop=CH.tur;return `<p>Vilket av dem?</p>`+valRader(shown,CH.ask)}}
  /* "Ändra till en" när det redan är det minsta som går att köpa */
  if(CH.put&&CH.put.L.length===1&&lugn&&(o.har("byt")||o.har("bara")||o.har("rätt"))&&!glasR.length&&!o.rad.some(x=>x.dryck)){const y=o.rad.find(x=>x.n||x.en)||o.svans,p=CH.put.L[0];
    if((y.en||y.n===1)&&!y.pk&&p.pack>1&&CH.put.Q[0]===1)return FP("Glasen säljs i förpackningar, så en förpackning är det minsta du kan köpa.")+korgSvar()}
  /* 4. Byt glas: "nej vänta, jag vill ha coupe istället", "byt till flöjter" */
  if(lugn&&!pris&&glasR.length&&(o.har("byt")||/istället|i stället|instead|hellre|rather/.test(o.s))&&(CH.put||CH.ask)&&!o.fraga){
    const ny=radGlas(glasR[glasR.length-1]),gam=glasR.length>1?radGlas(glasR[0]):null,x=glasR[glasR.length-1];
    if(ny){const u=CH.put;if(u&&(u.L.length===1||gam&&u.L.includes(gam))){const i=gam?u.L.indexOf(gam):0;if(u.L[i]!==ny){const a=x.n||x.pk?radPk(ny,x):u.c.per&&u.c.per[u.L[i].id]||(u.c.glas||u.c.packs?{glas:u.c.glas,packs:u.c.packs}:{packs:u.Q[i]});
          putBort({L:[u.L[i]],Q:[u.Q[i]],wrap:u.wrap});saveCart();return laggI([[ny,a]],{wrap:u.wrap})}}
      else if(!u&&CH.ask&&(CH.ask.glas||CH.ask.packs)&&inStock(ny))return laggI([[ny,x.n?radPk(ny,x):{...CH.ask}]],{})}}

  /* 5. Köp med glasets namn eller sort: "lägg 4 champagneflöjter i varukorgen", "och 1 kupa bourgogne", "lägg till karaffen också" */
  const forts=(nyss||CH.ask)&&(/^(?:och|samt|plus|även|and) /.test(o.s)||o.har("med"))&&glasR.some(x=>x.n||x.en||x.pk);
  if(lugn&&!pris&&!o.fraga&&glasR.length&&!o.har("bort")&&!o.har("byt")&&!o.rad.some(x=>x.ref&&x.ref!=="den"&&x.ref!=="dem"||x.dryck)&&(o.har("kop")||forts)&&!/^(?:vi|jag) (?:ska|vill) ha [^ ]+$/.test(s)){
    /* "Jag vill ha vinglas" är en önskan, inte ett köp. Det krävs ett antal, ett bestämt glas eller ett tydligt köpord */
    const tydlig=!/vill (?:gärna )?ha|ska ha|skulle vilja ha|want|'d like/.test(o.s)||glasR.every(x=>x.L.length===1&&N.some(p=>x.L.includes(p))||(x.n||x.pk)&&(y=>y&&(CH.ids.includes(y.id)||b&&b.par.some(([i])=>i===y.id)))(radGlas(x)));
    if(tydlig){const par=[],oklar=[];glasR.forEach(x=>{const p=radGlas(x);if(p&&inStock(p))par.push([p,radPk(p,x)]);else if(!p)oklar.push(x)});
      const wrap=o.har("ask")&&!o.har("utanask")||!o.har("utanask")&&CH.wrapv>=CH.tur-2;
      if(oklar.length){const x=oklar[0],V1=stockFirst(x.L).slice(0,3),h=par.length?laggI(par,{wrap}):"";CH.ask=x.n||x.en?x.pk?{packs:x.n||1}:{glas:x.n||1}:{};CH.ids=V1.map(p=>p.id);CH.focus=null;CH.hall=CH.ids[0];CH.kop=CH.tur;
        return h+`<p>Vilket av dem?</p>`+valRader(V1,CH.ask)}
      if(par.length){const a=CH.ask,kvar=a?shown.filter(p=>!par.some(([q])=>q===p)):[],h=laggI(par,{wrap});
        if(a&&kvar.length>1&&/^(?:och|samt|plus|även|and) /.test(o.s)){CH.ask=a;CH.ids=kvar.map(p=>p.id);CH.hall=CH.ids[0];return h+`<p style="margin-top:10px">Och vilket av de här vill du ha?</p>`+valRader(kvar,a)}
        return h}}}

  /* 6. Köp av det som pekats ut: "ta båda", "ta två av de första", "i grönt tack" */
  if(lugn&&!pris&&!glasR.length&&!o.fraga&&!o.har("bort")){const x=o.rad.find(y=>y.ref);
    if(x&&x.ref==="bada"&&(o.har("kop")||words<=3)){const G=CH.ask&&shown.length===2?shown:shown.length===2?shown:b&&b.par.length===2&&b.par.every(([i])=>CH.ids.includes(i))?null:namn2();
      if(G&&G.length===2)return laggI(G.map(p=>[p,radPk(p,x)]),{wrap:o.har("ask")})}
    if(x&&x.ref==="ord"&&/första|first/.test(x.ord)&&o.har("kop")&&CH.rel&&(shown.length===1||/^(?:de|dom) /.test(x.ord))&&CH.lista0&&byId[CH.lista0]&&CH.lista0!==shown[0].id){const p=byId[CH.lista0];return laggI([[p,radPk(p,x)]],{wrap:o.har("ask")})}
    if(x&&x.ref==="den"&&fok&&o.har("utanask")&&o.har("kop"))return laggI([[fok,radPk(fok,x)]],{});
    /* Färgen väljer bland glasen som nyss visades */
    if(o.har("farg")&&has&&(CH.ask||o.har("kop"))){const f=fargOrd(t)||(o.tok.find(y=>y[0]==="farg")||[])[1].replace(/^(?:i|in) /,""),G=shown.filter(p=>fargHar(p,f)),y=o.rad[0]||o.svans,c=CH.ask&&(CH.ask.glas||CH.ask.packs)?CH.ask:null;
      if(G.length===1)return laggI([[G[0],y.n||y.pk?radPk(G[0],y):c||radPk(G[0],{})]],{})+fargNot(G[0],f);
      if(G.length>1){CH.ask=y.n||y.pk?y.pk?{packs:y.n||1}:{glas:y.n}:c||{};CH.hall=CH.ids[0];CH.ids=G.map(p=>p.id);return `<p>Vilket av dem?</p>`+valRader(G,CH.ask)}}}

  /* 7. Summan: det som ligger i varukorgen, annars det kunden har bett om */
  if(KOSTF.test(s)&&/kosta|blir|landar|summa|total|cost|price|much/.test(s)&&!N.length&&!/per glas|styck|frakt/.test(t)){const allt=ALLTF.test(s);
    if(CH.put&&nyss&&cart.length&&(allt||!/(?:^| )(?:de|dom|they|these|those)(?= |$)/.test(s)))return korgSvar();
    if(CH.ask&&shown.length>1){CH.hall=CH.ids[0];return FP("Det beror på vilket du väljer:")+valRader(shown,CH.ask)}
    if(allt&&!b&&(CH.vill||[]).length>1)return bordSumma(villB());
    if(allt&&b&&b.par.length>1)return bordSumma(b);
    if(!b&&(CH.vill||[]).length===1&&(allt||fok&&CH.vill[0].id===fok.id)&&(CH.vill[0].packs>1||CH.vill[0].glas>1))return bordSumma(villB());
    if(!b&&allt&&fok&&CH.cnt>1&&!cart.length)return bordSumma({par:[[fok.id]],n:CH.cnt});
    if(CH.tur-(CH.frakt||-9)<2&&!cart.length&&/(?:^| )(?:det|it|that)(?= |$)/.test(s))return serviceAnswer("vad kostar frakten");
    if(!allt&&!b&&has&&CH.cnt>1&&!fok){CH.hall=CH.ids[0];return shown.slice(0,3).map(p=>`<p><b>${esc(p.name)}</b><br><span>${packsFor(p,CH.cnt)} × ${packTxt(p)}</span>, <span>${kr(packsFor(p,CH.cnt)*p.price)}</span></p>`).join("")+`<p class="note">Räknat för ${CH.cnt} personer. Frakten tillkommer.</p>`}
    if(!allt&&!b&&has&&/how much/.test(s)&&!CH.cnt)return prisRader(fok?[fok]:shown)}
  /* "Är det fri frakt då?" räknat på det som är valt */
  if(words<=8&&/fri frakt|frakten? (?:fri|gratis)|free (?:shipping|delivery)|shipping free/.test(t+" "+s)&&/(?:^| )(?:då|nu|det|jag|vi|then|that|now|i)(?= |$)/.test(s)&&!/när|över|gräns|hur mycket|how much/.test(s)){
    const sum=cart.length?cart.reduce((n,l)=>n+l.q*unit(l),0):b?bordL(b).reduce((n,p)=>n+bordQ(b,p)*p.price,0):(CH.vill||[]).reduce((n,x)=>n+(byId[x.id]?villPk(x)*byId[x.id].price:0),0);
    if(sum)return sum>=SHIP.free?FP(`Ja. Glasen kostar ${kr(sum)}, och från ${kr(SHIP.free)} är frakten till paketskåp och ombud fri.`)+VISN:FP(`Nej, inte än. Glasen kostar ${kr(sum)}, och det fattas ${kr(SHIP.free-sum)} till fri frakt.`)+VISN}
  /* "Vad sparar jag om jag bara tar den ena?" */
  if(/(?:sparar|save) .{0,30}(?:bara|en av|ena|only|just|one)/.test(t+" "+s)){const G=CH.put&&CH.put.L.length===2?CH.put.L:namn2();if(G.length===2){const q=p=>CH.put&&CH.put.L.includes(p)?CH.put.Q[CH.put.L.indexOf(p)]:1;
    return G.map((p,i)=>`<p><span>Bara ${esc(p.name)}:</span> <span>${kr(q(p)*p.price)}</span>, <span>${kr(q(G[1-i])*G[1-i].price)} mindre än båda</span>.</p>`).join("")}}

  /* 8. En egenskap hos glasen vi pratar om, utan att kunden säger vilka */
  if(has&&words<=9&&!N.length&&!glasR.length&&!ks.length&&!pris&&!/(?:^| )(?:ni|er|era|butiken|sortimentet|you)(?= |$)/.test(s)){const G=fok&&!/(?:^| )(?:de|dom|dem|they|them|these|those)(?= |$)/.test(s)?[fok]:shown.slice(0,3);
    if(/^(?:(?:vilka|vilken|what|which|any|finns det|finns (?:de|den|dom) i|i|in) ?)*(?:olika |andra |other |different )?(?:färg(?:er|en)?|kulör(?:er)?|colou?rs?)(?: (?:finns|har|kommer|de|den|det|dom|i|kan|man|få|are|there|do|does|they|it|come|in|have|välja|på|då))*$/.test(s)){CH.hall=CH.ids[0];
      return G.map(p=>`<p><b>${esc(p.name)}</b><br><span>${fargLista(p)?`Finns i <span>${esc(fargLista(p))}</span>.`:"Finns i en färg, den på bilden."}</span></p>`).join("")+minis(G,CH.cnt)}
    if(/how (?:much|many cl) (?:do|does|can|will) (?:they|it|these|those|one) (?:hold|fit|take)|what(?:'s| is) the (?:size|volume|capacity)|how big (?:are|is)/.test(s)){CH.hall=CH.ids[0];return G.map(p=>`<p><b>${esc(p.name)}</b><br><span>${cl(p.vol)}, ${cm(p.h)} hög, ${cm(p.d)} bred</span></p>`).join("")+minis(G,CH.cnt)}
    if(/mikro|microwave/.test(t+" "+s)&&/(?:^| )(?:de|dom|dem|den|det|they|them|it|these)(?= |$)/.test(s)){CH.hall=CH.ids[0];return G.map(p=>`<p><b>${esc(p.name)}</b></p>`).join("")+FP("Om det tål ugn eller mikro står inte i produktdatan än, så jag vill inte gissa.")+minis(G,CH.cnt)}}
  /* "Vilken är billigast", "vilken av dem tål diskmaskin", "vilken är bäst till gin och tonic": bland de glas vi just jämförde */
  if(words<=10&&!N.length&&!glasR.length&&/^(?:vilken|vilket|vilka|which)(?: (?:av|of) (?:dem|dom|de|them|de två|the two))?(?: one)? (?:är|tål|klarar|rymmer|kan|passar|funkar|is|are|can|holds|goes|works)(?= )/.test(s)){
    const dem=/(?:av|of) (?:dem|dom|de|them)/.test(s),G=shown.length>1&&(!dem||CH.tur-(CH.jmf||-9)>2)?shown:namn2();
    if(G.length>1){const S1=SKILL.find(x=>x[0].test(t+" "+s));
      if(/disk|dishwasher/.test(t+" "+s)){const J=G.filter(p=>dish(p)===1);if(J.length<G.length&&(shown.length<2||dem))return G.map(p=>`<p><b>${esc(p.name)}</b><br><span>${esc(careTxt(p))}</span></p>`).join("")+minis(J.slice(0,1),CH.cnt)}
      else if(S1&&shown.length<2&&!ks.length){const L=[...G].sort(S1[1]);return L.map(p=>`<p><b>${esc(p.name)}</b><br><span>${S1[2](p)}</span></p>`).join("")+minis(L.slice(0,1),CH.cnt)}
      else if(/bäst|bättre|passar|funkar|best|better|works/.test(s)&&(ks.length===1||drNamnd(t))&&G.length===2){const fo=formTill(t)||[],pg=p=>{const i=fo.indexOf(p.shape),d=ks.length?p.drinks.indexOf(ks[0]):-1;return (i<0?9:i)*10+(d<0?9:d)},L=[...G].sort((x,y)=>pg(x)-pg(y));
        if(pg(L[0])<pg(L[1]))return `<p>Jag hade tagit ${esc(L[0].name)}.</p>`+(L[0].why?`<p>${esc(L[0].why)}</p>`:"")+minis([L[0]],CH.cnt)}}}

  /* 9. Pengarna: billigare för hela bordet, och inom den dryck vi pratar om */
  if(b&&b.keys.length>1&&!b.pk&&words<=9&&!N.length&&!ks.length&&!pris&&/billig|för dyr|lägre pris|cheap|too expensive|less expensive/.test(t+" "+s)){const c=billigtBord(b),nu=bordL(b).reduce((n,p)=>n+bordQ(b,p)*p.price,0);
    if(c&&c.s<nu){CH.bord=c;CH.bordNy=1;return FP("Så här blir det billigare:")+(c.par.length<c.keys.length?FP("Ett av glasen räcker till två av dryckerna. Skölj det emellan."):"")+c.par.map(([i,k])=>`<p class="note" style="margin:10px 0 0">${k.map(x=>`<span>${DWORD[x][0].toUpperCase()+DWORD[x].slice(1)}</span>`).join(" · ")}</p>`+minis([byId[i]],c.n,1)).join("")+`<p style="margin-top:10px">Tillsammans: <b>${kr(c.s)}</b></p><p class="note">Det är ${kr(nu-c.s)} mindre än förut.</p>`}
    return FP("Billigare än så blir det inte med glas till alla dryckerna.")+bordSumma(b)}
  if(CH.keys.length===1&&!ks.length&&!N.length&&!glasR.length&&!CH.gift&&CH.keys[0]!=="karaff"){const k=CH.keys[0],L=poolOf([k]).filter(p=>inStock(p)&&p.cat!=="karaff").sort((x,y)=>x.price-y.price);
    if(pris&&L.length&&!nyFraga(t)&&words<=8&&/under|max|högst|upp till|finns|har ni/.test(t)){const bud=+pris[1].replace(/\s/g,""),kost=p=>CH.cnt?packsFor(p,CH.cnt)*p.price:p.price;
      if(!L.some(p=>kost(p)<=bud))return FP(`Inget glas till den drycken kostar under ${kr(bud)}.`,"Lägst pris har:")+`<p><b>${esc(L[0].name)}</b><br><span>${CH.cnt?packsFor(L[0],CH.cnt)+" × ":""}${packTxt(L[0])}, ${kr(kost(L[0]))}</span></p>`+minis([L[0]],CH.cnt)}
    if(L.length&&words<=6&&/^(?:vad|vilket|vilken|vilka|which|what)(?:'s)? ?(?:är |is |one is )?(?:the )?(?:det |den )?(?:billigast(?:e)?|cheapest)(?: one)?$/.test(s)&&shown.length!==2)return FP("Lägst pris till den drycken har:")+`<p><b>${esc(L[0].name)}</b><br><span>${packTxt(L[0])}, ${kr(L[0].price)}</span></p>`+minis([L[0]],CH.cnt)}
  /* En dryck till vid samma bord: "och vatten" */
  if(CH.cnt&&CH.keys.length&&CH.nyss&&!N.length&&!glasR.length&&!pris&&ks.length===1&&!CH.keys.includes(ks[0])&&!(b&&b.keys.includes(ks[0]))&&!(CH.put&&nyss)&&words<=4&&/^(?:och|plus|samt|and) (?:lite )?[a-zåäö]+(?: (?:vin|wine|också|såklart|förstås))?$/.test(s0))return bordOm([...(b?b.keys:CH.keys),ks[0]],CH.cnt);
  /* Färg: "inte grönt" */
  {const m=s0.match(/(?:^| )(?:inte|ej|not|utom|förutom|except)(?: i| in)? (gröna?|grönt|green|blåa?|blått|blue|bärnsten|amber|rök|smoke|röda?|rött|red|rosa|pink)(?= |$)/),f=m&&{green:"grön",blue:"blå",amber:"bärnsten",smoke:"rök",red:"röd",pink:"rosa"}[m[1]]||m&&m[1].replace(/^grön.*/,"grön").replace(/^blå.*/,"blå").replace(/^rö[dt].*/,"röd");
    if(f&&words<=6&&!N.length){const F=stockFirst(P.filter(p=>p.props.includes("fargat")&&fargLista(p).split(/, | och /).some(x=>x&&!x.toLowerCase().includes(f)))).slice(0,3);
      if(F.length){CH.glad=1;return FP("De här finns i andra färger:")+F.map(p=>`<p><b>${esc(p.name)}</b><br><span>Finns i <span>${esc(listJoin(fargLista(p).split(/, | och /).filter(x=>x&&!x.toLowerCase().includes(f))))}</span>.</span></p>`).join("")+minis(F,CH.cnt)}}}
  if((CH.glad||CH.farg)&&has&&words<=5&&ks.length===1&&!N.length&&/^(?:finns (?:det|de|dom)|har ni|är (?:det|de)|något|nåt|any|do you have)(?: (?:något|nåt|några|any|någon))?(?: (?:till|for|för)) /.test(s)&&!poolOf(ks).some(p=>p.props.includes("fargat")&&(!CH.farg||fargHar(p,CH.farg)))){const L=poolOf(ks).filter(p=>p.cat!=="karaff"&&inStock(p)).slice(0,2);if(L.length)return FP("Till den drycken har jag inget i färg. Det här finns:")+minis(L,CH.cnt)}
  /* "Okej, grön då" när vi pratar om ett enda glas */
  if(fok&&has&&o.har("farg")&&lugn&&!o.har("kop")&&!o.har("bort")&&!glasR.length&&words<=5&&!o.fraga&&fargLista(fok)){const f=fargOrd(t);if(f&&fargHar(fok,f)){CH.hall=CH.ids[0];return FP("Ja, det finns i den färgen.")+fargNot(fok,f)+minis([fok],CH.cnt)}}

  /* 10. Korta följdfrågor efter ett besked */
  /* "Vad kostar nora", "och näsa": samma fråga om nästa glas */
  if(CH.fakta&&N.length===1&&words<=5&&/^(?:och|men|and|what about|how about|hur är det med|vad sägs om|då)(?= )/.test(s0)&&!o.har("tal")&&!o.har("kop")){const f=factOf(CH.fakta);if(f)return `<p><b>${esc(N[0].name)}</b><br><span>${esc(f(N[0]))}</span></p>`+minis([N[0]],CH.cnt)}
  /* "Det var ett kupa bourgogne" när något har gått sönder hemma */
  if(CH.tema!=="trasig"&&CH.tur-(CH.sond||-9)<3&&words<=7&&(N.length===1||glasR.length===1&&glasR[0].L.length===1)&&/^(?:(?:det|den) (?:var|är|heter)|it (?:was|is)|(?:ett|en|a|one of) )/.test(s)){const p=N[0]||glasR[0].L[0];
    return FP(p.pack>1?`${esc(p.name)} säljs i ${p.pack}-pack och kostar ${kr(p.price)}. Ett ensamt glas går inte att köpa.`:`${esc(p.name)} kostar ${kr(p.price)}.`)+minis([p])+`<p class="note">Kom glaset trasigt i paketet har du rätt att reklamera enligt lag.</p>`}
  if(/(?:gäster\S*|guests?|people) .{0,24}(?:köpa?|ge|buy|give|get) .{0,24}(?:oss|us|glasen|them|istället|instead|till oss)/.test(t+" "+s)&&!/hur|när|how/.test(s))return FP("Ja. Med Bröllopslistan önskar ni er glas och delar en länk. Gästerna ser vad som är kvar och markerar det de har köpt.")+lnk("brollop/","Öppna Bröllopslistan");
  if(words<=7&&/^(?:hur vet (?:jag|man|ni) (?:det|säkert|det säkert)|hur (?:får|kan) (?:jag|man) (?:reda på|veta|ta reda på) (?:det|säkert)|är (?:ni|du) säk(?:er|ra)(?: på det)?|how (?:do|can) (?:i|you) (?:know|tell|find out)(?: that| for sure)?)$/.test(s)&&CH.bly)return FP("Fråga oss, så frågar vi tillverkaren. Tills vi har ett svar säger vi inte att glasen är blyfria.","Vill du vara på den säkra sidan väljer du ett glas som inte är av kristall.")+minis(ejKristall().slice(0,3))+lnk("om/","Kontakta oss");
  if(words<=9&&/(?:utan|inte (?:är )?(?:av|i|gjord\S* av)|ej|not|without|non)[ -](?:av |made of )?(?:kristall|crystal)|kristallfri/.test(t+" "+s)&&!N.length){const L=(ks.length?poolOf(ks):P).filter(p=>!/kristall/i.test(p.mat)&&inStock(p)&&p.cat!=="karaff").sort((x,y)=>y.pop-x.pop);if(L.length)return FP("De här är inte av kristall:")+L.slice(0,6).map(p=>`<p><b>${esc(p.name)}</b><br><span>${esc(p.mat)}</span></p>`).join("")+minis(L.slice(0,3),CH.cnt)}
  if(/räcker .{0,12}(?:ett|samma|1) glas(?: (?:var|vardera|per person|per pers|var och en|till var och en))|(?:is|will) one glass (?:each|per person) (?:enough|do)|one glass each enough/.test(t+" "+s))return FP("Ja, ett vinglas per person räcker. Skölj det med lite vatten mellan vinerna.","Vill ni jämföra två viner sida vid sida behöver var och en två glas.")+(CH.ids.length?(CH.hall=CH.ids[0],minis(shown.slice(0,2),CH.cnt)):"");
  return ""}
/* "Strunta i kaffe, visa något till drinkar": det första gäller inte längre */
function utanStrunt(raw){const m=String(raw).match(/^(?:(?:ok|okej|nej|nä|äh|men)[, ]+)*(?:strunta i|skippa|glöm|hoppa över|inte|forget|skip|never mind)\s+([^,.]{2,30})[,.]+\s*(?:och |visa |men )?(.{6,})$/i);
  return m&&drinkKeys(svQuery(m[1])).length&&drinkKeys(svQuery(m[2])).length?m[2]:raw}
const ejKristall=()=>stockFirst(P.filter(p=>!/kristall/i.test(p.mat)&&p.cat!=="karaff")).sort((a,b)=>b.pop-a.pop);
/* Vad varje val skulle kosta, med antalet kunden har sagt */
const valRader=(L,c)=>c.packs?L.map(p=>prodMini(p,Math.min(QMAX,c.packs)).replace("</small>",` · <span>${c.packs} × ${packTxt(p)}</span>, <span>${kr(c.packs*p.price)} totalt</span></small>`)).join(""):minis(L,c.glas||CH.cnt);
const prisRader=L=>{CH.hall=CH.ids[0];return L.slice(0,4).map(p=>`<p><b>${esc(p.name)}</b><br><span>${packTxt(p)}, ${kr(p.price)}</span></p>`).join("")+minis(L.slice(0,4),CH.cnt)};
const fargNot=(p,f)=>fargLista(p)?`<p class="note">Färgen går inte att välja i varukorgen än. Skriv den till oss när du har beställt.</p>`:"";
/* Det som ska kommas ihåg till nästa replik. ids är glasen som visades, h svaret */
function tradMinns(t,raw,h,ids,N){const s0=renT(String(raw).toLowerCase()),n=antalI(t)||countIn(t),o=ordna(raw),en=ids.length===1?ids[0]:null,
    /* En fråga om ett enda glas ("vilken är bäst till espresso") har ett svar: det första */
    ett=!en&&ids.length>1&&!CH.ask&&/^(?:och |men |okej |ok |så )?(?:vad|vilken|vilket|which|what)(?= ).*(?:^|\s)(?:bäst|best)(?= |$)/.test(s0)?ids[0]:null;
  if(ett&&!CH.focus)CH.focus=ett;
  const f=N.length===1?N[0].id:en||ett;
  (N.length>1?N.map(p=>p.id):f?[f]:[]).forEach(i=>{CH.namn=[...(CH.namn||[]).filter(x=>x[0]!==i),[i,CH.tur]].slice(-5)});
  /* "Finns det större?" ger en ny lista, men "de första" är fortfarande glasen före den */
  const rel=/större|mindre|billigare|dyrare|högre|lägre|finare|lyxigare|bigger|larger|smaller|cheaper|taller/.test(t+" "+s0);
  if(ids.length){if(!rel)CH.lista0=ids[0];CH.rel=rel?1:0}
  /* Önskelistan i samtalet. "och" lägger till, ett ensamt antal gäller det senaste, och ett nytt ärende börjar om */
  const forts=/^(?:och|samt|plus|även|and|also)(?= )/.test(s0)||/(?:^| )(?:också|too|as well)$/.test(s0),pk=o.rad.concat(o.svans).some(x=>x.pk&&x.n),x={id:f};
  if(pk)x.packs=(o.rad.concat(o.svans).find(y=>y.pk&&y.n)||{}).n;else if(n)x.glas=n;
  if(CH.put&&CH.put===CH.putSist){if(CH.kop!==CH.tur)CH.vill=forts&&f?[...(CH.vill||[]),x]:f?[x]:CH.vill||[]}
  else if(f&&(!CH.vill||!CH.vill.some(y=>y.id===f)))CH.vill=forts?[...(CH.vill||[]),x]:[x];
  else if(CH.vill&&CH.vill.length&&(n||pk)){const l=CH.vill.find(y=>y.id===f)||CH.vill[CH.vill.length-1];delete l.packs;delete l.glas;if(pk)l.packs=x.packs;else l.glas=n}
  else if(!f&&ids.length)CH.vill=[];
  CH.putSist=CH.put;
  if(/(?:slå in|slår ni in|inslag|presentinslag|gift ?wrap|wrap (?:it|them))/.test(t+" "+s0))CH.wrapv=CH.tur;
  CH.bly=/bly|lead/.test(t+" "+s0)||CH.bly&&CH.tur-CH.bly<3?CH.tur:0;
  if(CH.ask||CH.putNy||/Varukorgen är tom|varukorgen/.test(h)&&/borttag|ligger/.test(h))CH.kop=CH.tur;
  if(/skillnad|skiljer|jämför|difference|compare/.test(t+" "+s0))CH.jmf=CH.tur;
  if(/frakt|leverans|levere|hinner|fram till|shipping|deliver/.test(t+" "+s0))CH.frakt=CH.tur;
  if(/sönder|krossa|tappa[td]|sprack|sprucki|broke|broken|smashed|dropped/.test(t+" "+s0)){CH.sond=CH.tur;const x=o.rad.find(y=>y.L&&y.L.length===1);CH.sondId=N.length===1?N[0].id:x?x.L[0].id:""}
  CH.fakta=N.length&&factOf(t)?t:N.length&&CH.fakta&&/^(?:och|men|and|what about|how about)/.test(s0)?CH.fakta:null;
  CH.glad=/färg|colou?r/.test(t+" "+s0)?1:ids.length&&!CH.farg&&!/färg/.test(h)?0:CH.glad}
