
/* ---------- Rörelsen: scrollstyrda avsnitt på startsidan och små rörelser på hela sajten ----------
   Kapitlen "Från dryck till glas", glaset som vrider sig, siffror som räknar upp, parallax,
   kort som lutar efter pekaren och linjen som visar hur långt man har scrollat.
   Med reducerad rörelse visas allt som vanliga, stilla avsnitt. */
const clamp01=x=>x<0?0:x>1?1:x, smooth=x=>{x=clamp01(x);return x*x*(3-2*x)};
const showEl=$("#show"), anatEl=$("#anat"), barEl=document.createElement("i");
barEl.className="sbar";barEl.setAttribute("aria-hidden","true");document.body.append(barEl);

/* Kapitlen: ett glas per dryck. Nästa bild dras upp över den förra medan man scrollar. */
const showChs=showEl?$$(".show-ch",showEl):[], showBtns=showEl?$$("[data-showgo]",showEl):[];
let showAt=-1;
function showSpan(){const r=showEl.getBoundingClientRect();return{top:r.top+scrollY,len:Math.max(1,r.height-innerHeight)}}
function showTick(){
  if(!showEl.offsetParent)return;
  const s=showSpan(), n=showChs.length, p=clamp01((scrollY-s.top)/s.len)*n, i=Math.min(n-1,Math.floor(p));
  showChs.forEach((c,k)=>{
    const im=c.firstElementChild, inn=k===0?1:smooth((p-(k-1)-.62)/.38), life=clamp01(p-k+.38);
    im.style.clipPath=inn>=1?"none":`inset(${((1-inn)*100).toFixed(2)}% 0 0 0)`;
    im.style.transform=`scale(${(1.16-.16*smooth(life/1.38)).toFixed(4)})`;
  });
  if(i!==showAt){
    showAt=i;
    showChs.forEach((c,k)=>c.classList.toggle("on",k===i));
    showBtns.forEach((b,k)=>k===i?b.setAttribute("aria-current","true"):b.removeAttribute("aria-current"));
  }
}
function showGo(k){const s=showSpan();scrollTo({top:s.top+s.len*(k+.3)/showChs.length,behavior:reduce?"auto":"smooth"})}
if(showEl)showEl.style.setProperty("--n",showChs.length);
if(showEl&&!reduce){
  root.classList.add("show-on");
  showEl.addEventListener("click",e=>{const b=e.target.closest("[data-showgo]");if(b)showGo(+b.dataset.showgo)});
  /* Tangentbord: en länk i ett kapitel som inte visas tar fram sitt kapitel */
  showEl.addEventListener("focusin",e=>{const c=e.target.closest(".show-ch");if(c&&!c.classList.contains("on"))showGo(+c.dataset.ch)});
}

/* Glaset som vrider sig: bilderna från Runt glaset ritas efter hur långt man har scrollat */
const anatCv=$("#anatCv"), anatPts=anatEl?$$(".anat-pts li",anatEl):[], anatSpin=SPIN.bourgogne;
let anatImgs=null, anatPos=0, anatGoal=0, anatDrawn=-1, anatRaf=0;
function anatLoad(){
  if(anatImgs||!anatSpin)return;
  anatImgs=[];
  const order=[...Array(anatSpin.n).keys()].sort((a,b)=>(a%4)-(b%4)||a-b);
  order.forEach(k=>{const im=new Image();im.decoding="async";im.onload=()=>{im.ok=true;if(k===0||anatDrawn<0)anatDraw(true)};im.src=`assets/360/bourgogne/${String(k).padStart(2,"0")}.webp`;anatImgs[k]=im});
}
function anatDraw(force){
  if(!anatImgs)return;
  const n=anatSpin.n;let k=((Math.round(anatPos)%n)+n)%n;
  for(let d=0;d<n&&!(anatImgs[k]&&anatImgs[k].ok);d++)k=(k+n-1)%n;
  if(!anatImgs[k]||!anatImgs[k].ok||(k===anatDrawn&&!force))return;
  anatDrawn=k;anatCv.getContext("2d").drawImage(anatImgs[k],0,0,anatCv.width,anatCv.height);
}
function anatStep(){
  anatRaf=0;anatPos+=(anatGoal-anatPos)*.16;
  if(Math.abs(anatGoal-anatPos)<.02)anatPos=anatGoal;else anatRaf=requestAnimationFrame(anatStep);
  anatDraw();
}
function anatTick(){
  if(!anatEl.offsetParent)return;
  const r=anatEl.getBoundingClientRect(), p=clamp01(-r.top/Math.max(1,r.height-innerHeight));
  if(r.top<innerHeight*1.5&&r.bottom>-innerHeight*.5)anatLoad();
  anatGoal=p*anatSpin.n;if(!anatRaf)anatRaf=requestAnimationFrame(anatStep);
  const at=Math.min(anatPts.length-1,Math.floor(p*anatPts.length*.999));
  anatPts.forEach((li,k)=>{li.classList.toggle("on",k===at);li.classList.toggle("done",k<at)});
  anatEl.style.setProperty("--ap",p.toFixed(4));
}
if(anatEl){
  if(!anatSpin)anatEl.hidden=true;
  else if(reduce)new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){anatLoad();o.disconnect()}},{rootMargin:"600px"}).observe(anatEl);
  else root.classList.add("anat-on");
}

/* Antalet glas och verktyg räknas från sortimentet och verktygslistan, så att siffrorna aldrig blir gamla */
$$("[data-countof]").forEach(el=>{const n=el.dataset.countof==="glas"?P.length:TOOLS.length;el.dataset.count=n;el.textContent=n});
if(SHOPIFY.domain&&$("#factGlas"))$("#factGlas").textContent="glas i sortimentet";
/* Siffror som räknar upp när de syns */
const countIo=new IntersectionObserver(es=>es.forEach(e=>{
  if(!e.isIntersecting)return;countIo.unobserve(e.target);
  const el=e.target,to=+el.dataset.count,t0=performance.now(),dur=1400;
  if(reduce)return;
  (function step(t){const x=clamp01((t-t0)/dur);el.textContent=Math.round(to*(1-Math.pow(1-x,4)));if(x<1)requestAnimationFrame(step)})(t0);
}),{threshold:.6});
$$("[data-count]").forEach(el=>countIo.observe(el));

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
  const pinned=curView==="hem"&&!reduce&&[showEl,anatEl].some(el=>{if(!el||!el.offsetParent)return false;const r=el.getBoundingClientRect();return r.top<=innerHeight*.35&&r.bottom>=innerHeight*.65});
  root.classList.toggle("in-scene",pinned);
  if(curView!=="hem")return;
  if(showEl&&!reduce)showTick();
  if(anatEl&&anatSpin&&!reduce)anatTick();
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
