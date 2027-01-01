/* ---------- Köpet i samtalet (version 69) ----------
   Chatten minns vad kunden håller på att köpa, inte bara vad som visades sist.
     CH.bord  {keys,n,par:[[id,[drycker]]],pk}  glasen till flera drycker ("rött, vatten och bubbel för sex")
     CH.val   glas som pekats ut ett i taget ("det dyraste", "och det billigaste"). "Ett av varje" gäller dem
     CH.put   det senaste köpet, så att "nej, bara två", "en till", "slå in det också" och "ångra" gäller rätt rad
   Ett köp känns igen på att alla ord i meningen hör till ett köp (KOPT). Finns det ett annat ord är det en ny fråga.
   kopSamtal() körs direkt efter saker() i talk(). Ett nytt sätt att säga samma sak är ett nytt ord i listorna. */
const ordset=s=>new Set(s.split(" "));
/* Småord före och efter det kunden menar: "ok", "bra", "iaf", "tack" */
const UTFYLL=/^(?:nej|nä|nää|oj|ok|okej|okay|ja|jo|japp|yes|jaha|aha|hm+|äh|perfekt|bra|toppen|super|härligt|fint|underbart|great|perfect|nice|good|då|och|men|så|sen|fast|kanon|gärna|absolut|varsågod|förresten|egentligen|alltså|just|vet du vad|and|so|then|well|actually|no|sure)(?: |$)/,
  UTFYLL2=/ (?:då|tack|please|alltså|nu|thanks|thank you|iaf|iallafall|i alla fall|ändå|snälla|va|ju|väl|också|med|too|as well|then|förresten|tack så mycket)$/;
const KOPV=/^(?:(?:jag|vi) (?:tar|köper|beställer|kör på|väljer|vill (?:köpa|ha|beställa|ta)|ska (?:ha|köpa|ta|beställa)|skulle vilja (?:ha|köpa|beställa|ta)|behöver)|ta|tar|put|köp|köper|köpa|beställ|beställer|ge mig|ge oss|kör på|välj|lägg(?: till| i| ner)?|släng i|lägga(?: till| i)?|skicka|buy|take|get me|give me|add|order|(?:i|we)(?:'?ll| will) (?:take|have)|(?:i|we)'?d like|(?:jag|i|we) (?:tar|take|want))(?= |$)/;
const KOPT=ordset("så många en ett den det dem dom de dessa båda bägge allt alla allihop allihopa alltihop hela av varje vardera paket förpackning förpackningar förpackningarna låda lådan lådor kartong set st stycken styck glas glasen glaset koppar koppen kopparna sån sådan såna sådana sånt sådant i ur på till för varukorgen korgen vagnen kundvagnen också med då nu direkt bara första andra tredje sista större största stora mindre minsta lilla billigaste dyraste billigare dyrare höga högsta låga lägsta pack packs box boxes it one ones this that these those of the each all both cart basket to my in a an person personer pers gäster oss mig åt nog utan gravyr graverat inslaget inslagna inslagen presentinslagning som present them everything");
const ANDT=ordset("nej nä nää oj vänta förlåt äh ändra ändrar byt byta gör göra öka minska antalet antal menade jag vi ska vara det räcker vill istället stället hellre i bara endast blir blev så ta tar kan du får till only make it instead just change to no sorry wait den dem dom glas glasen st stycken paket förpackningar förpackning låda lådor pack packs box boxes personer pers gäster köp köper är tack då förresten egentligen ha ju is make that lägg skulle eller bra fint lagom en ett one menar inte utan av sa skrev tänkte fel fast nog med and actually");
const ANDV=/(?:^| )(?:nej|nä|nää|oj|vänta|förlåt|bara|endast|hellre|istället|stället|ändrar?|byta?|göra?|öka|minska|menade|menar|räcker|blir bra|förresten|only|instead|make|change|sorry|no|actually)(?= |$)/;
const NUMR=()=>new RegExp("(?:^| )"+NUMO+"(?= |$)");
/* Vad som ska tas bort, eller bara vara kvar: dryckens och glasets ord */
const DRYORD={champagne:"bubbel\\S*|bubbl\\S*|champagne\\S*|skumpa\\S*|mousserande|prosecco\\S*|flöjt\\S*",rott:"rött(?: vin\\S*)?|rödvin\\S*|röda(?: vin\\S*)?",vitt:"vitt(?: vin\\S*)?|vitvin\\S*|vita(?: vin\\S*)?",vin:"vin(?:et|glas\\S*)?",vatten:"vatt\\S*",ol:"öl(?:en|et|glas\\S*)?",whisky:"whisk\\S*",cocktail:"drink\\S*|cocktail\\S*",kaffe:"kaff\\S*",te:"te(?:t|et|glas\\S*|kopp\\S*)?",dessert:"dessert\\S*|efterrätt\\S*",karaff:"karaff\\S*"};
const NEJORD="(?:inte|inget|inga|ingen|ej|utan|förutom|utom|hoppa över|hoppar över|skippa|skippar|slopa|slopar|strunta i|struntar i|stryk|ta bort|plocka bort|slipper|not|no|without|skip|except|leave out|drop)(?: (?:ha|med|något|nåt|några|någon|den|det|de|dom|någon|ett|en|any|the|just|till|glas|glasen))*";
const inteNyckel=t=>Object.keys(DRYORD).filter(k=>new RegExp("(?:^| )"+NEJORD+" (?:"+DRYORD[k]+")(?= |$)").test(t));
const renT=t=>t.replace(/[.!?,;]+/g," ").replace(/\s+/g," ").trim();
function kortT(t){let s=renT(t);for(let i=0;i<4;i++)s=s.replace(UTFYLL,"");for(let i=0;i<3;i++)s=s.replace(UTFYLL2,"");return s.trim()}
/* Antalet förpackningar utan tak. Varukorgen tar högst QMAX, och då sägs det */
const overTak=(L,n)=>n&&L.some(p=>packsFor(p,n)>QMAX)?`<p class="note">I varukorgen går det att lägga högst ${QMAX} förpackningar av samma glas. Behöver du fler hör du av dig till oss.</p>`+lnk("om/","Kontakta oss"):"";
/* Ta tillbaka det senaste köpet, rad för rad, så att andra ändringar i varukorgen ligger kvar */
function putBort(u){u.L.forEach((p,i)=>{let q=u.Q[i];for(const l of [...cart].reverse()){if(!q)break;if(l.id!==p.id||!!l.wrap!==!!u.wrap||l.grav)continue;const d=Math.min(q,l.q);l.q-=d;q-=d}});cart=cart.filter(l=>l.q>0)}
const bordL=b=>b.par.map(x=>byId[x[0]]).filter(Boolean),bordQ=(b,p)=>b.pk&&b.pk[p.id]||packsFor(p,b.n);
/* Summan för allt kunden håller på att köpa */
function bordSumma(b){const L=bordL(b);
  return L.map(p=>`<p><b>${esc(p.name)}</b><br><span>${bordQ(b,p)} × ${packTxt(p)}</span>, <span>${kr(bordQ(b,p)*p.price)}</span></p>`).join("")+`<p style="margin-top:10px">Tillsammans: <b>${kr(L.reduce((n,p)=>n+bordQ(b,p)*p.price,0))}</b></p>`+(b.pk?`<p class="note">Frakten tillkommer.</p>`:b.n?`<p class="note">Räknat för ${b.n} personer. Frakten tillkommer.</p>`:`<p class="note">En förpackning av varje. Frakten tillkommer.</p>`)+overTak(L,b.pk?0:b.n)}
function bordOm(keys,n,b){if(keys.length>1)return manyDrinks(n?n+" gäster":"",keys);
  /* En dryck kvar: samma glas som nyss stod på listan, inte nya förslag */
  /* Delade drycken glas med en annan tar vi det som är gjort för den, om det inte kostar mer */
  const x=b&&b.par.find(([,k])=>(k||[]).includes(keys[0])),p0=x&&byId[x[0]],eg=p0&&x[1].length>1?poolOf(keys).filter(q=>inStock(q)&&tnMain(q.drinks,keys[0])&&packsFor(q,n)*q.price<=packsFor(p0,n)*p0.price).sort((a,c)=>packsFor(a,n)*a.price-packsFor(c,n)*c.price)[0]:null,p=eg||p0;
  /* Det som hoppades över får aldrig följa med när kunden sedan säger "lägg i resten" */
  if(b&&CH.bord===b)CH.bord=null;
  return p?FP("Då är det här glaset kvar:")+minis([p],n):answer(compose(keys,{cnt:n}))}
function kopBord(b){const per={};bordL(b).forEach(p=>{per[p.id]={packs:Math.min(QMAX,bordQ(b,p))}});return putCart(bordL(b),{per})+overTak(bordL(b),b.pk?0:b.n)}
/* "Något liknande som tål maskin" */
function likaSvar(p,t){
  const sc=x=>(x.shape===p.shape?3:0)+(FAMILY[x.shape]===FAMILY[p.shape]?2:0)+(sameSer(x,p)?2:0)+x.style.filter(s=>p.style.includes(s)).length+x.drinks.filter(d=>p.drinks.includes(d)).length,
    fot=MEDFOT.includes(p.shape);let L=P.filter(x=>x!==p&&x.cat!=="karaff"&&inStock(x)&&sc(x)>1&&(!/disk|maskin/.test(t)||dish(x)===1)&&(!/färg/.test(t)||x.props.includes("fargat"))&&(!/munblås/.test(t)||x.props.includes("munblast"))&&(!/billig/.test(t)||per(x)<per(p))).sort((a,b)=>(MEDFOT.includes(b.shape)===fot)-(MEDFOT.includes(a.shape)===fot)||sc(b)-sc(a));const nar=L.filter(x=>x.shape===p.shape||x.drinks.some(d=>p.drinks.includes(d))&&MEDFOT.includes(x.shape)===fot);
  L=(nar.length?nar:L).slice(0,3);
  return L.length?`<p>Mest likt ${esc(p.name)} är:</p>`+minis(L,CH.cnt):""}
/* Ryms 50 cl öl i ett glas på 40? Ett ölglas behöver plats för skum */
function rymSvar(v,p){const skum=p.cat==="ol"?.9:1;
  return `<p><b>${esc(p.name)}</b><br><span>Rymmer ${cl(p.vol)}.</span></p>`+(v>p.vol?FP(`Nej, ${cl(v)} får inte plats på en gång.`):v>p.vol*skum?FP(`${cl(v)} går i om du häller till kanten, men då blir det ingen plats för skum.`):FP(`Ja, ${cl(v)} får plats${p.cat==="ol"&&v<p.vol?", med utrymme för skum":""}.`))+minis([p],CH.cnt)}
/* Hur många glas räcker pengarna till */
function forPengar(b,L){const ett=L.reduce((n,p)=>n+p.price,0);if(!ett||!L.length)return "";
  const k=Math.floor(b/ett);if(k>0&&CH.bord&&L.length>1)CH.bord={...CH.bord,pk:Object.fromEntries(L.map(p=>[p.id,Math.min(QMAX,k)]))};else if(k>0&&L.length===1)CH.cnt=Math.min(QMAX,k)*L[0].pack;
  CH.hall=CH.ids[0];if(k<1)return FP(`För ${kr(b)} går det inte ihop med en förpackning av varje. Det kostar ${kr(ett)}.`)+minis(L);
  return FP(`För ${kr(b)} räcker det så här långt:`)+L.map(p=>`<p><b>${esc(p.name)}</b><br><span>${k} × ${packTxt(p)}</span>, <span>${k*p.pack} glas</span>, <span>${kr(k*p.price)}</span></p>`).join("")+(L.length>1?`<p style="margin-top:10px">Tillsammans: <b>${kr(k*ett)}</b></p>`:"")+minis(L)}
const KORGORD="(?:varukorg(?:en)?|korg(?:en)?|kundvagn(?:en)?|vagnen|kassen)";
function kopSamtal(t,raw){
  const s=kortT(t),s0=renT(t),W=s.split(" "),words=W.length,shown=CH.ids.map(i=>byId[i]).filter(Boolean),has=shown.length>0,N=namedIn(t,raw),ks=drinkKeys(t),
    fok=CH.focus&&byId[CH.focus]||(shown.length===1?shown[0]:null),nm=s.match(NUMR()),n=tal(nm&&nm[1]),pk=/(?:^| )(?:paket|förpackning(?:ar(?:na)?)?|lådor|låda|kartong|packs?|box(?:es)?)(?= |$)/.test(s);

  /* 1. Varukorgen: se den, töm den, ångra */
  if(new RegExp("^(?:(?:vad|vilka glas|what) (?:har jag|ligger|finns|är|har vi|is|do i have)(?: nu)?(?: i| in)(?: min| my| the)? "+KORGORD+"|(?:visa|öppna|se|kolla|show)(?: mig)?(?: min| my| the)? "+KORGORD+"|(?:min )?"+KORGORD+"|what'?s in my "+KORGORD+")$").test(s))return korgSvar();
  if(new RegExp("^(?:(?:töm|rensa|nollställ|empty|clear)(?: hela| min| my| the)* "+KORGORD+"|(?:ta bort|plocka bort|släng|remove) (?:allt|allting|alla|everything|alltihop)(?: glas(?:en)?)?(?: (?:i|ur|från|from)(?: min| the| my)? "+KORGORD+")?)$").test(s)){
    if(!cart.length)return `<p>Varukorgen är tom.</p>`;
    CH.tomd=JSON.stringify(cart);track("remove_from_cart",{items:cart.filter(l=>byId[l.id]).map(l=>itemOf(byId[l.id],l.q))});cart=[];CH.put=null;CH.ask=null;saveCart();renderCart();return `<p>Klart. Varukorgen är tom.</p><p class="note">Skriv ångra om du vill ha tillbaka glasen.</p>`}
  if(CH.tomd&&/^(?:ångra|ångra det|undo)$/.test(s)){if(!cart.length){cart=JSON.parse(CH.tomd);saveCart();renderCart()}CH.tomd=null;return korgSvar(1)}
  /* "Ta bort den, hon har redan" direkt efter ett köp */
  if(CH.put&&/^(?:ta bort|plocka bort|ångra|remove) (?:den|det|dem|dom|it|them)(?: [a-zåäö]+)*$/.test(s)&&!/paket|förpackning|korg|(?:^| )(?:första|andra|tredje|sista|billig\S*|dyr\S*|st[öo]r\S*|mins\S*|mindre|till|som|med)(?= |$)/.test(s)&&!ks.length&&words<=8){putBort(CH.put);CH.put=null;saveCart();renderCart();return `<p>Klart, det är borttaget igen.</p>`+(cart.length?btnCart:`<p>Varukorgen är tom.</p>`)}

  /* 2. Ändra det senaste köpet */
  /* "Nej, 4 humle": bara det glaset ändras */
  if(CH.put&&N.length===1&&CH.put.L.includes(N[0])&&words<=7&&ANDV.test(s0)&&n&&!priceIn(t)){const u=CH.put,i=u.L.indexOf(N[0]),q=pk?n:packsFor(N[0],n);putBort({L:[N[0]],Q:[u.Q[i]],wrap:u.wrap});addCart(N[0].id,q,true,{wrap:u.wrap});u.Q[i]=Math.min(QMAX,q);return korgSvar(1)}
  if(CH.put&&!CH.putGam&&!N.length&&!priceIn(t)){const u=CH.put,T0=s0.split(" "),num=x=>/^\d+$/.test(x)||x in NUMSV;
    const m0=s0.match(NUMR()),n0=tal(m0&&m0[1])||(/(?:^| )(?:en|ett|one)(?= |$)/.test(s0)&&!T0.some(num)?1:0);
    /* "4 glas" eller "2 paket" ensamt direkt efter köpet är en rättelse, liksom "nej, bara två" */
    if(n0&&words<=9&&(ANDV.test(s0)||CH.putNy&&/^(?:\d{1,3}|[a-zåäö]+)(?: (?:st|stycken|glas|paket|förpackningar|packs?))?$/.test(s)&&T0.some(num))&&T0.filter(num).length<=1&&T0.every(w=>num(w)||ANDT.has(w))&&!/(?:^| )(?:till)$/.test(s0)){
      const pk0=/(?:^| )(?:paket|förpackningar|förpackning|låd(?:a|or)|packs?|box(?:es)?)(?= |$)/.test(s0),gl=/(?:^| )(?:glas|glasen|st|stycken|personer|pers|gäster)(?= |$)/.test(s0),somPk=pk0||!gl&&!!u.c.packs&&!u.c.glas;
      putBort(u);return putCart(u.L,{...u.c,per:null,glas:somPk?0:n0,packs:somPk?n0:0})}
    /* "En till", "två paket till" */
    const mer=s.match(new RegExp("^(?:(?:jag|vi) (?:tar|vill ha)|ta|lägg till|lägg i|köp|add|plus)? ?(?:(en|ett|one|another)|"+NUMO+")(?: (st|glas|paket|förpackning(?:ar)?|sån|såna|av dem|av dom|more|pack|packs))*(?: (?:till|extra|more|pack|paket))+$")),till=/(?:^| )(?:till|extra|more|another)(?= |$)/.test(s);
    if(mer&&till&&u.L.length===1){const k=mer[2]?tal(mer[2]):1,p=u.L[0],q=mer[2]&&!/paket|förp|pack/.test(s)&&!(u.c.packs&&!u.c.glas)?Math.ceil(k/p.pack):k,iK=()=>cart.filter(l=>l.id===p.id).reduce((n,l)=>n+l.q,0),f=iK();if(addCart(p.id,q,true,{wrap:u.wrap})!==false)u.Q[0]+=iK()-f;return korgSvar(1)}
    if(u.L.length===1&&/^(?:dubbla|dubbelt|dubbelt så många|ta dubbelt|double (?:it|that))$/.test(s)){const q=u.Q[0],id=u.L[0].id,iK=()=>cart.filter(l=>l.id===id).reduce((n,l)=>n+l.q,0),f=iK();addCart(id,q,true,{wrap:u.wrap});u.Q[0]+=iK()-f;return korgSvar(1)}
    /* "Och slå in det också" */
    if(/^(?:(?:kan (?:du|ni) |(?:kan|får) (?:jag|vi) få |vill ha |jag vill ha )?(?:slå in|inslag\S*|paketera|presentinslagning|(?:den|det|dem|dom|glasen) inslagen?a?|gift wrap|wrap)(?: (?:den|det|dem|dom|glasen|it|them|in|som present|i present|med presentinslagning|as a gift))*)$|^(?:med|och|plus) (?:presentinslagning|inslagning|present)$/.test(s)&&!u.wrap&&ADDP.wrap!==null){putBort(u);return putCart(u.L,{...u.c,wrap:true,per:Object.fromEntries(u.L.map((p,i)=>[p.id,{packs:u.Q[i]}]))})}}

  if(CH.ask&&/^(?:ta bort|plocka bort|strunta i|skippa|hoppa över|glöm)(?= |$)/.test(s)){CH.ask=null;return `<p>Då låter vi bli. Berätta om du vill se något annat.</p>`}
  /* "För litet": något större, till samma dryck */
  if(has&&words<=4){const m=s.match(/^(?:(?:den|det|de|dom) (?:är|var|känns|ser) )?(?:för|too|lite för|alldeles för) (liten|litet|små|stor|stort|stora|hög|högt|höga|låg|lågt|låga|small|big|large|tall|short)(?: ut)?$/);if(m)return followUp({l:"något större",s:"något mindre",h:"något lägre",å:"något högre"}[/^(?:lit|små|small)/.test(m[1])?"l":/^(?:stor|big|large)/.test(m[1])?"s":/^(?:hög|tall)/.test(m[1])?"h":"å"],"")}
  /* 3. Ett utpekat glas till: "det dyraste", "och det billigaste" */
  if(CH.sup&&words<=3&&/^(?:(?:det|den|vilket är det|what'?s the|the) )?(?:billigaste|dyraste|minsta|största|högsta|lägsta|cheapest|smallest|largest)$/.test(s))return supSvar(s);
  /* 4. "Vad skiljer dom?" */
  const tva=shown.length>1?shown:shown.length===1&&CH.forr&&byId[CH.forr]&&CH.forr!==shown[0].id?[byId[CH.forr],shown[0]]:[];
  if(tva.length&&!N.length&&words<=8&&/^(?:vad|hur) skiljer (?:dom|de|dem|sig|glasen|sig åt|dessa)(?: (?:dom|de|glasen|sig|åt|från varandra|två))*$|^vad är (?:det för )?skillnad(?:en)?(?: mellan| på)?(?: (?:dom|dem|de|dessa|glasen|två|båda))*$/.test(s))return jmfSvar(tva);

  /* 5. Det kunden inte vill ha, och det som ska vara kvar */
  const b=CH.bord,bort=inteNyckel(s0);
  if(b&&b.keys.length>1&&words<=7){
    const pa=k=>k==="vin"?b.keys.filter(x=>["rott","vitt","vin"].includes(x)):b.keys.includes(k)?[k]:[],ut=new Set(bort.flatMap(pa));
    const bara=/^(?:bara|endast|då bara|only|just) /.test(s)?ks.flatMap(pa):[];
    if(ut.size&&ut.size<b.keys.length&&!b.pk){const kv=b.keys.filter(k=>!ut.has(k));return (kv.length>1?FP("Då räknar jag utan det:"):"")+bordOm(kv,b.n,b)}
    if(bara.length&&bara.length<b.keys.length)return bordOm(bara,b.n,b);
    /* "Och vatten också", "lägg till öl" */
    const nya=ks.filter(k=>!b.keys.includes(k));
    if(nya.length&&!N.length&&!n&&!bort.length&&!b.pk&&/^(?:och|samt|plus|även|lägg till|ta med|också)(?= )/.test(s0)&&!priceIn(t)&&!/\?|(?:^| )(?:hur|vad|vilk\S+|varför)(?= |$)/.test(t))return bordOm([...b.keys,...nya],b.n)}
  if(!b&&CH.cnt&&words<=4&&ks.length===1&&!N.length&&!n&&/^(?:bara|endast|only|just) /.test(s))return answer(compose(ks,{cnt:CH.cnt}));
  /* Trasigt i paketet: kunden berättar vilket glas, eller frågar vad som händer nu */
  if(CH.tema==="trasig"&&words<=9&&!/köp|beställ/.test(t)){if(N.length||ks.length&&/glas|kopp|karaff/.test(t)&&/^(?:det|den|ett|en|två|it|the|a) /.test(s)||ks.length&&/^(?:det|den|it|they) (?:var|är|was|were)/.test(s)){CH.behall=1;return FP("Tack. Skriv det i mejlet, tillsammans med ordernumret och en bild, så vet vi vilket glas det gäller.")+VISN+reklam()}
    if(/^(?:vad|hur) (?:gör|ska) (?:jag|vi|man)(?: (?:göra|nu|då))*$|^vad händer(?: nu| sen)?$|^hur gör man|^what (?:do|should) (?:i|we) do(?: now| next)?$/.test(s)){CH.behall=1;return trasigFram()}}
  if(has&&words<=8&&!N.length&&/(?:med|utan) is(?![a-zåäö])/.test(t)&&!/alkohol|kaffe|te(?![a-z])/.test(t)&&CH.keys.includes("whisky"))return followUp(/med is/.test(t)?"med is":"utan is","");
  if(has&&words<=4&&/^(?:har|finns) (?:ni |det )?(?:inga|inget|ingen|inte det|inte några)(?: alls| hemma| sådana| såna)?$/.test(s)&&CH.saknas)return FP("Nej, inte i sortimentet just nu. Det här är närmast:")+minis(shown.slice(0,2),CH.cnt);
  /* "Inte nora": något annat till samma dryck */
  if(has&&N.length===1&&words<=6&&new RegExp("(?:^| )"+NEJORD+" (?:[a-zåäöé]+ )?"+N[0].name.toLowerCase().split(" ")[0]+"(?= |$)").test(s0)&&!/varför|diska|maskin/.test(t)){
    const L=[...shown.filter(p=>p!==N[0]),...poolOf(CH.keys).filter(p=>inStock(p)&&p.cat!=="karaff"&&p!==N[0]&&!shown.includes(p))].slice(0,3);CH.focus=null;
    if(L.length){CH.inteId=N[0].id;return FP("Då har jag de här:")+minis(L,CH.cnt)}}

  /* 6. Vad kostar allt, och hur långt räcker pengarna */
  if(b&&/^(?:hur mycket|how much|kostnad)$/.test(s))return bordSumma(b);
  if(words<=8&&/^(?:(?:hur mycket|vad|how much) (?:kostar|blir|kosta|är|is|does|will|blev|landar)(?: det| that| it| vi på| be)*(?: (?:allt|resten|alltihop|hela|tillsammans|ihop|totalt|sammanlagt|summan|dom|de|det|glasen|på|everything|together|in total|all|cost|sen|för allt|med allt))*|vad blir summan|summan?|totalt|totalen)$/.test(s)&&!/per glas|styck|frakt/.test(t)){
    const allt=/allt|resten|hela|tillsammans|ihop|summa|total|sammanlagt|everything|together/.test(s);
    if(CH.put&&cart.length)return korgSvar();
    if(b&&(allt||!fok||CH.allt))return bordSumma(b);
    if(CH.val.length>1&&allt)return bordSumma({par:CH.val.map(i=>[i]),n:CH.cnt});
    if(fok&&CH.cnt&&has)return bordSumma({par:[[fok.id]],n:CH.cnt})}
  if(CH.b&&words<=9&&/hur många (?:glas |paket |förpackningar )?(?:får|kan|räcker|blir|hinner)\S*(?: (?:jag|vi|man|det|pengarna|köpa|få|ha))*(?: (?:för|till))?(?: (?:det|pengarna|dom|den|budgeten|summan|de))*$|hur långt räcker|vad får jag för (?:pengarna|det)|how many (?:can|do) (?:i|we) (?:get|buy|afford)/.test(s)){const L=b?bordL(b):fok?[fok]:shown.slice(0,1);if(L.length)return forPengar(CH.b,L)}

  /* 7. Köp */
  if(CH.ask&&/^(?:nej|nä|inget|ingen|avbryt|strunta|no)(?: |$)/.test(s0)&&!n)return null;
  /* "Dom är fina, jag tar dom": köpet ligger i den sista satsen */
  if(has&&!N.length&&/[,.!]/.test(t.replace(/[.!? ]+$/,""))){const d=t.replace(/[.!? ]+$/,"").split(/[,.!]+/).map(x=>x.trim()).filter(Boolean),f=d.slice(0,-1).join(" "),sl=d[d.length-1],v2=kortT(sl).match(KOPV);
    if(d.length>1&&v2&&!drinkKeys(f).length&&!NUMR().test(f)&&!/(?:^| )(?:inte|hur|vad|vilk\S+|om|not|större|mindre)(?= |$)/.test(f)&&kortT(sl).slice(v2[0].length).trim().split(" ").filter(Boolean).every(w=>/^\d+$/.test(w)||w in NUMSV||KOPT.has(w))&&kortT(sl)!==s){const h=kopSamtal(sl,sl);if(h)return h}}
  const v=s.match(KOPV),omv=/^(?:den|det|de|dem|dom|båda|allt|alla|it|them) (?:tar|köper|beställer|vill) (?:jag|vi)(?: ha| köpa)?$|^(?:tar|köper|beställer) (?:jag|vi)(?: (?:den|det|dem|dom|de|båda|allt|alla|sådana|såna|glasen))?$|^(?:den|det) blir (?:bra|perfekt|fint|det)$|^(?:den|det|de|dem|dom|båda|allt|alla),? (?:jag tar|ja)$/.test(s)&&!/\?/.test(raw),
    /* "Ett större glas" är en önskan, "det större" är ett val. "Vi ska ha tolv gäster" och "vi behöver sex" är ett antal */
    onskan=/(?:^| )(?:större|mindre|billigare|dyrare|högre|lägre|stora?|små|höga?|låga?|annat|andra|fler)(?= |$)/.test(s)&&!/(?:^| )(?:den|det|de|dom|the) (?:\S+ )?(?:större|mindre|billigare|dyrare|högre|lägre|stora?|små|höga?|låga?|andra)(?= |$)/.test(s)||/^(?:jag|vi|i|we) (?:ska ha|vill ha|skulle vilja ha|behöver|need|want|have)(?= )/.test(s)&&(/(?:^| )(?:gäst\S*|person\S*|pers|guests?|people)(?= |$)/.test(s)||/behöver|ska ha|need/.test(s)&&!/(?:^| )(?:den|det|dem|dom|dessa|båda|paket|förpackning\S*|it|them|packs?)(?= |$)/.test(s)),
    rest=(v?s.slice(v[0].length).trim():s).split(" ").filter(Boolean),okT=w=>/^\d+$/.test(w)||w in NUMSV||KOPT.has(w),bara=!v&&!omv&&words<=5&&(pk||/av varje|av vardera|of each/.test(s)||/^(?:ja |den |det )/.test(s))&&(n||/(?:^| )(?:en|ett|one)(?= |$)/.test(s))&&W.every(w=>okT(w)||w==="ja")||!v&&!omv&&/^(?:båda|bägge|alla|allihop|both)$/.test(s)&&/tack|please|(?:^| )ja |thanks/.test(s0+" ")||!v&&!omv&&n>0&&has&&CH.nyss&&/^(?:ok|okej|okay|ja|jo|bra|perfekt|toppen|fint)(?= |$)/.test(s0)&&words<=3&&W.every(okT),
    tvek=/\?/.test(raw)&&/^(?:kan|får|could|can|may)/.test(t)&&!pk;
  /* Två talande undantag: "ta hand om", "ta fram" innehåller ord som inte finns i KOPT och faller bort av sig själva */
  if(!N.length&&!tvek&&!onskan&&(omv||v&&rest.every(okT)||bara)&&!(v&&/behöver|(?:kan|får)/.test(v[0])&&!rest.length)&&!(v&&/^(?:lägg till|lägg i|lägg)$/.test(v[0])&&!rest.length&&!has)&&!/^(?:ta|tar) (?:till|med|i|på)$/.test(s)){
    const en=/(?:^| )(?:en|ett|one|a)(?= |$)/.test(s),varje=/av varje|av vardera|of each/.test(s),allt=/(?:^| )(?:allt|alla|allihopa?|alltihop|hela|everything|all)(?= |$)/.test(s),bada=/(?:^| )(?:båda|bägge|both)(?= |$)/.test(s),
      /* "De två första" är vilka glas, inte hur många */
      flera=/(?:^| )(?:de|dom) (?:två|2|tre|3) första|(?:^| )(?:de|dom) första (?:två|2|tre|3)(?= |$)/.test(s),
      c={...(pk?{packs:n||1}:n&&!flera?{glas:n}:varje&&en||en&&!CH.cnt?{packs:1}:{}),wrap:/inslag|som present/.test(s)&&!/utan (?:present)?inslag/.test(s),grav:/grav/.test(s)&&!/utan grav/.test(s)};
    if(CH.ask&&!n&&!pk)Object.assign(c,CH.ask);
    /* Allt kunden håller på att köpa */
    if((allt||varje||bada)&&CH.val.length>1)return putCart(CH.val.map(i=>byId[i]).filter(Boolean),c);
    if((allt||varje||bada&&b&&b.par.length===2||!fok&&CH.allt)&&b&&!n)return varje?putCart(bordL(b),{...c,packs:1}):kopBord(b);
    if(b&&(allt||varje||bada&&b.par.length===2))return putCart(bordL(b),c);
    if(!has&&varje)return null;
    if(!has)return /korg/.test(s)||/^(?:köp|köpa|beställ|lägg)/.test(s)||n||pk?`<p>Vilket glas vill du lägga i varukorgen? Skriv namnet, eller berätta vad du ska dricka.</p>`:null;
    /* "Ok, beställ" när glaset redan ligger i varukorgen: visa den, köp inte en gång till */
    if(CH.put&&!n&&!pk&&!en&&!c.wrap&&!c.grav&&fok&&CH.put.L.includes(fok)&&cart.some(l=>l.id===fok.id)&&!/(?:^| )(?:första|andra|tredje|sista|större|största|mindre|minsta|billigaste|dyraste)(?= |$)/.test(s))return korgSvar();
    const by=(f,d)=>[...shown].sort((x,y)=>(f(x)-f(y))*d)[0],
      o=/(?:^| )(?:större|största|stora)(?= |$)/.test(s)?by(p=>p.vol,-1):/(?:^| )(?:mindre|minsta|lilla)(?= |$)/.test(s)?by(p=>p.vol,1):/(?:^| )(?:billigaste|billigare)(?= |$)/.test(s)?by(per,1):/(?:^| )(?:dyraste|dyrare)(?= |$)/.test(s)?by(per,-1):/(?:^| )(?:höga|högsta)(?= |$)/.test(s)?by(p=>p.h,-1):/(?:^| )(?:låga|lägsta)(?= |$)/.test(s)?by(p=>p.h,1):null;
    if(o)return putCart([o],c);
    if(/(?:^| )(?:första|andra|tredje|sista)(?= |$)/.test(s)){const r=refOf(s,raw);if(r&&r.sure)return putCart(r.L,c)}
    /* "Alla" om förslag till samma dryck är sällan alla tre. Fråga hellre */
    if((varje||bada||allt&&/(?:^| )alla(?= |$)|allihop/.test(s))&&shown.length>1)return putCart(shown,c);
    if(fok)return putCart([fok],c);
    if(shown.length===1)return putCart(shown,c);
    CH.ask=c;return `<p>Vilket av dem?</p>`+(pk?shown.map(p=>prodMini(p,Math.min(QMAX,n||1))).join(""):minis(shown,n||CH.cnt))+(c.grav?`<p>Gravyren skriver du på glasets sida, för de glas där det går.</p>`:"")}

  /* 8. "Och 4 vitvinsglas också" mitt i ett köp: glaset som är gjort för drycken */
  if((CH.put||CH.ask)&&n&&ks.length===1&&!N.length&&words<=7&&!priceIn(t)&&/^(?:och|samt|plus|även|and) /.test(renT(t))&&!/\?|(?:^| )(?:hur|vad|vilk\S+|vi (?:är|blir)|som|we(?: are|'re)|who)(?= |$)/.test(t)){
    let L=poolOf(ks).filter(p=>inStock(p)&&(ks[0]==="karaff"||p.cat!=="karaff"));if(/(?:^| )stora?(?= |$)|large|big/.test(s))L=L.filter(p=>p.drinks[0]===ks[0]||p.cat===ks[0]).sort((x,y)=>y.vol-x.vol);else if(/(?:^| )små(?= |$)|small/.test(s))L=L.filter(p=>p.drinks[0]===ks[0]||p.cat===ks[0]).sort((x,y)=>x.vol-y.vol);
    if(L.length){const a=CH.ask,f=shown,h=putCart([L[0]],pk?{packs:n}:{glas:n});const kvar=f.filter(p=>p!==L[0]);if(a&&kvar.length){CH.ask=a;CH.ids=kvar.map(p=>p.id);CH.hall=CH.ids[0];return h+`<p style="margin-top:10px">Och vilket av de här vill du ha?</p>`+minis(kvar,a.packs?0:a.glas)}return h}}

  /* 9. Korta frågor om glaset vi pratar om */
  if(has&&(fok||/(?:^| )(?:dom|dem|dessa|them|these)(?= |$)/.test(s))&&!N.length&&!ks.length&&words<=10&&/^hur många (?:glas |st |stycken )?(?:är|ingår|ligger|får|finns)(?: (?:det|man|jag|som|där))*(?: (?:i|per))?(?: (?:ett|en|varje|den|det))?(?: (?:paketet|förpackningen|lådan|förpackning|paket|låda|kartongen|ingår))?$/.test(s))return (fok?[fok]:shown.slice(0,3)).map(p=>`<p><b>${esc(p.name)}</b><br><span>${packTxt(p)}, ${kr(p.price)}</span></p>`).join("")+minis(fok?[fok]:shown.slice(0,3),0);
  if(!fok&&has&&words<=6&&/^(?:vad|what) (?:heter|kallas) (?:det|den|dom|de|glasen|glaset)(?: glasen)?$/.test(s))return `<p>De heter så här:</p>`+minis(shown,CH.cnt);
  if(fok&&!N.length){
    if(words<=6&&/^(?:vad|what) (?:heter|hette|kallas|is) (?:det|den|glaset|dom|de|it|it called|the name)(?: glaset)?$|^(?:vad är|vilket är|what'?s) (?:namnet|its name)$/.test(s))return `<p>Det heter <b>${esc(fok.name)}</b>.</p>`+minis([fok],CH.cnt);
    /* "Vad kan man ha i dom": det som står om glaset */
    if(words<=9&&/^(?:vad|what) (?:kan|ska|brukar|can|do|går det att) (?:man|jag|vi|you|i|we)?(?: (?:ha|servera|dricka|lägga|hälla|använda|put|serve|drink|have|use))+(?: (?:i|ur|till|in|from|out of))* ?(?:den|dem|dom|det|de|glaset|glasen|skålen|skålarna|it|them)?(?: till| for)?$/.test(s))return `<p><b>${esc(fok.name)}</b></p><p><span>Passar till:</span> ${drinkList(fok).map(d=>`<span>${esc(d)}</span>`).join(", ")}.</p>`+(fok.story?`<p>${esc(fok.story)}</p>`:"")+minis([fok],CH.cnt);
    const v1=renT(t).match(/(?:^| )(\d{2,3})(?: ?cl(?= |$)|(?: |:)?(?:a|an)(?= |$))/);
    if(v1&&+v1[1]>=5&&+v1[1]<=200&&(/plats|ryms|rymm|får|går|klarar|räcker|fits?|hold/.test(t)&&/cl/.test(t)||CH.rym&&words<=6)){CH.rym=2;return rymSvar(+v1[1],fok)}}
  if(has&&words<=9&&!N.length&&/kokande|kokhet|boiling|nykokt/.test(t)){const p=(fok?[fok]:shown).find(x=>/borosilikat/i.test(x.mat));if(p)return kokSvar(p)}
  if(has&&words<=10&&!N.length&&/liknande|likadan|samma stil|påminner om|similar/.test(t)&&(/disk|maskin|färg|munblås|billig/.test(t))){const h=likaSvar(fok||shown[0],t);if(h)return h;return FP("Något liknande som uppfyller det har jag inte i sortimentet just nu.")+minis([fok||shown[0]],CH.cnt)}
  /* "Vilket glas då?" direkt efter ett recept eller ett förslag */
  if(has&&words<=4&&/^(?:vilket|vilka)(?: glas)?(?: ska jag ha| behövs| är bäst| passar(?: bäst)?| i så fall)?$/.test(s)&&!CH.keys.some(k=>k!==CH.keys[0]))return `<p>Jag hade tagit ${esc(shown[0].name)}.</p>`+(shown[0].why?`<p>${esc(shown[0].why)}</p>`:"")+minis([shown[0]],CH.cnt);
  return null}
const kokSvar=p=>FP(`Ja. ${esc(p.name)} är av borosilikat.`,"Det är ett glas som är gjort för varm dryck.","Häll aldrig kokande vatten i ett vanligt dricksglas.")+minis([p],0);
/* "Vad kostar bourgogne" och "3 bourgogne" är glaset, "glas till en bourgogne" är vinet */
function fullNamn(raw){const t=String(raw).toLowerCase(),vin=V(REDW+"|"+WHITEW);let ut=raw;
  P.forEach(p=>{const n=p.name.toLowerCase(),w=n.split(" "),l=w[w.length-1];if(w.length<2||t.includes(n)||!t.includes(l)||/^(?:röd|vit)?vin/.test(l)||!vin.test(l)||P.some(x=>x!==p&&x.name.toLowerCase().endsWith(l)))return;
    ut=ut.replace(new RegExp("((?:^|\\s)(?:kostar|köp(?:a|er)?|tar?|vill ha|ska ha|lägg(?: till| i)?|beställer?|berätta om|visa|rymmer|väger|tål|hög är|stor är|högt är|stort är|buy|take|add|"+NUMO+")(?: (?:en|ett|paket|förpackning(?:ar)?|av|packs?|of|"+NUMO+"))* )"+l+"(?![a-zåäö])(?! (?:vin|till|från|som))","i"),"$1"+p.name)});
  return ut}
/* "Det dyraste ni har", "det billigaste": ett glas ur hela sortimentet, per glas räknat */
function supSvar(t){const S1=[[/billig|cheap/,(a,b)=>per(a)-per(b),p=>`${kr(per(p))} per glas`,"Lägst pris per glas har:"],[/dyr|expensive/,(a,b)=>per(b)-per(a),p=>`${kr(per(p))} per glas`,"Högst pris per glas har:"],[/störst|largest/,(a,b)=>b.vol-a.vol,p=>`Rymmer ${cl(p.vol)}`,"Störst är:"],[/minst|smallest/,(a,b)=>a.vol-b.vol,p=>`Rymmer ${cl(p.vol)}`,"Minst är:"],[/högst/,(a,b)=>b.h-a.h,p=>`${cm(p.h)} hög`,"Högst är:"],[/lägst/,(a,b)=>a.h-b.h,p=>`${cm(p.h)} hög`,"Lägst är:"]].find(x=>x[0].test(t));
  const K=CH.supK||[],F=P.filter(x=>x.cat!=="karaff"&&(!K.length||K.some(k=>x.cat===k||x.drinks[0]===k||["rott","vitt"].includes(k)&&x.cat==="vin"))),p=stockFirst((F.length?F:P.filter(x=>x.cat!=="karaff")).sort(S1[1]))[0];
  CH.sup=1;return `<p>${S1[3]}</p><p><b>${esc(p.name)}</b><br><span>${S1[2](p)}</span></p>`+prodMini(p)+(/dyr|expensive/.test(t)?karaffPris():"")}
/* Karaffen säljs styckvis och räknas inte i priset per glas, men den kan vara det dyraste i butiken */
function karaffPris(){const k=P.filter(x=>x.cat==="karaff").sort((a,b)=>b.price-a.price)[0];return k&&!P.some(p=>p.cat!=="karaff"&&p.price>=k.price)?`<p class="note"><span>${esc(k.name)}</span> <span>kostar ${kr(k.price)} styck.</span></p>`:""}
/* ---------- Frågor som förut fångades av fel ord ----------
   Körs efter köpet, och i sökrutan. Använder aldrig det som sagts förut i samtalet. */
const CANT=()=>FP("Det kan jag inte svara på. Jag kan glas, dryck, dukning och butiken.");
/* Glas som nämns med sin sort i hela sortimentet: "coupeglaset", "ölglaset", "the tumbler" */
function sortI(t){const u=t.replace(/(coupe|flöjt|tumbler|highball)s?glas(?:et|en)?(?![a-zåäö])/g,"$1").replace(/(?:the )?beer ones?|(?:the )?öl ones?/g,"ölglas");
  let L=sortNamn(u,P);if(!L.length){const s=SLAG.find(([w])=>new RegExp("(?:^|[^a-zåäö])(?:"+w.source+")(?:et|en|n)?(?![a-zåäö])").test(u));if(s&&!/färg/.test(s[0].source))L=P.filter(s[1])}
  if(!L.length){const k=drinkKeys(u);if(k.length===1&&/glas|kopp|skål|karaff/.test(u))L=poolOf(k).filter(p=>p.cat===k[0]||p.drinks[0]===k[0])}
  return stockFirst(L)}
function rakt(t,raw){
  const r=String(raw).toLowerCase(),N=namedIn(t,raw),b=t+" "+r,glas=/glas|kopp|skål|glass|cup/.test(b);
  if(/vem vann|melodifestival|eurovision|(?:^|\s)mello(?![a-z])|world cup|(?:^|\s)vm(?![a-z])|allsvenska|bitcoin|aktie(?:r|kurs)|huvudstad|(?:^|\s)who won/.test(b))return CANT();
  /* Köpet */
  {const s=butikSvar(t);if(s)return s}
  if(/presentkort|gåvokort/.test(t)&&!/skriva ut|placeringskort/.test(t))return avSvar("presentkort");
  if(/(?:sälj|lämna|ge|dela|share|sell)\S* .{0,24}(?:(?:min|mina|mitt|my) .{0,14}(?:mejl|mail|e-?post|adress|uppgift|nummer|data|info)\S*).{0,16}(?:vidare|till andra|till någon|ut|$)|(?:säljer|delar|lämnar) ni .{0,20}(?:uppgift|data)/.test(t))return avSvar("uppgifter");
  if(/(?:kan|får|går det för) .{0,10}(?:företag|restauranger?|hotell|kaféer|caféer) .{0,10}(?:handla|köpa|beställa)|glas .{0,12}(?:till|for|för) (?:vår|vårt|min|mitt|our|my) (?:restaurang|hotell|kafé|café|bar(?![a-zåäö])|krog|pub|restaurant|hotel)/.test(b))return avSvar("foretag");
  {const m=t.match(/(?:handlar|köper|beställer|spend|order|buy) .{0,10}(?:för|for) (\d[\d ]{1,6})(?![\d]*\s*(?:person|gäst|pers|cl))/);if(m){const s=+m[1].replace(/\s/g,"");if(s>=50)return (s>=SHIP.free?FP(`Då är frakten till paketskåp och ombud fri. Hemleverans kostar ${kr(SHIP.hem)}.`):FP(`Då kostar frakten ${kr(SHIP.skap)} till paketskåp, ${kr(SHIP.ombud)} till ombud och ${kr(SHIP.hem)} för hemleverans. Fri frakt får du från ${kr(SHIP.free)}.`))+VISN}}
  if(/(?:repa|repig|repor|fel|defekt|trasig|spricka|nagg)\S* .{0,40}(?:från början|redan när|när (?:det|den|de|glaset|glasen) kom|vid leverans)|(?:från början|när (?:det|den|glaset) kom).{0,24}(?:repa|repig|repor|trasig|spricka)|(?:repa|repig|repor).{0,40}reklam/.test(t))return trasigFram();
  if(/(?:glömt|saknas|fattas|missing|för få|inte alla) .{0,24}(?:glas|paket|vara|beställning|leverans)|(?:ett glas|en vara|ett paket) (?:saknas|fattas)/.test(t)&&/beställning|order|paket|leverans|låda|glömt/.test(t)&&!/lösenord/.test(t))return avSvar("saknas");
  if(/faktura|dela upp|delbetal|avbetal|instal?ments?|betala (?:senare|sen(?![a-zåäö]))|pay later/.test(t)&&!/företag|restaurang|kafé|firma/.test(t))return FP("Det sköts av Klarna. Erbjuds du faktura eller delbetalning ser du det i kassan, med villkoren. Du kan också betala direkt med kort eller Swish.")+betalNot;
  if(/paypal/.test(b))return FP("Nej, PayPal har vi inte. Du kan betala med kort, Apple Pay, Google Pay, Swish eller Klarna.")+betalNot;
  if(/^(?:hur (?:lång tid|länge|snabbt|fort) (?:tar|går|är|dröjer) (?:det|leveransen|frakten)|leveranstid(?:en)?|när kommer (?:det|glasen|paketet) (?:fram|hem)?)(?: att få (?:dem|dom|det|glasen|hem)| att leverera| tills? .{0,20}| innan .{0,20})?$/.test(renT(t)))return FP(`Leveransen tar [[v:i exemplet |]]${Math.min(...P.map(p=>SUP[p.sup][0]))} till ${Math.max(...P.map(p=>SUP[p.sup][1]))} vardagar, beroende på glaset.`)+snabbast(t);
  /* Gåvan */
  if(/(?:present|gåva|julklapp|ge bort)/.test(t)&&/vet inte (?:alls )?vad|ingen (?:idé|aning)|(?:har ni|finns det|kan jag få|behöver) .{0,10}(?:hjälp|tips|idéer)|hjälp mig (?:hitta|välja)/.test(t)&&!drinkKeys(t).length&&!priceIn(t)&&!guestsIn(t))return FP("Börja med vad personen dricker eller gillar. I Presentguiden trycker du på det och på din budget, så får du tre förslag som går att köpa direkt.")+lnk("present/","Öppna Presentguiden")+valjDryck();
  if(/present|gåva|julklapp|ge bort|inflytt/.test(t)){const ut=SLAG.filter(([w])=>new RegExp("(?:redan|har (?:nog|säkert|troligen)(?: redan)?|already (?:has?|have|got)) (?:många |massor av |fina |lots of |a lot of )?(?:"+w.source+")(?![a-zåäö])").test(t));
    if(ut.length){const pr=priceIn(t),bud=pr?+pr[1].replace(/\s/g,""):0,L=stockFirst(P.filter(p=>!ut.some(([,f])=>f(p))&&(!bud||p.price<=bud))).sort((x,y)=>y.occ.includes("present")-x.occ.includes("present")||y.pop-x.pop).slice(0,3);if(L.length)return FP("Då tar vi något de inte har:")+minis(L)+lnk("present/","Öppna Presentguiden")}}
  if(/gifter oss|ska gifta oss|gifta oss|getting married|förlova/.test(b)&&!/present|glas till|gäster|(?:^|\s)hur(?![a-zåäö])|funkar|registrera|lista/.test(t))return FP("Grattis! Med Bröllopslistan önskar ni er glas och delar en länk. Gästerna ser vad som redan är köpt.","Skriv hur många gäster ni blir och vad ni ska dricka, så räknar jag glasen till festen.")+lnk("brollop/","Öppna Bröllopslistan");
  if(/gäst\S* .{0,16}(?:se|ser|veta|vet) vem|vem som (?:har )?köpt|(?:see|know) who (?:has )?bought/.test(b)&&!/jag (?:se|vet)|vi (?:se|vet)/.test(t))return FP("Gästerna ser vad som är köpt, men inte av vem. Bara ni som äger listan ser namnet.")+lnk("brollop/","Öppna Bröllopslistan");
  /* Glaset och det man ser och hör */
  if(glas&&/(?:spelar|gör|har) det (?:någon |nån |ens )?(?:roll|skillnad|betydelse)|does it (?:really )?matter|make (?:a|any) difference|märk(?:er|s) (?:man|det) (?:någon |nån )?skillnad/.test(b)&&!/disk|hand/.test(t))return FP("Ja. Kupan samlar doften, och doften är en stor del av smaken. Det märks i ett enkelt vin också.","Du behöver inte många sorter. Ett vinglas med rundad kupa räcker långt.")+minis(stockFirst(P.filter(p=>p.cat==="vin")).sort((x,y)=>y.drinks.length-x.drinks.length).slice(0,1))+guideRad("vinglas-till-vilka-viner");
  if(/dimmi|grumli|mjölki|cloudy|foggy|hazy|(?:^|\s)matta(?![a-zåäö])/.test(b)&&/glas/.test(t))return kbAnswer("glasen är dimmiga","?",false);
  if(/(?:äkta|riktig|real|genuine) (?:kristall|crystal)|(?:är|om) (?:det|glaset) .{0,10}kristall.{0,10}(?:se|veta|vet)|hur (?:ser|vet|känner) (?:man|jag) .{0,24}kristall/.test(b)&&!N.length)return FP("Kristall bryter ljuset mer än vanligt glas, och det klingar längre när du knäpper på kupan.","Säkrast är att läsa på förpackningen eller fråga tillverkaren.")+guideRad("kristall-eller-glas");
  if(/(?:varför|hur kommer det sig|why) .{0,24}(?:kling|sjung|ring|sing)\S*|(?:sjunger|ringer|klingar) .{0,20}(?:glas|kristall)|fing(?:ret|er) .{0,12}(?:runt|längs|round) .{0,10}(?:kanten|rim)/.test(b)&&/glas|kristall|crystal/.test(b))return /fing|sjung|sing(?![a-zåäö]*le)/.test(b)?FP("Fingret fastnar och släpper mot kanten många gånger i sekunden. Då börjar glaset svänga, och det är tonen du hör.","Fukta fingret och dra lugnt runt kanten. Mer dryck i glaset ger en mörkare ton."):FP("När du knäpper på kupan svänger glaset. I kristall dör svängningen ut långsammare än i vanligt glas, så tonen hörs längre.")+guideRad("kristall-eller-glas");
  if(/munblås|mouth.?blown|handblown|hand.?blown/.test(b)&&!/skillnad|maskin|difference/.test(b)&&/vad (?:betyder|menas|innebär|är)|what (?:does|is)/.test(b)&&!N.length)return FP("Munblåst betyder att en glasblåsare har format glaset med en pipa. Det blir ofta tunnare och lättare, och två glas är aldrig helt lika.")+minis(stockFirst(P.filter(p=>p.props.includes("munblast"))).slice(0,2));
  if(/vänsterhänt|left.?handed/.test(b))return FP("Ja. Glasen är runda, så de fungerar lika bra i vänster hand. På bordet flyttar du glasen till vänster om tallriken.");
  if(/termos(?:mugg|kopp|flaska)?|travel mug|thermos/.test(b))return FP("Nej, termosmuggar har vi inte. Ett dubbelväggat glas håller drycken varm längre än ett vanligt:")+minis(stockFirst(P.filter(p=>p.props.includes("dubbelvaggat"))).slice(0,1));
  if(/tork/.test(t)&&/glas/.test(t)&&/ränder|fläck|ludd|streak/.test(b)&&!N.length)return FP("Torka glasen medan de är varma, med en luddfri handduk. Håll i kupan, inte i foten, så att stjälken inte bryts.","Blir det ränder ändå är det ofta kalk. Skölj i vatten med lite ättika och torka igen.")+guideRad("skota-glas");
  if(/kokande|kokhet|kokar|boiling|nykokt/.test(b)&&/teglas|te(?:et)?(?![a-zåäö])|tekopp/.test(t)&&!N.length){const L=stockFirst(P.filter(p=>p.drinks[0]==="te"||p.cat==="te")).filter(p=>/borosilikat/i.test(p.mat));if(L.length)return kokSvar(L[0])}
  if(/plast(?:glas|mugg)|plastic (?:wine )?(?:glass|cup)/.test(b))return vardagGlas("plastglas");
  if(/skåla/.test(t)&&/med alla|lyfta glas|räcker det|måste man|varje person/.test(t))return FP("Det räcker att lyfta glaset och möta blicken. Vid ett stort bord gör de flesta så.","Sitter ni nära varandra och vill klinga gör ni det kupa mot kupa, aldrig kant mot kant.");
  if(/jämför/.test(t)&&/hur|var/.test(t)&&!N.length&&!drinkKeys(t).length)return kbAnswer("hur jämför jag glas","?",false);
  /* Drycken */
  if(/is ?kaffe|iced (?:coffee|latte)|(?:^|\s)iste(?![a-zåäö])|is ?te(?![a-zåäö])|iced tea|cold brew/.test(b)&&!/receptet/.test(t)){const L=stockFirst(P.filter(p=>p.shape==="highball")).concat(stockFirst(P.filter(p=>p.shape==="tumbler"))).slice(0,2);if(L.length)return FP("Ett högt glas ger plats för isen, och man ser lagren. Ett vanligt glas räcker, eftersom drycken är kall.")+minis(L,antalI(t)||countIn(t))}
  {const dn=drNamnd(t);if(dn&&/(?:vad|vilket glas|vilka glas|hur|what) .{0,10}(?:serverar|dricker|häller|har|brukar|serve|drink)\S* .*(?:(?:^|\s)i|ur|in)[?!. ]*$/.test(t)){const p=drGlas(dn,true);if(p)return `<p><b>${esc(dn.n)}</b></p><p>Det här glaset passar bäst:</p>`+prodMini(p)+(p.why?`<p>${esc(p.why)}</p>`:"")+lnk(`drinkar/${dn.id}/`,"Se receptet i Drinkboken")}}
  /* "Nora eller Sval till martini?": välj, och säg varför */
  const ord=t.split(/[^a-zåäöé0-9]+/),N2=N.length===1?[...new Set([...N,...P.filter(p=>ord.includes(p.name.toLowerCase().split(" ")[0])),...sortNamn(t,P)])]:N;
  if(N2.length===2&&/eller|bättre|bäst|better|(?:^|\s)or(?![a-z])/.test(t)){const dn=drNamnd(t),ks=drinkKeys(t),fo=dn?dn.g:formTill(t)||[],pg=p=>{const i=fo.indexOf(p.shape),d=ks.length?p.drinks.indexOf(ks[0]):-1;return (i<0?9:i)*10+(d<0?9:d)};
    if(dn||ks.length){const [x,y]=[...N2].sort((a,c)=>pg(a)-pg(c));if(pg(x)<pg(y))return `<p>Jag hade tagit ${esc(x.name)}.</p>`+(x.why?`<p>${esc(x.why)}</p>`:"")+minis([x])+`<p class="note">Måtten bredvid varandra:</p>`+[x,y].map(p=>`<p><b>${esc(p.name)}</b><br><span>${cl(p.vol)}, ${cm(p.h)} hög, ${cm(p.d)} bred</span></p>`).join("")}}
  /* Två vinglas i sortimentet: "skillnaden mellan era två vinglas" */
  if(!N.length&&/skillnad|skiljer|jämför/.test(t)&&/(?:två|båda|era|the two|both|your) .{0,8}(?:vin ?glas)/.test(t)){const L=P.filter(p=>p.cat==="vin");if(L.length>1)return jmfSvar(L.sort((x,y)=>y.pop-x.pop).slice(0,2))}
  if(/(?:vilket|ett) vinglas .{0,16}(?:till |för )?(?:allt|alla viner|det mesta|alla sorter)(?![a-zåäö])/.test(t)){const p=stockFirst(P.filter(x=>x.cat==="vin")).sort((x,y)=>y.drinks.length-x.drinks.length)[0];if(p)return FP("Ett vinglas med rundad kupa som smalnar av upptill klarar rött, vitt och bubbel.")+minis([p])+guideRad("vinglas-till-vilka-viner")}
  /* "Hur stort glas behövs till en öl på 50 cl?" */
  {const m=t.match(/hur stort? (?:glas|kopp|mugg).*?(\d{2,3}) ?cl|(\d{2,3}) ?cl .{0,20}hur stort? glas/);if(m&&!N.length){const v=+(m[1]||m[2]),ol=/öl|bier|lager|(?:^|\s)ipa|pint/.test(t),b0=Math.ceil(v*(ol?1.15:1.2)/5)*5,L=stockFirst(P.filter(p=>p.vol>=v*1.05&&p.cat!=="karaff"&&(ol?p.drinks.includes("ol"):true))).sort((x,y)=>x.vol-y.vol),st=stockFirst(P.filter(p=>p.cat!=="karaff"&&(!ol||p.drinks.includes("ol")))).sort((x,y)=>y.vol-x.vol)[0];
    return FP(`Räkna med lite mer än drycken${ol?", så att skummet får plats":""}. Till ${cl(v)} vill du ha ungefär ${cl(b0)}.`)+(L.length?minis(L.slice(0,2)):st?FP(`Vårt största till det rymmer ${cl(st.vol)}, så du häller upp i två omgångar.`)+minis([st]):"")}}
  /* Mått, färg och antal i förpackningen för en sort utan namn: "hur brett är coupeglaset" */
  if(!N.length&&!/(?:stör|min|hög|läg|bred)st|\d ?cm|ett vanligt|brukar|ska (?:ett|man|det)|bör|behövs|behöver/.test(t)){const f=/(?:vilka|vilken|finns).{0,12}färg|färg\S* (?:finns|har)/.test(t)?"farg":/hur många .{0,40}(?:förpackning|paket|låda)|(?:förpackning|paket|låda).{0,24}hur många/.test(t)&&!/till \d|personer|gäster/.test(t)?"antal":/hur (?:hög|höga|högt|stor|stora|stort|bred|breda|brett|mycket rymmer)|vilka mått|hur många cl/.test(t)&&/(?:är|rymmer) (?:ett |en |det |den |the |era |er |ert )?\S*(?:et|en|n|erna|arna)(?:[?!. ]|$)|(?:är|is) (?:the|era|er)/.test(t)?"matt":"";
    if(f){const L=sortI(t).filter(p=>f!=="farg"||fargLista(p));if(L.length&&L.length<=6)return L.slice(0,3).map(p=>`<p><b>${esc(p.name)}</b><br><span>${f==="farg"?`Finns i <span>${esc(fargLista(p))}</span>.`:f==="antal"?`${packTxt(p)}, ${kr(p.price)}`:`${cl(p.vol)}, ${cm(p.h)} hög, ${cm(p.d)} bred`}</span></p>`).join("")+minis(L.slice(0,3))+`[[v:<p class="note">Uppgifterna är exempel i visningsversionen.</p>|]]`}}
  return ""}

/* ---------- Sökrutans sista utväg ---------- */
/* Affärer och märken som folk frågar efter men som inte finns i vår lista */
const BUTIKER=/(?:^|[^a-zåäö])(ikea|åhl[eé]ns|cervera|royal ?design|rörstrand|marimekko|stelton|bodum|luminarc|duralex|arcoroc|riedel|schott|gense|rusta|jysk|clas ohlson|lagerhaus|hemtex|dollarstore|biltema|systembolaget)(?:s)?(?![a-zåäö])/;
/* Märket hon menade, även felstavat: "spegelau" */
const markeLik=q=>{const w=String(q).toLowerCase().trim();if(w.length<6)return null;return BRANDS.find(b=>lev(w,b[0].toLowerCase())<=(w.length>8?2:1))||null};
const butikSvar=t=>{const m=t.match(BUTIKER);if(!m||brandsIn(m[1]).length||BRANDS.some(b=>b[0].toLowerCase()===m[1])||/frakt|levere|hämta|skick/.test(t))return "";const n=m[1].charAt(0).toUpperCase()+m[1].slice(1);
  return `<p>${esc(qn(n))} finns inte bland våra märken. Berätta vad du letar efter, så hjälper jag dig att hitta något som liknar det.</p>${lnk("varumarken/","Se varumärkena")}`};
function sokReserv(q){const t=svQuery(tolka(q)),b=markeLik(q);
  if(b)return `<p>${esc(qn(b[0]))} finns inte i sortimentet än. Bevaka märket, så sparas det i Mitt glasskåp.</p>${lnk("varumarken/","Se varumärkena")}`;
  if(/klara? glas|genomskinl|klarglas|klart glas|ofärga|färglös|utan färg/.test(t))return avSvar("klara",t);
  if(/^(?:student|examen)/.test(t))return answer("glas till studenten");
  return butikSvar(t)||(t.split(/\s+/).length<3?avDirekt("glas till "+t,"glas till "+q):"")}
