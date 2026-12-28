
/* ---------- Samtalet med glassommelieren (reserven utan AI) ----------
   answer() svarar på en fråga i taget. talk() minns vad som nyss sades, så att "något billigare?", "tål den diskmaskin?"
   och "lägg den första i varukorgen" fungerar. Allt som sägs om ett glas kommer ur P. */
let CH={ids:[],focus:null,keys:[],cnt:0,b:0,gift:false,seen:[],ask:null};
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
const packsFor=(p,n)=>Math.min(24,Math.max(1,Math.ceil((n||p.pack)/p.pack)));
const minis=(L,n)=>L.map(p=>prodMini(p,n?packsFor(p,n):0).replace("</small>",(n?` · <span>${kr(packsFor(p,n)*p.price)} totalt</span>`:"")+"</small>")).join("");
const btnCart=`<p style="margin-top:8px"><button class="small-btn" data-chcart>Öppna varukorgen</button></p>`;
/* Vilket glas menar kunden? L är glasen, sure säger om det är klart vilket */
function refOf(t,raw){
  const N=namedIn(t,raw);if(N.length)return {L:N,sure:true};
  const ids=CH.ids.map(i=>byId[i]).filter(Boolean);if(!ids.length)return null;
  const ord=[["första|nummer (?:ett|1)|nr 1|ettan|översta",0],["(?:den|det) andra|nummer (?:två|2)|nr 2|tvåan|mittersta",1],["tredje|nummer (?:tre|3)|nr 3|trean",2]].find(([r])=>TW(r).test(t));
  if(ord&&ids[ord[1]])return {L:[ids[ord[1]]],sure:true};
  if(/^andra[.!?]*$/.test(t)&&ids[1])return {L:[ids[1]],sure:true};
  if(TW("sista|nedersta").test(t))return {L:[ids[ids.length-1]],sure:true};
  if(/billigaste/.test(t))return {L:[[...ids].sort((a,b)=>per(a)-per(b))[0]],sure:true};
  if(/dyraste/.test(t))return {L:[[...ids].sort((a,b)=>per(b)-per(a))[0]],sure:true};
  if(TW("båda|bägge|alla|allihop|allihopa|allt|alltihop|alla tre").test(t))return {L:ids,sure:true,all:true};
  if(TW("den|det|de|dem|dom|denna|detta|dessa|glaset|glasen|sådana|sådant").test(t)){
    if(CH.focus&&byId[CH.focus]&&!TW("dem|dom|dessa|glasen|de").test(t))return {L:[byId[CH.focus]],sure:true};
    return {L:ids,sure:ids.length===1}}
  return null}
/* Antal glas eller förpackningar i ett köp: "sex av dem", "två förpackningar" */
function buyCount(t){const num="(\\d{1,2}|"+Object.keys(NUMSV).join("|")+")",v=m=>m?(+m[1]||NUMSV[m[1]]||0):0;
  const pk=v(t.match(new RegExp("(?:^|[^a-zåäö\\d])"+num+"\\s*(?:förpackning|paket|kartong|ask)")));if(pk)return {packs:pk};
  const g=countIn(t)||v(t.match(new RegExp("(?:^|[^a-zåäö\\d])"+num+"\\s*(?:st"+Z+"|stycken|av )")))||v(t.match(new RegExp("(?:ta|tar|köp|köper|vill ha)\\s+"+num+"(?:$|[^a-zåäö\\d])")));return {glas:g}}
function putCart(L,c){
  const ok=[],no=[];
  L.forEach(p=>{const q=c.packs?Math.min(24,c.packs):packsFor(p,c.glas||CH.cnt||0);if(!inStock(p)||addCart(p.id,q,true)===false)no.push(p);else ok.push([p,q])});
  CH.ask=null;if(ok.length===1)CH.focus=ok[0][0].id;
  return (ok.length?`<p>Klart. Det här ligger i varukorgen:</p>`+ok.map(([p,q])=>`<p><b>${esc(p.name)}</b><br><span>${q} × ${packTxt(p)}</span>, <span>${kr(q*p.price)}</span></p>`).join(""):"")+
    no.map(p=>inStock(p)?`<p>Högst 24 av samma vara. Hör av dig om du behöver fler.</p>`:`<p>${esc(p.name)} är slut just nu.</p>`).join("")+(ok.length?btnCart:"")}
/* Det som står i produktdatan om ett eller flera glas */
function factOf(t){
  if(/diska|diskmaskin|handdisk/.test(t))return p=>careTxt(p);
  if(/i lager|finns (?:den|det|de) (?:kvar|inne|hemma)|är (?:den|det|de) slut/.test(t))return p=>inStock(p)?"Finns i lager.":"Slut just nu.";
  if(/hur många .*(?:förpackningen|paketet|ingår)|i förpackningen/.test(t))return p=>`${packTxt(p)}, ${kr(p.price)}`;
  if(/hur (?:hög|höga|högt|stor|stora|stort|bred|breda|brett)|mått|rymmer|volym|hur mycket (?:går|får) .*(?:i|plats)/.test(t))return p=>`${cl(p.vol)}, ${cm(p.h)} hög, ${cm(p.d)} bred`;
  if(/kosta|pris/.test(t))return p=>`${packTxt(p)}, ${kr(p.price)}`;
  if(/material|gjord(?:a|t)? av|kristall|munblås/.test(t)&&!/farlig|giftig|skadlig|(?:^|\s)bly/.test(t))return p=>p.mat;
  if(/passar (?:den|det|de) till|vad (?:kan|ska) (?:man|jag) .*(?:dricka|ha)|till vad|använd/.test(t))return p=>"Passar till: "+drinkList(p).join(", ")+".";
  return null}
/* En dryck i taget, ett glas till varje: "rött, öl och whisky för sex personer" */
function manyDrinks(t,ks){
  const n=guestsIn(t)||countIn(t)||CH.cnt||0,b=priceIn(t),bud=b?+b[1].replace(/\s/g,""):0,cost=p=>packsFor(p,n)*p.price;
  const choose=cheap=>{const m=new Map();ks.forEach(k=>{let L=poolOf([k]).filter(inStock);if(!L.length)return;const top=L.filter(p=>p.drinks[0]===k||p.cat===k);if(cheap)L=[...(top.length?top:L)].sort((a,b)=>cost(a)-cost(b));const p=L[0];m.set(p,[...(m.get(p)||[]),k])});return m};
  const sum=m=>[...m.keys()].reduce((s,p)=>s+cost(p),0);
  let m=choose(false);if(bud&&sum(m)>bud){const c=choose(true);if(sum(c)<sum(m))m=c}
  if(m.size<2&&ks.length<2)return "";
  const tot=sum(m);
  return `<p>${n?`Ett glas till varje dryck, för ${n} personer:`:"Ett glas till varje dryck:"}</p>`+[...m].map(([p,k])=>`<p class="note" style="margin:10px 0 0">${k.map(x=>`<span>${DWORD[x][0].toUpperCase()+DWORD[x].slice(1)}</span>`).join(" · ")}</p>`+minis([p],n)).join("")+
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
  if(CH.ask){const a=CH.ask,r=refOf(t,raw)||(/^(?:ja|japp|gärna|båda)/.test(t)&&shown.length===1?{L:shown,sure:true}:null);
    if(/^(?:nej|inget|ingen|avbryt|strunta)/.test(t)){CH.ask=null;return `<p>Då låter vi bli. Berätta om du vill se något annat.</p>`}
    CH.ask=null;if(r&&r.sure)return putCart(r.L,{...a,...Object.fromEntries(Object.entries(buyCount(t)).filter(x=>x[1]))})}
  /* Köp */
  if(!/inte|hur |kan man|går det|vad |lista|favorit|skåp|\?$/.test(t)){
    const put=TW("lägg|lägga|släng").test(t)&&/korg|(?:den|det|dem|dom|båda|alla|allt|första|andra|tredje|sista)/.test(t),buy=/^(?:(?:ja|jo|ok|okej|perfekt|bra|toppen|då|gärna)[, ]+)*(?:(?:jag|vi) (?:tar|köper|beställer|vill (?:köpa|beställa))|ta|köp|beställ)(?![a-zåäö])/.test(t)&&!/ta (?:bort|hand|fram|reda|med)/.test(t)||MOREPK().test(t);
    if(put||buy){const r=refOf(t,raw)||(has&&(buyCount(t).glas||buyCount(t).packs||put)?{L:shown,sure:shown.length===1}:null);
      if(r&&r.sure)return putCart(r.L,buyCount(t));
      if(r){CH.ask=buyCount(t);return `<p>Vilket av dem?</p>`+minis(r.L)}
      if(put)return `<p>Vilket glas vill du lägga i varukorgen? Skriv namnet, eller berätta vad du ska dricka.</p>`}}
  if(TW("ta bort").test(t)&&/korg|den|det|dem/.test(t))return `<p>Du ändrar antal och tar bort glas i varukorgen.</p>`+btnCart;
  /* Ny dryck i samma samtal: antalet gäster följer med */
  if(short&&/^(?:och|men|samt|även|sen|sedan|plus|då|vi (?:ska|dricker|vill|tänkte))(?![a-zåäö])/.test(t)&&ks.length&&CH.cnt&&!namedIn(t,raw).length&&!priceIn(t)&&!guestsIn(t)&&!countIn(t)&&!/varför|hur |vad är|skillnad|\?/.test(t))return ks.length>1?manyDrinks(CH.cnt+" gäster",ks):answer(compose(ks,{cnt:CH.cnt}));
  if(!has)return null;
  if(/^(?:ja|japp|jo|gärna|absolut|okej|ok|toppen|perfekt)(?: tack| gärna)?[.! ]*$/.test(t)){if(shown.length===1){CH.ask={};return `<p>Ska jag lägga ${esc(shown[0].name)} i varukorgen?</p>`}CH.ask={};return `<p>Vilket av dem?</p>`+minis(shown)}
  if(/^(?:nej|nä|nej tack)[.! ]*$/.test(t))return `<p>Inga problem. Vill du se något billigare, något annat, eller ska vi börja om?</p>`;
  if(!short||/frakt|retur|konto|gravyr|inslag|betal|ångra|reklam|krossa|sönder/.test(t)||(/leverans|leverera/.test(t)))return null;
  const named=namedIn(t,raw).length>0;
  /* En egenskap hos glasen vi just pratade om */
  if(!named&&!ks.length){const f=/duk(?:a|ar|ning)/.test(t)?null:factOf(t),r=f&&(refOf(t,raw)||(words<=4&&!/glas(?![a-zåäöé])/.test(t)?{L:CH.focus&&byId[CH.focus]?[byId[CH.focus]]:shown}:null));
    if(r&&!/skillnad|varför|(?:^|\s)man(?:\s|$)/.test(t)){if(r.L.length===1)CH.focus=r.L[0].id;return r.L.slice(0,4).map(p=>`<p><b>${esc(p.name)}</b><br><span>${esc(f(p))}</span></p>`).join("")+(f(r.L[0])===careTxt(r.L[0])||/lager|Slut/.test(f(r.L[0]))?"":`<p class="note">Uppgifterna är exempel i visningsversionen.</p>`)}}
  /* Vilket av dem är billigast, störst, bäst? */
  if(!named&&!ks.length&&shown.length>1&&/vilke(?:n|t|a)|vad (?:skulle|rekommenderar)|vem/.test(t)&&!TW("ni|er|ert|era|butiken|sortimentet|hos er|vilket glas|vilka glas").test(t)){
    const S1=[[/billig|lägst pris/,(a,b)=>per(a)-per(b),p=>`${kr(per(p))} per glas`],[/dyra/,(a,b)=>per(b)-per(a),p=>`${kr(per(p))} per glas`],[/högst|längst/,(a,b)=>b.h-a.h,p=>`${cm(p.h)} hög`],[/lägst/,(a,b)=>a.h-b.h,p=>`${cm(p.h)} hög`],[/störst|rymmer mest/,(a,b)=>b.vol-a.vol,p=>cl(p.vol)],[/minst/,(a,b)=>a.vol-b.vol,p=>cl(p.vol)]].find(x=>x[0].test(t));
    if(S1){const p=[...shown].sort(S1[1])[0];CH.focus=p.id;return `<p><b>${esc(p.name)}</b><br><span>${S1[2](p)}</span></p>`+prodMini(p)}
    if(/bäst|rekommendera|själv|välja|skulle du|ska jag ta/.test(t)){const p=stockFirst(shown)[0];CH.focus=p.id;return `<p>Jag hade börjat med ${esc(p.name)}.</p>`+(p.why?`<p>${esc(p.why)}</p>`:"")+prodMini(p)}}
  if(!named&&!ks.length&&/^varför/.test(t)&&words<=4){const p=CH.focus&&byId[CH.focus]||shown[0];if(p.why)return `<p><b>${esc(p.name)}</b></p><p>${esc(p.why)}</p>`}
  /* Billigare, finare, fler eller något liknande */
  if(!named){
    /* Efter flera drycker gäller "billigare" glaset vi just pratade om */
    const fp=CH.focus&&byId[CH.focus],fk=fp?CH.keys.filter(k=>fp.drinks.includes(k)||fp.cat===k):[],keys=ks.length?ks:fk.length?fk:CH.keys,pool=poolOf(keys).filter(inStock),of=ks.length?CH.keys.join()!==ks.join():false;
    if(!of&&/billigare|mindre dyr|för dyr|lägre pris/.test(t)&&!/inte (?:för|så) dyr/.test(t)){const lim=fp?per(fp):Math.min(...shown.map(per)),L=pool.filter(p=>per(p)<lim).sort((a,b)=>per(b)-per(a)).slice(0,3);
      if(L.length)return `<p>De här har lägre pris per glas:</p>`+minis(L,CH.cnt);
      const lo=fp||[...shown].sort((a,b)=>per(a)-per(b))[0];return `<p>Lägre pris än så har jag inte för det du dricker. Lägst är ${esc(lo.name)}.</p>`+minis([lo],CH.cnt)}
    if(!of&&/lyxigare|finare|dyrare|exklusivare|festligare|snyggare/.test(t)){const lim=Math.max(...shown.map(per)),L=pool.filter(p=>!CH.ids.includes(p.id)&&(per(p)>lim||p.style.includes("lyx"))).sort((a,b)=>b.style.includes("lyx")-a.style.includes("lyx")||per(b)-per(a)).slice(0,3);
      if(L.length)return `<p>De här är ett steg upp:</p>`+minis(L,CH.cnt);
      const hi=[...shown].sort((a,b)=>b.style.includes("lyx")-a.style.includes("lyx")||per(b)-per(a))[0];return `<p>Finare än så har jag inte för det du dricker.</p>`+minis([hi],CH.cnt)}
    if(!ks.length&&/liknande|samma (?:stil|form|serie)|påminner om/.test(t)){const p=CH.focus&&byId[CH.focus]||shown[0],sc=x=>(x.shape===p.shape?3:0)+(FAMILY[x.shape]===FAMILY[p.shape]?2:0)+(sameSer(x,p)?2:0)+x.style.filter(s=>p.style.includes(s)).length+x.drinks.filter(d=>p.drinks.includes(d)).length,L=P.filter(x=>x!==p&&x.cat!=="karaff"&&inStock(x)&&sc(x)>1).sort((a,b)=>sc(b)-sc(a)).slice(0,3);
      if(L.length)return `<p>Mest likt ${esc(p.name)} är:</p>`+minis(L)}
    if(!ks.length&&/(?:fler|mer) (?:förslag|alternativ|glas|val)|visa (?:fler|mer|andra|några andra)|(?:något|nåt|några) an(?:nat|dra)|andra (?:förslag|alternativ|glas)|in(?:get|gen|ga) av dem|gillar inte (?:de|dem|den)|^fler[.!? ]*$|vad mer/.test(t)){const L=pool.filter(p=>!CH.seen.includes(p.id)).slice(0,3);
      if(L.length)return `<p>Här är fler:</p>`+minis(L,CH.cnt);
      return `<p>Det var alla glas jag har till det. Vill du se hela sortimentet?</p>`+lnk("handla/","Se alla glas")}}
  /* Nytt antal, ny budget eller ett krav: samma dryck som nyss */
  const b=priceIn(t),n=guestsIn(t)||countIn(b?t.replace(b[0]," "):t)||(!b&&words<=3?buyCount(" ta "+t).glas:0),ex=/diskmaskin/.test(t)?"som tål diskmaskin":/färg/.test(t)?"färgade":/munblås|tunna(?![a-zåäö])/.test(t)?"munblåsta":"";
  if(!named&&!ks.length&&CH.keys.length&&(b||n||ex)&&!/varför|hur |vad är|skillnad|glas till|vilke[tn]a? glas|present|gåva|julklapp|(?:^|\s)kan (?:man|jag)|kristall|^(?:har ni|finns det|säljer ni|visa|jag (?:söker|letar))/.test(t)){const bud=b?+b[1].replace(/\s/g,""):CH.b,c=n||CH.cnt;return CH.keys.length>1?manyDrinks((c?c+" gäster ":"")+(bud?"under "+bud+" kr":""),CH.keys):answer(compose(CH.keys,{cnt:c,b:bud,gift:CH.gift,extra:ex}))}
  return null}
function talk(raw){
  raw=tolka(raw);
  const t=svQuery(raw).trim().replace(/\s+/g," ");
  const ks=drinkKeys(t),know=/skillnad|varför|behöver (?:man|jag|vi) (?:verkligen )?(?:olika|flera)|måste|(?:^|\s)hur(?! många)|vad är|ska man|kan man|samma glas|(?:ett|vilket) (?:vin)?glas .{0,20}både|temperatur|grader|(?:^|\s)eller(?:\s|$)|hatar|inte /.test(t);
  let h=followUp(t,raw);
  if(h===null)h=blandaSvar(t,raw)||null;
  if(h===null&&ks.length>1&&!know&&!namedIn(t,raw).length&&/,|(?:^|\s)(?:och|samt|plus|sedan|sen)(?:\s|$)|&/.test(t))h=manyDrinks(t,ks)||null;
  if(h===null)h=answer(raw);
  /* Glas till en drink vi har receptet på: länken till receptet följer med */
  const dn=drNamnd(t);if(dn&&h.includes("data-add=")&&!h.includes('href="drinkar/'))h+=lnk(`drinkar/${dn.id}/`,"Se receptet i Drinkboken");
  /* Minnet: glasen som visades, drycken, antalet och budgeten */
  const ids=[...new Set([...h.matchAll(/data-add="([^"]+)"/g)].map(m=>m[1]))].filter(i=>byId[i]),N=namedIn(t,raw),b=priceIn(t),n=guestsIn(t)||countIn(b?t.replace(b[0]," "):t);
  if(ks.length&&ks.join()!==CH.keys.join()){CH.seen=[];CH.gift=false;if(!CH.cnt||n)CH.b=0}
  if(ids.length){CH.ids=ids;CH.focus=ids.length===1?ids[0]:null;CH.seen=[...new Set([...CH.seen,...ids])]}
  if(N.length===1)CH.focus=N[0].id;
  if(ks.length)CH.keys=ks;if(n)CH.cnt=n;if(b)CH.b=+b[1].replace(/\s/g,"");if(/present|julklapp|gåva/.test(t))CH.gift=true;
  return h}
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
 ["Mitt glasskåp","Dina glas, listor och köp","glasskap/",/logga|konto|glasskåp|min(?:a|)? (?:köp|glas|ordrar|order|beställning)|mitt köp|kvitto|(?:^|\s)order(?![a-zåäö])|(?:^|\s)beställning(?![a-zåäö])|orderhist|favorit|lösenord/],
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
  const ask=serviceAnswer(t),pre=w=>w.toLowerCase().startsWith(t),
    /* Den som skriver namnet på en sida ("bröllopslista") får sidan överst, före glasen */
    namn=t.length>5?SITEIX.find(x=>pre(x[0])):null,
    /* En drink vid namn, eller alla drinkar med samma sprit */
    dn=drNamnd(t),bas=DRBAS.find(x=>x[0]!=="alla"&&x[0]!=="utan"&&(t===x[0]||new RegExp("^"+x[0]+"drink").test(t))),
    drk=dn?[dn]:bas?DRINKAR.filter(d=>d.bas.includes(bas[0])).slice(0,3):t.length>3?DRINKAR.filter(d=>pre(d.n)).slice(0,3):[],
    pages=SITEIX.filter(x=>x!==namn&&(x[3].test(t)||(t.length>3&&pre(x[0])))).slice(0,3),
    sets=SETS.filter(s=>s.it.every(i=>slot(i[0]))&&t.length>3&&(s.name.toLowerCase().includes(t)||t.includes(s.name.toLowerCase().replace(/(?:en|et)$/,"")))).slice(0,2),
    W=t.split(/[^a-zåäöé]+/).filter(w=>w.length>3&&!GSTOP.test(w)&&!/glas(?:en|et)?$/.test(w)),
    arts=W.length?ART.map(a=>{const ti=a[2].toLowerCase(),ing=a[3].toLowerCase(),br=a[4].join(" ").toLowerCase();return [a,W.reduce((n,w)=>{const s=w.length>5?w.slice(0,-1):w;return n+(ti.includes(s)?4:ing.includes(s)?2:br.includes(s)?.5:0)},0)/W.length]}).filter(x=>x[1]>=(glas?2:1)).sort((a,b)=>b[1]-a[1]).slice(0,glas?2:3).map(x=>x[0]):[];
  /* Hittar vi varken glas eller hjälp svarar glassommelierens kunskapsbank */
  const kb=!ask&&!namn&&!dn&&(!glas&&!pages.length||/^(?:hur|varför|vad är|ska man|kan man|när ska)(?![a-zåäö])|presentkort|gåvokort/.test(t))?kbAnswer(t,q+"?",false):"";
  const rows=(dn?[]:drk).map(d=>siteRow("drinkar/"+d.id+"/",esc(d.n),"Recept i Drinkboken")).concat(pages.map(x=>siteRow(x[2],x[0],x[1],x[4]))).concat(sets.map(s=>siteRow("set/",s.name,"Färdigt set"))).concat(arts.map(a=>siteRow("journal/"+a[5]+"/",esc(a[2]),"Guide i Glasjournalen")));
  if(!ask&&!kb&&!namn&&!dn&&!rows.length)return {};
  /* Ett svar på en fråga står överst, före glasen */
  return {any:true,first:(dn?`<div style="margin-bottom:14px">${siteRow("drinkar/"+dn.id+"/",esc(dn.n),"Recept i Drinkboken")}</div>`:"")+(namn?`<div style="margin-bottom:14px">${siteRow(namn[2],namn[0],namn[1],namn[4])}</div>`:"")+(ask||kb?`<div class="s-ans msg bot">${ask||kb}</div>`:""),rest:rows.length?`<span class="mono s-h">${glas?"Mer om det du söker":"Hjälp och guider"}</span><div>${rows.join("")}</div>`:""};
}
