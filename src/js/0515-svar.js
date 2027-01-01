/* ---------- Glassommelierens svar (answer) ----------
   Hör till den del som hämtas när sidan har visats, se 0425-prat.js. */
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
  const vk=vardagKop(t);if(vk)return vk;
  const broke=/trasig|krossa|gick sönder|gått sönder|slagit sönder|i kras(?![a-zåäö])|går sönder i|spruck(?:e|n)|i bitar|sprick(?:a|or)(?![a-zåäö])|skadat|tappa(?:t|de)|slog sönder/.test(t);
  if(/spåra|spårning|var är (?:mitt|min|mina|vårt) ?(?:paket|order|beställning|glas|leverans)|orderstatus|status på|(?:paket|order|beställning|leverans|glas)(?:et|en)? (?:har |är )?(?:fortfarande )?(?:inte|aldrig|ej) (?:har )?(?:kommit|dykt upp|levererat|framme|fram(?![a-zåäö]))|försena/.test(t))return `<p>Varje paket får egen spårning, och länken kommer i mejlet när paketet skickas. Dina köp ligger i Mitt glasskåp.</p>[[v:<p class="note">Visningsversion: inget skickas än.</p>|]]`+lnk("glasskap/","Öppna Mitt glasskåp")+lnk("om/","Kontakta oss");
  if(/presentinslag|present ?papper|slå(?:r)? (?:ni )?in |inslaget|inslagna/.test(t))return ADDP.wrap===null?`<p>Presentinslagning finns inte just nu.</p>`:`<p>Ja. Presentinslagning med kort kostar ${kr(ADDP.wrap)} per förpackning. Du väljer den på glasets sida, innan du lägger glaset i varukorgen.</p>[[v:<p class="note">Visningsversion: priset är ett exempel.</p>|]]`+lnk("present/","Öppna Presentguiden");
  if(/hämta (?:upp )?(?:i|själv|hos er|på) ?(?:butik|er|lager)?/.test(t)&&/butik|själv|hos er/.test(t))return `<p>Vi har ingen fysisk butik att hämta i. Du hämtar hos ett ombud eller i ett paketskåp nära dig, eller får glasen hem.</p>`+lnk("villkor/","Läs köpvillkoren","l-kop");
  if(/(?:^|\s)vas(?:er|en)?(?![a-zåäö])|ljusstak|tallrik|bestick|servis(?![a-zåäö]*glas)|porslin(?!s?kopp)|servett|kastrull/.test(t)&&!/glas/.test(t))return `<p>Vi säljer bara glas, koppar och karaffer. Porslinet, besticken och servetterna i Dukningsstudion är till för att visa hur bordet kan se ut.</p>`+lnk("handla/","Se alla glas");
  if(/(?:för|till|via|som|åt|mitt|vårt|ett) (?:mitt |vårt |ett |en )?(?:företag|restaurang|kontor|krog|café|kafé|bar(?=[?!. ]*$)|hotell|pub)|företagsköp|företagskund|företagsfaktura|utan moms/.test(t)&&!/företagsgåva|present/.test(t))return `<p>Butiken är gjord för privatpersoner. Vill du köpa till ett företag, en förening eller en restaurang, hör av dig till oss.</p>`+lnk("om/","Kontakta oss");
  if(!landI(t)&&!/butik i|affär i/.test(t)&&/utomlands|norge|danmark|(?:^|[^a-zåäö])åland|(?:^|[^a-zåäö])island|finland|tyskland|andra länder|inom eu/.test(t))return `<p>[[v:Vart vi kan skicka bestäms när avtalen med glasbruken är klara. Just nu är sajten gjord för leverans i Sverige.|Vi skickar bara inom Sverige.]]</p>[[v:<p class="note">Visningsversion: inget skickas än.</p>|]]`;
  if(/frakt|leveranskostnad|kostar leverans/.test(t))return `<p>Frakten är ${kr(SHIP.skap)} till paketskåp, ${kr(SHIP.ombud)} till ombud och ${kr(SHIP.hem)} för hemleverans på kvällen. Över ${kr(SHIP.free)} är paketskåp och ombud fria.</p>[[v:<p class="note">Visningsversion: priserna är exempel och inget skickas än.</p>|]]`+lnk("villkor/","Läs köpvillkoren","l-kop");
  if(/(?:när|hur snabbt|hur lång tid).{0,30}(?:pengar|återbetal)/.test(t))return `<p>Ångrar du ett köp ska pengarna komma tillbaka inom 14 dagar från att vi får veta det, enligt lag. Vi får vänta tills glasen har kommit tillbaka, eller tills du visar att du har skickat dem.</p>[[v:<p class="note">Visningsversion: ingen betalning tas.</p>|]]`+lnk("villkor/","Läs om ångerrätten","l-anger");
  if((!broke||/ångra|ångerrätt/.test(t))&&/retur|lämna tillbaka|skicka tillbaka|ångra|ångerrätt|öppet köp|pengarna tillbaka/.test(t))return `${/grav(?:yr|er)|namn på/.test(t)?"<p>Ett glas med gravyr görs efter din beställning. Sådana varor omfattas normalt inte av ångerrätten, så läs texten en extra gång innan du beställer.</p>":""}<p>Du har 14 dagars ångerrätt enligt lag. Du ångrar med knappen Ångra avtalet här i sidfoten, eller vid köpet i Mitt glasskåp.</p>[[v:<p class="note">60 dagars öppet köp är ett exempel i visningsversionen.</p>|]]`+lnk("villkor/","Läs om ångerrätten","l-anger");
  if(!(countIn(t)>1&&drinkKeys(t).length)&&/vad kostar (?:ett|era|de|dom|ert|glasen) ?(?:glas)?(?:en)?(?: ungefär| på ett ungefär| hos er)?(?:\?|$|\.)|samma pris|prisklass|(?:vad|var) ligger (?:priset|priserna|ni i pris)|hur dyra är (?:glasen|era glas|de|ni)/.test(t)){const L=P.filter(p=>p.cat!=="karaff").map(per);
    return `<p>Priset är olika för varje glas, från ${kr(Math.min(...L))} till ${kr(Math.max(...L))} per glas. Det står på varje kort, bredvid förpackningens pris.</p>`+lnk("handla/","Se alla glas")}
  if((broke||!styckFinns())&&!/visa/.test(t)&&/bara ett|ett enda|(?:köpa|beställa|ta) (?:till )?(?:bara|endast) (?:ett|en|två|tre|\d)|enstaka|styckvis|per styck|lösa glas|lösglas|köpa ett glas/.test(t))return `<p>Glasen säljs i förpackningar. Hur många som ingår står vid priset på varje glas, tillsammans med priset per glas.</p>${broke?"<p>Har du glaset i Mitt glasskåp trycker du på det och väljer Ett gick sönder.</p>":""}`+(broke?lnk("glasskap/","Öppna Mitt glasskåp"):lnk("handla/","Se alla glas"));
  if(broke)return `<p>Har du glaset i Mitt glasskåp trycker du på det och väljer Ett gick sönder. Kom glaset trasigt i paketet har du rätt att reklamera enligt lag.</p>[[v:<p class="note">Krossgarantin är ett exempel i visningsversionen.</p>|]]`+lnk("glasskap/","Öppna Mitt glasskåp")+lnk("villkor/","Läs om reklamation","l-reklamation");
  if(/leveranstid|hur snabbt|när kommer|hur lång tid|levereras|leverans/.test(t))return `<p>Leveranstiden står på varje glas sida, under köpknappen.</p>[[v:<p class="note">Visningsversion: tiderna är exempel och inget skickas än.</p>|]]`;
  if(/betal|klarna|swish|faktura/.test(t))return `<p>I kassan kan du betala med: ${BETALT}.</p>[[v:<p class="note">Visningsversion: ingen betalning tas.</p>|]]`;
  return "";
}
/* Bly och ursprung: bara det som tillverkaren har lämnat. Tomt svar = uppgiften finns inte */
function faktaSvar(t,p){
  if(/bly(?!g)/.test(t)){
    if(p)return p.lead?`<p>${esc(p.name)}: <span>${leadTxt(p)}.</span></p>`+prodMini(p):"";
    const K=P.filter(x=>x.lead);if(!K.length)return"";const F=K.filter(x=>x.lead==="fritt");
    return `<p>${F.length===P.length?"Ja, alla glas i butiken är blyfria enligt tillverkarna.":`${F.length} av ${P.length} glas är blyfria enligt tillverkaren. För de andra står det på glasets sida.`}</p>`+(F.length<P.length?stockFirst(F).slice(0,3).map(x=>prodMini(x)).join(""):"")}
  if(p)return p.origin?`<p>${esc(p.name)} <span>tillverkas i ${esc(p.origin)}.</span></p>`+prodMini(p):"";
  const O=P.filter(x=>x.origin);if(!O.length)return"";
  const land=[...new Set(O.map(x=>x.origin))],sv=/svensk/.test(t)?"Sverige":land.find(l=>t.includes(l.toLowerCase())),L=sv?O.filter(x=>x.origin===sv):[];
  if(sv)return L.length?`<p>De här tillverkas i ${esc(sv)}:</p>`+stockFirst(L).slice(0,3).map(x=>prodMini(x)).join(""):`<p>Inget glas i butiken tillverkas i ${esc(sv)}, så vitt vi vet.</p>`;
  return `<p>Glasen i butiken tillverkas i: ${esc(listJoin(land))}. Landet står på varje glas sida.</p>`}
/* Rätt guide ur Journalen för en fråga: ord i rubriken väger tyngst */
/* Ord som inte säger vad frågan handlar om. Förr matchade "till" i en rubrik "tillbaka" och "tillverkade", så en fråga om returen fick en guide */
const GSTOP=/^(och|eller|att|det|den|för|med|som|till|vad|hur|när|ska|jag|man|ett|har|inte|glas|glaset|glasen|vilket|vilka|mellan|bör|vid|från|kan|vill|dina|mina|vara|bra|samma|hemma|hem|varje|olika|passar|funkar|fungerar|kommer|komma|får|fick|gör|göra|går|ger|vill|behöver|behövs|mycket|många|alla|allt|bara|under|över|efter|innan|också|mitt|min|din|ditt|våra|vår|ni|er|era|en|på|av|om|så|är|blir|ha|ta|tre|två|fem|kväll|dag|väljer|välja|välj|tänker|frågan|bort|borta|tillbaka|ihop|varje|räcker|täcker|beror|dricker|dricka|druckit|kring|rätt|ofta|minst|mest|runt|omkring|cirka|ungefär|högst|högsta|kronor|styck|kostar)$/;
function guideFor(t){const W=[...new Set(t.split(/[^a-zåäöé]+/).filter(w=>w.length>2&&!GSTOP.test(w)))];let best=null,bs=0;
  const ws=x=>x.toLowerCase().split(/[^a-zåäöé]+/).filter(w=>w&&!GSTOP.test(w)),pre=(a,b)=>{let i=0;while(i<a.length&&a[i]===b[i])i++;return i},hit=(w,L)=>L.some(x=>x===w||(w.length>=4&&x.length>=4&&pre(w,x)>=Math.max(4,Math.min(w.length,x.length)-2)));
  ART.forEach(a=>{const ti=ws(a[2]),ing=ws(a[3]),s=W.reduce((n,w)=>n+(hit(w,ti)?(w.length>=5?3:2):hit(w,ing)?1:0),0);if(s>bs){bs=s;best=a}});return bs>=2&&!GINTE.test(t)?best:null}
/* Frågor om köpet, kontot och sajten får aldrig en guide om glas */
const GINTE=/paket|leverans|leverera|skicka|beställ|(?:^|\s)order|(?:^|\s)köp(?:et|te|t)?(?![a-zåäö])|retur|betal|pengar|faktura|konto|lösenord|lista|mejl|kundtjänst|rabatt|kalori|tillverka|kina(?![a-zåäö])/;
const guideMsg=a=>`<p><b>${esc(a[2])}</b></p><p>${esc(a[3])}</p>`+lnk("journal/"+a[5]+"/","Läs guiden");
const VOCAB_ART={...TN_ART,vin:"vinglas-till-vilka-viner"};
/* Reserven när ingen AI finns: svarar bara ur produktdatan. Saknas en uppgift säger vi det. */
function answer(raw){
  const t=svQuery(raw);
  const names=namedIn(t,raw),named=names[0];
  const rakt=fragaForst(t,raw)||jmf(t,raw,names)||markeSvar(t,raw,names)||fragaGlas(t,raw,names)||fragaMat(t,raw);if(rakt)return rakt;
  const vt=saknarSvar(t)||(names.length?"":saknadForm(t)||gammalStil(t))||serieSvar(t)||drinkSvar(t)||verktygSvar(t,named)||vardagMer(t,named);if(vt)return vt;
  /* Det man inte tycker om ska inte föreslås */
  const no=/alkohol/.test(t)?null:t.match(/(?:hatar|gillar (?:verkligen )?inte|tycker inte om|dricker (?:aldrig|inte)|vill inte ha)\s+([a-zåäöé]+(?:\s[a-zåäöé]+)?)/);
  if(no){const bad=VOCAB.filter(([k,,r])=>k==="drink"&&r.test(no[1])).map(x=>x[1]),rest=t.replace(no[0]," ");
    if(bad.length&&!VOCAB.some(([k,,r])=>k==="drink"&&r.test(rest)))return `<p>Då hoppar vi över det. Vad dricker du gärna i stället?</p>`+stockFirst(P.filter(p=>p.cat!=="karaff"&&!bad.some(d=>p.cat===d||p.drinks.includes(d)))).sort((a,b)=>b.pop-a.pop).slice(0,3).map(p=>prodMini(p)).join("");
    if(bad.length&&raw!==rest)return answer(rest)}
  if(/i lager|slutsål|(?:finns|är) .{0,30}(?:slut|kvar)(?![a-zåäö])/.test(t)&&!/skåp|sönder/.test(t)){
    const dnl=drNamnd(t),LG=names.length?names:dnl&&drGlas(dnl,true)?[drGlas(dnl,true)]:drinkKeys(t).length?poolOf(drinkKeys(t)):[];
    if(LG.length)return LG.slice(0,3).map(p=>`<p>${esc(p.name)} ${inStock(p)?"finns i lager.":"är slut just nu."}</p>`+prodMini(p)).join("")+`[[v:<p class="note">Visningsversion: lagret är ett exempel.</p>|]]`;
    const out=P.filter(p=>!inStock(p));return `<p>${out.length?"Slut just nu är "+esc(qn(out.slice(0,5).map(p=>p.name).join(", ")))+". Resten finns i lager.":"Alla glas i butiken finns i lager."}</p>[[v:<p class="note">Visningsversion: lagret är ett exempel.</p>|]]`+lnk("handla/","Se alla glas")}
  const pk=/hur många (?:glas )?(?:är det |ingår |finns det |får (?:man|jag) |är )?(?:i|per) (?:en |ett |varje |förpackningen)?\s?(?:förpackning|paket|kartong|låda|ask)?|hur många (?:glas )?ingår|förpackningsstorlek/.test(t)&&/förpackning|paket|kartong|låda|ask(?![a-zåäö])|ingår/.test(t)||/\d\s?-?\s?pack(?![a-zåäö])/.test(t)&&!drinkKeys(t).length;
  if(pk){if(named)return `<p>${esc(named.name)}: <span>${packTxt(named)}</span>, <span>${kr(named.price)}</span>.</p>`+prodMini(named);
    const n=[...new Set(P.map(p=>p.pack))].sort((a,b)=>a-b);return `<p>Det är olika. Förpackningarna i butiken har ${n.length>1?n.slice(0,-1).join(", ")+" eller "+n[n.length-1]:n[0]} glas. Antalet står vid priset, tillsammans med priset per glas.</p>`+lnk("handla/","Se alla glas")}
  if(/dyrast|högst pris|exklusivaste/.test(t)&&!named)return `<p>Högst pris per glas i sortimentet:</p>`+stockFirst(P.filter(p=>p.cat!=="karaff").sort((a,b)=>per(b)-per(a))).slice(0,3).map(p=>prodMini(p)).join("")+karaffPris();
  const kloka=smartAnswer(t,raw)||(names.length?"":vardagGlas(t));if(kloka)return kloka;
  if(/(?:^|[^a-zåäö])(?:vikt(?:en)?|väger|gram|tung(?:t|a)?)(?![a-zåäö])/.test(t)){const W=P.filter(p=>p.weight&&p.cat!=="karaff").sort((a,b)=>a.weight-b.weight);
    if(named&&named.weight)return `<p>${esc(named.name)} <span>väger ${weightTxt(named)}, enligt tillverkaren.</span></p>`+prodMini(named);
    if(!named&&W.length)return `<p>De här väger minst, enligt tillverkaren:</p>`+W.slice(0,3).map(p=>`<p><b>${esc(p.name)}</b><br><span>${weightTxt(p)}</span></p>`+prodMini(p)).join("");
    return esc(named?"Vikten för "+named.name+" har vi inte verifierad än, så jag vill inte gissa.":"Vikten har vi inte verifierad i produktdatan än, så jag vill inte gissa.")+(named?prodMini(named):"")}
  if(/bly(?!g)|ursprung|tillverka(?:s|d|de) i|var (?:tillverkas|är .{0,14}(?:tillverkad|gjord)|görs|kommer .{0,14}(?:glasen|ifrån|från))|gjord(?:a|t)? i |varifrån kommer|svenska glas|vilket land/.test(t)){const f=faktaSvar(t,named);if(f)return f;return "Den uppgiften har vi inte verifierad i produktdatan än, så jag vill inte gissa. Vi lägger bara upp fakta från tillverkaren."}
  /* En fråga om ett visst glas besvaras först, med det som står i produktdatan */
  if(named){const p=named,head=`<b>${esc(p.name)}</b>`;
    if(/mått|hög|höjd|bred|rymmer|volym|hur stor/.test(t))return head+`<p>${cm(p.h)} hög, ${cm(p.d)} bred och rymmer ${cl(p.vol)}.</p>[[v:<p class="note">Måtten är exempel i visningsversionen.</p>|]]`+prodMini(p);
    if(/pris|kostar|kosta(?![a-zåäö])/.test(t))return head+`<p>${kr(p.price)} för ${packTxt(p)}.</p>`+prodMini(p);
    if(/diskmaskin|diska|sköt|tvätta|rengör/.test(t)&&!/passar/.test(t))return head+`<p>${careTxt(p)}</p>`+prodMini(p);
    return head+(p.why?`<p>${esc(p.why)}</p>`:"")+`<p><span>Passar till:</span> ${drinkList(p).map(d=>`<span>${esc(d)}</span>`).join(", ")}.</p><p>${careTxt(p)}</p>`+prodMini(p)}
  const drinks=VOCAB.filter(([k,,r])=>k==="drink"&&r.test(t)).map(([,v])=>v);
  const b=priceIn(t);let budget=b?+b[1].replace(/\s/g,""):null;
  const gst=guestsIn(t);
  const cnt=countIn(b?t.replace(b[0]," "):t)||gst||antalSist(b?t.replace(b[0]," "):t)||null;
  const wantDish=/diskmaskin/.test(t)&&!/(?:inget|ingen|inte|utan)\s(?:en\s|någon\s)?diskmaskin/.test(t), thin=/tunn|tunt|elegant|lätt|munblås/.test(t), gift=/present|bröllop|gåva|gåvor|julklapp|födelsedag/.test(t),kulor=KULOR.test(t)&&!/te(?![a-zåäö])/.test(t),farg=(/färg|kulört/.test(t)||kulor)&&!/färglös|vinets färg|färgen på/.test(t), mine=!/när (?:får|kommer|skickas|levereras)/.test(t)&&/^vad (?:mer )?(?:saknar|behöver) jag[?!. ]*$|mitt glasskåp|mina glas|glasen jag har|saknas i/.test(t)&&!/fläck|grumlig|kalk|diska|sköt|polera|torka|repor|matta|lukta/.test(t);
  if(/mitt set|min stil|komplettera|lägga till|vad mer|passar mig/.test(t))return setAdvice();
  /* Frågor om köpet, om ett märke, om många gäster och om kunskap går före förslagen på glas */
  const svc=budget?"":serviceAnswer(t);if(svc)return svc;
  const mk=brandsIn(raw)[0],br=mk?[mk]:BRANDS.find(b=>new RegExp("(?:^|[^a-zåäö])"+b[0].toLowerCase().replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"(?:$|[^a-zåäö])").test(t));
  if(br){const own=P.filter(p=>p.brand===br[0]),n0=esc(qn(br[0]));let U=own;
    if(drinks.length)U=own.filter(p=>drinks.some(d=>p.drinks.includes(d)||p.cat===d));
    if(budget){const c=p=>/per glas|styck/.test(t)?per(p):Math.ceil((cnt||p.pack)/p.pack)*p.price;U=(U.length?U:own).filter(p=>c(p)<=budget)}
    return own.length?`<p>${U.length?`Från ${n0} har vi:`:`Just det har vi inte från ${n0}. De här glasen har vi:`}</p>`+stockFirst(U.length?U:own).slice(0,3).map(p=>prodMini(p)).join("")+(own.length>3?`<a class="small-btn" href="handla/" data-go="marke:${esc(br[0])}">Se alla från ${n0}</a>`:""):`<p>${esc(qn(br[0]))} finns inte i sortimentet än. Bevaka märket under Varumärken, så sparas det i Mitt glasskåp.</p>`+lnk("varumarken/","Öppna Varumärken")}
  /* Frågor om sajten och verktygen, och allmänna frågor om glas och dryck, besvaras ur kunskapsbanken (052-kunskap.js).
     Ber kunden om glas till en dryck svarar vi med glasen, om det inte är en fråga om varför eller hur. */
  if(mine&&!/vad är|hur fungerar|vad finns|logga|konto/.test(t)){const r=recommend(3,S.owned.map(o=>o.id));return (S.owned.length?`Du har ${S.owned.length} sorters glas i Mitt glasskåp. Det här kompletterar dem:`:"Du har inga glas i Mitt glasskåp än. Det här är bra att börja med:")+r.map(x=>prodMini(x.p)).join("")}
  /* En present med en dryck i frågan: glasen till drycken, inte det allmänna presentsvaret */
  if(!budget&&!cnt&&!(drinks.length&&/present|julklapp|gåva|fyller|(?:till|åt) (?:min|mitt|mina|en) /.test(t)&&!/hur |vad är|varför/.test(t))){const want=drinks.length&&/har ni|vilket glas|vilka glas|föreslå|letar|vill ha|behöver|köpa|tips på/.test(t)&&!/varför|skillnad|vad är|hur (?!många)|temperatur|grader/.test(t);
    const kb=kbAnswer(t,raw,want);if(kb)return kb}
  /* Middag med mat och gäster: vad man brukar dricka till, glaset, och bordet för rätt antal */
  if(gst&&!budget&&V(MATORD).test(t)){const kb=kbAnswer(t,raw,false);if(kb)return kb+(gst>1&&gst<=GMAX?`<p style="margin-top:8px"><a class="small-btn" href="dukning/" data-season="middag" data-gaster="${gst}">Öppna bordet</a></p>`:"")}
  const many=gst;
  if(!drinks.length&&!budget&&((many>=3)||(/bröllop/.test(t)&&/gäst|vi ska|gifta/.test(t))))return `<p>${many?`För ${many} gäster är Färdiga set enklast.`:"För många gäster är Färdiga set enklast."} Välj ett set och ställ in antalet gäster, så räknas förpackningarna om.</p>${/bröllop|gifta/.test(t)?"<p>Ska ni gifta er kan ni samla önskningarna i Bröllopslistan och dela länken med gästerna.</p>":"<p>Vill du se bordet först dukar du det i 3D i Dukningsstudion.</p>"}`+lnk("set/","Se färdiga set")+(/bröllop|gifta/.test(t)?lnk("brollop/","Öppna Bröllopslistan"):lnk("dukning/","Duka bordet"));
  const ask=/\?|skillnad|varför|hur(?![a-zåäö])|vad är|när ska|ska man|kan man|tips|guide/.test(t);
  const know=/skillnad|varför|hur(?![a-zåäö])|vad är|när ska|ska man|kan man|måste man/.test(t);
  const gf=(/sköt|tvätta|rengör|torka|ta hand om|diska(?!maskin)/.test(t)&&!/diskmaskin/.test(t)?artOf("skota-glas"):null)||guideFor(t);
  const guide=gf||(drinks.length?artOf(VOCAB_ART[drinks[0]]):null);
  if(!budget&&!cnt&&((gf&&know)||(guide&&ask&&!drinks.length)))return avSaker(t,raw)||guideMsg(gf&&know?gf:guide);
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
  if(drinks.length&&/mått|hur (?:stor|hög)|storlek/.test(t)&&L.length)return `<p>Så här stora är de:</p>`+stockFirst(L).slice(0,3).map(p=>`<p><b>${esc(p.name)}</b><br><span>${cl(p.vol)}</span>, <span>${cm(p.h)} hög</span>, <span>${cm(p.d)} bred</span></p>`+prodMini(p)).join("")+`[[v:<p class="note">Måtten är exempel i visningsversionen.</p>|]]`;
  if(thin)L.sort((a,b)=>(b.props.includes("munblast")+b.props.includes("kristall"))-(a.props.includes("munblast")+a.props.includes("kristall")));
  if(gift)L.sort((a,b)=>b.occ.includes("present")-a.occ.includes("present"));
  const tough=/tålig|hållbar|slitstark|inte går sönder|stryktålig|tål att .{0,14}(?:tapp|stöt|fall)|tål (?:barn|slag|stötar)/.test(t);
  if(tough)L.sort((a,b)=>b.occ.includes("vardag")-a.occ.includes("vardag"));
  if(drinks[0]==="champagne"&&!/coupe|skål/.test(t))L.sort((a,b)=>(b.shape==="flojt")-(a.shape==="flojt"));
  const first=(...s)=>L.sort((a,b)=>s.includes(b.shape)-s.includes(a.shape));
  const fo=formTill(t);if(fo&&(fo[0]!=="tumbler"||drinks.includes("cocktail")))first(...fo);
  /* Espresso i den lilla koppen, cappuccino och latte i den stora */
  if(drinks.includes("kaffe")&&/espresso|ristretto|macchiato|cortado/.test(t))L.sort((a,b)=>(a.cat==="kaffe"&&a.vol<=12?0:1)-(b.cat==="kaffe"&&b.vol<=12?0:1));
  else if(drinks.includes("kaffe")&&/cappuccino|latte|flat white|stor(?:a|t)? (?:kopp|kaffe)/.test(t)){const S=L.filter(p=>p.vol>=14);if(S.length)L=S}
  L=stockFirst(L);
  if(/billig|lägst pris|lägsta pris/.test(t)&&!budget)return `<p>${drinks.length?"Lägst pris per glas för det du frågar om:":"Lägst pris per glas i sortimentet:"}</p>`+minis(stockFirst([...L].sort((a,b)=>per(a)-per(b))).slice(0,3),cnt);
  if(!drinks.length&&!budget&&!wantDish&&!gift&&!farg&&!thin&&!tough){
    const sh=Object.keys(SHNAME).find(k=>new RegExp("(?:^|[^a-zåäö])(?:"+SHNAME[k].toLowerCase()+(k==="coupe"?"|coupe":"")+")(?:ar|arna|en|er|na|s)?(?:$|[^a-zåäö])").test(t));
    if(sh&&!know){const F=P.filter(p=>p.shape===sh),G=P.filter(p=>p.shape!==sh&&FAMILY[p.shape]===FAMILY[sh]),L3=(F.length?F:G).slice(0,3);
      if(L3.length)return `<p><b>${esc(SHNAME[sh])}</b></p><p>${F.length?"Det här har vi i sortimentet:":"Den formen finns inte i sortimentet än. Närmast är:"}</p>`+minis(L3,countIn(t)||(ordna(raw).rad.find(x=>x.L&&x.n&&!x.pk)||{}).n||0)+(guide?`<p style="margin-top:8px">${lnk("journal/"+guide[5]+"/",esc(guide[2]))}</p>`:"")}
    if(/populär|bästsälj|mest sålda|rekommendera|snygg|tips på glas|vad ska jag köpa|något fint/.test(t)&&!guide)return `<p>Här är några av våra favoriter:</p>`+[...P].filter(p=>p.cat!=="karaff").sort((a,b)=>b.pop-a.pop).slice(0,3).map(p=>prodMini(p)).join("")+`<p class="note">Berätta vad du ska dricka, så blir förslaget mer träffsäkert.</p>`;
  }
  if(!drinks.length&&!budget&&!wantDish&&!gift&&!farg&&!thin&&!tough)return guide?guideMsg(guide):forstarInte();
  if(!L.length)return "Det har jag inget bra svar på i vårt sortiment. Prova att beskriva drycken, så hittar jag närmaste alternativ.";
  /* Utan antal räknar vi en förpackning. Det som ryms i budgeten visas först, och bara det om något ryms. */
  /* "100 glas under 50 kr" är ett pris per glas, inte en budget för alla */
  const styckP=budget&&cnt>1&&budget/cnt<Math.min(...P.map(per))/2;if(styckP)budget*=cnt;
  const packsOf=p=>cnt?packsFor(p,cnt):1,cost=p=>packsOf(p)*p.price,each=p=>p.price/p.pack,fits=p=>!budget||cost(p)<=budget,any=L.some(fits);
  /* Ryms ingen hel förpackning men glasen gör det räknat per glas, visar vi dem och säger det rakt ut. */
  const perGlas=budget&&!any&&!cnt&&L.some(p=>each(p)<=budget);
  L=(perGlas?L.filter(p=>each(p)<=budget):budget&&any?L.filter(fits):budget?[...L].sort((x,y)=>cost(x)-cost(y)):L).slice(0,3);
  const intro=budget?(cnt&&!styckP?`<p>För ${cnt} glas och ${kr(budget)} blir det ${kr(Math.round(budget/cnt))} per glas.</p>`:"")+`<p>${any?(cnt?"Det här passar:":"Det här ryms i budgeten:"):perGlas?"Ingen hel förpackning ryms i budgeten. Räknat per glas ryms de här:":"Inget ryms i budgeten. Närmast är:"}</p>`:`<p>${L.length===1?"Här är ett förslag":"Här är "+L.length+" förslag"}${cnt?" för "+cnt+" glas":""}:</p>`;
  return (kulor?`<p>Vilka färger som finns ser du på varje glas. Här är glasen i färg:</p>`:"")+(tough?`<p class="note">Hur tåligt ett glas är står inte i produktdatan än, så det vill jag inte gissa. De här är gjorda för vardagen.</p>`:"")+intro+L.map(p=>prodMini(p,Math.min(QMAX,packsOf(p))).replace("</small>",`${budget||cnt?`${cnt?` · <span>${packsOf(p)} × ${packTxt(p)}</span>,`:" ·"} <span>${kr(cost(p))} totalt</span>${fits(p)||perGlas?"":` · <span>över budget</span>`}`:""}</small>`)).join("")+overTak(L,cnt)+(L[0].why?`<p style="margin-top:8px">${esc(L[0].why)}</p>`:"")+(guide?`<p style="margin-top:8px">${lnk("journal/"+guide[5]+"/",esc(guide[2]))}</p>`:"");
}
