/* ---------- Glaset fylls: SKÅL & CO:s egen rörelse ----------
   Samma tecknade glas överallt där något går framåt: vägen till fri frakt, en läst guide, ett köp och ett svar.
   Glaset är två bilder ovanpå varandra, linjen och drycken. Drycken visas nerifrån till höjden --y (andel av bilden uppifrån). */
const GF_PAD=8;
function gfY(sh,frac){const k=SH[sh]?sh:"tumbler",b=BOX[k];return frac>0?((b.h*(1-fillY(k,Math.min(1,frac)))+GF_PAD)/(b.h+GF_PAD*2)*100).toFixed(1)+"%":"100%"}
function glasF(sh,frac,col,opt={}){
  const k=SH[sh]?sh:"tumbler",b=BOX[k],W=b.w+GF_PAD*2,H=b.h+GF_PAD*2,vb=`viewBox="${b.x-GF_PAD} ${b.y-GF_PAD} ${W} ${H}"${opt.fri?` preserveAspectRatio="none"`:""}`;
  return `<span class="gf${opt.cls?" "+opt.cls:""}" style="--y:${gfY(k,opt.from??frac)};--til:${gfY(k,frac)};--low:${gfY(k,.004)};--c:${col}${opt.fri?"":`;aspect-ratio:${W}/${H}`}" aria-hidden="true"><svg class="gf-l" ${vb}><path d="${liquid(k,fillY(k,1))}"/></svg><svg class="gf-o" ${vb}><path d="${SH[k]}"/></svg></span>`}
/* Glaset för en produkt, fyllt som man häller upp */
function glasP(p,opt){const pl=pours(p).filter(x=>x[0]!=="Halvfullt")[0];return glasF(p.shape,pl?Math.min(1,pl[1]/p.vol):.5,(opt||{}).col||pourC(p,pl?pl[0]:""),opt)}

/* Vägen till fri frakt: glaset fylls från förra summan till den nya */
let shipWas=0;
function shipGlass(part){const el=$("#ship .gf");if(!el)return;const to=gfY("vitt",part*.8);/* Glaset ritas först med förra summan och fylls i nästa bildruta */if(shipWas!==part)requestAnimationFrame(()=>requestAnimationFrame(()=>el.style.setProperty("--y",to)));else el.style.setProperty("--y",to);shipWas=part}

/* Kvittot: två av glasen man köpte skålar */
function skalSvg(ids){
  const L=[...new Set(ids)].map(i=>byId[i]).filter(p=>p&&p.cat!=="karaff"&&!["kaffe","te"].includes(p.cat)).slice(0,2);
  const a=L[0]?glasP(L[0]):glasF("flojt",.75,"#dcbc6c"),b=L[1]?glasP(L[1]):a;
  return `<div class="clink" aria-hidden="true"><i class="ck-a">${a}</i><i class="ck-b">${b}</i><svg class="ck-s" viewBox="0 0 60 40"><path d="M30 26V6M16 30L6 16M44 30L54 16"/></svg></div>`}

/* Rutan sist i Handla: fyra glas i skala bredvid texten, när rutan är bred nog */
function tipGlas(){const el=$(".tip-g");if(el)el.innerHTML=[["rott",.4,"#8a2435",1],["flojt",.75,"#dcbc6c",.98],["whisky",.25,"#b8722a",.52],["te",.75,"#b9672a",.36]].map(x=>glasF(x[0],x[1],x[2]).replace('style="',`style="--f:${x[3]};`)).join("")}

/* Beskedet när något läggs i varukorgen: glaset fylls bredvid texten, och varukorgen är ett tryck bort */
function toastCart(p){toastKorg(p.name+" ligger i varukorgen",p)}
/* Samma besked för flera glas på en gång: vägen till varukorgen finns alltid med */
function toastKorg(m,p){const el=$("#toast");toast(m);if(drawer.classList.contains("open"))return;p=p||byId[(cart[cart.length-1]||{}).id];if(!p)return;
  const t=el.textContent;el.innerHTML=`${glasP(p,{cls:"gf-in"})}<span>${esc(t)}</span><button type="button" data-opencart>Visa</button>`;el.classList.add("rich");
  clearTimeout(tt);tt=setTimeout(()=>el.classList.remove("on"),4200)}
document.addEventListener("click",e=>{if(e.target.closest("[data-opencart]")){$("#toast").classList.remove("on");openCart(true)}});

/* Glasjournalen: varje guide har glaset den handlar om. Det är tomt tills guiden är läst */
const ARTG={"flojt-eller-coupe":["coupe","#dcbc6c"],"whiskyglas":["whisky","#b8722a"],"glas-till-gin-och-tonic":["highball","#8fb0bd"],"glas-till-rose":["vitt","#d98a83"],"glas-till-cocktails":["cocktail","#cfcbaa"],"glas-till-te":["te","#b9672a"],"glas-till-glogg":["te","#8a2435"],"karaff-och-luftning":["karaff","#8a2435"],"glas-till-alkoholfritt":["flojt","#d98a83"],"tal-kristall-diskmaskin":["vitt","#8fb0bd"],"flackar-pa-glas":["highball","#8fb0bd"],"skota-glas":["rott","#8fb0bd"],"fem-glas-hemma":["tumbler","#8fb0bd"],"hur-manga-glas":["tumbler","#8fb0bd"],"glas-till-vitt-vin":["vitt","#d2b362"]};
const ARTC={vin:["rott","#8a2435"],champagne:["flojt","#dcbc6c"],whisky:["whisky","#b8722a"],cocktail:["cocktail","#cfcbaa"],kaffe:["dubbel","#5b3521"],vatten:["tumbler","#8fb0bd"],ol:["ol","#d6943a"],dessert:["dessert","#b64a56"],kristall:["coupe","#dcbc6c"],middag:["rott","#8a2435"]};
function artGlas(a,opt){const [s,c]=ARTG[a[5]]||ARTC[a[0]]||["rott","#8a2435"];return glasF(s,s==="karaff"?.5:["rott","vitt","coupe"].includes(s)?.45:.7,c,opt)}
/* På guidens egen sida fylls glaset medan man läser */
function artRead(){const g=$("#artGlas .gf");if(!g||curView!=="artikel")return;const r=$("#artText").getBoundingClientRect(),n=Math.max(0,Math.min(1,(innerHeight*.55-r.top)/r.height)),a=parseFloat(g.style.getPropertyValue("--low")),b=parseFloat(g.style.getPropertyValue("--til"));
  g.style.setProperty("--y",reduce?b+"%":(n?a-(a-b)*n:100).toFixed(1)+"%")}
addEventListener("scroll",()=>requestAnimationFrame(artRead),{passive:true});
