/* ---------- Gemensamt för verktygen: glasen du redan har, länkar som öppnar samma resultat och bilder att dela ---------- */

/* Glasen i Mitt glasskåp räknas bort i Glasguiden och Dukningsstudion. Bara samma glas räknas, inte liknande */
function haveN(id){return S.owned.filter(o=>o.id===id).reduce((n,o)=>n+(+o.count||0),0)}

/* ---------- Hur många som sitter vid bordet ----------
   Läser en vanlig mening: "vi blir 7, varav 3 barn" är sju, "jag, min man och våra tre barn" är fem och "två par och en kompis" är fem.
   Ger {n, tal}. tal är sant när texten har ett antal eller räknar upp folk, annars är det bara ett ensamt "min mamma". */
const FOLKORD="vuxna|barn(?![a-zåäö])|ungar|småbarn|barnbarn|tonåringar|vänner|kompisar|polare|kollegor|kolleger|arbetskamrater|damer|herrar|tjejer|killar|kvinnor|män(?![a-zåäö])|grannar|släktingar|syskon|kusiner|seniorer",
  FOLKEN="man|fru|make|maka|sambo|särbo|partner|pojkvän|flickvän|kille|tjej|mamma|pappa|mor|far|mormor|morfar|farmor|farfar|bror|syster|son|dotter|svärmor|svärfar|svägerska|svåger|moster|faster|morbror|farbror|kusin|vän|väninna|kompis|bästis|kollega|granne|chef";
function folkI(s){
  const K="(\\d{1,3}|"+Object.keys(NUMSV).join("|")+")",E="(?![a-zåäöé\\d])",F="(?:^|[^a-zåäöé\\d])",V=x=>+x||NUMSV[x]||0,
    HEL="(?:gäst(?:er)?|person(?:er)?|pers|kuvert|pax)"+E,DEL="(?:(?:små|äldre|goda|nära|gamla|trevliga) )?(?:"+FOLKORD+")";
  let t=" "+s.toLowerCase().replace(/ett halvdussin|ett halvt dussin/g,"sex").replace(/(?:ett )?dussin(?:et)?(?![a-zåäö])/g,"tolv").replace(/ett tiotal(?![a-zåäö])/g,"tio").replace(/ett tjugotal/g,"tjugo").replace(/\s+/g," ")+" ";
  /* "varav 2 barn" och "fyra av dem dricker inte vin" ingår redan i antalet */
  t=t.replace(/,? ?(?:varav|av dem|av dom|av vilka|inklusive|inkl\.?) [^.;:!?]*/g," ");
  const first=t.search(new RegExp(F+K+E)),DR="(?:st |stycken |"+HEL+" |"+DEL+" )?";
  if(first>=0){
    /* "8 dricker vin och 4 dricker öl" räknas ihop. "10 gäster, men 4 dricker inte vin" är tio */
    if(new RegExp("^[^a-zåäöé\\d]?"+K+" "+DR+"(?:dricker|vill ha|tar) ").test(t.slice(first))){let n=0;for(const m of t.matchAll(new RegExp(F+K+" "+DR+"(?:dricker|vill ha|tar) ","g")))n+=V(m[1]);return {n,tal:true}}
    const i=first+1;t=t.slice(0,i)+t.slice(i).replace(new RegExp("(,| men| och| fast| där)? ?"+K+" (?:av (?:oss|dem|dom|gästerna) )?"+DR+"(?:dricker|äter|vill|tål|kör|ska köra|är (?:gravid|vegan|veg|nykter|allergi)|tar|gillar)[^,.;!?]*","g"),(m,a,n,o)=>a||o>2?" ":m)}
  {const m=t.match(new RegExp(F+K+" familjer(?: med "+K+" barn)?"));if(m)return {n:V(m[1])*(2+(m[2]?V(m[2]):2)),tal:true}}
  const delar=(x,med)=>{let n=0,tal=false;const ta=(re,f)=>{x=x.replace(new RegExp(re,"g"),(...m)=>{n+=f(m);return " | "})};
    ta(F+K+" ?(?:st |stycken )?par(?![a-zåäö])(?! (?:glas|st|flask|dag|vin|öl))",m=>{tal=true;return V(m[1])*2});
    ta(F+K+" ?(?:st |stycken )?"+DEL,m=>{tal=true;return V(m[1])});
    ta("oss "+K+E,m=>{tal=true;return V(m[1])});
    let f=0;ta("(?:mina |våra |hans |hennes )?(?:svär)?föräldrar(?:na)?"+E,()=>{f++;return 2});
    const jag=/(?:^|[\s,])(?:jag|mig)(?=,| och| plus| \+| samt)|(?:och|plus|\+|samt|,) (?:jag|mig)(?= ?[.,!?|]|\s*$| (?:på|till|ska|äter|får|bjuder|har|firar))/.test(x);
    const en=x.match(new RegExp("(?:min|mitt|en|ett|våran?|hans|hennes|och|,|med) (?:bästa |gamla |goda )?(?:"+FOLKEN+")(?:en|et|n)?"+E,"g"))||[];
    if(jag||n>0||en.length>1)n+=en.length;if(/(?:^|[\s,])ett par(?= (?:vänner|kompisar|kollegor)|,| och)/.test(x)&&(jag||n||med)){n+=2;f++}
    /* "Middag med tre kompisar" är fyra vid bordet */
    const sj=med&&!jag&&n>0&&/(?:^|\s)med +(?:min|mitt|mina|våra|en|ett|mamma|pappa|\|)/.test(x);
    if(n&&(jag||sj))n++;return {n,tal:tal||n>1&&(jag||sj||en.length>1||f>0)}};
  const h=t.match(new RegExp(F+K+" ?(?:st |stycken )?"+HEL))||t.match(new RegExp("(?:^|[^a-zåäö])(?:vi|ni|de|som) (?:är|blir|ska vara|ska bli|kommer vara|kommer att vara|kommer bli|blir nog|är nog|blev)(?: ungefär| cirka| ca| runt| totalt| minst)? "+K+E+"(?! ?(?:st |stycken )?(?:"+DEL+"|par(?![a-zåäö])|rätt|sort|olika|kr|cl|år|timm|%))"));
  if(h){let n=V(h[1]);const at=t.indexOf(h[0]),eft=t.slice(at+h[0].length),fore=t.slice(0,at+1),m=eft.match(/^ ?(?:och|plus|\+|samt|förutom|utöver) (.{2,70}?)(?=[.!?;:]|\s*$)/);
    if(m){const d=delar(" "+m[1]+" ");n+=d.n||(/^(?:jag|mig)(?= |$)/.test(m[1])?1:/^oss(?= |$)/.test(m[1])?2:0)}
    /* "Min fru och jag får besök av fyra personer" är sex, men "jag och min man har middag för sex personer" är sex */
    else if(/besök|bjud(?:er|it)|får hem/.test(fore)){const d=delar(fore);if(d.tal)n+=d.n}
    return {n,tal:true}}
  return delar(t,true)}

/* All delning på sajten går hit. På telefonen öppnas delningsrutan, på dator kopieras texten */
const canShare=()=>!!navigator.share&&matchMedia("(pointer:coarse)").matches;
const inLang=t=>root.lang==="en"?String(t).split("\n").map(r=>translate(r.replace(/\s+/g," "))||r).join("\n"):t;
async function shareOut(title,text,url,msg){
  text=inLang(text);title=inLang(title);
  if(canShare()){
    try{await navigator.share({title,text,url});return}catch(e){if(e&&e.name==="AbortError")return}
  }
  return copy(text+"\n"+url,msg||"Länken är kopierad. Klistra in den i sms, WhatsApp eller mejl.");
}

/* Länkar som öppnar ett verktyg med samma svar. Allt ligger i adressen: ingen databas och inga uppgifter om den som delar.
   Okända värden hoppas över, så gamla länkar går att öppna även när sortimentet har ändrats. */
const linkOf=(k,o)=>{const q=Object.entries(o).filter(([,v])=>v!==""&&v!=null).map(([n,v])=>n+"="+encodeURIComponent(v));return urlFor(k)+(q.length?"?"+q.join("&"):"")};
const guideUrl=()=>linkOf("glasguiden",{dryck:fa.drinks.join("."),nar:fa.occ.join("."),stil:fa.styles.join("."),krav:fa.must.join("."),pris:fa.budget,antal:fa.count,glas:finderSet().map(r=>r.pick?r.pick.p.id:"0").join(".")});
const tableUrl=(d=T)=>{const on=new Set(d.on instanceof Set||Array.isArray(d.on)?d.on:Object.values(d.on||{}));return linkOf("dukning",{tillfalle:d.season,stil:d.style,gaster:d.guests,bord:d.table==="stil"?"":d.table,per:+(d.per||(d.pick||{}).per||1)>1?d.per||d.pick.per:"",rose:on.has("vitt")&&(d.rose||(d.pick||{}).rose)?1:"",glas:ROLES.filter(r=>on.has(r[0])).map(r=>r[0]+"."+(d.pick||{})[r[0]]).join("_")})};
/* Kom någon hit med ett bord i länken? Då syns det direkt, även för den som ska rösta men inte har något konto */
let tableLinked=false;
const GIFTQ={vem:"gWho",for:"gFor",till:"gOcc",pris:"gBud",stil:"gStyle",set:"gSet"};
const giftUrl=()=>linkOf("present",Object.fromEntries(Object.entries(GIFTQ).map(([k,id])=>[k,$("#"+id).value])));
function toolLink(){
  const q=new URLSearchParams(location.search),k=keyOf(location.href),L=n=>(q.get(n)||"").split(".").filter(Boolean);
  const clean=ns=>{ns.forEach(n=>q.delete(n));const s=q.toString().replace(/=(?=&|$)/g,"");history.replaceState(history.state,"",location.pathname+(s?"?"+s:"")+location.hash)};
  if(k==="glasguiden"&&q.has("dryck")){
    const ok=(key,vals)=>{const f=FQ.find(x=>x.k===key);return [...new Set(vals)].filter(v=>f.o.some(o=>o[0]===v)).slice(0,f.max||99)};
    const d=ok("drinks",L("dryck")),b=ok("budget",[q.get("pris")])[0],c=ok("count",[q.get("antal")])[0];
    if(d.length){fa.drinks=d;fa.occ=ok("occ",L("nar"));fa.styles=ok("styles",L("stil"));fa.must=ok("must",L("krav"));fa.budget=b||"0";fa.count=c||"6";
      const g=L("glas"),src=L("dryck");fSwap={};d.forEach(x=>{const id=g[src.indexOf(x)];if(byId[id])fSwap[x]=id});fs=FQ.length;fEdit=false;fShared=true;renderFinder(true)}
    clean(["dryck","nar","stil","krav","pris","antal","glas"]);
  }else if(k==="dukning"&&q.has("glas")){
    const on=[],pick={};q.get("glas").split("_").forEach(x=>{const [r,id]=x.split(".");if(ROLES.some(y=>y[0]===r)){on.push(r);if(byId[id])pick[r]=id}});
    if(q.has("vitt"))pick.vitt="bubbel";else pick.v="2";if(q.has("rose"))pick.rose="1";if(q.has("per"))pick.per=q.get("per");
    if(on.length){tableLinked=true;loadDukning({season:q.get("tillfalle"),style:q.get("stil"),guests:q.get("gaster"),table:q.get("bord"),on,pick});T.why="Dukningen är delad med dig. Ändra det du vill."}
    clean(["tillfalle","stil","gaster","bord","vitt","per","rose","glas"]);
  }else if(k==="present"&&q.has("vem")){
    Object.entries(GIFTQ).forEach(([n,id])=>{const s=$("#"+id),v=q.get(n);if(v!=null&&[...s.options].some(o=>o.value===v))s.value=v});
    clean(Object.keys(GIFTQ));setTimeout(()=>toast("Förslagen är delade med dig. Ändra det du vill."),400);
  }else if(k==="hitta"&&q.has("spel")){clean(["spel"]);setTimeout(()=>{if(curView==="hitta"&&!modal.classList.contains("open"))openGame()},500)}
}

/* Glasen bredvid varandra i rätt skala, med drycken upphälld. L är [{p, d}] med produkt och dryck */
function sideBySide(L){
  if(!L.length)return"";
  const base=196,k=176/Math.max(16,...L.map(x=>x.p.h));let x=6;
  const at=L.map(({p,d})=>{const n=wallName(p.name),w=p.d*k,slot=Math.max(w+16,Math.max(...n.map(t=>t.length))*7+12),cx=x+slot/2;x+=slot;return {p,d,n,w,cx}});
  const W=Math.max(220,x+6),off=(W-x-6)/2;
  return `<svg class="side-s" viewBox="0 0 ${W} 236" aria-hidden="true"><line x1="4" x2="${W-4}" y1="${base}" y2="${base}" stroke="var(--line)"/>${at.map(({p,d,n,w,cx},i)=>{
    const sh=SH[p.shape]?p.shape:"tumbler",pr=pourFor(p,d),f=pr?fillY(p.shape,Math.min(1,pr[1]/p.vol)):0,X=cx+off;
    return `<g style="--i:${i}"><g transform="${placeSil(sh,X,base,w,p.h*k)}">${f?`<path class="side-l" fill="${pourC(p,pr[0],d)}" d="${liquid(p.shape,f)}"/>`:""}<path d="${SH[sh]}" fill="none" stroke="var(--ink)" stroke-width="1.7" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round"/></g><text x="${X}" y="${base+18}" text-anchor="middle" data-notr>${n.map((t,j)=>`<tspan x="${X}" dy="${j?15:0}">${esc(t)}</tspan>`).join("")}</text></g>`}).join("")}</svg>`;
}

/* En bild att dela: telefonen öppnar delningsrutan, datorn sparar filen */
async function sendPic(c,name,title,msg){
  const blob=await new Promise(r=>c.toBlob(r,"image/jpeg",.9)),f=new File([blob],name,{type:"image/jpeg"});
  if(navigator.canShare&&navigator.canShare({files:[f]})&&matchMedia("(pointer:coarse)").matches){try{await navigator.share({files:[f],title})}catch(x){if(x.name!=="AbortError")throw x}return}
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);toast(msg);
}
/* Stilen från Glas-swipe som bild i 1080 x 1350: namnet, vad man gillar och tre av glasen */
async function stylePic(prof,L){
  const W=1080,H=1350,c=document.createElement("canvas");c.width=W;c.height=H;const g=c.getContext("2d"),t=inLang;
  await Promise.all(["96px Fraunces","34px 'Hanken Grotesk'","26px 'IBM Plex Mono'"].map(f=>document.fonts.load(f)));
  g.fillStyle="#141110";g.fillRect(0,0,W,H);
  const gl=g.createRadialGradient(W/2,0,0,W/2,0,900);gl.addColorStop(0,"rgba(124,30,44,.5)");gl.addColorStop(1,"rgba(124,30,44,0)");g.fillStyle=gl;g.fillRect(0,0,W,H);
  const rows=(txt,font,max)=>{g.font=font;const out=[""];txt.split(" ").forEach(w=>{const n=out[out.length-1]?out[out.length-1]+" "+w:w;if(g.measureText(n).width>max&&out[out.length-1])out.push(w);else out[out.length-1]=n});return out};
  g.fillStyle="#c49a5e";g.font="26px 'IBM Plex Mono', monospace";g.fillText(t("Min glasstil").toUpperCase(),80,130);
  let y=240;g.fillStyle="#eee5d6";rows(t(prof.name),"96px Fraunces, serif",W-160).forEach(r=>{g.fillText(r,80,y);y+=104});
  y-=30;g.fillStyle="#cbbfad";rows(t(`Jag gillar ${prof.summary}.`),"34px 'Hanken Grotesk', sans-serif",W-160).slice(0,4).forEach(r=>{g.fillText(r,80,y);y+=48});
  /* Ett stort foto och två små bredvid */
  const ph=(await Promise.all(L.slice(0,3).map(p=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=img(p)})))).filter(Boolean),gap=20,top=y+10,h=H-160-top,w2=ph.length>1?300:0,w1=W-160-(w2?w2+gap:0),h2=(h-gap)/2;
  const box=ph.length<3?[[80,top,w1,h],[80+w1+gap,top,w2,h]]:[[80,top,w1,h],[80+w1+gap,top,w2,h2],[80+w1+gap,top+h2+gap,w2,h2]];
  ph.forEach((im,i)=>{const [X,Y,w,hh]=box[i],s=Math.max(w/im.width,hh/im.height);g.save();g.beginPath();g.roundRect?g.roundRect(X,Y,w,hh,26):g.rect(X,Y,w,hh);g.clip();g.drawImage(im,X+(w-im.width*s)/2,Y+(hh-im.height*s)/2,im.width*s,im.height*s);g.restore()});
  g.fillStyle="#eee5d6";g.font="40px Fraunces, serif";g.fillText("SKÅL & CO",80,H-72);g.textAlign="right";g.fillStyle="#c49a5e";g.font="28px 'Hanken Grotesk', sans-serif";g.fillText(t("Vilken är din?"),W-80,H-74);
  return c;
}
