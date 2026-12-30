/* ---------- Gemensamt för verktygen: glasen du redan har, länkar som öppnar samma resultat och bilder att dela ---------- */

/* Glasen i Mitt glasskåp räknas bort i Glasguiden och Dukningsstudion. Bara samma glas räknas, inte liknande */
function haveN(id){return S.owned.filter(o=>o.id===id).reduce((n,o)=>n+(+o.count||0),0)}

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
const tableUrl=(d=T)=>{const on=new Set(d.on instanceof Set||Array.isArray(d.on)?d.on:Object.values(d.on||{}));return linkOf("dukning",{tillfalle:d.season,stil:d.style,gaster:d.guests,bord:d.table==="stil"?"":d.table,vitt:d.vitt||(d.pick||{}).vitt?1:"",glas:ROLES.filter(r=>on.has(r[0])).map(r=>r[0]+"."+(d.pick||{})[r[0]]).join("_")})};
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
    if(q.has("vitt"))pick.vitt="bubbel";
    if(on.length){tableLinked=true;loadDukning({season:q.get("tillfalle"),style:q.get("stil"),guests:q.get("gaster"),table:q.get("bord"),on,pick});T.why="Dukningen är delad med dig. Ändra det du vill."}
    clean(["tillfalle","stil","gaster","bord","vitt","glas"]);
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
