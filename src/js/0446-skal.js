/* ---------- Skicka en skål (skal/) ----------
   Man väljer glas, dryck och en rad, och skickar en länk. Den som öppnar den häller upp sitt glas och skålar.
   Allt ligger i länkens #-del (skal/#s-KOD), som webbläsaren aldrig skickar till någon server. Inget sparas. */
const HSD={bubbel:["Bubbel","flojt",.78,"#dcbc6c"],rott:["Rött vin","rott",.4,"#8a2435"],vitt:["Vitt vin","vitt",.42,"#d2b362"],ol:["Öl","ol",.8,"#d6943a"],drink:["Drink","cocktail",.72,"#cfcbaa"],whisky:["Whisky","whisky",.25,"#b8722a"],alkfri:["Utan alkohol","highball",.8,"#a9c58c"],kaffe:["Kaffe","dubbel",.8,"#5b3521"]};
/* Klangen: grundton i Hz och hur länge den ringer. Tunna glas på fot ringer länge, tjocka och låga kort.
   Sista talet är höjden bredvid de andra glasen */
const HSK={flojt:[2050,1.7,1],rott:[1240,2.1,1],vitt:[1500,1.9,.96],ol:[1620,.8,.86],cocktail:[1840,1.5,.8],whisky:[2250,.7,.7],highball:[1730,.6,.82],dubbel:[1480,.3,.56]};
/* Hur långt ut från mitten ett lutat glas når, i bildpunkter. Räknas på glasets profil, så att två glas möts kant mot kant utan att gå in i varandra */
const hsUt=(form,hojd,grader)=>{const b=BOX[form],a=grader*Math.PI/180,mx=b.x+b.w/2,P0=form==="dubbel"?[...bowlP(form),[mx+b.w*.46,b.y+b.h*.35]]:bowlP(form);
  return hojd/(b.h+GF_PAD*2)*Math.max(...P0.map(([x,y])=>(x-mx)*Math.cos(a)+(b.y+b.h+GF_PAD-y)*Math.sin(a)))};
const HSF=[["Grattis","Grattis! Den här skålen är till dig."],["Tack","Tack för allt. Skål för dig!"],["Fredag","Äntligen fredag. Skål!"],["Saknar dig","Jag saknar dig. Vi skålar på håll så länge."],["Utan anledning","Ingen särskild anledning. Skål ändå!"]];
/* Högtiden som är nu ligger först */
const hsTid=(d=new Date())=>{const n=(d.getMonth()+1)*100+d.getDate();
  return n>=1226||n<=106?["Nyår","Gott nytt år! Skål för allt som kommer."]:n>=1201?["Jul","God jul! Nu skålar vi."]:n>=610&&n<=626?["Midsommar","Glad midsommar! Skål från mig till dig."]:n>=801&&n<=920?["Kräftskiva","Skål för kräftor, månsken och dig!"]:null};
const HS={d:"bubbel",till:"",fran:"",t:"",egen:false,inn:null,klar:false};
/* Förslagen på den engelska sajten. Sidan kan ritas innan ordlistan har kommit, då byts texten när den finns (hsSprak) */
const hsTx=t=>{try{return inLang(t)}catch(e){return t}};
const hsFor=()=>[hsTid(),...HSF].filter(Boolean);
const hsKod=a=>btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(a)))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
const hsRen=(x,n)=>(typeof x==="string"?x:"").replace(/[\u0000-\u001f\u2028\u2029\u2060]+/g," ").trim().slice(0,n);
function hsLas(k){
  try{const a=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(Uint8Array.from(atob(k.replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0))));
    if(!Array.isArray(a)||typeof a[0]!=="string"||!Object.keys(HSD).includes(a[0]))return null;
    return {d:a[0],till:hsRen(a[1],24),fran:hsRen(a[2],24),t:hsRen(a[3],140)}}catch(e){return null}}
const hsUrl=()=>urlFor("skal")+"#s-"+hsKod([HS.d,hsRen(HS.till,24),hsRen(HS.fran,24),hsRen(HS.t,140)]);

/* Klangen görs i webbläsaren, bara efter ett tryck. Två glas som ligger nära varandra i ton, som på riktigt */
let hsAc=null;
function hsKling(form,om=0){
  try{const A=window.AudioContext||window.webkitAudioContext;if(!A)return;hsAc=hsAc||new A();if(hsAc.resume)hsAc.resume();
    const t0=hsAc.currentTime+.03+om,[f,l]=HSK[form]||HSK.vitt,ut=hsAc.createGain();ut.gain.value=.15;ut.connect(hsAc.destination);
    [[f,l,0],[f*1.06,l*.85,.012]].forEach(([f0,l0,v])=>[1,2.32,4.25,6.63].forEach((m,i)=>{
      if(f0*m>16000)return;const o=hsAc.createOscillator(),g=hsAc.createGain(),t=t0+v;
      o.frequency.value=f0*m;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.6/(i+1.3),t+.002);g.gain.exponentialRampToValueAtTime(.0001,t+Math.max(.12,l0/(1+i*.7)));
      o.connect(g);g.connect(ut);o.start(t);o.stop(t+l0+.1)}))}catch(e){}}

const hsGlas=(x,tom)=>{const [,s,f,c]=HSD[x.d];return glasF(s,f,c,tom?{from:0}:{})};
function hsScen(x,tom){
  return `<div class="hs-scen" id="hsS" data-ut="${hsUt(HSD[x.d][1],1,7).toFixed(4)}" style="--hh:${HSK[HSD[x.d][1]][2]}"><div class="hs-k"><div class="hs-g hs-a" aria-hidden="true">${hsGlas(x)}</div><span class="hs-n" data-notr>${esc(x.fran)}</span></div><div class="hs-k"><div class="hs-g hs-b" aria-hidden="true">${hsGlas(x,tom)}</div><span class="hs-n" data-notr>${esc(x.till)}</span></div><svg class="hs-stj" viewBox="0 0 60 40" aria-hidden="true"><path d="M30 26V6M16 30L6 16M44 30L54 16"/></svg></div>`}
const hsOrd=x=>`<p class="hs-t"${x.t?" data-notr":""}>${esc(x.t||"Skål!")}</p>${x.fran?`<p class="hs-fr" data-notr>${esc(x.fran)}</p>`:""}`;

/* Glasen förs ihop så att kanterna möts, studsar lätt och ställs tillbaka */
function hsSkala(form,fyll){
  const S=$("#hsS");if(!S)return 0;const a=$(".hs-a",S),b=$(".hs-b",S),g=$(".hs-b .gf",S),vanta=fyll&&!reduce?950:0;
  if(fyll&&g)g.style.setProperty("--y",g.style.getPropertyValue("--til"));
  if(reduce||!a.animate){hsKling(form,.05);buzz();return 0}
  const A=a.getBoundingClientRect(),C=b.getBoundingClientRect(),lut=7,x=(C.left+C.width/2-A.left-A.width/2)/2-hsUt(form,A.height,lut),E="cubic-bezier(.45,0,.25,1)",o={duration:1250,delay:vanta};
  const k=r=>[{transform:"none",easing:E},{transform:`translateX(${-r*8}px) rotate(${-r*4}deg)`,offset:.2,easing:"cubic-bezier(.5,0,.9,.6)"},{transform:`translateX(${r*x}px) rotate(${r*lut}deg)`,offset:.46,easing:"ease-out"},{transform:`translateX(${r*(x-9)}px) rotate(${r*(lut-3.5)}deg)`,offset:.6,easing:E},{transform:"none"}];
  a.animate(k(1),o);b.animate(k(-1),o);
  $(".hs-stj",S).animate([{opacity:0,transform:"scale(.4)"},{opacity:1,transform:"scale(1)",offset:.35},{opacity:0,transform:"scale(1.25)"}],{duration:620,delay:vanta+560,easing:"ease-out"});
  hsKling(form,(vanta+560)/1000);setTimeout(buzz,vanta+560);
  return vanta+620}

function hsRita(){
  const el=$("#hsV"),H=$("#hsH");if(!el)return;const x=HS.inn;H.hidden=!!x;
  if(x){const p=[...P].filter(p=>p.shape===HSD[x.d][1]&&inStock(p)).sort((a,b)=>(b.pop||0)-(a.pop||0))[0];
    el.innerHTML=`<div class="hs hs-m"><div class="hs-v">${hsScen(x,true)}</div>
      <div class="hs-f"><span class="mono">${x.till?`En skål till ${esc(qn(x.till))}`:"En skål till dig"}</span><h1>${x.fran?`${esc(qn(x.fran))} skålar med dig.`:"Någon skålar med dig."}</h1>
        <p class="lead" id="hsL">Häll upp ditt glas, så skålar ni. Med ljudet på hör du klangen.</p>
        <div class="hs-ord" id="hsO" aria-live="polite"></div>
        <div class="pdp-actions"><button type="button" class="btn btn-ink" id="hsSvar" hidden>Skåla tillbaka</button><button type="button" class="btn btn-ink" id="hsGo">Häll upp och skåla</button></div>
        <div id="hsP" hidden>${p?`<h2 class="hs-h">Ett sådant glas finns hos oss</h2>${prodMini(p)}`:""}<p class="note">Hälsningen är skriven av den som skickade länken. Glasen är ritade och klangen görs i din webbläsare.</p></div></div></div>`;
    return}
  const F=hsFor();if(!HS.egen&&!HS.t)HS.t=hsTx(F[0][1]);
  if(!HS.fran&&cloud.name)HS.fran=hsRen(cloud.name.split(" ")[0],24);
  el.innerHTML=`<div class="hs"><div class="hs-v"><div id="hsSw">${hsScen(HS)}</div><div class="hs-ord" id="hsO">${hsOrd(HS)}</div><button type="button" class="small-btn" id="hsProva">Prova skålen</button></div>
    <form class="hs-f" id="hsF" novalidate>
      <div class="gv"><span class="gv-l" id="hsDl">Vad är det i glasen?</span><div class="gv-g g8" role="group" aria-labelledby="hsDl">${Object.entries(HSD).map(([k,[n,s,f,c]])=>`<button type="button" data-hsd="${k}" aria-pressed="${k===HS.d}">${glasF(s,f,c)}<span>${n}</span></button>`).join("")}</div></div>
      <div class="gv"><span class="gv-l" id="hsFl">Vad skålar ni för?</span><div class="chips" role="group" aria-labelledby="hsFl">${F.map(([n],i)=>`<button type="button" class="chip" data-hsf="${i}" aria-pressed="${hsTx(F[i][1])===HS.t}">${n}</button>`).join("")}</div></div>
      <div class="f-w"><label for="hsT">Din hälsning</label><textarea class="field" id="hsT" rows="2" maxlength="140">${esc(HS.t)}</textarea></div>
      <div class="hs-2"><div class="f-w"><label for="hsTill">Till</label><input class="field" id="hsTill" maxlength="24" autocomplete="off" value="${esc(HS.till)}"></div><div class="f-w"><label for="hsFran">Från</label><input class="field" id="hsFran" maxlength="24" autocomplete="off" value="${esc(HS.fran)}"></div></div>
      <button class="btn btn-ink" id="hsSkicka">Skicka skålen</button>
      <p class="note">Hälsningen ligger i länken. Den sparas inte hos oss, och bara den som har länken kan läsa den.</p>
    </form></div>`}

/* Bara det som ändras ritas om, så att fältet man skriver i behåller markören */
function hsAndrat(){
  $("#hsSw").innerHTML=hsScen(HS);$("#hsO").innerHTML=hsOrd(HS);
  $$("[data-hsd]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.hsd===HS.d)));
  const F=hsFor();$$("[data-hsf]").forEach(b=>b.setAttribute("aria-pressed",String(hsTx(F[+b.dataset.hsf][1])===HS.t)))}
function hsSprak(){if(curView!=="skal"||HS.inn||HS.egen||!$("#hsT"))return;HS.t=hsTx(hsFor()[0][1]);$("#hsT").defaultValue=$("#hsT").value=HS.t;hsAndrat()}
viewHooks.skal=()=>{
  const m=location.hash.match(/^#s-(.*)$/);HS.inn=m?hsLas(m[1]):null;HS.klar=false;
  if(m&&!HS.inn){history.replaceState(null,"",urlFor("skal"));toast("Länken är inte hel. Be om den en gång till.")}
  document.documentElement.classList.remove("hs-inn");hsRita()};

/* Härifrån kan andra sidor öppna den med drycken och mottagaren ifyllda: data-hs="bubbel" data-hstill="Anna" */
document.addEventListener("click",e=>{const a=e.target.closest("[data-hs]");if(!a)return;if(HSD[a.dataset.hs])HS.d=a.dataset.hs;if(a.dataset.hstill)HS.till=hsRen(a.dataset.hstill,24)},true);
$("#hsV").addEventListener("input",e=>{const f={hsT:"t",hsTill:"till",hsFran:"fran"}[e.target.id];if(!f)return;HS[f]=e.target.value;if(f==="t")HS.egen=true;hsAndrat()});
$("#hsV").addEventListener("click",e=>{
  const d=e.target.closest("[data-hsd]"),f=e.target.closest("[data-hsf]"),b=e.target.closest("button");
  if(d){HS.d=d.dataset.hsd;hsAndrat();return}
  if(f){HS.t=hsTx(hsFor()[+f.dataset.hsf][1]);HS.egen=true;$("#hsT").value=HS.t;hsAndrat();return}
  if(!b)return;
  if(b.id==="hsProva"){hsSkala(HSD[HS.d][1],false);return}
  if(b.id==="hsSvar"){const x=HS.inn;HS.d=x.d;HS.till=x.fran;HS.fran=x.till;HS.t="";HS.egen=false;goto("skal");window.scrollTo({top:0,behavior:"instant"});const g=$("#hsT");if(g&&FINE)g.focus();return}
  if(b.id==="hsGo"){const x=HS.inn,forst=!HS.klar;HS.klar=true;b.disabled=true;
    setTimeout(()=>{if(HS.inn!==x)return;b.disabled=false;
      if(forst){$("#hsL").hidden=true;$("#hsO").innerHTML=hsOrd(x);$("#hsO").classList.add("syns");b.textContent="Skåla en gång till";b.className="btn btn-ghost";$("#hsSvar").hidden=false;$("#hsP").hidden=false;if(FINE)$("#hsSvar").focus({preventScroll:true});track("tool_complete",{tool:"skal",dryck:x.d})}
      else if(FINE)b.focus({preventScroll:true})},hsSkala(HSD[x.d][1],forst))}});
$("#hsV").addEventListener("submit",e=>{e.preventDefault();
  shareOut("En skål till dig","En skål till dig. Öppna länken och häll upp.",hsUrl(),"Länken är kopierad. Klistra in den i sms, WhatsApp eller mejl.");track("tool_use",{tool:"skal",dryck:HS.d})});
