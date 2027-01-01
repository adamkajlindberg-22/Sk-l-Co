
/* ---------- Samtalet med glassommelieren (reserven utan AI) ----------
   answer() svarar på en fråga i taget. talk() minns vad som nyss sades, så att "något billigare?", "tål den diskmaskin?"
   och "lägg den första i varukorgen" fungerar. Allt som sägs om ett glas kommer ur P. */
const CH0=()=>({ids:[],focus:null,keys:[],cnt:0,b:0,gift:false,seen:[],ask:null,dr:null,nyss:false,allt:false,pk:null,put:null,disk:null,bord:null,val:[],sup:0,rym:0,tomd:null,namn:[],vill:[],listor:[],visad:-99,vant:null,set:null,setTur:-99,hemma:null,tur:0,kop:-99,jmf:-99,wrapv:-99,lista0:null});
let CH=CH0();
/* Antalet i en följdfråga: "för åtta", "till tolv". Hela meningen, så att "till åtta" om klockan inte räknas mitt i en fråga */
const antalSist=t=>{const m=t.match(new RegExp("(?:duk|middag|fest|lunch|kalas|vinkväll|bjud|bord|dinner|supper|party)[a-zåäö]* (?:för|till|åt|på|for) (\\d{1,3}|"+Object.keys(NUMSV).join("|")+")(?![a-zåäö\\d]| ?(?:kr|cl|grader|minuter|dagar)|[.:]\\d)"))||t.match(new RegExp("^(?:(?:jag|vi|i|we) )?(?:behöver|need|vill ha|want|ska ha) (\\d{1,3}|"+Object.keys(NUMSV).join("|")+")(?: st| stycken)?[.!? ]*$"))||t.match(new RegExp("^(?:(?:och|men|då|det är|vi är|vi blir) )?(?:för|till|åt) (\\d{1,3}|"+Object.keys(NUMSV).join("|")+")(?: st| stycken| barn)?[.!? ]*$"))||t.match(new RegExp("^(?:(?:det är|vi är|det blir) )?(\\d{1,3}|"+Object.keys(NUMSV).join("|")+") barn[.!? ]*$"))
  /* "Dessertskålar till 6", "duka för sex": talet sist i en mening om glas, mat eller ett bord. Inte klockan, grader eller centiliter */
  ||(/glas|kopp|skål|flöjt|karaff|duk(?:a|ar|ning)|middag|lunch|fest|bord|vin(?![a-zåäö]*gård)|bubbel|champagne|öl(?![a-zåäö])|kaffe|drink/.test(t)?t.match(new RegExp("(?:^|[^a-zåäö])(?:för|till|åt) (\\d{1,3}|"+Object.keys(NUMSV).join("|")+")(?: st| stycken| pers| personer)?[.!? ]*$")):null);return m?+m[1]||NUMSV[m[1]]:0},
  antalI=t=>guestsIn(t)||antalSist(t);
/* Glas som nämns med sin sort, bland dem som nyss visades: "jag tar provglaset", "tål flöjten diskmaskin" */
const sortNamn=(t,L)=>L.filter(p=>[p.name.split(" ").pop(),SHNAME[p.shape]||""].map(x=>x.toLowerCase()).filter(x=>x.length>3).some(x=>new RegExp("(?:^|[^a-zåäöé])"+x.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"(?:et|en|n|t|erna|arna)?(?![a-zåäöé])").test(t)));
/* Orden som kan stå kring ett nytt antal eller en ny budget. Finns det fler ord är det en ny fråga, inte en följdfråga */
const FYLL=/^(?:förpackning(?:ar)?|paket|räcker|räcka|då|också|och|men|så|då|sen|jag|vi|har|är|blir|vill|ska|skulle|behöver|får|kan|max\w*|högst|under|över|upp|till|för|åt|runt|omkring|cirka|ca|kanske|typ|ungefär|bara|helst|gärna|eller|mindre|mer|än|kr|kronor|sek|st|stycken|styck|personer|pers|person|gäster|gäst|vuxna|kuvert|vänner|kompisar|barn|glas|glasen|om|man|det|den|de|dom|dem|som|ska|tål|tåla|diskmaskin\w*|färg\w*|munblåst\w*|tunna|budget\w*|pris\w*|kosta\w*|per|totalt|allt|alla|varje|i|på|med|en|ett|av|nej|ja|ok|okej|nog|nu|istället|stället|också|minst|nåt|något|nån|någon|några|finns|ni|visa|lägga|spendera|vara|måste|tack|for|the|a|an|of|and|we|are|i|need|have|about|around|maybe|up|to|them|that|is|it|be|in|with|my|our|please|only|just|at|most|less|than|more|dishwasher|safe|each|total|dollars|\d+|)$/;
const nyFraga=t=>t.toLowerCase().split(/[^a-zåäöé0-9]+/).some(w=>!FYLL.test(w)&&!(w in NUMSV));
const TW=(src)=>new RegExp("(?:^|[^a-zåäöé])(?:"+src+")"+Z);
/* Dryckerna i en mening, rött och vitt var för sig */
function drinkKeys(t){const ks=[];t=t.replace(/i lager/g," ");
  if(V(REDW).test(t))ks.push("rott");if(V(WHITEW).test(t))ks.push("vitt");
  VOCAB.forEach(([k,v,r])=>{if(k!=="drink"||ks.includes(v)||!r.test(t))return;if(v==="vin"&&(ks.includes("rott")||ks.includes("vitt")))return;ks.push(v)});
  return ks}
const DWORD={rott:"rött vin",vitt:"vitt vin",vin:"vin",champagne:"bubbel",whisky:"whisky",cocktail:"cocktail",ol:"öl",vatten:"vatten",kaffe:"kaffe",te:"te",dessert:"dessert",karaff:"karaff"};
const poolOf=ks=>{const L=P.filter(p=>ks.length?ks.some(k=>p.drinks.includes(k)||p.cat===k||((k==="rott"||k==="vitt")&&p.cat==="vin")):p.cat!=="karaff"),
  rk=p=>Math.min(9,...ks.map(k=>{const i=p.drinks.indexOf(k);return i<0?(p.cat===k?0:9):i}));
  return stockFirst(L.sort((a,b)=>rk(a)-rk(b)||(a.cat!==(ks[0]||""))-(b.cat!==(ks[0]||""))||b.pop-a.pop))};
/* En karaff räcker till sex, som i Dukningsstudion. Glasen räknas ett per person */
const packsFor=(p,n)=>Math.max(1,Math.ceil((n?p.cat==="karaff"?n/6:n:p.pack)/p.pack));
const minis=(L,n,tyst)=>L.map(p=>prodMini(p,n?Math.min(QMAX,packsFor(p,n)):0).replace("</small>",(n?` · <span>${packsFor(p,n)} × ${packTxt(p)}</span>, <span>${kr(packsFor(p,n)*p.price)} totalt</span>`:"")+"</small>")).join("")+(tyst?"":overTak(L,n));
const btnCart=`<p style="margin-top:8px"><button class="small-btn" data-chcart>Öppna varukorgen</button></p>`;
/* Vilket glas menar kunden? L är glasen, sure säger om det är klart vilket */
function refOf(t,raw){
  const N=namedIn(t,raw);if(N.length)return {L:N,sure:true};
  const ids=CH.ids.map(i=>byId[i]).filter(Boolean);if(!ids.length)return null;
  const fl=t.match(/(?:de|dom) (två|2|tre|3) första|(?:de|dom) första (två|2|tre|3)(?![a-zåäö\d])/);if(fl)return {L:ids.slice(0,/två|2/.test(fl[0])?2:3),sure:true,all:true};
  const so=sortNamn(t,ids);if(so.length)return {L:so,sure:so.length===1};
  const ord=[["första|nummer (?:ett|1)|nr 1|ettan|översta",0],["(?:den|det) andra|nummer (?:två|2)|nr 2|tvåan|mittersta",1],["tredje|nummer (?:tre|3)|nr 3|trean",2]].find(([r])=>TW(r).test(t));
  if(ord&&ids[ord[1]])return {L:[ids[ord[1]]],sure:true};
  if(/^andra[.!?]*$/.test(t)&&ids[1])return {L:[ids[1]],sure:true};
  if(TW("sista|nedersta").test(t))return {L:[ids[ids.length-1]],sure:true};
  if(/billigaste/.test(t))return {L:[[...ids].sort((a,b)=>per(a)-per(b))[0]],sure:true};
  if(/dyraste/.test(t))return {L:[[...ids].sort((a,b)=>per(b)-per(a))[0]],sure:true};
  if(TW("av varje|av vardera|båda|bägge|alla|allihop|allihopa|allt|alltihop|alla tre").test(t))return {L:ids,sure:true,all:true};
  if(TW("den|det|de|dem|dom|denna|detta|dessa|glaset|glasen|sådana|sådant").test(t)){
    if(CH.focus&&byId[CH.focus]&&!TW("dem|dom|dessa|glasen|de").test(t))return {L:[byId[CH.focus]],sure:true};
    /* Ett glas till varje dryck, eller flera sorter i samma önskan: då är "dem" alla */
    return CH.allt?{L:ids,sure:true,all:true}:{L:ids,sure:ids.length===1}}
  return null}
/* Antal glas eller förpackningar i ett köp: "sex av dem", "två förpackningar" */
function buyCount(t){const num="(\\d{1,2}|"+Object.keys(NUMSV).join("|")+")",v=m=>m?(+m[1]||NUMSV[m[1]]||0):0;
  const pk=v(t.match(new RegExp("(?:^|[^a-zåäö\\d])"+num+"\\s*(?:förpackning|paket|kartong|ask)")));if(pk)return {packs:pk};
  const g=countIn(t)||v(t.match(new RegExp("(?:^|[^a-zåäö\\d])"+num+"\\s*(?:st"+Z+"|stycken|av )")))||v(t.match(new RegExp("(?:ta|tar|köp|köper|vill ha)\\s+"+num+"(?:$|[^a-zåäö\\d])")));return {glas:g}}
function putCart(L,c){
  const ok=[],no=[],per1=p=>c.per&&c.per[p.id]||c;
  /* "Med presentinslagning" följer med. Gravyren behöver en text och väljs på glasets sida */
  const wrap=!!c.wrap&&ADDP.wrap!==null;
  /* Det som verkligen lades i, så att ångra tar bort lika mycket och inget mer */
  const iK=p=>cart.filter(l=>l.id===p.id).reduce((n,l)=>n+l.q,0);
  L.forEach(p=>{const a=per1(p),q=Math.min(QMAX,a.packs||(!a.glas&&CH.pk&&CH.pk[p.id]||packsFor(p,a.glas||CH.cnt||0))),f=iK(p);if(!inStock(p)||addCart(p.id,q,true,{wrap})===false)no.push(p);else ok.push([p,iK(p)-f||q])});
  CH.ask=null;CH.tomd=null;CH.putGam=0;CH.kop=CH.tur;CH.put=ok.length?{L:ok.map(x=>x[0]),Q:ok.map(x=>x[1]),c,wrap}:null;if(ok.length===1)CH.focus=ok[0][0].id;
  return (ok.length?`<p>Klart. Det här ligger i varukorgen:</p>`+ok.map(([p,q])=>`<p><b>${esc(p.name)}</b><br><span>${q} × ${packTxt(p)}</span>, <span>${kr(q*(p.price+(wrap?ADDP.wrap:0)))}</span>${wrap?`<br><span>Med presentinslagning och kort</span>`:""}</p>`).join(""):"")+(ok.length&&c.wrap&&!wrap?`<p>Presentinslagning finns inte just nu.</p>`:"")+(ok.length&&c.grav?`<p>Gravyren skriver du på glasets sida, för de glas där det går.</p>`:"")+
    no.map(p=>inStock(p)?`<p>Högst ${QMAX} av samma vara. Hör av dig om du behöver fler.</p>`:`<p>${esc(p.name)} är slut just nu.</p>`).join("")+(ok.some(([p,q])=>(per1(p).packs||(!per1(p).glas&&CH.pk&&CH.pk[p.id])||packsFor(p,per1(p).glas||CH.cnt||0))>q)?`<p class="note">I varukorgen går det att lägga högst ${QMAX} förpackningar av samma glas. Behöver du fler hör du av dig till oss.</p>`:"")+(ok.length?btnCart:"")}
/* Det som står i produktdatan om ett eller flera glas */
function factOf(t){
  if(/diska|diskmaskin|handdisk|(?:i|klarar|tål) (?:disk)?maskin|tål disk/.test(t))return p=>careTxt(p);
  if(/i lager|finns (?:den|det|de) (?:kvar|inne|hemma)|är (?:den|det|de) slut/.test(t))return p=>inStock(p)?"Finns i lager.":"Slut just nu.";
  if(/hur många .*(?:förpackningen|paketet|ingår)|i förpackningen/.test(t))return p=>`${packTxt(p)}, ${kr(p.price)}`;
  if(/hur (?:hög|höga|högt|stor|stora|stort|bred|breda|brett)|mått|rymmer|volym|hur mycket (?:går|får) .*(?:i|plats)/.test(t))return p=>`${cl(p.vol)}, ${cm(p.h)} hög, ${cm(p.d)} bred`;
  if(/kosta|pris/.test(t))return p=>`${packTxt(p)}, ${kr(p.price)}`;
  if(/material|gjord(?:a|t)? av|kristall|munblås/.test(t)&&!/farlig|giftig|skadlig|(?:^|\s)bly/.test(t))return p=>p.mat;
  if(/passar (?:den|det|de) till|vad (?:kan|ska) (?:man|jag) .*(?:dricka|ha)|till vad|använd/.test(t))return p=>"Passar till: "+drinkList(p).join(", ")+".";
  return null}
/* En dryck i taget, ett glas till varje: "rött, öl och whisky för sex personer" */
function manyDrinks(t,ks){
  const n=antalI(t)||countIn(t)||CH.cnt||0,b=priceIn(t),bud=b?+b[1].replace(/\s/g,""):0,cost=p=>packsFor(p,n)*p.price;
  const choose=cheap=>{const m=new Map();ks.forEach(k=>{let L=poolOf([k]).filter(p=>inStock(p)&&(k==="karaff"||p.cat!=="karaff"));if(!L.length)return;if(k==="champagne")L.sort((a,b)=>(b.shape==="flojt")-(a.shape==="flojt"));const top=L.filter(p=>p.drinks[0]===k||p.cat===k);if(cheap)L=[...(top.length?top:L)].sort((a,b)=>cost(a)-cost(b));const p=L[0];m.set(p,[...(m.get(p)||[]),k])});return m};
  const sum=m=>[...m.keys()].reduce((s,p)=>s+cost(p),0);
  let m=choose(false);if(bud&&sum(m)>bud){const c=choose(true);if(sum(c)<sum(m))m=c}
  if(m.size<2&&ks.length<2)return "";
  const tot=sum(m);CH.bord={keys:ks.slice(),n,par:[...m].map(([p,k])=>[p.id,k])};
  return `<p>${n?`Ett glas till varje dryck, för ${n} personer:`:"Ett glas till varje dryck:"}</p>`+[...m].map(([p,k])=>`<p class="note" style="margin:10px 0 0">${k.map(x=>`<span>${DWORD[x][0].toUpperCase()+DWORD[x].slice(1)}</span>`).join(" · ")}</p>`+minis([p],n,1)).join("")+overTak([...m.keys()],n)+
    `<p style="margin-top:10px">Tillsammans: <b>${kr(tot)}</b></p>`+(bud&&tot>bud?`<p class="note">Det är ${kr(tot-bud)} över budgeten. Ta bort en dryck, eller välj ett glas som räcker till flera.</p>`:"")+lnk("glasguiden/","Finslipa i Glasguiden")}
/* Frågan byggd på det som redan är sagt */
const compose=(ks,o={})=>["glas till "+ks.map(k=>DWORD[k]).join(" och "),o.cnt?"till "+o.cnt+" gäster":"",o.gift?"present":"",o.b?"under "+o.b+" kr":"",o.extra||""].join(" ").trim();
const MOREPK=()=>new RegExp("^(?:\\d{1,2}|"+Object.keys(NUMSV).join("|")+") (?:förpackningar|förpackning|paket) (?:till|av)(?![a-zåäö])");
function followUp(t,raw){
  const words=t.split(/\s+/).length,short=words<=9,ks=drinkKeys(t),has=CH.ids.length>0,shown=CH.ids.map(i=>byId[i]).filter(Boolean);
  if(/exempel(?:glas|produkt)|riktiga glas/.test(t))return null;
  if(/^(?:hej ?då|hejdå|adjö|vi ses|ha det|bye|goodbye)/.test(t))return `<p>Hej då! Skål och välkommen tillbaka.</p>`;
  if(!ks.length&&/klockan|väder|(?:^|\s)dikt|(?:^|\s)vers|vits(?:ar)?(?![a-zåäö])|skämt|politik|fotboll|läxa|horoskop/.test(t))return `<p>Det kan jag inte svara på. Jag kan glas, dryck, dukning och butiken.</p>`;
  if(/du är (?:dum|dålig|värdelös|korkad)|(?:fel|dåligt|konstigt) svar|du förstår inte|det var inte det jag/.test(t))return `<p>Förlåt, det blev inte bra. Skriv drycken, antalet glas och ungefär vad det får kosta, så försöker jag igen.</p>`;
  /* Svar på "Vilket av dem?" */
  /* Direkt efter ett köp i chatten: "ångra", "nej, bara sex", "vad blir det totalt" och "ta bort ett paket" gäller varukorgen */
  if(CH.put&&!ks.length){const u=CH.put,Q=u.L.map(p=>cart.find(l=>l.id===p.id)).filter(Boolean),nytt=t.match(new RegExp("(?:^|[^a-zåäö\\d])(?:bara|hellre|i stället|istället|ska vara|menade|det räcker med)(?: med)? (\\d{1,2}|"+Object.keys(NUMSV).join("|")+")(?![a-zåäö\\d])"))||t.match(new RegExp("^(?:nej|nä|nää|oj|vänta|förlåt|äh)[, ]+(?:.{0,12} )?(\\d{1,2}|"+Object.keys(NUMSV).join("|")+")(?: st| stycken| glas| paket| förpackningar)?[.! ]*$"));
    if(/^(?:nej,? |nä,? |oj,? )?(?:ångra(?: det| köpet)?|ta bort (?:det|den|dem|dom)(?: igen)?(?: (?:från|ur) (?:varu)?korgen)?(?: tack| please)?|strunta i (?:det|den))[.! ]*$/.test(t)&&Q.length){CH.put=null;putBort(u);saveCart();renderCart();return `<p>Klart, det är borttaget igen.</p>`+(cart.length?btnCart:`<p>Varukorgen är tom.</p>`)}
    if(nytt&&Q.length&&words<=8){const n=+nytt[1]||NUMSV[nytt[1]],pk=/paket|förpackning/.test(t)||!/glas|st(?![a-z])|stycken/.test(t)&&u.c.packs&&!u.c.glas;putBort(u);return putCart(u.L,{...u.c,per:null,glas:pk?0:n,packs:pk?n:0})}
    if(/(?:ta bort|minska med) (?:ett|en|1) (?:paket|förpackning)/.test(t)&&Q.length===1){const l=Q[0];if(l.q>1){l.q--;saveCart();renderCart();return `<p>Klart. Det här ligger i varukorgen:</p><p><b>${esc(byId[l.id].name)}</b><br><span>${l.q} × ${packTxt(byId[l.id])}</span></p>`+btnCart}}
    if(/(?:kostar|blir|kosta|är) (?:det|allt|summan|varukorgen)|totalt|summa/.test(t)&&words<=8&&cart.length&&!/frakt|per glas|styck/.test(t)){const s=cart.reduce((n,l)=>n+l.q*unit(l),0);
      return `<p>I varukorgen ligger glas för <b>${kr(s)}</b>.</p><p class="note">${s>=SHIP.free?"Frakten till paketskåp och ombud är fri.":"Frakten tillkommer."}</p>`+btnCart}}
  if(CH.ask&&!/^(?:vad|hur|när|varför|what|how|when|why)(?= )/.test(t)){const a=CH.ask,r=refOf(t,raw)||(/^(?:ja|japp|gärna|båda)/.test(t)&&shown.length===1?{L:shown,sure:true}:null);
    if(/^(?:nej|inget|ingen|avbryt|strunta)/.test(t)){CH.ask=null;return `<p>Då låter vi bli. Berätta om du vill se något annat.</p>`}
    CH.ask=null;if(r&&r.sure)return putCart(r.L,{...a,...Object.fromEntries(Object.entries(buyCount(t)).filter(x=>x[1]))})}
  /* Köp */
  const med={...buyCount(t),wrap:/inslag|slå in|inslaget|inslagna/.test(t),grav:/grav(?:yr|er)/.test(t)};
  if(!/inte|hur |kan man|går det|vad |lista|favorit|skåp|\?$/.test(t)){
    const put=TW("lägg|lägga|släng").test(t)&&(/korg|(?:den|det|dem|dom|båda|alla|allt|första|andra|tredje|sista)/.test(t)||!!med.packs||!!med.glas),buy=/^(?:(?:ja|jo|ok|okej|perfekt|bra|toppen|då|gärna)[, ]+)*(?:(?:jag|vi) (?:tar|köper|beställer|vill (?:köpa|beställa))|ta|köp|beställ)(?![a-zåäö])|^tar (?:den|det|de|dem|dom|båda|\d|två|tre|fyra|sex)(?![a-zåäö])/.test(t)&&!/(?:^|\s)ta (?:bort|hand|fram|reda|med)/.test(t)||MOREPK().test(t);
    if(put||buy){const fel=ks.length&&!namedIn(t,raw).length&&!shown.some(p=>ks.some(k=>p.drinks.includes(k)||p.cat===k)),r=fel?null:refOf(t,raw)||(has&&(buyCount(t).glas||buyCount(t).packs||put)?{L:shown,sure:shown.length===1}:null);
      if(r&&r.sure)return putCart(r.L,med);
      if(r){CH.ask=med;return `<p>Vilket av dem?</p>`+minis(r.L)}
      if(put)return `<p>Vilket glas vill du lägga i varukorgen? Skriv namnet, eller berätta vad du ska dricka.</p>`}}
  if(TW("ta bort|plocka bort|släng ut").test(t)&&/korg|den|det|dem|dom|allt|paket|förpackning/.test(t)){const r=refOf(t,raw),L=r?r.L.filter(p=>cart.some(l=>l.id===p.id)):[];
    if(r&&r.sure&&L.length){L.forEach(p=>{const q=cart.filter(l=>l.id===p.id).reduce((n,l)=>n+l.q,0);track("remove_from_cart",{items:[itemOf(p,q)]});cart=cart.filter(l=>l.id!==p.id)});CH.put=null;saveCart();renderCart();return `<p>Klart. Det här är borttaget ur varukorgen:</p>`+L.map(p=>`<p><b>${esc(p.name)}</b></p>`).join("")+(cart.length?btnCart:"")}
    return cart.length?`<p>Du ändrar antal och tar bort glas i varukorgen.</p>`+btnCart:`<p>Varukorgen är tom.</p>`}
  /* "Och till bubbel?": glasen till den drycken, inte en guide */
  if(has&&words<=5&&/^(?:och|men|samt|även) (?:(?:något|ett|glas) )*(?:till|för|med) /.test(t)&&ks.length===1&&!drNamnd(t)&&!namedIn(t,raw).length&&!priceIn(t)&&!antalI(t)&&!/varför|hur /.test(t))return answer(compose(ks,{cnt:CH.cnt}));
  /* Ny dryck i samma samtal: antalet gäster följer med */
  if(short&&/^(?:och|men|samt|även|sen|sedan|plus|då|fast|eller|hellre|vi (?:ska|dricker|vill|tänkte))(?![a-zåäö])/.test(t)&&ks.length&&CH.cnt&&!namedIn(t,raw).length&&!priceIn(t)&&!guestsIn(t)&&!countIn(t)&&!/varför|hur |vad är|skillnad|\?/.test(t))return ks.length>1?manyDrinks(CH.cnt+" gäster",ks):answer(compose(ks,{cnt:CH.cnt}));
  /* Ett recept nyss: "vilket glas ska jag ha?" och "för sex personer" gäller den drinken */
  const dr=CH.dr&&drOf(CH.dr),ant=antalI(t),ny=!ks.length&&!drNamnd(t)&&!namedIn(t,raw).length;
  if(dr&&ny&&short&&(ant&&!nyFraga(t.replace(/hur många|behöver|do i need/g," "))||/^(?:(?:och|men|så|då) )?(?:vilket|vilka) glas(?: ska| skulle| bör| behöver| passar(?: bäst)?| tar| använder| har)?(?: (?:jag|vi|man))?(?: (?:ha|ta|välja|köpa|använda))?(?: (?:till|i|för) (?:den|det))?[?!. ]*$/.test(t))){
    const p=drGlas(dr,true),n=Math.min(24,ant);
    if(p)return `<p><b>${esc(dr.n)}</b></p>`+(ant?`<p>Så här många glas behövs till ${ant} personer:</p>`+minis([p],ant):`<p>Det här glaset passar bäst:</p>`+prodMini(p)+(p.why?`<p>${esc(p.why)}</p>`:""))+lnk(`drinkar/${dr.id}/${ant?"?antal="+n:""}`,ant?"Räkna om receptet":"Se receptet i Drinkboken")}
  /* "12 barn": tåliga glas utan fot, räknade för så många */
  if(words<=4&&/ barn[.!? ]*$/.test(t)&&antalI(t))return answer(compose(["vatten"],{cnt:antalI(t)}));
  /* Presenten eller budgeten kom först, drycken sedan: "de älskar rött vin" */
  if(has&&CH.nyss&&!CH.keys.length&&(CH.b||CH.gift)&&short&&ks.length===1&&!drNamnd(t)&&!namedIn(t,raw).length&&!priceIn(t)&&!antalI(t)&&!/varför|hur |vad är|skillnad|hatar|inte /.test(t))return answer(compose(ks,{cnt:CH.cnt,b:CH.b,gift:CH.gift}));
  if(!has&&/(?:^|\s)av varje(?![a-zåäö])/.test(t)&&!ks.length)return `<p>Av vilka glas? Skriv vad ni ska dricka, så visar jag glasen.</p>`+valjDryck();
  /* "Det är till en man": fråga vad mottagaren dricker, det väger tyngst */
  if((CH.gift||CH.b)&&short&&!ks.length&&!priceIn(t)&&/^(?:(?:det|den|de) (?:är|ska) (?:till|åt|för)|till|åt) (?:en |min |mitt |mina |någon )?(?:man|kvinna|tjej|kille|vän|kompis|kollega|chef|granne|mamma|pappa|syster|bror|fru|sambo|partner)[.! ]*$/.test(t))return `<p>Vad dricker personen helst? Det säger mer än något annat.</p>`+valjDryck();
  /* "Och coupe?" efter ett förslag */
  if(has&&words<=3&&/^(?:och|eller) (?:coupes?|coupe|flöjt(?:er)?|flutes?|tumblers?|highballs?)[?!. ]*$/.test(t)){const F={coupe:"coupe",flöjt:"flojt",flute:"flojt",tumbler:"tumbler",highball:"highball"},k=Object.keys(F).find(x=>t.includes(x)),L=stockFirst(P.filter(p=>p.shape===F[k]&&p.cat!=="dessert")).slice(0,3);if(L.length)return `<p>Det här har vi i sortimentet:</p>`+minis(L,CH.cnt)}
  if(!has)return null;
  /* "Vilket glas ska jag ha?" och "hur många behöver jag till tio?" direkt efter ett förslag */
  if(ny&&short&&CH.nyss&&CH.keys.length<2){
    if(ant&&/hur många|räcker/.test(t)&&!nyFraga(t.replace(/hur många|behöver|do i need/g," "))||(CH.cnt&&!ant&&/^(?:(?:och|men|så) )?(?:hur många (?:glas )?(?:behöver|ska|köper|måste) (?:jag|vi|man)(?: (?:ha|köpa|då))*|(?:hur många )?glas(?:en)?(?: då)?)[?!. ]*$/.test(t)))return `<p>Så här många glas behövs till ${ant||CH.cnt} personer:</p>`+minis(shown.slice(0,3),ant||CH.cnt);
    if(/^(?:(?:och|men|så|då) )?vilket (?:glas )?(?:ska|skulle|bör) (?:jag|vi|man) (?:ha|ta|välja|köpa)[?!. ]*$/.test(t)&&shown.length)return `<p>Jag hade börjat med ${esc(shown[0].name)}.</p>`+(shown[0].why?`<p>${esc(shown[0].why)}</p>`:"")+minis([shown[0]],CH.cnt)}
  if(/^(?:ok|okej|okay|bra|toppen|perfekt|fint|nice|super)[,.! ]* tack(?: så mycket| för hjälpen)?[.! ]*$/.test(t))return `<p>Varsågod. Säg till om du vill lägga något i varukorgen eller se något annat.</p>`;
  /* "Det var dyrt": visa vägen till lägre pris */
  if(/^(?:oj |usch |hm )?(?:det|de|den) (?:var|är|låter) (?:lite |väldigt |för |ganska )?dyr[at]?[.! ]*$|^(?:för )?dyrt[.! ]*$/.test(t))return followUp("något billigare","något billigare");
  if(/^(?:ja|japp|jo|gärna|absolut|okej|ok|toppen|perfekt)(?: tack| gärna)?[.! ]*$/.test(t)){if(shown.length===1){CH.ask={};return `<p>Ska jag lägga ${esc(shown[0].name)} i varukorgen?</p>`}CH.ask={};return `<p>Vilket av dem?</p>`+minis(shown)}
  if(/^(?:nej|nä|nej tack)[.! ]*$/.test(t))return `<p>Inga problem. Vill du se något billigare, något annat, eller ska vi börja om?</p>`;
  if(!short||/frakt|retur|konto|gravyr|inslag|betal|ångra|reklam|krossa|sönder/.test(t)||(/leverans|leverera/.test(t)))return null;
  const named=namedIn(t,raw).length>0;
  /* "Vad är skillnaden på de två första?" */
  if(!named&&!ks.length&&/skillnad|jämför/.test(t)){const r=refOf(t,raw),L=r&&r.L.length>1?r.L:shown.length===2?shown:[];if(L.length>1)return jmfSvar(L)}
  /* Whisky med eller utan is, och samma glas till det vi just pratade om */
  if(CH.keys.includes("whisky")&&/^(?:(?:och|men|nä|nej|då|fast) )*(?:med|utan) is(?![a-zåäö])/.test(t)){const is=/med is/.test(t),L=is?poolOf(["vatten"]).filter(p=>p.shape==="tumbler"&&inStock(p)).slice(0,1):poolOf(["whisky"]).slice(0,1);
    return `<p>${is?"Med is vill du ha en tumbler, med plats för stora bitar.":"Utan is är ett glas som smalnar av upptill bäst. Det samlar doften."}</p>`+minis(L,CH.cnt)}
  if(!ks.length&&/(?:funkar|fungerar|passar|klarar|räcker|går).{0,12}(?:till|med|för)? ?(?:båda|bägge)(?![a-zåäö])/.test(t)&&CH.keys.some(k=>["rott","vitt","vin"].includes(k)))return answer("samma glas till både rött och vitt vin");
  /* Drinken nyss, men utan alkohol */
  if(dr&&/utan alkohol|alkoholfri/.test(t)&&!dr.bas.includes("utan")){const u=drOf(dr.id+"-utan-alkohol");return u?drRecept(u):`<p>Den finns bara med alkohol i Drinkboken. De här är utan:</p>`+drRader(DRINKAR.filter(d=>d.bas.includes("utan")).slice(0,4))+lnk("drinkar/","Öppna Drinkboken")}
  /* Färg på det som nyss visades */
  if(!named&&!ks.length&&(KULOR.test(t)||/(?:i|på) (?:färg|rött|röd|vitt|vit|brunt|brun)(?![a-zåäö])/.test(t))&&TW("den|det|de|dem|dom|dessa|glasen|glaset").test(t)){const L=shown.filter(p=>p.props.includes("fargat"));if(L.length===1&&shown.length===1){const h=fragaGlas(t,raw,L);if(h)return h}if(!L.length)return `<p>De glasen är inte färgade, enligt produktdatan. De här finns i färg:</p>`+minis(stockFirst(P.filter(p=>p.props.includes("fargat"))).slice(0,2),CH.cnt)}
  /* Allmänna varför-frågor om material och pris hör till kunskapen, inte till glaset nyss */
  if(/^varför/.test(t)&&/munblås|kristall|dyr|kosta/.test(t)&&words>2)return null;
  /* En egenskap hos glasen vi just pratade om */
  if(!named&&!ks.length){const f=/duk(?:a|ar|ning)|(?:högst|lägst|störst|minst|längst)a(?![a-zåäö])|(?:lätt|enkl)ast/.test(t)?null:factOf(t),r=f&&(refOf(t,raw)||(words<=4&&!/glas(?![a-zåäöé])|kristall|munblås/.test(t)?{L:CH.focus&&byId[CH.focus]?[byId[CH.focus]]:shown}:null));
    if(r&&!/skillnad|varför|farligt|grader(?![a-zåäö])|paket(?!et ingår|et[?!. ]*$|en[?!. ]*$)|(?:^|\s)man(?:\s|$)/.test(t)){if(r.L.length===1)CH.focus=r.L[0].id;
      if((r.all||CH.cnt&&(r.L.length===1||/allt|totalt|tillsammans/.test(t)))&&/kosta|pris/.test(t))return r.L.map(p=>`<p><b>${esc(p.name)}</b><br><span>${packsFor(p,CH.cnt)} × ${packTxt(p)}</span>, <span>${kr(packsFor(p,CH.cnt)*p.price)}</span></p>`).join("")+(r.L.length>1?`<p style="margin-top:10px">Tillsammans: <b>${kr(r.L.reduce((n,p)=>n+packsFor(p,CH.cnt)*p.price,0))}</b></p>`:"")+(CH.cnt?`<p class="note">Räknat för ${CH.cnt} personer. Frakten tillkommer.</p>`:`<p class="note">En förpackning av varje. Frakten tillkommer.</p>`);
      return r.L.slice(0,4).map(p=>`<p><b>${esc(p.name)}</b><br><span>${esc(f(p))}</span></p>`).join("")+(f(r.L[0])===careTxt(r.L[0])||/lager|Slut/.test(f(r.L[0]))?"":`[[v:<p class="note">Uppgifterna är exempel i visningsversionen.</p>|]]`)}}
  /* Vilket av dem är billigast, störst, bäst? */
  if(!named&&!ks.length&&shown.length>1&&/vilke(?:n|t|a)|vad (?:skulle|rekommenderar)|vem/.test(t)&&!TW("ni|er|ert|era|butiken|sortimentet|hos er|vilket glas|vilka glas").test(t)){
    if(/(?:lätt|enkl)ast.{0,14}(?:diska|sköta|rengöra)/.test(t)){const J=shown.filter(p=>dish(p)===1);return J.length?`<p>${J.length===shown.length?"Alla tål diskmaskin enligt tillverkaren:":"De här tål diskmaskin enligt tillverkaren:"}</p>`+minis(J,CH.cnt):`<p>Ingen av dem är märkt för diskmaskin.</p>`+minis(shown.slice(0,1))}
    const S1=[[/billig|lägst pris/,(a,b)=>per(a)-per(b),p=>`${kr(per(p))} per glas`],[/dyra/,(a,b)=>per(b)-per(a),p=>`${kr(per(p))} per glas`],[/högst|längst/,(a,b)=>b.h-a.h,p=>`${cm(p.h)} hög`],[/lägst/,(a,b)=>a.h-b.h,p=>`${cm(p.h)} hög`],[/störst|rymmer mest/,(a,b)=>b.vol-a.vol,p=>cl(p.vol)],[/minst/,(a,b)=>a.vol-b.vol,p=>cl(p.vol)]].find(x=>x[0].test(t));
    if(S1){const p=[...shown].sort(S1[1])[0];CH.focus=p.id;return `<p><b>${esc(p.name)}</b><br><span>${S1[2](p)}</span></p>`+prodMini(p)}
    if(/bäst|rekommendera|själv|välja|skulle du|ska jag ta/.test(t)){const p=stockFirst(shown)[0];CH.focus=p.id;return `<p>Jag hade börjat med ${esc(p.name)}.</p>`+(p.why?`<p>${esc(p.why)}</p>`:"")+prodMini(p)}}
  if(!named&&!ks.length&&/^varför/.test(t)&&words<=4){if(CH.disk&&byId[CH.disk]&&/inte/.test(t))return fragaGlas("varför inte diskmaskin",t,[byId[CH.disk]]);const p=CH.focus&&byId[CH.focus]||shown[0];if(p.why)return `<p><b>${esc(p.name)}</b></p><p>${esc(p.why)}</p>`}
  /* Billigare, finare, fler eller något liknande */
  if(!named){
    /* Efter flera drycker gäller "billigare" glaset vi just pratade om */
    const fp=CH.focus&&byId[CH.focus],fk=fp?CH.keys.filter(k=>fp.drinks.includes(k)||fp.cat===k):[],keys=ks.length?ks:fk.length?fk:CH.keys.length?CH.keys:fp?fp.drinks.slice(0,1):[],pool=poolOf(keys).filter(p=>inStock(p)&&(!CH.farg||ks.length||fargHar(p,CH.farg))),of=ks.length?CH.keys.join()!==ks.join():false;
    if(!of&&/billigare|mindre dyr|för dyr|lägre pris/.test(t)&&!/inte (?:för|så) dyr/.test(t)){const lim=fp?per(fp):Math.min(...shown.map(per)),L=pool.filter(p=>per(p)<lim).sort((a,b)=>per(b)-per(a)).slice(0,3);
      if(L.length)return `<p>De här har lägre pris per glas:</p>`+minis(L,CH.cnt);
      const lo=fp||[...shown].sort((a,b)=>per(a)-per(b))[0];return `<p>Lägre pris än så har jag inte för det du dricker. Lägst är ${esc(lo.name)}.</p>`+minis([lo],CH.cnt)}
    if(!of&&/lyxigare|finare|dyrare|exklusivare|festligare|snyggare/.test(t)){const lim=Math.max(...shown.map(per)),L=pool.filter(p=>!CH.ids.includes(p.id)&&(per(p)>lim||p.style.includes("lyx"))).sort((a,b)=>b.style.includes("lyx")-a.style.includes("lyx")||per(b)-per(a)).slice(0,3);
      if(L.length)return `<p>De här är ett steg upp:</p>`+minis(L,CH.cnt);
      const hi=[...shown].sort((a,b)=>b.style.includes("lyx")-a.style.includes("lyx")||per(b)-per(a))[0];return `<p>Finare än så har jag inte för det du dricker.</p>`+minis([hi],CH.cnt)}
    const mt=!ks.length&&[[/större|rymligare/,"vol",1,p=>cl(p.vol),"De här rymmer mer:","Större än så har jag inte för det du dricker. Störst är"],[/mindre(?! dyr)/,"vol",-1,p=>cl(p.vol),"De här rymmer mindre:","Mindre än så har jag inte för det du dricker. Minst är"],[/högre(?! pris)/,"h",1,p=>`${cm(p.h)} hög`,"De här är högre:","Högre än så har jag inte för det du dricker. Högst är"],[/lägre(?! pris)|kortare/,"h",-1,p=>`${cm(p.h)} hög`,"De här är lägre:","Lägre än så har jag inte för det du dricker. Lägst är"]].find(x=>x[0].test(t));
    if(mt){const [,f,d,vis,ja,nej]=mt,ref=fp?fp[f]:d>0?Math.max(...shown.map(p=>p[f])):Math.min(...shown.map(p=>p[f])),L=pool.filter(p=>p.cat!=="karaff"&&(p[f]-ref)*d>0).sort((a,b)=>(a[f]-b[f])*d).slice(0,3);
      if(L.length)return `<p>${ja}</p>`+minis(L,CH.cnt);
      const p=[...pool.filter(p=>p.cat!=="karaff"),...shown].sort((a,b)=>(b[f]-a[f])*d)[0];return `<p>${nej} ${esc(p.name)}, <span>${vis(p)}</span>.</p>`+minis([p],CH.cnt)}
    if(!ks.length&&/liknande|samma (?:stil|form|serie)|påminner om/.test(t)){const p=CH.focus&&byId[CH.focus]||shown[0],sc=x=>(x.shape===p.shape?3:0)+(FAMILY[x.shape]===FAMILY[p.shape]?2:0)+(sameSer(x,p)?2:0)+x.style.filter(s=>p.style.includes(s)).length+x.drinks.filter(d=>p.drinks.includes(d)).length,L=P.filter(x=>x!==p&&x.cat!=="karaff"&&inStock(x)&&sc(x)>1&&(!/disk|maskin/.test(t)||dish(x)===1)&&(!/färg/.test(t)||x.props.includes("fargat"))).sort((a,b)=>sc(b)-sc(a)).slice(0,3);
      if(L.length)return `<p>Mest likt ${esc(p.name)} är:</p>`+minis(L)}
    if(!ks.length&&/(?:^|\s)(?:fler|mer) (?:förslag|alternativ|glas|val)|visa (?:fler|mer|andra|några andra)|(?:något|nåt|några) an(?:nat|dra)|andra (?:förslag|alternativ|glas)|in(?:get|gen|ga) av dem|gillar inte (?:de|dem|den)|^fler[.!? ]*$|vad mer/.test(t)){const L=pool.filter(p=>!CH.seen.includes(p.id)).slice(0,3);
      if(L.length)return `<p>Här är fler:</p>`+minis(L,CH.cnt);
      return `<p>Det var alla glas jag har till det. Vill du se hela sortimentet?</p>`+lnk("handla/","Se alla glas")}}
  /* Nytt antal, ny budget eller ett krav: samma dryck som nyss */
  const b=priceIn(t),n=ant||countIn(b?t.replace(b[0]," "):t)||(!b&&words<=3?buyCount(" ta "+t).glas:0),ex=/diskmaskin/.test(t)?"som tål diskmaskin":/färg/.test(t)?"färgade":/munblås|tunna(?![a-zåäö])/.test(t)?"munblåsta":"";
  if(!named&&!ks.length&&CH.keys.length&&(b||n||ex)&&!nyFraga(t)&&!/varför|hur |vad är|skillnad|glas till|vilke[tn]a? glas|present|gåva|julklapp|(?:^|\s)kan (?:man|jag)|kristall|^(?:har ni|finns det|säljer ni|visa|jag (?:söker|letar))/.test(t)){const bud=b?+b[1].replace(/\s/g,""):CH.b,c=n||CH.cnt;return CH.keys.length>1?manyDrinks((c?c+" gäster ":"")+(bud?"under "+bud+" kr":""),CH.keys):answer(compose(CH.keys,{cnt:c,b:bud,gift:CH.gift,extra:ex}))}
  return null}
function talk(raw){
  /* En knapp under "Menade du något av det här?" */
  if(raw==="§angra")return chAngra();
  if(raw[0]==="§")return avSvar(raw.slice(1),"");
  const korg0=JSON.stringify(cart);
  CH.tur=(CH.tur||0)+1;CH.behall=0;const forr=CH.focus||CH.ids[0]||null,tema=CH.tema,bord0=CH.bord,put0=CH.put;CH.hall=null;
  raw=utanStrunt(fullNamn(tolka(valuta(rattaUt(vidareText(raw))))));const fore=CH.ids.slice();
  const t=svQuery(raw).trim().replace(/\s+/g," ");
  const ks=drinkKeys(t),know=/skillnad|varför|behöver (?:man|jag|vi) (?:verkligen )?(?:olika|flera)|måste|(?:^|\s)hur(?! många)|vad är|ska man|kan man|samma glas|(?:ett|vilket) (?:vin)?glas .{0,20}både|temperatur|grader|(?:^|\s)eller(?:\s|$)|hatar|inte /.test(t);
  /* Lagren i ordning. 1 är allmän kunskap, som aldrig får byta ut glasen vi pratar om (behallGlas i 05395-grund.js) */
  let h=null,allm=1;for(const [f,a] of [[saker,0],[vidare,0],[grund,0],[trad,0],[kopSamtal,0],[rakt,1],[kopNamn,0],[folj,0],[avDirekt,1],[fragaForst,1],[followUp,0]]){h=f(t,raw)||null;if(h){allm=a;break}}
  if(h===null)h=blandaSvar(t,raw)||null;
  const pk0=CH.pk;let allt=false;
  /* "Jämför bourgogneglaset och vitvinsglaset": ett glas per dryck, sida vid sida */
  if(h===null&&ks.length>1&&ks.length<4&&/jämför/.test(t)&&!namedIn(t,raw).length){const L=[...new Set(ks.map(k=>poolOf([k])[0]).filter(Boolean))];if(L.length>1)h=jmfSvar(L)}
  if(h===null&&!namedIn(t,raw).length){h=flerSorter(t)||null;allt=h!==null}
  if(h===null&&ks.length>1&&!know&&!drNamnd(t)&&!namedIn(t,raw).length&&/,|(?:^|\s)(?:och|samt|plus|sedan|sen)(?:\s|$)|&/.test(t)){h=manyDrinks(t,ks)||null;allt=h!==null}
  if(h===null)h=answer(raw);
  /* Reglerna förstod inte: frågan som liknar mest (0537-avsikt.js) */
  if(h.startsWith(FORSTAR0))h=saljerEj(raw)||h;
  if(h.startsWith(FORSTAR0))h=(smatt(raw)?"":avReserv(t,raw))||h;
  if(h.startsWith(FORSTAR0))h=vetInte()||h;else if(allm)h=behallGlas(t,raw,h,fore);
  /* Glas till en drink vi har receptet på: länken till receptet följer med */
  const dn=drNamnd(t);if(dn&&h.includes("data-add=")&&!h.includes('href="drinkar/'))h+=lnk(`drinkar/${dn.id}/`,"Se receptet i Drinkboken");
  /* Minnet: glasen som visades, drycken, antalet och budgeten */
  const ids=[...new Set([...h.matchAll(/data-add="([^"]+)"/g)].map(m=>m[1]))].filter(i=>byId[i]),N=namedIn(t,raw),b=priceIn(t),n=antalI(t)||countIn(b?t.replace(b[0]," "):t);
  if(ks.length&&CH.keys.length&&ks.join()!==CH.keys.join()){CH.seen=[];
    /* "Rött och vitt" efter "1 500 kr till vinglas" är samma önskan, bara tydligare */
    const sammaVin=CH.keys.includes("vin")&&ks.every(k=>["vin","rott","vitt"].includes(k));if(!sammaVin){CH.gift=false;if(!CH.cnt||n)CH.b=0}}
  CH.dr=dn?dn.id:ks.length||N.length?null:CH.dr;CH.nyss=ids.length>0;if(ids.length)CH.visad=CH.tur;if(ids.length>1&&!(CH.listor[0]&&CH.listor[0].join()===ids.join()))CH.listor=[ids,...CH.listor].slice(0,3);
  /* Två glas nämnda vid namn: "den andra" är det andra av dem, även när svaret bara visade det ena */
  {const M=N.length>1?N:P.filter(p=>h.includes(`<b>${esc(p.name)}</b>`));if(M.length>1&&M.length<4&&ids.length===1){CH.listor=[M.map(p=>p.id),...CH.listor].slice(0,3);CH.parTur=CH.tur}}
  if(/Färdiga set är glas som hör ihop/.test(h)){CH.set=null;CH.setTur=CH.tur}
  CH.vant=/Vilket glas vill du lägga i varukorgen\?/.test(h)?{...buyCount(t),tur:CH.tur}:null;
  /* "Den andra" väljer ett glas men behåller de andra i minnet, så att "den första" fungerar sedan */
  if(ids.length&&!(CH.hall&&CH.ids.includes(CH.hall))){CH.ids=ids;CH.allt=allt;if(CH.pk===pk0)CH.pk=null;CH.focus=ids.length===1?ids[0]:null;CH.seen=[...new Set([...CH.seen,...ids])]}
  /* "Vad är bäst av Kupa Vitvin och coupe till prosecco": svaret är glaset vi valde, inte det som råkade nämnas med hela namnet */
  if(N.length===1&&ids.length>1&&ids[0]!==N[0].id&&/bäst|bättre|(?:^|\s)eller(?= )/.test(t))CH.focus=ids[0];
  else if(N.length===1&&CH.inteId!==N[0].id)CH.focus=N[0].id;CH.inteId=null;
  /* Det kunden håller på att köpa (0538-handla.js). En annan dryck är ett nytt ärende, och ett köp är klart */
  if(CH.bord&&CH.bord===bord0&&(CH.put&&CH.put!==put0&&bord0.par.every(([i])=>CH.put.L.some(p=>p.id===i))||ids.length&&ks.length&&!ks.some(k=>bord0.keys.includes(k))))CH.bord=null;
  if(CH.sup===1){CH.sup=2;CH.val=[...new Set([...CH.val,ids[0]])]}else if(ids.length){CH.sup=0;CH.val=[]}
  CH.rym=CH.rym===2?1:0;if(ids.length&&forr!==ids[0])CH.forr=forr;CH.saknas=/finns inte i sortimentet/.test(h);
  /* "Det dyraste ni har" visar tre glas, men "ta det" gäller det första */
  if(/^<p>(?:(?:Högst|Lägst) pris per glas i sortimentet|(?:De här|Det här) (?:rymmer mest|rymmer minst|är högst|är lägst) i sortimentet)/.test(h)&&ids.length){CH.sup=2;CH.supK=ks;CH.val=[ids[0]];CH.focus=ids[0]}
  /* "Ta bort ölen" byter inte ämne */
  if(ks.length&&!CH.utan&&!/Det här är borttaget|ligger inte i varukorgen/.test(h))CH.keys=ks;CH.utan=0;if(n&&!CH.ejAnt)CH.cnt=n;CH.ejAnt=0;if(b)CH.b=+b[1].replace(/\s/g,"");if(/present|julklapp|gåva/.test(t)||VOCAB.some(([k,v,r])=>v==="present"&&r.test(t)))CH.gift=true;
  /* Färgen följer med till "finns de högre?" */
  {const f=fargOrd(t);if(f)CH.farg=f;else if(ks.length||N.length)CH.farg=""}
  /* Sades det nyss att glaset ska diskas för hand kan nästa fråga vara "varför inte?" */
  CH.putNy=CH.put&&CH.put!==put0;
  /* Har andra glas visats sedan köpet gäller "två paket" dem, inte köpet */
  if(CH.put&&!CH.putNy&&ids.length&&!ids.some(i=>CH.put.L.some(p=>p.id===i)))CH.putGam=1;
  if(CH.val2&&priceIn(t))h+=`<p class="note">${CH.val2}</p>`;
  tradMinns(t,raw,h,ids,N);
  if(CH.tema===tema&&!CH.behall)CH.tema=/Ångra avtalet här/.test(h)?"anger":null;
  CH.disk=/Tillverkaren rekommenderar handdisk/.test(h)&&CH.focus?CH.focus:null;
  /* "Hur gör jag placeringskort?" ska inte få svaret "Ja." */
  if(/^(?:och |men )?(?:hur|var|vad|när|vilk|how|where|what|when|which)(?![a-zåäö])/i.test(raw.trim()))h=h.replace(/^<p>Ja\. (?=[A-ZÅÄÖ])/,"<p>");
  return vidareEfter(t,raw,h,korg0,put0)}
/* Förslagen under samtalet följer det som nyss sades. Namnen översätts inte */
function chips(){const L=CH.ids.map(i=>byId[i]).filter(Boolean),el=$("#sugg");
  /* Har svaret egna knappar behövs inga förslag under det */
  const sist=[...msgs.querySelectorAll(".msg.bot")].pop();if(sist&&sist.querySelector(".conc-val")){el.hidden=true;return}
  /* Handlade svaret inte om glas, till exempel om kontot eller frakten, är köpförslagen fel */
  if(!L.length||sist&&!CH.ask&&!sist.querySelector("[data-add]")&&!L.some(p=>sist.textContent.includes(p.name)))return renderSugg();
  const one=(CH.focus&&byId[CH.focus])||(L.length===1?L[0]:null);
  const C=CH.ask?[...(L.length>1?L.slice(0,3).map(p=>[p.name,p.name,1]):[["Ja, lägg den i varukorgen"]]),["Nej tack"]]:
    [...(one?[["Lägg den i varukorgen"],["Något liknande"]]:[["Lägg den första i varukorgen"],["Vilken skulle du välja?"]]),["Något billigare"],["Visa fler"]];
  el.innerHTML=C.map(([s,d,nt])=>`<button type="button"${nt?" data-notr":""} data-cq="${esc(d||s)}">${esc(s)}</button>`).join("")}
document.addEventListener("click",e=>{if(e.target.closest("[data-chcart]"))openCart(true)});

/* ---------- Sök i hela butiken: hjälp, verktyg, set och guider ----------
   Sökrutan hittade bara glas. Nu får frågor om köpet svaret direkt, och verktyg, sidor, set och guider ligger under glasen. */
const SITEIX=[
 ["Glasguiden","Ett glas för varje dryck, med skälen","glasguiden/",/glasguid|vilket glas|guide|välja glas/],
 ["Glas-swipe","Hitta din stil på en minut","upptack/",/swipe|svep|min stil/],
 ["Dukningsstudion","Duka bordet i 3D","dukning/",/duka|dukning|(?:^|\s)bord|(?:^|\s)3d(?![a-z])/],
 ["Skicka en skål","Välj ett glas, skriv en rad och skicka länken","skal/",/(?:skicka|dela|ge).{0,12}skål|(?:^|\s)skåla(?![a-zåäö])|hälsning|gratul|grattis/],
 ["Drinkboken","Recept och rätt glas, steg för steg","drinkar/",/drink|(?:c|m)ocktail|recept/],
 ["Färdiga set","Glas som hör ihop, räknade efter antal gäster","set/",/(?:^|\s)set(?![a-zåäö]{3})|färdig|gäster|^\d+ glas$/],
 ["Placeringskort och meny","Skriv ut till kvällens bord","dukning/",/placeringskort|bordskort|namnkort|bordsplacer|(?:^|\s)meny(?:kort)?(?![a-zåäö])/,"kort"],
 ["Bröllopslistan","Önska glas och dela länken","brollop/",/bröllop|gifta|önskelist/],
 ["Presentguiden","En present efter mottagare och budget","present/",/present|gåva|julklapp|ge bort/],
 ["Mitt glasskåp","Dina glas, listor och köp","glasskap/",/logga|inlogg|konto|glasskåp|min(?:a|)? (?:köp|glas|ordrar|order|beställning)|mitt köp|kvitto|(?:^|\s)order(?![a-zåäö])|(?:^|\s)beställning(?![a-zåäö])|orderhist|favorit|lösenord/],
 ["Glassommelieren","Fråga om glas, dryck och köp","hitta/",/sommelier|(?:^|\s)chatt|rådgiv/],
 ["Varumärken","Glasbruken från A till Ö","varumarken/",/varumärk|märken|glasbruk/],
 ["Skötsel av glas","Disk, torkning och förvaring","journal/skota-glas/",/sköt|diska|tvätta|polera|torka|rengör|förvara|fläck/],
 ["Glasjournalen","Guider om glas, dryck och skötsel","journal/",/journal|guider|artik/],
 ["Kontakt och vanliga frågor","Så når du oss","om/",/kontakt|kundtjänst|telefon|mejl|e-?post|öppettid|om oss|frågor|adress/],
 ["Köpvillkor","Frakt, leverans och betalning","villkor/",/villkor|frakt|leverans|betal|swish|klarna/,"l-kop"],
 ["Ångra ett köp","14 dagars ångerrätt","villkor/",/ångra|ångerrätt|ånger|retur|öppet köp|lämna tillbaka|avbeställ/,"l-anger"],
 ["Reklamation","När ett glas är trasigt eller fel","villkor/",/reklam|trasig|krossa|sönder|garanti/,"l-reklamation"],
 ["Integritet","Så hanterar vi dina uppgifter","villkor/",/integritet|personuppgift|gdpr/,"l-integritet"],
 ["Cookies","Det som sparas i webbläsaren","villkor/",/cookie|kakor/,"l-cookies"],
 ["Tillgänglighet","Så fungerar sajten för alla","villkor/",/tillgänglig|skärmläsare/,"l-tillg"]
];
const siteRow=(href,b,s,lj)=>`<a class="hit hit-s" href="${href}"${lj?` data-lj="${lj}"`:""} data-site><div><b>${b}</b><small>${s}</small></div><span aria-hidden="true">→</span></a>`;
function siteHits(q,glas){
  const t=svQuery(q).toLowerCase().trim();if(t.length<3&&t!=="3d")return {};
  const ask=(t.split(/\s+/).length>1||t.length>5)&&(saker(t,q)||enkeltFri(t,q)||rakt(t,q)||fragaForst(t,q))||serviceAnswer(t)||(/(?:^|\s)(?:plast|plastic|akryl)/.test(t)?somFraga("har ni plastglas"):""),pre=w=>w.toLowerCase().startsWith(t),
    /* Den som skriver namnet på en sida ("bröllopslista") får sidan överst, före glasen */
    namn=t.length>5?SITEIX.find(x=>pre(x[0])):null,
    /* En drink vid namn, eller alla drinkar med samma sprit */
    dn=drNamnd(t),bas=DRBAS.find(x=>x[0]!=="alla"&&x[0]!=="utan"&&(t===x[0]||new RegExp("^"+x[0]+"drink").test(t))),
    drk=dn?[dn]:bas?DRINKAR.filter(d=>d.bas.includes(bas[0])).slice(0,3):t.length>3?DRINKAR.filter(d=>pre(d.n)).slice(0,3):[],
    pages=SITEIX.filter(x=>x!==namn&&(x[3].test(t)||(t.length>3&&pre(x[0]))||/^(?:jul|julen|christmas|xmas)$/.test(t)&&x[2]==="present/")).slice(0,3),
    sets=SETS.filter(s=>s.it.every(i=>slot(i[0]))&&(/^(?:jul|julen|christmas|xmas)$/.test(t)?s.season==="julbord":t.length>3&&(s.name.toLowerCase().includes(t)||t.includes(s.name.toLowerCase().replace(/(?:en|et)$/,""))))).slice(0,2),
    W=t.split(/[^a-zåäöé]+/).filter(w=>w.length>3&&!GSTOP.test(w)&&!/glas(?:en|et)?$/.test(w)&&!SORTORD.some(s=>s[0].test(w))),
    arts=W.length?ART.map(a=>{const ti=a[2].toLowerCase(),ing=a[3].toLowerCase(),br=a[4].join(" ").toLowerCase();return [a,W.reduce((n,w)=>{const s=w.length>5?w.slice(0,-1):w;return n+(ti.includes(s)?4:ing.includes(s)?2:br.includes(s)?.5:0)},0)/W.length]}).filter(x=>x[1]>=(glas?2:1)).sort((a,b)=>b[1]-a[1]).slice(0,glas?2:3).map(x=>x[0]):[];
  /* Hittar vi varken glas eller hjälp svarar glassommelierens kunskapsbank */
  const kb=!ask&&!namn&&!dn&&(!glas&&!pages.length||/^(?:hur|varför|vad är|ska man|kan man|när ska)(?![a-zåäö])|presentkort|gåvokort/.test(t))?kbFirst(t)||kbAnswer(t,q+"?",false):"";
  const rows=(dn?[]:drk).map(d=>siteRow("drinkar/"+d.id+"/",esc(d.n),"Recept i Drinkboken")).concat(pages.map(x=>siteRow(x[2],x[0],x[1],x[4]))).concat(sets.map(s=>siteRow("set/",s.name,"Färdigt set"))).concat(arts.map(a=>siteRow("journal/"+a[5]+"/",esc(a[2]),"Guide i Glasjournalen")));
  if(!ask&&!kb&&!namn&&!dn&&!rows.length)return {};
  /* Ett svar på en fråga står överst, före glasen */
  return {any:true,first:(dn?`<div style="margin-bottom:14px">${siteRow("drinkar/"+dn.id+"/",esc(dn.n),"Recept i Drinkboken")}</div>`:"")+(namn?`<div style="margin-bottom:14px">${siteRow(namn[2],namn[0],namn[1],namn[4])}</div>`:"")+(ask||kb?`<div class="s-ans msg bot">${ask||kb}</div>`:""),rest:rows.length?`<span class="mono s-h">${glas?"Mer om det du söker":"Hjälp och guider"}</span><div>${rows.join("")}</div>`:""};
}
