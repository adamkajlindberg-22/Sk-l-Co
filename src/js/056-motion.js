
/* ---------- Rörelsen: scrollstyrda avsnitt på startsidan och små rörelser på hela sajten ----------
   Kapitlen "Från dryck till glas", glaset som vrider sig, siffror som räknar upp, parallax,
   kort som lutar efter pekaren och linjen som visar hur långt man har scrollat.
   Med reducerad rörelse visas allt som vanliga, stilla avsnitt. */
const clamp01=x=>x<0?0:x>1?1:x, smooth=x=>{x=clamp01(x);return x*x*(3-2*x)};
const showEl=$("#show"), barEl=document.createElement("i");
barEl.className="sbar";barEl.setAttribute("aria-hidden","true");document.body.append(barEl);

/* Kapitlen: ett glas per dryck. Nästa bild dras upp över den förra medan man scrollar. */
const showChs=showEl?$$(".show-ch",showEl):[], showBtns=showEl?$$("[data-showgo]",showEl):[];
let showAt=-1;
function showSpan(){const r=showEl.getBoundingClientRect();return{top:r.top+scrollY,len:Math.max(1,r.height-innerHeight)}}
function showTick(){
  if(!showEl.offsetParent)return;
  const s=showSpan(), full=innerWidth<=820, n=showChs.length, p=clamp01((scrollY-s.top)/s.len)*n, i=Math.min(n-1,Math.floor(p+.19)); /* texten byts när nästa bild täcker halva rutan */
  showChs.forEach((c,k)=>{
    const im=c.firstElementChild, inn=k===0?1:smooth((p-(k-1)-.62)/.38), life=clamp01(p-k+.38);
    /* Bilden zoomar innanför en ram som står still. Ramen räknas om till bildens egen skala, så hörnen är alltid runda och inget sticker ut */
    const z=1.1-.1*smooth(life/1.38), pc=v=>(v*100).toFixed(2)+"%", side=.5-.5/z, rad=(full?0:22)/z, tr=rad*clamp01((inn-.95)/.05);
    im.style.clipPath=`inset(${pc(.6-.6/z+(1-inn)/z)} ${pc(side)} ${pc(.4-.4/z)} ${pc(side)} round ${tr.toFixed(1)}px ${tr.toFixed(1)}px ${rad.toFixed(1)}px ${rad.toFixed(1)}px)`;
    im.style.transform=`scale(${z.toFixed(4)})`;
  });
  if(i!==showAt){
    showAt=i;
    showChs.forEach((c,k)=>c.classList.toggle("on",k===i));
    showBtns.forEach((b,k)=>k===i?b.setAttribute("aria-current","true"):b.removeAttribute("aria-current"));
  }
}
function showGo(k){const s=showSpan();scrollTo({top:s.top+s.len*(k+.3)/showChs.length,behavior:reduce?"auto":"smooth"})}
if(showEl)showEl.style.setProperty("--n",showChs.length);
const sceneOn=showEl&&!reduce;
if(sceneOn){
  root.classList.add("show-on");
  new IntersectionObserver((es,o)=>{if(es.some(e=>e.isIntersecting)){o.disconnect();showChs.forEach(c=>{c.firstElementChild.loading="eager"})}},{rootMargin:"150% 0px"}).observe(showEl);
  showEl.addEventListener("click",e=>{const b=e.target.closest("[data-showgo]");if(b)showGo(+b.dataset.showgo)});
  /* Tangentbord: en länk i ett kapitel som inte visas tar fram sitt kapitel */
  showEl.addEventListener("focusin",e=>{const c=e.target.closest(".show-ch");if(c&&!c.classList.contains("on"))showGo(+c.dataset.ch)});
}

/* Parallax: bilder märkta data-plx rör sig lite långsammare än sidan */
const plx=reduce?[]:$$("[data-plx]");
function plxTick(){plx.forEach(el=>{
  const b=el.parentElement;if(!b.offsetParent)return;
  const r=b.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;
  el.style.transform=`translate3d(0,${(((r.top+r.height/2)/innerHeight-.5)*-9).toFixed(2)}%,0) scale(1.2)`;
})}

/* Allt scrollstyrt i en och samma bildruta */
let motionRaf=0;
function motionTick(){
  motionRaf=0;
  const max=root.scrollHeight-innerHeight;
  barEl.style.transform=`scaleX(${max>0?clamp01(scrollY/max).toFixed(4):0})`;
  /* I en scen som ligger fast ska inget ligga ovanpå: sommelierknappen glider undan på mobil */
  const pinned=curView==="hem"&&sceneOn&&[showEl].some(el=>{if(!el||!el.offsetParent)return false;const r=el.getBoundingClientRect();return r.top<=innerHeight*.35&&r.bottom>=innerHeight*.65});
  root.classList.toggle("in-scene",pinned);
  if(curView!=="hem")return;
  if(sceneOn)showTick();
  plxTick();
}
const motionAsk=()=>{if(!motionRaf)motionRaf=requestAnimationFrame(motionTick)};
addEventListener("scroll",motionAsk,{passive:true});addEventListener("resize",motionAsk);
const hemHook=viewHooks.hem;viewHooks.hem=()=>{hemHook&&hemHook();motionAsk()};
motionAsk();

/* Kort och kategorier lutar lite efter pekaren */
if(FINE&&!reduce){
  let tilt=null;
  const untilt=()=>{if(tilt){tilt.style.transform="";tilt.classList.remove("tilt");tilt=null}};
  document.addEventListener("pointermove",e=>{
    const el=e.target.closest&&e.target.closest(".card .ph,.cat,.coll");
    if(el!==tilt)untilt();
    if(!el)return;
    const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    tilt=el;el.classList.add("tilt");
    el.style.transform=`perspective(900px) rotateX(${(-y*5).toFixed(2)}deg) rotateY(${(x*6).toFixed(2)}deg)`;
    el.style.setProperty("--gx",((x+.5)*100).toFixed(1)+"%");el.style.setProperty("--gy",((y+.5)*100).toFixed(1)+"%");
  },{passive:true});
  document.addEventListener("pointerleave",untilt);addEventListener("blur",untilt);
}
root.classList.add("motion");

/* Glasen vid de tre vägarna på startsidan fylls när man kommer fram till dem */
$$("[data-gf]").forEach(el=>{const [s,f,c]=el.dataset.gf.split(" ");
  const fyll=()=>{el.innerHTML=glasF(s,+f,c,{cls:"gf-in"})};
  if(reduce||!("IntersectionObserver" in window))return fyll();
  el.innerHTML=glasF(s,0,c);
  new IntersectionObserver((L,o)=>{if(L.some(x=>x.isIntersecting)){o.disconnect();fyll()}},{threshold:.9}).observe(el)});
