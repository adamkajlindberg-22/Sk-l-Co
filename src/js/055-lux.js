
/* ---------- Känslan: sidbyten, bilder som glider in, bildvisning, snabbmeny och bakåtknappen ----------
   Allt här är lager ovanpå sajten. Med reducerad rörelse hoppar vi över animationerna. */

/* Sidbyte: den nya sidan tonar in och lyfter lite. Körs av showView. */
function viewEnter(v){
  if(luxFirst){luxFirst=false;return}
  if(reduce)return;
  const el=$(`[data-view="${v}"]`);if(el&&el.animate)el.animate([{opacity:0,transform:"translateY(14px)"},{opacity:1,transform:"none"}],{duration:FINE?560:380,easing:EASE});
}

/* Bilder tonar in när de är avkodade, i stället för att ritas uppifrån */
const FADE=".card .ph img:not(.alt),.cat img,.coll img,.setc-img img,.mstage>img,.lb-img";
const fadeOk=im=>im.classList.add("ok");
document.addEventListener("load",e=>{const t=e.target;if(t.tagName==="IMG")t.classList.toggle("saknas",false);if(t.tagName==="IMG"&&(t.matches(FADE)||t.matches(".card .ph .alt")))fadeOk(t)},true);
/* En bild som inte går att hämta (utan nät, eller en fil som saknas): ett glas får en teckning, andra bilder lämnar bakgrunden tom.
   Allt hämtas igen när nätet är tillbaka. */
function bildTeck(p){
  const k=SH[p.shape]?p.shape:"tumbler",b=BOX[k],s=Math.min(190/b.w,300/b.h),ljus=document.documentElement.dataset.skin==="light";
  return "data:image/svg+xml,"+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500" width="400" height="500"><rect width="400" height="500" fill="${ljus?"#e9e1d5":"#221c18"}"/><g transform="translate(${200-s*(b.x+b.w/2)} ${410-s*(b.y+b.h)}) scale(${s})" fill="none" stroke="${ljus?"#765c2f":"#c49a5e"}" stroke-width="${3/s}" stroke-linecap="round" stroke-linejoin="round"><path d="${SH[k]}"/></g></svg>`)}
function bildFel(im){
  const u=im.getAttribute("src")||"";if(!u||u.startsWith("data:")||im.dataset.org===u)return;
  const p=byId[im.dataset.pimg]||(im.closest("#mstage")?byId[pState.id]:null);
  im.dataset.org=u;
  if(!p){im.classList.add("saknas");return}
  if(im.getAttribute("srcset")){im.dataset.orgset=im.getAttribute("srcset");im.srcset=""}
  im.src=bildTeck(p)}
addEventListener("online",()=>$$("img[data-org]").forEach(im=>{const u=im.getAttribute("src")||"",org=im.dataset.org;
  if(org&&(u.startsWith("data:")||im.classList.contains("saknas"))){if(im.dataset.orgset)im.srcset=im.dataset.orgset;im.dataset.org="";im.src=org}}));
document.addEventListener("error",e=>{const t=e.target;if(t.tagName==="IMG"){fadeOk(t);bildFel(t)}},true);
const markImgs=r=>$$("img",r).forEach(im=>{if(im.complete&&!im.naturalWidth&&im.currentSrc&&!im.dataset.org)bildFel(im);if(im.complete&&im.matches(FADE))fadeOk(im)});
new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>{if(n.nodeType===1)n.tagName==="IMG"?(n.complete&&n.matches(FADE)&&fadeOk(n)):markImgs(n)}))).observe(document.body,{childList:true,subtree:true});
markImgs(document);
document.documentElement.classList.add("lux");

/* Produktbilden glider från kortet in i produktsidan */
var morphFrom=null; // var: en delad länk öppnar glaset innan den här filen har körts
function morphReady(){return !!morphFrom&&!reduce&&Date.now()-morphFrom.at<=900}
document.addEventListener("click",e=>{
  const o=e.target.closest("[data-open]");if(!o||e.target.closest("button:not([data-open]),a"))return;
  const scope=o.closest(".card,.hit,.setc-l li,.line")||o;
  const im=$("img[data-pimg],img",scope);
  morphFrom=im&&im.offsetWidth?{src:im.currentSrc||im.src,r:im.getBoundingClientRect(),at:Date.now()}:null;
},true);
function morphIn(){
  const ok=morphReady(),f=morphFrom;morphFrom=null;
  const box=$("#modal .box"),target=$("#mstage>img");if(!ok||!box||!target)return modal.classList.remove("morph");
  // Rutan visas direkt på plats, så att bildens mål går att mäta
  modal.classList.add("morph");
  const t=target.getBoundingClientRect();if(!t.width)return modal.classList.remove("morph");
  const c=document.createElement("img");c.src=f.src;c.alt="";c.className="morph-img";
  Object.assign(c.style,{left:t.left+"px",top:t.top+"px",width:t.width+"px",height:t.height+"px"});
  document.body.appendChild(c);target.style.opacity="0";
  const sx=f.r.width/t.width,sy=f.r.height/t.height;
  const a=c.animate([{transform:`translate(${f.r.left-t.left}px,${f.r.top-t.top}px) scale(${sx},${sy})`,borderRadius:"18px"},{transform:"none",borderRadius:"0px"}],{duration:FINE?620:480,easing:EASE});
  box.animate([{opacity:0},{opacity:1}],{duration:420,easing:"ease-out"});
  /* Kortets bild ligger kvar under den stora tills den har tonat in. Annars blir det en mörk glimt mellan dem */
  const done=()=>{const st=target.parentElement;if(st&&!$(".was",st)){st.insertAdjacentHTML("afterbegin",`<div class="was" aria-hidden="true"><img src="${esc(f.src)}" alt=""></div>`);wasOut(st)}target.style.opacity="";c.animate([{opacity:1},{opacity:0}],{duration:260}).onfinish=()=>c.remove();modal.classList.remove("morph")};
  a.onfinish=done;a.oncancel=()=>{c.remove();target.style.opacity="";modal.classList.remove("morph")};
}

/* Bildvisning i helskärm: nyp, dubbeltryck, hjul, dra, svep och tangenter */
const LB=(()=>{
  const el=document.createElement("div");
  el.className="lb";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-label","Bildvisning");el.inert=true;
  el.innerHTML=`<div class="lb-top"><div class="lb-t"><b class="lb-title"></b><span class="lb-count mono"></span></div><div class="lb-ctrl"><button class="icon-btn" type="button" data-lz="-1" aria-label="Zooma ut"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5M8.5 11h5"/></svg></button><button class="icon-btn" type="button" data-lz="1" aria-label="Zooma in"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5M11 8.5v5M8.5 11h5"/></svg></button><button class="icon-btn lb-x" type="button" aria-label="Stäng bildvisningen"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div></div>
  <div class="lb-stage"><img class="lb-img" alt=""><p class="lb-hint">${FINE?"Scrolla eller dubbelklicka för att zooma":"Dubbeltryck eller nyp för att zooma. Svep ner för att stänga."}</p></div>
  <button class="lb-nav prev" type="button" aria-label="Föregående bild"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><button class="lb-nav next" type="button" aria-label="Nästa bild"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>
  <div class="lb-foot"></div>`;
  document.body.appendChild(el);
  const stage=$(".lb-stage",el),im=$(".lb-img",el),foot=$(".lb-foot",el),count=$(".lb-count",el),title=$(".lb-title",el),hint=$(".lb-hint",el);
  let list=[],i=0,s=1,x=0,y=0,bw=0,bh=0,back=null,sw=null,pinch=null,lastTap=0,moved=false;const pts=new Map(),MAX=4;
  const fit=()=>{const W=stage.clientWidth,H=stage.clientHeight,nw=im.naturalWidth||1200,nh=im.naturalHeight||1500,k=Math.min(W/nw,H/nh,1.6);bw=nw*k;bh=nh*k;im.style.width=bw+"px";im.style.height=bh+"px"};
  const clamp=()=>{const mx=Math.max(0,(bw*s-stage.clientWidth)/2),my=Math.max(0,(bh*s-stage.clientHeight)/2);x=Math.min(mx,Math.max(-mx,x));y=Math.min(my,Math.max(-my,y))};
  const paint=a=>{im.classList.toggle("anim",!!a);im.style.transform=`translate(${x-bw*s/2}px,${y-bh*s/2}px) scale(${s})`;el.classList.toggle("zoomed",s>1.01)};
  const zoomAt=(ns,cx,cy,a)=>{const r=stage.getBoundingClientRect(),px=cx-r.left-r.width/2,py=cy-r.top-r.height/2;ns=Math.min(MAX,Math.max(1,ns));x=px-(px-x)*(ns/s);y=py-(py-y)*(ns/s);s=ns;if(s===1){x=0;y=0}clamp();paint(a)};
  const mid=()=>{const r=stage.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]};
  let rub="";
  const show=k=>{
    i=(k+list.length)%list.length;const g=list[i];s=1;x=0;y=0;im.alt=g.alt||"";im.style.opacity=0;im.classList.remove("ok");
    const done=()=>{fit();paint(false);im.style.opacity="";im.classList.add("ok")};
    im.onload=done;im.onerror=()=>{im.onerror=null;if(g.low)im.src=g.low}; /* saknas den stora filen räcker produktsidans bild */
    im.src=g.src;if(im.complete&&im.naturalWidth)done();
    title.textContent=g.namn||rub;
    count.textContent=list.length>1?`${i+1} / ${list.length}`:"";
    $$("button",foot).forEach((b,n)=>b.setAttribute("aria-current",String(n===i)));
  };
  const open=(items,start,name)=>{
    list=items;back=document.activeElement;rub=name||"";
    foot.innerHTML=list.length>1?list.map((g,n)=>`<button type="button" aria-label="Bild ${n+1}: ${esc(g.alt||"")}"><img src="${g.thumb||g.src}" alt=""></button>`).join(""):"";
    foot.hidden=list.length<2;$$(".lb-nav",el).forEach(b=>b.hidden=list.length<2);
    el.inert=false;el.classList.add("open");document.documentElement.classList.add("lb-on");
    hint.classList.add("on");setTimeout(()=>hint.classList.remove("on"),2600);
    show(start||0);setTimeout(()=>$(".lb-x",el).focus({preventScroll:true}),60);
  };
  const close=()=>{if(!el.classList.contains("open"))return;el.classList.remove("open");el.inert=true;document.documentElement.classList.remove("lb-on");pts.clear();el.style.background="";if(back&&document.contains(back))back.focus({preventScroll:true})};
  el.addEventListener("click",e=>{
    if(e.target.closest(".lb-x"))return close();
    if(e.target.closest(".lb-nav.prev"))return show(i-1);
    if(e.target.closest(".lb-nav.next"))return show(i+1);
    const z=e.target.closest("[data-lz]");if(z){const [cx,cy]=mid();zoomAt(+z.dataset.lz>0?s*1.6:s/1.6,cx,cy,true);return}
    const t=e.target.closest(".lb-foot button");if(t)show($$("button",foot).indexOf(t));
  });
  stage.addEventListener("wheel",e=>{e.preventDefault();zoomAt(s*(e.deltaY<0?1.15:1/1.15),e.clientX,e.clientY,false)},{passive:false});
  stage.addEventListener("pointerdown",e=>{
    try{stage.setPointerCapture(e.pointerId)}catch(_){}pts.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=false;
    if(pts.size===2){const [a,b]=[...pts.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y),s};sw=null}
    else sw={x0:e.clientX,y0:e.clientY,x,y,t:Date.now()};
    if(s>1)stage.classList.add("drag");
  });
  stage.addEventListener("pointermove",e=>{
    if(!pts.has(e.pointerId))return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pinch&&pts.size===2){const [a,b]=[...pts.values()];zoomAt(pinch.s*Math.hypot(a.x-b.x,a.y-b.y)/pinch.d,(a.x+b.x)/2,(a.y+b.y)/2,false);moved=true;return}
    if(!sw)return;const dx=e.clientX-sw.x0,dy=e.clientY-sw.y0;if(Math.abs(dx)+Math.abs(dy)>6)moved=true;
    if(s>1){x=sw.x+dx;y=sw.y+dy;clamp();paint(false)}
    else{const d=Math.max(0,dy);im.style.transform=`translate(${dx-bw/2}px,${d-bh/2}px) scale(${1-Math.min(.15,d/1600)})`;el.style.background=`rgba(12,10,9,${.97-Math.min(.5,d/600)})`}
  });
  const end=e=>{
    if(!pts.has(e.pointerId))return;pts.delete(e.pointerId);stage.classList.remove("drag");
    if(pinch){if(pts.size<2){pinch=null;const r=[...pts.values()][0];sw=r?{x0:r.x,y0:r.y,x,y,t:Date.now()}:null}return}
    if(!sw)return;const dx=e.clientX-sw.x0,dy=e.clientY-sw.y0,dt=Date.now()-sw.t;sw=null;el.style.background="";
    if(s===1&&moved){if(dy>110&&Math.abs(dy)>Math.abs(dx))return close();if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy))return show(i+(dx<0?1:-1));paint(true);return}
    if(!moved&&dt<300){const now=Date.now();if(now-lastTap<320){zoomAt(s>1.01?1:2.5,e.clientX,e.clientY,true);lastTap=0}else lastTap=now}
  };
  stage.addEventListener("pointerup",end);stage.addEventListener("pointercancel",end);
  stage.addEventListener("dblclick",e=>e.preventDefault());
  document.addEventListener("keydown",e=>{
    if(!el.classList.contains("open"))return;
    if(e.key==="Escape"){e.stopImmediatePropagation();e.preventDefault();close()}
    else if(e.key==="ArrowRight")show(i+1);
    else if(e.key==="ArrowLeft")show(i-1);
    else if(e.key==="+"||e.key==="="){const [cx,cy]=mid();zoomAt(s*1.5,cx,cy,true)}
    else if(e.key==="-"){const [cx,cy]=mid();zoomAt(s/1.5,cx,cy,true)}
    else if(e.key==="0")zoomAt(1,0,0,true);
    else if(e.key==="Tab"){const f=$$("button:not([hidden])",el).filter(b=>b.offsetParent);const k=f.indexOf(document.activeElement);if(e.shiftKey&&k<=0){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&k===f.length-1){e.preventDefault();f[0].focus()}}
  },true);
  addEventListener("resize",()=>{if(el.classList.contains("open")){fit();clamp();paint(false)}});
  return {open,close,el};
})();

/* Produktbilderna: alla vyer i bildvisningen, lupp med mus, svep mellan bilder på mobil */
function productShots(p){return [
  {src:imgBig(p),low:img(p),thumb:img(p,true),alt:p.name},
  ...(p.gallery||[]).map((u,i)=>({src:u,thumb:u,alt:p.name+", bild "+(i+2)})),
  ...(LIVE?[]:[{src:"assets/s-ask-2200.webp",thumb:"assets/s-ask-800.webp",alt:"Så packas det",namn:"Så packas det"}])]}
function shotIndex(){return pState.shot}
function luxStage(){
  const st=$("#mstage"),p=byId[pState.id];if(!st||!p||pState.tab!=="foto")return;
  const im=$(":scope>img",st);if(!im)return;
  im.setAttribute("role","button");im.tabIndex=0;im.setAttribute("aria-label",`Förstora bilden av ${p.name}`);
  if(!$(".zhint",st))st.insertAdjacentHTML("beforeend",`<span class="zhint" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5M11 8.5v5M8.5 11h5"/></svg>Förstora</span>`);
}
document.addEventListener("click",e=>{
  const im=e.target.closest("#mstage>img");if(!im||luxSwiped)return;
  const p=byId[pState.id];if(p){$("#mstage").classList.remove("loupe");LB.open(productShots(p),shotIndex(),p.name)}
});
document.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.matches&&e.target.matches("#mstage>img")){e.preventDefault();e.target.click()}});
/* Den förstorade bilden byts till den stora filen när den är hämtad, så att luppen visar mer och inte bara större */
function skarp(im){const p=byId[pState.id];if(!p||pState.shot!==0||im.dataset.big)return;im.dataset.big="1";const b=new Image();b.onload=()=>{if(im.isConnected)im.src=b.src};b.src=imgBig(p)}
// Lupp: håll musen still en stund över bilden, så förstoras den där pekaren är
if(FINE){
  let lt=0;
  document.addEventListener("mousemove",e=>{
    const st=e.target.closest&&e.target.closest("#mstage");if(!st||pState.tab!=="foto")return;
    const im=$(":scope>img",st);if(!im)return;const r=st.getBoundingClientRect();
    im.style.transformOrigin=`${(e.clientX-r.left)/r.width*100}% ${(e.clientY-r.top)/r.height*100}%`;
    if(!st.classList.contains("loupe")&&!lt)lt=setTimeout(()=>{lt=0;if(st.matches(":hover")){st.classList.add("loupe");skarp(im)}},420);
  },{passive:true});
  document.addEventListener("mouseout",e=>{const st=e.target.closest&&e.target.closest("#mstage");if(st&&!st.contains(e.relatedTarget)){clearTimeout(lt);lt=0;st.classList.remove("loupe")}});
}
// Svep åt sidan på produktbilden för att byta bild
let luxSwiped=false;
(()=>{
  let sx=0,sy=0,on=false;
  document.addEventListener("pointerdown",e=>{if(e.pointerType==="mouse"||!e.target.closest("#mstage>img"))return;sx=e.clientX;sy=e.clientY;on=true;luxSwiped=false},{passive:true});
  document.addEventListener("pointerup",e=>{
    if(!on)return;on=false;const dx=e.clientX-sx,dy=e.clientY-sy;
    if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.4){
      luxSwiped=true;setTimeout(()=>luxSwiped=false,350);
      const n=Math.max(0,Math.min(pShots(byId[pState.id]).length-1,pState.shot+(dx<0?1:-1)));const b=$(`[data-shot="${n}"]`);if(b&&n!==pState.shot){b.click();const im=$("#mstage>img");if(im&&im.animate&&!reduce)im.animate([{opacity:.3,transform:`translateX(${dx<0?24:-24}px)`},{opacity:1,transform:"none"}],{duration:380,easing:EASE})}
    }
  },{passive:true});
  document.addEventListener("pointercancel",()=>{on=false},{passive:true});
})();
new MutationObserver(()=>luxStage()).observe($("#mbody"),{childList:true,subtree:true});

// Produktsidan öppnas: kör övergången när innehållet finns på plats
new MutationObserver(()=>{if(modal.classList.contains("open")&&modal.dataset.kind==="product"&&!modal.dataset.luxIn){modal.dataset.luxIn="1";morphIn()}else if(!modal.classList.contains("open"))delete modal.dataset.luxIn}).observe(modal,{attributes:true,attributeFilter:["class"]});

/* Snabbmeny i botten på mobilen. Glider undan när man scrollar ner och tillbaka när man scrollar upp. */
const dock=document.createElement("nav");
dock.className="dock";dock.id="dock";dock.setAttribute("aria-label","Snabbmeny");
dock.innerHTML=[
  ["","Start",'<path d="M4 20V10.5l8-6 8 6V20"/><path d="M9.5 20v-5.5h5V20"/>'],
  ["handla/","Handla",'<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>'],
  ["hitta/","Hitta",'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>'],
  ["glasskap/","Glasskåp",'<path d="M6 21V10a6 6 0 0 1 12 0v11z"/><path d="M6 15h12"/>'],
].map(([h,l,ic])=>`<a href="${h||"./"}" data-dock="${h.replace("/","")||"hem"}"><svg viewBox="0 0 24 24" aria-hidden="true">${ic}</svg><span>${l}</span></a>`).join("");
dock.insertAdjacentHTML("beforeend",'<button type="button" id="dockCart" aria-label="Varukorg"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1.2 11.2a1.5 1.5 0 0 1-1.5 1.3H7.7a1.5 1.5 0 0 1-1.5-1.3z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/></svg><span>Varukorg</span><i class="dock-n" id="dockN" hidden></i></button>');
document.body.appendChild(dock);
/* Kroppens klasser säger vad som ligger ovanpå sidan: ov (ruta, varukorg, sök eller meny), ov-korg, ov-ruta, ov-buy, ov-cmp, ov-conc och dock-on.
   CSS läser dem i stället för body:has(...), som fick webbläsaren att räkna om hela sidan varje gång något öppnades */
const ovSync=()=>{const o=e=>e.classList.contains("open"),m=o(modal),d=o(drawer),c=document.body.classList;
  c.toggle("ov",m||d||o(search)||o(mm));c.toggle("ov-korg",d);c.toggle("ov-ruta",m);c.toggle("ov-conc",o(conc));c.toggle("ov-buy",m&&!!$(".buybar",modal));c.toggle("ov-cmp",m&&modal.dataset.kind==="cmp")};
const ovObs=new MutationObserver(ovSync);[modal,drawer,search,mm,conc].forEach(e=>ovObs.observe(e,{attributes:true,attributeFilter:["class","data-kind"]}));
const dockAway=on=>{dock.classList.toggle("away",on);document.body.classList.toggle("dock-on",!on)};dockAway(false);ovSync();
$("#dockCart").addEventListener("click",()=>openCart(true));
/* Antalet i varukorgen följer märket i menyraden */
const dockN=$("#dockN"),syncDockN=()=>{const n=+$("#badge").textContent||0;dockN.textContent=n;dockN.hidden=!n;$("#dockCart").setAttribute("aria-label",`Varukorg, ${n} varor`)};
new MutationObserver(syncDockN).observe($("#badge"),{childList:true,characterData:true,subtree:true});syncDockN();
const DOCKTOOLS=["glasguiden","upptack","dukning","present","set","brollop","drinkar","drink","skal"];
function dockMark(){$$("a",dock).forEach(a=>{if(a.dataset.dock===curView||(a.dataset.dock==="hitta"&&DOCKTOOLS.includes(curView)))a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")})}
(()=>{
  let lastY=scrollY,acc=0;
  const tick=()=>{
    const y=scrollY,d=y-lastY;lastY=y;
    // Startsidan: filmen får vara ifred. Snabbmenyn kommer med filmens sista text och knapparna
    if(curView==="hem"&&y<hero.offsetHeight-innerHeight*.6){dockAway(y<(hero.offsetHeight-innerHeight)*.78);acc=0;return}
    acc=(d>0)===(acc>0)?acc+d:d;
    if(acc>40&&y>120)dockAway(true);else if(acc<-30||y<60)dockAway(false);
  };
  addEventListener("scroll",()=>requestAnimationFrame(tick),{passive:true});
  luxAfterView=()=>{acc=0;lastY=scrollY;dockMark();if(curView!=="hem")dockAway(false);tick()};
  luxAfterView();
})();

/* Bakåtknappen (och svepet från kanten på mobilen) stänger det som är öppet i stället för att lämna sidan.
   Varukorg, sök, meny, sommelieren, bildvisningen och rutor som inte är produktsidan lägger en rad i historiken. */
const LAYERS=()=>[$("#drawer"),$("#search"),$("#mmenu"),$("#conc"),LB.el,$("#facets"),modal].filter(Boolean);
const layerOpen=el=>el===modal?modal.classList.contains("open")&&modal.dataset.kind!=="product":el.id==="facets"?fSheetOpen():el.classList.contains("open");
const anyLayer=()=>LAYERS().some(layerOpen);
let layerHref=null,skipPop=false;
function layerSync(){
  const top=history.state&&history.state.skLayer;
  if(anyLayer()){if(!top){try{history.pushState({skLayer:1},"",location.href);layerHref=location.href}catch(_){}}}
  // Vänta en stund: stängdes rutan av en länk har den nya sidan redan lagt sig överst, och då ska vi inte backa
  else if(top)setTimeout(()=>{if(!anyLayer()&&history.state&&history.state.skLayer&&location.href===layerHref){skipPop=true;history.back()}},80);
}
function closeLayers(){
  if(LB.el.classList.contains("open"))return LB.close(); // bildvisningen först, produktsidan under ligger kvar
  if(fSheetOpen())facetsShow(false);
  if($("#conc").classList.contains("open"))$("#concX").click();
  if($("#drawer").classList.contains("open"))openCart(false);
  if($("#search").classList.contains("open"))openSearch(false);
  if($("#mmenu").classList.contains("open"))closeMenu();
  if(layerOpen(modal))closeModal();
}
/* Hjulet eller fingret på den mörka ytan runt en ruta ska inte flytta sidan bakom */
["wheel","touchmove"].forEach(n=>modal.addEventListener(n,e=>{if(!e.target.closest(".box")&&e.cancelable)e.preventDefault()},{passive:false}));
const layerMo=new MutationObserver(()=>queueMicrotask(layerSync));
LAYERS().forEach(el=>layerMo.observe(el,{attributes:true,attributeFilter:["class"]}));
popGuard=()=>{
  if(skipPop){skipPop=false;queueMicrotask(layerSync);return true}
  if(anyLayer()){closeLayers();queueMicrotask(()=>{if(anyLayer())layerSync()});return true}
  popNav=true;return false;
};

/* Sidfotens länkar är hopfällda på mobil. Rubriken blir en knapp, och på dator är den en vanlig rubrik igen */
{const smal=matchMedia("(max-width:640px)"),fotK=()=>$$(".foot-h").forEach((h,i)=>{
  const u=h.nextElementSibling,b=$("button",h);
  if(smal.matches&&!b){const k=document.createElement("button");k.type="button";u.id="fot"+i;k.setAttribute("aria-controls",u.id);k.append(...h.childNodes);h.append(k);
    const satt=on=>{k.setAttribute("aria-expanded",on);u.classList.toggle("shut",!on)};k.addEventListener("click",()=>satt(u.classList.contains("shut")));satt(false)}
  else if(!smal.matches&&b){h.replaceChildren(...b.childNodes);u.classList.remove("shut")}});
  fotK();smal.addEventListener?smal.addEventListener("change",fotK):smal.addListener(fotK)}
