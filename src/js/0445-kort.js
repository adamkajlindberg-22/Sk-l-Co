/* ---------- Placeringskort och meny ----------
   Hör till Dukningsstudion. Gästernas namn står som kort på bordet i 3D och går att skriva ut, två namn per kort så att den mittemot
   också ser dem. Menyn ritar glaset bredvid varje rätt när drycken står på raden, och drycken i rätt färg.
   Det man skriver ligger i fliken (sessionStorage) och följer med när dukningen sparas. Det följer aldrig med när ett bord delas. */
/* Bordet tar 40 gäster, men korten räcker till ett bröllop */
const KO={t:"",n:"",m:"",d:""},KOKEY="skal-kort",KOMAX=200,KOLEN=40,KORAD=10;
const koIn=o=>{o=o||{};KO.t=String(o.t||"").slice(0,60);KO.n=String(o.n||"").slice(0,6000);KO.m=String(o.m||"").slice(0,1400);KO.d=drOf(o.d)?o.d:""};
try{koIn(JSON.parse(sessionStorage.getItem(KOKEY)||"{}"))}catch(e){}
const koKeep=()=>{try{koNagot()?sessionStorage.setItem(KOKEY,JSON.stringify(KO)):sessionStorage.removeItem(KOKEY)}catch(e){}};
const koNamn=()=>KO.n.split(/[\n,;]+|\s(?:och|and|&)\s/).map(x=>x.trim().replace(/\s+/g," ").slice(0,KOLEN).trim()).filter(Boolean).slice(0,KOMAX);
const koRader=()=>KO.m.split("\n").map(x=>x.trim().replace(/\s+/g," ").slice(0,90)).filter(Boolean).slice(0,KORAD);
/* Det som inte får plats sägs, annars märks det först på papperet */
const koDelar=()=>KO.n.split(/[\n,;]+|\s(?:och|and|&)\s/).map(x=>x.trim().replace(/\s+/g," ")).filter(Boolean);
const koVarnN=()=>{const L=koDelar();return (L.length>KOMAX?` <span>Vi gör högst ${KOMAX} kort åt gången.</span>`:"")+(L.some(x=>x.length>KOLEN)?` <span>Ett namn med fler än ${KOLEN} tecken kortas på kortet.</span>`:"")};
const koVarnM=()=>KO.m.split("\n").filter(x=>x.trim()).length>KORAD?`<p class="note">Menyn har plats för ${KORAD} rader. De första ${KORAD} kommer med.</p>`:"";
function koNagot(){return !!(KO.t.trim()||KO.n.trim()||KO.m.trim()||KO.d)}

/* Sant först när alla filer är lästa: menyn använder glassommelierens ord, som kommer senare */
var koReady=false;

/* Vilket glas hör till raden? Drycken som står där väljer glaset på bordet, annars ett ur sortimentet */
const KODR=["rott","vitt","vin","champagne","whisky","cocktail","ol","kaffe","te"];
/* En sås eller en glass med dryck i är mat, inte något att dricka */
const koDryckI=rad=>svQuery(rad.toLowerCase()).replace(/[a-zåäöé]*(?:sås|sauce|sky|jus|glass|sylt|gel[eé]|kräm|tårta|kaka|pudding|bröd|marinerad[a-z]*|kokt[a-z]*|bräserad[a-z]*)(?![a-zåäö])/g,x=>x==="whisky"?x:" ");
/* Menyn läses med samma ordlista som sökningen. Ritas kortet innan den är hämtad ritas det om efteråt */
let koV=false;
function koVanta(){if(!koV){koV=true;prat().then(()=>koRita()).catch(()=>{}).then(()=>{koV=false})}}
function koGlasTill(rad){
  if(!harPrat()){koVanta();return null}
  const t=koDryckI(rad),dr=drNamnd(t);
  if(dr){const p=drGlas(dr,true);if(p)return {p,c:dr.c,f:Math.min(.9,drRum(dr)/p.vol)}}
  const k=drinkKeys(t).find(x=>KODR.includes(x));if(!k)return null;
  const has=p=>p&&(p.drinks.includes(k)||p.cat===k),p=ROLES.filter(r=>T.on.has(r[0])).map(r=>byId[T.pick[r[0]]]).filter(has).sort((a,b)=>tnMain(b.drinks,k)-tnMain(a.drinks,k))[0]||stockFirst(P.filter(has).sort((a,b)=>tnMain(b.drinks,k)-tnMain(a.drinks,k)||b.pop-a.pop))[0];
  if(!p)return null;const pr=pourFor(p,k==="vin"?"rott":k);return {p,c:k==="vitt"&&/(?:^|[^a-zåäöé])rosé?(?:vin)?(?![a-zåäöé])/.test(t)?"#d98a83":pr?pourC(p,pr[0],k==="vitt"?"vitt":""):"#8a2435",f:pr?Math.min(.9,pr[1]/p.vol):.4}}
/* Glas som menyn behöver men som inte står på bordet, ett per slag */
const KROLL={rott:"vin",vitt:"vitt",vin:"vin",champagne:"bubbel",whisky:"avec",cocktail:"drink",ol:"ol",kaffe:"kaffe",te:"kaffe"};
function koSaknas(){const out=[];if(!harPrat()){if(koRader().length)koVanta();return out}koRader().forEach(rad=>{const t=koDryckI(rad),dr=drNamnd(t),dg=dr&&drGlas(dr,true),k=drinkKeys(t).find(x=>KODR.includes(x)),r=dg?rollFor(dg):KROLL[k],R0=ROLES.find(x=>x[0]===r);
    if(!R0||T.on.has(r)||out.some(x=>x[0]===r))return;
    const p=dg&&inStock(dg)?dg:R0[2].map(i=>byId[i]).filter(p=>p&&inStock(p)&&(p.drinks.includes(k)||p.cat===k)).sort((a,b)=>tnMain(b.drinks,k)-tnMain(a.drinks,k))[0];if(p)out.push([r,p])});return out.map(x=>x[1])}
function koGlas(x,cls=""){const k=SH[x.p.shape]?x.p.shape:"tumbler",b=BOX[k];
  return `<svg class="ko-g ${cls}" viewBox="${b.x-6} ${b.y-6} ${b.w+12} ${b.h+12}" aria-hidden="true"><path d="${liquid(k,fillY(k,x.f))}" fill="${x.c}"/><path d="${SH[k]}" fill="none" stroke="#8d6a34" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`}
/* Glaset på korten: det första på bordet som hör till skålen */
const koBord=()=>{const r=["bubbel","vin","vitt","drink","ol","vatten","avec"].find(x=>T.on.has(x)&&byId[T.pick[x]]),p=r?byId[T.pick[r]]:P[0],pr=pours(p).filter(x=>x[0]!=="Halvfullt")[0];return {p,c:pr?pourC(p,pr[0]):"#dcbc6c",f:pr?Math.min(.9,pr[1]/p.vol):.5}};

/* Korten och menyn i mått från papperet (--u är en millimeter), så att förhandsvisningen är det som skrivs ut */
const koStorlek=n=>n.length<=9?11.5:n.length<=14?9:n.length<=20?6.6:n.length<=28?5:3.9;
const koKort=(n,g,tom)=>`<div class="kc${tom?" tom":""}"><div class="kc-s kc-b" aria-hidden="true"><b data-notr style="--f:${koStorlek(n)}">${esc(n)}</b></div><div class="kc-s">${g}<b${tom?"":" data-notr"} style="--f:${koStorlek(n)}">${esc(n)}</b></div></div>`;
function koMeny(ex){
  const L=koRader(),d=drOf(KO.d),tom=!L.length&&!d&&ex,R=tom?["Förrätt","Varmrätt","Efterrätt"]:L;
  return `<div class="km${tom?" tom":""}"><span class="km-k">Meny</span><b class="km-t"${KO.t.trim()?" data-notr":""}>${esc(KO.t.trim()||SEASONS[T.season][0])}</b>${d?`<div class="km-r"><small class="km-k">Välkomstdrink</small><span>${esc(d.n)}</span>${drGlas(d,true)?koGlas({p:drGlas(d,true),c:d.c,f:Math.min(.9,drRum(d)/drGlas(d,true).vol)}):""}</div>`:""}${R.map(x=>{const g=tom?null:koGlasTill(x);return `<div class="km-r"><span${tom?"":" data-notr"}>${esc(x)}</span>${g?koGlas(g):""}</div>`}).join("")}</div>`}

function koDrink(){
  const d=drOf(KO.d);if(!d)return "";
  const was=drA;drA=T.guests;const L=d.s.filter(Array.isArray).map(x=>`<li><b>${drMatt(x)}</b> <span>${drIng(x)}</span></li>`).join("");drA=was;
  const p=drGlas(d,true),r=p&&ROLEOF[p.cat],finns=p&&ROLES.some(x=>T.on.has(x[0])&&T.pick[x[0]]===p.id);
  return `<div class="ko-d"><p><span>${esc(d.n)}</span> <span>till ${T.guests} gäster</span></p><ul>${L}</ul><div class="ko-k"><a class="small-btn" href="drinkar/${d.id}/">Så gör du</a>${p&&r&&!finns&&inStock(p)?`<button type="button" class="small-btn" data-koglas="${p.id}">Ställ ${qn(esc(p.name))} på bordet</button>`:""}</div></div>`}
function koLista(){const d=drOf(KO.d);if(!d)return "";const was=drA;drA=T.guests;const t=`\nVälkomstdrink: ${d.n}\n`+d.s.filter(Array.isArray).map(x=>`${drMatt(x)} ${drIng(x)}`).join("\n");drA=was;return t}

/* Det som följer med bordet: räkningen av platser, drinkens inköp och förhandsvisningen */
const koMobil=matchMedia("(max-width:640px)");koMobil.addEventListener("change",()=>koReady&&koRita());
function koRita(){
  if(!$("#kort"))return;const N=koNamn(),n=N.length,g=koGlas(koBord()),M=koRader().length||KO.d;
  $("#koAntal").innerHTML=n?`<span>${n===1?"Ett namn":`${n} namn`} till ${T.guests} platser.</span>${n!==T.guests&&n>=2&&n<=GMAX?` <button type="button" class="small-btn" data-koduka>Duka för ${n}</button>`:""}`+koVarnN():"";
  $("#koBlanda").hidden=n<3;$("#koSe").hidden=!n||!T3;
  $("#koDrink").innerHTML=koDrink();
  const F0=koSaknas();$("#koFram").innerHTML=koVarnM()+(F0.length?`<p class="note">Till menyn behövs också:</p><div class="ko-k">${F0.map(p=>`<button type="button" class="small-btn" data-koglas="${p.id}">Ställ ${qn(esc(p.name))} på bordet</button>`).join("")}</div>`:"");
  /* Två kort på mobilen, tre på större skärmar. Resten räknas */
  const vis=koMobil.matches?2:3,kvar=n-vis;
  $("#koP").innerHTML=`<div class="ko-kort">${n?N.slice(0,vis).map(x=>koKort(x,g)).join("")+(kvar>0?`<p class="note">${kvar===1?"Och ett kort till.":`Och ${kvar} kort till.`}</p>`:""):koKort("Namn",g,true)}</div>${koMeny(true)}`;
  const S1=Math.ceil(n/6)+(M?1:0);
  $("#koSidor").textContent=S1?[S1===1?"En sida på A4":`${S1} sidor på A4`,n?n===1?"ett kort att vika":`${n} kort att vika`:"",M?"två menyer":""].filter(Boolean).join(" · "):""}

let koT=0;
function koAndrat(namn){koKeep();koRita();/* Bordet i 3D väntar tills man har skrivit klart namnet */if(namn&&T3){clearTimeout(koT);koT=setTimeout(()=>{if(T3)T3.set(state3())},450)}}
[["koT","t"],["koN","n"],["koM","m"]].forEach(([id,k])=>{const x=$("#"+id);x.value=KO[k];x.addEventListener("input",()=>{KO[k]=x.value;koAndrat(k==="n")})});
$("#koD").innerHTML=`<option value="">Ingen</option>`+DRINKAR.map(d=>`<option value="${d.id}">${esc(d.n)}</option>`).join("");
$("#koD").value=KO.d;$("#koD").addEventListener("change",e=>{KO.d=e.target.value;koAndrat()});
/* En sparad dukning tar med sig sitt namn, sina gäster och sin meny */
function koLadda(o){if(!o)return;koIn(o);["t","n","m"].forEach(k=>{$("#ko"+k.toUpperCase()).value=KO[k]});$("#koD").value=KO.d;koKeep()}

$("#kort").addEventListener("click",e=>{const t=e.target;
  if(t.closest("[data-koduka]")){T.guests=gCl(koNamn().length);tNytt();renderTable();$("#koN").focus({preventScroll:true})}
  const g=t.closest("[data-koglas]");if(g){const fram=g.closest("#koFram"),p=byId[g.dataset.koglas],r=rollFor(p);T.on.add(r);T.pick[r]=p.id;tNytt();renderTable();toast(`${qn(p.name)} står på bordet`);(fram?$("#koFram button")||$("#koM"):$("#koD")).focus({preventScroll:true})}
  if(t.closest("#koBlanda")){const N=koNamn();let M=N;for(let i=0;i<6&&M.join()===N.join();i++)M=shuffle(N);KO.n=M.join("\n");$("#koN").value=KO.n;koAndrat(true);toast("Platserna är blandade")}
  if(t.closest("#koSe")&&T3){T.view="seat";renderTable();T3.view("seat");$("#scene").scrollIntoView({behavior:reduce?"auto":"smooth",block:"center"})}
  if(t.closest("#koSkriv"))koSkriv()});

/* Utskriften: egna sidor i A4, sex kort eller två menyer per sida. Resten av sajten göms medan utskriften görs */
function koSkriv(){
  const N=koNamn(),M=koRader().length||KO.d;
  if(!fieldErrs([["koN",N.length>0||!!M,"Skriv minst ett namn, eller en rätt på menyn."]]))return;
  if(typeof window.print!=="function"){toast("Den här appen kan inte skriva ut. Öppna sidan i Safari eller Chrome.");return}
  const g=koGlas(koBord()),sidor=[];for(let i=0;i<N.length;i+=6)sidor.push(N.slice(i,i+6));
  let ut=$("#kortUt");if(!ut){ut=document.createElement("div");ut.id="kortUt";document.body.append(ut)}
  ut.innerHTML=sidor.map(L=>`<section class="kp">${L.map(n=>koKort(n,g)).join("")}<p>Klipp längs de streckade linjerna och vik på mitten.</p></section>`).join("")+(M?`<section class="kp kp-m">${koMeny()+koMeny()}<p>Klipp längs de streckade linjerna.</p></section>`:"");
  const st=document.createElement("style");st.textContent="@page{size:A4 portrait;margin:10mm}";document.head.append(st);document.body.classList.add("skriv-kort");
  track("tool_complete",{tool:"placeringskort",guests:N.length});
  const klar=()=>{document.body.classList.remove("skriv-kort");st.remove();removeEventListener("afterprint",klar);removeEventListener("pointerdown",klar)};
  addEventListener("afterprint",klar);setTimeout(()=>addEventListener("pointerdown",klar),1500);
  /* En lång meny krymps tills den får plats på sitt ark */
  const passa=()=>{const m=$(".km",ut);if(!m)return;ut.classList.add("mat");const max=263*96/25.4;for(let k=1;k>=.4;k-=.05){ut.style.setProperty("--k",k.toFixed(2));if(m.offsetHeight<=max)break}ut.classList.remove("mat")};
  /* Översättningen och typsnitten hinner med innan bilden av sidan tas */
  Promise.all(["20px Fraunces","12px 'Hanken Grotesk'"].map(f=>document.fonts.load(f))).catch(()=>{}).then(()=>setTimeout(()=>{passa();window.print()},120))}
queueMicrotask(()=>{koReady=true;koRita()});
