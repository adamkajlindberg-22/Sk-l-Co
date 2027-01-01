
/* ---------- Mitt glasskåp ---------- */
const fmtDate=ts=>new Date(ts).toLocaleDateString("sv-SE",{day:"numeric",month:"short",...(new Date(ts).getFullYear()!==new Date().getFullYear()?{year:"numeric"}:{})}); /* ett annat år skrivs ut */
/* Kvitton behöver årtal */
const fmtDay=ts=>new Date(ts).toLocaleDateString("sv-SE",{day:"numeric",month:"long",year:"numeric"});
let photoState=null;
/* I kväll: Glasguiden baklänges. Välj dryck, få veta vilket av dina egna glas som passar och hur mycket du häller upp.
   Allt kommer ur produktdata (drinks, why, vol) och hällningarna på produktsidan (POUR). Inga nya påståenden. */
const TN_ART={rott:"glas-till-rott-vin",vitt:"glas-till-vitt-vin",champagne:"glas-till-mousserande",whisky:"whiskyglas",cocktail:"glas-till-cocktails",ol:"glas-till-ol",vatten:"glas-till-vatten",kaffe:"glas-till-kaffe",te:"glas-till-te",dessert:"glas-till-dessertvin",karaff:"karaff-och-luftning"};
let tnDrink="";
const tnFit=(dr,d)=>dr.includes(d)?2:(d==="rott"||d==="vitt")&&dr.includes("vin")?1:0;
/* Drycken glaset främst är gjort för är den första i listan. En kaffekopp duger till te, men är inte svaret på "vilket glas är gjort för te" */
const tnMain=(dr,d)=>dr.find(x=>x!=="vin")===d;
const shapeDrinks=sh=>{const L=[...new Set(P.filter(p=>p.shape===sh&&p.cat!=="karaff").flatMap(p=>p.drinks))];return L.length?L:SKDRICK[sh]||[]};
const pourFor=(p,d)=>{const L=(d==="cocktail"?[...POUR.cocktail,...POUR.vatten.slice(1)]:POUR[d==="rott"||d==="vitt"?"vin":d]||[]).filter(x=>x[1]<=p.vol&&pourOk(p,x[0]));return d==="kaffe"?L.find(x=>x[1]===15)||L[0]:L[0]};
const artBtn=slug=>{const a=artOf(slug);return a?`<a class="small-btn" href="journal/${a[5]}/">${esc(a[2])}</a>`:""};
/* Silhuetten med ett streck där drycken ska stå */
function useSil(p,frac,lab="",drink=""){const gh=112,gw=Math.min(124,gh*p.d/p.h),b=124,y=b-gh*(frac?fillY(p.shape,frac):0);
  return `<svg class="use-sil" viewBox="0 0 150 132" aria-hidden="true"><g transform="${placeSil(SH[p.shape]?p.shape:"tumbler",75,b,gw,gh)}">${frac?`<path fill="${pourC(p,lab,drink)}" d="${liquid(p.shape,fillY(p.shape,frac))}"/>`:""}<path d="${SH[p.shape]||SH.tumbler}" fill="none" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round"/></g>${frac?`<line x1="${75-gw/2-8}" y1="${y}" x2="${75+gw/2+8}" y2="${y}" stroke="var(--accent)" stroke-width="1.5" stroke-dasharray="4 4"/>`:""}</svg>`}
/* Kortet för ett glas: vad det passar till, hur mycket man häller upp, skötsel och varför formen ser ut som den gör */
function useCard(p){
  const pl=pours(p).filter(x=>x[0]!=="Halvfullt"),t=drinkList(p).join(", ");
  const slug=TN_ART[p.cat==="karaff"?"karaff":p.drinks.includes("rott")?"rott":p.drinks.includes("vitt")?"vitt":p.cat];
  return `<div class="use-c"><div class="use-art">${useSil(p,pl.length?Math.min(1,pl[0][1]/p.vol):0,pl.length?pl[0][0]:"")}</div><dl class="use-dl">
    <div><dt class="mono">Passar till</dt><dd>${esc(t[0].toUpperCase()+t.slice(1))}</dd></div>
    ${pl.length?`<div><dt class="mono">Häll upp</dt><dd>${pl.map(([l,c])=>`<span>${pourTxt(p,l,c)}</span>`).join("")}</dd></div>`:""}
    <div><dt class="mono">Diskmaskin</dt><dd>${dishTxt(p)}</dd></div>
    ${p.why?`<div><dt class="mono">Formen</dt><dd>${esc(p.why)}</dd></div>`:""}
  </dl><div class="pdp-actions use-a">${drLank(p.id,p.shape,p.vol)}${artBtn(slug)}${artBtn("skota-glas")}</div></div>`}
/* Svaret när man har valt dryck, och vilka av de egna glasen som fylls i skåpet (050-skap.js) */
function tonightOut(){
  const own=S.owned.map(o=>{const p=byId[o.id];return {o,p,dr:p?(p.cat==="karaff"?[]:p.drinks):shapeDrinks(o.shape)}});
  let out="",hits=new Set();
  if(tnDrink){
    const hit=own.map(x=>({...x,f:tnFit(x.dr,tnDrink)})).filter(x=>x.f).sort((a,b)=>b.f-a.f||tnMain(b.dr,tnDrink)-tnMain(a.dr,tnDrink)||(b.p?1:0)-(a.p?1:0)||b.o.count-a.o.count);
    if(hit.length){
      hits=new Set(hit.filter(y=>y.f===hit[0].f).map(y=>y.o));
      const x=hit[0],p=x.p,pr=p&&pourFor(p,tnDrink),fr=pr?Math.min(1,pr[1]/p.vol):0;
      const kar=(tnDrink==="rott"||tnDrink==="vatten")&&own.some(y=>y.p?y.p.cat==="karaff":y.o.shape==="karaff");
      out=`<div class="tn-res"><div class="tn-art">${useSil(p||{shape:x.o.shape,d:8,h:15},fr,pr?pr[0]:"",tnDrink)}</div><div class="tn-b"><span class="mono">Ta fram</span><h3 class="gk-h">${skName(x.o)}</h3>
        ${x.f<2?`<p>Det är ett vinglas och fungerar bra. Inget av dina glas är gjort just för den här sorten.</p>`:p&&p.why?`<p>${esc(p.why)}</p>`:p?"":`<p>Formen passar drycken. Måtten på egna glas känner vi inte till.</p>`}
        <ul class="tn-facts">${pr?`<li>${pourTxt(p,pr[0],pr[1])}</li>`:""}<li>Du har ${x.o.count} st hemma</li>${kar?`<li>${tnDrink==="rott"?"Ta fram karaffen också. Den ger vinet luft.":"Ta fram karaffen också, till vattnet på bordet."}</li>`:""}</ul>
        ${hit.length>1?`<p class="note tn-also"><b>Går också:</b> ${hit.slice(1,4).map(y=>skName(y.o)).join(", ")}</p>`:""}
        <div class="pdp-actions">${p?`<button type="button" class="small-btn" data-open="${p.id}">Se glaset</button>`:""}${artBtn(TN_ART[tnDrink])}</div></div></div>`;
    }else{
      const has=new Set(own.map(x=>x.o.id)),ser=b=>own.some(x=>sameSer(x.p,b));
      const sug=P.filter(p=>p.cat!=="karaff"&&p.drinks.includes(tnDrink)&&!has.has(p.id)).sort((a,b)=>inStock(b)-inStock(a)||ser(b)-ser(a)||b.pop-a.pop)[0];
      out=`<div class="tn-res none"><div class="tn-b"><h3 class="gk-h">${own.length?"Inget av dina glas är gjort för det.":"Lägg in glasen du har först."}</h3>
        <p>${own.length?"Det här glaset i butiken är gjort för drycken.":"Då letar vi bland dem. Det här glaset i butiken är gjort för drycken."}</p>
        ${sug?`<div class="gk-list"><div class="gk-item"><img src="${img(sug,true)}" data-pimg="${sug.id}" alt=""><div><b>${esc(sug.name)}</b>${inStock(sug)?"":"<small>Slut just nu</small>"}<small>${esc(sug.why||"")}</small></div><button type="button" class="small-btn" data-open="${sug.id}">Se glaset</button></div></div>`:""}
        <div class="pdp-actions">${own.length?"":`<a class="small-btn" href="glasskap/" data-gtab="glas">Lägg till glas</a>`}${artBtn(TN_ART[tnDrink])}</div></div></div>`;
    }
  }
  return {out,hits}}
const GSVG=`<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.6 3.9-5.5 3.9-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.3 14.6 2.3 12 2.3 6.6 2.3 2.3 6.6 2.3 12s4.3 9.7 9.7 9.7c5.6 0 9.3-3.9 9.3-9.5 0-.6-.1-1.1-.2-1.6H12z"/></svg>`;
let gkTab="oversikt";try{gkTab=sessionStorage.getItem("skal-gk-flik")||gkTab}catch(e){}
const setGkTab=k=>{gkTab=k;try{sessionStorage.setItem("skal-gk-flik",k)}catch(e){}};
let gkGuest=false;try{gkGuest=sessionStorage.getItem("skal-gk-guest")==="1"}catch(e){}
const GKTABS=[["oversikt","Översikt"],["glas","Mina glas"],["sparat","Sparat"],["kop","Mina köp"],["konto","Konto"]];
/* Inloggningssidan är till för den som är ny. Har man handlat eller sparat något här visas det direkt */
const gkHas=()=>["favs","owned","saved","orders","dates","watches","rooms"].some(k=>(S[k]||[]).length)||S.lists.some(l=>l.items.length)||!!S.profile;
const gkGate=()=>authOn()&&!AUTH.user&&!gkGuest&&!gkHas();
function gkLanding(){
  const arch=["perla","bourgogne","whisky"].map(slot).filter(Boolean);
  const perks=[["Din stil","Swipea eller svara på Glasguiden. Vi lär oss vad du gillar och visar glas som passar dig över hela sidan."],["Dina glas hemma","Glasen står på hyllor. Välj kvällens dryck, så fylls rätt glas. Du ser också hur många du kan bjuda och vad som saknas i serien."],["Favoriter och listor","Spara glas, gör en önskelista eller en bröllopslista och dela den med gästerna."],["Dukningar och set","Spara bordet du byggt i Dukningsstudion och seten du vill ha."],["Presentkalendern","Spara födelsedagar och bröllop. Datumen står i ditt glasskåp med dagar kvar."],["Kvitton","Alla köp samlade på ett ställe, med knappen för att ångra."]];
  const roman=["I","II","III","IV","V","VI"];
  return `<section class="gkl">
    <div class="gkl-copy">
      <span class="mono">Mitt glasskåp</span>
      <h1>Ditt eget glasskåp.<em>Alltid med dig.</em></h1>
      <p class="lead">Logga in så lär vi oss din stil, sparar dina glas och listor och visar det som passar just dig. På alla dina enheter.</p>
      <div class="gkl-cta"><button class="btn btn-google" data-login="google">${GSVG} Fortsätt med Google</button><button class="btn btn-ghost" data-login="in">Logga in med e-post</button></div>
      <p class="gkl-small">Ny här? <button class="linkbtn" data-login="up">Skapa ett konto med e-post</button>. Gratis, och bara du ser ditt glasskåp.</p>
      <p class="gkl-small gkl-guest"><button class="linkbtn" data-guest>Fortsätt utan konto</button><span>Allt fungerar, men det du sparar stannar i den här webbläsaren.</span></p>
    </div>
    <div class="gkl-art" aria-hidden="true">${arch.map((p,i)=>`<div class="arch a${i}"><img src="${img(p,true)}" data-pimg="${p.id}" alt=""></div>`).join("")}<div class="shelf"></div></div>
  </section>
  <section class="gkl-perks"><div class="gkl-perks-head"><span class="mono">Det här finns i ditt glasskåp</span><h2>Allt som gör glasen till dina.</h2></div>
    <ol>${perks.map((p,i)=>`<li><span class="num">${roman[i]}</span><h3>${p[0]}</h3><p>${p[1]}</p></li>`).join("")}</ol>
  </section>`;
}
/* Ett köp som ett kvitto: varje glas med antal och pris, frakt och summa. Köp från före version 50 saknar pris per rad */
const PAYN={kort:"Kort, Apple Pay eller Google Pay",swish:"Swish",klarna:"Klarna, betala senare"};
const DELN={ombud:"Hämta hos ombud",skap:"Paketskåp",hem:"Hemleverans kväll"};
/* Knappen för att ångra finns kvar så länge kunden kan ha rätt till det: tiden räknas från den dag glasen kom fram */
const ANGERD=LIVE?Math.max(14,OPPET)+21:60;
/* Bevakningar: det som har hänt sedan man började, eller sedan man tryckte Sett. snap är glasens pris då */
const watchP=w=>P.filter(p=>w.brand?p.brand===w.series:p.series&&(serK(p)===w.series||p.series===w.series));
const watchSnap=L=>Object.fromEntries(L.map(p=>[p.id,p.price]));
function watchNews(w){const L=watchP(w),s=isObj(w.snap)?w.snap:w.id?{...watchSnap(L),[w.id]:w.price}:null;if(!s)return [];
  return [...L.filter(p=>!(p.id in s)).map(p=>[p,"Nytt"]),...L.filter(p=>p.price<s[p.id]).map(p=>[p,"Sänkt pris"])]}
const lineName=l=>l.id==="provlada"?"Provlåda":byId[l.id]?esc(byId[l.id].name):l.n?esc(qn(l.n)):"Ett glas som har utgått";
function orderCard(o,nytt){const no=/^SK/.test(o.id);
  return `<article class="ord"><header><div><h3>${no?`<span data-notr>Order ${esc(o.id)}</span>`:esc(o.id)}</h3><small>${fmtDay(o.ts)}</small></div>${o.withdrawn?`<small>Ångrat ${fmtDay(o.withdrawn)}</small>`:!nytt&&Date.now()-o.ts<ANGERD*864e5?`<button class="small-btn" data-anger="${esc(o.id)}">${o.lines.some(l=>l.bk)?"Ångra mer":"Ångra köpet"}</button>`:""}</header>
    ${o.lines.map(l=>`<div class="co-row"><span><span>${l.q||1} × </span><span>${lineName(l)}</span>${l.pk>1?`<small>${l.pk}-pack</small>`:""}${l.grav?`<small>gravyr: ”${esc(qn(l.grav))}”</small>`:""}${l.wrap?"<small>presentinslagning</small>":""}${l.bk&&!o.withdrawn?`<small>${l.bk>=(l.q||1)?"ångrat":`${l.bk} st ångrat`}</small>`:""}</span>${l.kr?`<span>${kr(l.kr*(l.q||1))}</span>`:""}</div>`).join("")}
    ${o.shop?"":`<div class="co-row"><span>${DELN[o.del]||"Frakt"}</span><span>${o.ship?kr(o.ship):"Fri frakt"}</span></div>`}
    <div class="co-row co-sum"><b>Totalt</b><b>${kr(o.total)}</b></div>${(s=>s?`<div class="co-row"><span>Pris för det du har ångrat</span><span>${kr(s)}</span></div>`:"")(o.withdrawn?0:o.lines.reduce((a,l)=>a+(l.kr||0)*(l.bk||0),0))}${PAYN[o.pay]?`<p class="note"><span>Betalsätt:</span> <span>${PAYN[o.pay]}</span></p>`:""}${o.shop?`<p class="note">Frakt och ordernummer står i orderbekräftelsen.</p>`:""}</article>`}
function renderGlasskap(){
  const el=$("#gk");if(!el)return;
  el.classList.toggle("gk-gate",gkGate());
  if(gkGate()){el.innerHTML=gkLanding();return}
  const prof=S.profile;
  const owned=S.owned;
  const ownedIds=new Set(owned.map(o=>o.id).filter(Boolean));
  const recs=recommend(3,[...ownedIds]);
  const upcoming=S.dates.map((d,i)=>({...d,i,next:nextDay(d)})).map(d=>({...d,days:daysTo(d.next)})).sort((a,b)=>(a.days<0)-(b.days<0)||a.days-b.days);
  const readNext=ART.map((a,i)=>({a,i})).filter(x=>!S.read.includes(x.i)).sort((x,y)=>score(y.a)-score(x.a)).slice(0,3);
  function score(a){let s=0;if(S.finder&&a[0]===S.finder.drink)s+=2;if(owned.some(o=>byId[o.id]&&(byId[o.id].cat===a[0]||byId[o.id].drinks.includes(a[0]))))s+=1.5;if(a[0]==="skotsel"&&owned.length)s+=1;return s}
  const u=AUTH.user;
  const name=cloud.name?cloud.name.split(" ")[0]:"";
  const status=cloud.on?(cloud.provider==="firebase"?"Sparas på ditt konto":"Sparas på ditt Claude-konto"):"Sparas i den här webbläsaren";
  const nGlas=owned.reduce((n,o)=>n+o.count,0);
  const head=`<header class="gkd-head">
    <div class="gkd-id"><span class="gkd-av" aria-hidden="true">${name?esc(name[0].toUpperCase()):`<svg viewBox="0 0 24 24"><path d="M5.5 21V10.5a6.5 6.5 0 0 1 13 0V21"/><path d="M3.5 21h17"/><path d="M9.8 9.5h4.4c0 2.4-1 3.6-2.2 3.6s-2.2-1.2-2.2-3.6z"/><path d="M12 13.1v3.6M10.4 16.7h3.2"/></svg>`}</span>
      <div><span class="mono">Mitt glasskåp</span><h1>${name?"Hej "+esc(qn(name))+".":"Välkommen."}</h1><p class="gkd-sub ${cloud.on?"on":""}"><i></i>${status}</p></div></div>
    <div class="gkd-stats">${[["Favoriter",favP().length,"sparat"],["Glas hemma",nGlas,"glas"],POINTS_ON?["Skålpoäng",S.points||0,"oversikt"]:["Listor",S.lists.filter(l=>l.items.length||l.id!=="onske").length,"sparat"]].map(([t,n,k])=>`<button type="button" data-gkto="${k}"><span>${t}</span><b>${n}</b></button>`).join("")}</div>
  </header>`;
  const guestBar=authOn()&&!u&&(AUTH.ready||!accGet())?`<div class="gkd-guest"><p><b>Du använder glasskåpet utan konto.</b> Med ett gratis konto följer din stil och allt du sparat med till mobilen och datorn.</p><div class="pdp-actions"><button class="btn btn-google btn-sm" data-login="google">${GSVG} Fortsätt med Google</button><button class="small-btn" data-login="in">E-post</button></div></div>`:"";
  const tabs=`<div class="gkd-tabs" role="group" aria-label="Delar av Mitt glasskåp">${GKTABS.map(([k,v])=>`<button type="button" data-gtab="${k}" aria-pressed="${gkTab===k}">${v}</button>`).join("")}</div>`;
  /* Nytt glasskåp: tre steg i stället för tomma rutor. Glaset fylls för varje steg, och kortet byts mot stilen när den finns */
  const nytt=!prof&&!S.finder,steg=[[favP().length>0||S.lists.some(l=>l.items.length),"Spara ett glas du gillar","Tryck på hjärtat i butiken.",`href="handla/"`],[false,"Hitta din stil","Svep glas eller svara på Glasguiden. Sedan anpassas förslagen efter dig.",`href="upptack/"`],[owned.length>0,"Lägg in glasen du har","Då ser du vilket du tar fram i kväll och vad som saknas i serien.",`href="glasskap/" data-gtab="glas"`]],klara=steg.filter(x=>x[0]).length;
  const T={};
  const wn=S.watches.flatMap(watchNews);
  T.oversikt=`${wn.length?`<section class="gk wide wat-ny"><p><b>${wn.length===1?"En nyhet":wn.length+" nyheter"} på det du bevakar.</b> <span>${wn.slice(0,2).map(([p,t])=>`<span>${t}: ${esc(p.name)}</span>`).join(", ")}</span></p><button type="button" class="small-btn" data-gkto="sparat">Visa</button></section>`:""}${owned.length?skapSec():""}<section class="gk ${POINTS_ON?"span8":"wide"} gk-feature">${nytt?`<div class="gk-start">${glasF("rott",[.05,.22,.42][klara],"#8a2435",{cls:"gf-in"})}<div><span class="mono">Kom igång</span><h2 class="gk-h">${klara?"Bra början.":"Fyll ditt glasskåp."}</h2><p style="color:var(--ink2)"><span>${klara} av 3 steg klara.</span></p></div></div>
    <ol class="gk-steg">${steg.map(([ok,h,p,a])=>`<li class="${ok?"ok":""}"><a ${a}><i aria-hidden="true">${ok?`<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`:""}</i><span><b>${h}</b>${ok?`<span class="sr-only">, klart</span>`:`<small>${p}</small>`}</span></a></li>`).join("")}</ol>`:`<span class="mono">Din stil</span>${prof?`<h2 class="gk-h">${esc(prof.name)}</h2><p style="color:var(--ink2)">Du gillar ${esc(prof.summary)}.</p>`:`<h2 class="gk-h">Dina svar i Glasguiden.</h2><p style="color:var(--ink2)">Svep några glas också, så ser du vilken stil du har.</p>`}
    ${S.finder?`<p class="note">Glasguiden: ${esc(finderSummary(S.finder))}. <a href="glasguiden/">Se förslagen</a></p>`:""}
    <div class="pdp-actions"><a class="small-btn" href="upptack/">${prof?"Swipea igen":"Starta Glas-swipe"}</a><a class="small-btn" href="glasguiden/">Glasguiden</a></div>`}
    ${recs.length&&(prof||S.finder||owned.length)?`<div class="gk-list">${recs.map(r=>`<a class="gk-item" href="glas/${r.p.id}/" data-open="${r.p.id}"><img src="${img(r.p,true)}" data-pimg="${r.p.id}" alt=""><div><b>${esc(r.p.name)}</b><small>${esc(r.why||r.p.why)}</small></div><span>${kr(r.p.price)}</span></a>`).join("")}</div>`:""}
  </section>
  ${POINTS_ON?`<section class="gk span4"><span class="mono">Skålpoäng</span><div class="points" style="margin:10px 0 6px">${S.points||0}</div><p style="color:var(--ink2)">500 poäng ger fri gravyr. 300 poäng ger presentinslagning.</p>
    <div class="gk-list">${S.pointsLog.slice(0,3).map(l=>`<div style="display:flex;justify-content:space-between;font-size:14px;color:var(--ink2)"><span>${esc(l.why)}</span><span>${l.n>0?"+"+l.n:"−"+Math.abs(l.n)}</span></div>`).join("")||'<p class="gk-empty">Du får poäng när du handlar, skriver recensioner och delar dukningar.</p>'}</div>
    [[v:<p class="note">Poängvärdet är ett exempel i visningsversionen.</p>|]]
  </section>`:""}
  <section class="gk wide g-gk"><div><span class="mono">Swipea tillsammans</span><h2 class="gk-h">${(S.rooms||[]).length?"Dina grupper":"Välj glas ihop med andra."}</h2>${(S.rooms||[]).length?`<div class="g-mine">${S.rooms.slice(0,4).map(r=>`<a class="g-room" href="#rum-${esc(r.code)}"><span><b>${esc(qn(r.name))}</b><small>Kod ${esc(qn(r.code))}</small></span><span aria-hidden="true">→</span></a>`).join("")}</div>`:`<p style="color:var(--ink2)">Bjud in familj eller vänner, swipea samma glas och se vilka ni alla gillar. Perfekt inför bröllop, flytt eller julbord.</p>`}</div><a class="btn btn-ghost" href="#tillsammans">${(S.rooms||[]).length?"Ny grupp":"Starta en grupp"}</a></section>
  ${nytt||owned.length?"":`<section class="gk wide g-gk"><div><span class="mono">Mina glas</span><h2 class="gk-h">Vad har du hemma?</h2><p style="color:var(--ink2)">Lägg in glasen du har, så ser du vilket du tar fram i kväll och vad som saknas i serien.</p></div><button type="button" class="btn btn-ghost" data-skopen>Fyll skåpet</button></section>`}
  <section class="gk"><span class="mono">Kalender</span><h2 class="gk-h">Kommande presenter</h2>
    <div class="gk-list">${upcoming.map(d=>`<div class="gk-date"><span>${esc(qn(d.name))}<small style="display:block;color:var(--muted)">${dayTxt(d.days,"Har passerat")} · ${esc(dateTxt(d.next))}</small></span><span style="display:flex;gap:6px"><a class="small-btn" href="present/" data-gpres="${d.i}">Hitta present</a><button class="small-btn" data-ddel="${d.i}" aria-label="Ta bort ${esc(qn(d.name))}">×</button></span></div>`).join("")||'<p class="gk-empty">Spara födelsedagar och bröllop i Presentguiden.</p><a class="small-btn gk-vidare" href="present/">Öppna Presentguiden</a>'}</div>
    <p class="note">[[v:Påminnelser skickas inte i visningsversionen. Datumen står här.|Vi skickar inga påminnelser. Datumen står här, med dagar kvar.]]</p>
  </section>
  <section class="gk"><span class="mono">Läsning för dig</span><h2 class="gk-h">${owned.length||S.finder?"Utvalt utifrån dina glas":"Bra att börja med"}</h2>
    <div class="gk-list">${readNext.map(x=>`<button class="small-btn" data-art="${x.i}" style="justify-content:flex-start;text-align:left">${esc(x.a[2])}</button>`).join("")||'<p class="gk-empty">Du har läst allt. Snyggt.</p>'}</div>
  </section>`;
  /* Fotot kräver AI som känner igen formen. Utan den väljer man formen själv i skåpet */
  T.glas=skapSec(true)+(window.claude?`<section class="gk wide"><span class="mono">Fotografera ditt glas</span><h2 class="gk-h">Vilket glas är det här?</h2><p style="color:var(--ink2)">Ta en bild på ett glas du har. Vi känner igen formen och föreslår glas som matchar eller kompletterar.</p>
    <div class="photo-drop" id="photoDrop" tabindex="0" role="button">${photoState?.url?`<img src="${photoState.url}" alt="Ditt foto">`:`<span>Klicka för att välja eller ta en bild</span>`}</div>
    <div id="photoOut"></div>
  </section>`:"");
  T.sparat=`<section class="gk"><span class="mono">Favoriter</span><h2 class="gk-h">${favP().length?(favP().length===1?"1 sparad":favP().length+" sparade"):"Inga favoriter än"}</h2>
    <div class="gk-list">${favP().map(p=>`<div class="gk-item"><img src="${img(p,true)}" data-pimg="${p.id}" alt="" data-open="${p.id}" style="cursor:pointer"><div><b>${plink(p)}</b><small>${kr(p.price)}</small></div><div class="acts">${inStock(p)?`<button class="small-btn" data-add="${p.id}">Köp</button>`:"<small>Slut just nu</small>"}<button class="small-btn" data-fav="${p.id}" aria-pressed="true" aria-label="Ta bort ${esc(p.name)} från favoriter">${heartSvg}</button></div></div>`).join("")||'<p class="gk-empty">Tryck på hjärtat på ett glas, eller swipea uppåt i Glas-swipe.</p><div class="pdp-actions gk-vidare"><a class="small-btn" href="handla/">Se alla glas</a><a class="small-btn" href="upptack/">Starta Glas-swipe</a></div>'}</div>
  </section>
  <section class="gk"><span class="mono">Listor</span><h2 class="gk-h">Önskelistor och bröllopslistor.</h2>
    ${S.lists.map(l=>`<div style="margin-top:14px"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b>${esc(l.id==="onske"?l.name:qn(l.name))}</b><span class="acts" style="display:flex;gap:6px;flex-wrap:wrap">${l.pub?`<a class="small-btn" href="#lista-${esc(l.pub)}">${(n=>n==null?"Öppna":n+" av "+lSum(l).n+" köpta")(listBought(l.pub))}</a>`:""}<button class="small-btn" data-lpub="${esc(l.id)}">${l.pub?"Dela igen":"Dela länk"}</button>${l.id!=="onske"?`<button class="small-btn" data-ldel="${esc(l.id)}">Ta bort</button>`:""}</span></div><div class="gk-list">${l.items.map(id=>byId[id]).filter(Boolean).map(p=>`<div class="gk-item"><img src="${img(p,true)}" data-pimg="${p.id}" alt=""><div><b>${esc(p.name)}</b>${lSteg(l,p)}</div><button class="small-btn" data-lrm="${esc(l.id)}~${p.id}">Ta bort</button></div>`).join("")||'<p class="gk-empty">Tom. Spara glas hit från produktsidan.</p>'}</div></div>`).join("")}
    <form class="inline-form" id="listNew"><input id="listName" placeholder="Ny lista" aria-label="Namn på ny lista"><button class="small-btn">Skapa</button></form>
    <p class="note">Dela länken, så kan gästerna köpa glas och markera dem. Alla ser vad som redan är köpt.</p>
  </section>
  <section class="gk"><span class="mono">Sparade val</span><h2 class="gk-h">Dukningar och förslag.</h2>
    <div class="gk-list">${((row,n)=>S.saved.slice(0,n).map(row).join("")+(S.saved.length>n?`<details class="gk-rest"><summary>Visa ${S.saved.length-n} till</summary><div class="gk-list">${S.saved.slice(n).map((s,i)=>row(s,i+n)).join("")}</div></details>`:""))((s,i)=>`<div class="gk-item"><span class="sil">${sil(s.type==="dukning"?"rott":s.type==="kit"?"whisky":s.type==="swipe"?"coupe":"vitt","currentColor",6)}</span><div><b>${esc(s.title)}</b><small>${fmtDate(s.ts)}</small></div><div class="acts">${s.bord?`<a class="small-btn" href="#bord-${esc(s.bord)}">Röster</a>`:""}<button class="small-btn" data-sopen="${i}">Öppna</button><button class="small-btn" data-sdel="${i}" aria-label="Ta bort">×</button></div></div>`,8)||'<p class="gk-empty">Spara en dukning eller dina förslag från Glasguiden.</p><div class="pdp-actions gk-vidare"><a class="small-btn" href="dukning/">Öppna Dukningsstudion</a><a class="small-btn" href="glasguiden/">Glasguiden</a></div>'}</div>
  </section>
  <section class="gk"><span class="mono">Bevakningar</span><h2 class="gk-h">Serier och märken du följer</h2>
    <div class="gk-list">${S.watches.map((w,i)=>{const N=watchNews(w),n=watchP(w).length;return `<div class="wat"><div class="wat-h"><span><b data-notr>${esc(w.series)}</b><small><span>${n?(n===1?"1 glas i butiken":n+" glas i butiken"):"Finns inte i butiken än"}</span>${n&&!N.length?" · <span>inget nytt</span>":""}</small></span><span class="acts">${n?`<a class="small-btn" href="handla/" data-go="${w.brand?"marke":"serie"}:${esc(w.brand?w.series:serK(watchP(w)[0]))}">Se glasen</a>`:""}<button class="small-btn" data-wdel="${i}">Sluta</button></span></div>${N.length?`<div class="gk-list">${N.slice(0,4).map(([p,t])=>`<a class="gk-item" href="glas/${p.id}/" data-open="${p.id}"><img src="${img(p,true)}" data-pimg="${p.id}" alt=""><div><b>${esc(p.name)}</b><small>${t}</small></div><span>${kr(p.price)}</span></a>`).join("")}</div><button class="small-btn" data-wsett="${i}">Markera som sett</button>`:""}</div>`}).join("")||'<p class="gk-empty">Bevaka en serie från produktsidan, eller ett märke under Varumärken.</p>'}</div>
    <p class="note">[[v:Notiser skickas inte i visningsversionen. Bevakningarna sparas här.|Vi skickar inga notiser. Här ser du direkt om priset har sänkts eller om något är nytt.]]</p>
  </section>`;
  T.kop=`<section class="gk wide"><span class="mono">Kvitton</span><h2 class="gk-h">${S.orders.length?"Dina köp":"Inga köp än"}</h2>
    ${S.orders.map(o=>orderCard(o)).join("")||'<p class="gk-empty">Dina kvitton samlas här, med knappen för att ångra ett köp.</p><a class="small-btn gk-vidare" href="handla/">Se alla glas</a>'}
  </section>`;
  const acct=authOn()?(u?`<section class="gk wide acct"><div><span class="mono">Ditt konto</span><h2 class="gk-h">${esc(u.displayName||"Inloggad")}</h2><p style="color:var(--ink2)">${esc(u.email||"")}${u.email&&!u.emailVerified&&u.providerData[0]?.providerId==="password"?" · bekräfta e-posten via länken vi skickade":""}</p></div><div class="pdp-actions"><button class="small-btn" data-accname>Ändra namn</button>${u.providerData[0]?.providerId==="password"?`<button class="small-btn" data-accmail="pass">Byt lösenord</button>${u.emailVerified?"":`<button class="small-btn" data-accmail="mail">Skicka länken igen</button>`}`:""}<button class="small-btn" data-logout>Logga ut</button><button class="small-btn" data-delacc>Radera konto</button></div></section>`
    :`<section class="gk wide acct acct-out"><div><span class="mono">Konto</span><h2 class="gk-h">Spara ditt glasskåp på alla enheter.</h2><p style="color:var(--ink2)">Skapa ett gratis konto med Google eller e-post. Det du redan sparat här följer med.</p></div><div class="pdp-actions"><button class="btn btn-google" data-login="google">${GSVG} Fortsätt med Google</button><button class="btn btn-ghost" data-login="in">Logga in med e-post</button></div></section>`)
    :`<section class="gk wide acct"><div><span class="mono">Ditt konto</span><h2 class="gk-h">${window.claude?"Inloggad via Claude":"Inloggning kommer snart"}</h2><p style="color:var(--ink2)">${window.claude?"Glasskåpet sparas på ditt Claude-konto.":"Tills dess sparas allt i den här webbläsaren."}</p></div></section>`;
  T.konto=acct+`<section class="gk wide" style="display:flex;justify-content:space-between;gap:20px;align-items:center;flex-wrap:wrap"><div><span class="mono">Din data</span><p style="color:var(--ink2);margin-top:6px">${cloud.on?"Sparas privat på ditt konto. Bara du kan se den.":"Sparas bara i den här webbläsaren. Logga in för att spara på ditt konto."}</p></div><div class="pdp-actions" style="margin:0"><button class="small-btn" id="gkData">Ladda ner min data</button><button class="small-btn" id="gkWipe">Radera all min data</button></div></section>`;
  /* Inloggningsrutan ligger under flikarna och bara på Översikt. Konto har sin egen */
  el.innerHTML=head+tabs+(!T[gkTab]||gkTab==="oversikt"?guestBar:"")+`<div class="gk-grid" id="gkPanel">${T[gkTab]||T.oversikt}</div>`;
  if(gkTab==="glas"&&window.claude)renderPhotoOut();
}
document.addEventListener("click",e=>{
  const g=e.target.closest("[data-gtab]");
  if(g){const inGk=!!g.closest("#gk");setGkTab(g.dataset.gtab);if(curView==="glasskap"&&!gkGate()){renderGlasskap();const t=$(`#gk [data-gtab="${gkTab}"]`);if(t&&inGk)t.focus({preventScroll:true})}}
  const gt=e.target.closest("[data-gkto]");if(gt){setGkTab(gt.dataset.gkto);renderGlasskap();const t=$(`.gkd-tabs [data-gtab="${gkTab}"]`);if(t)t.focus({preventScroll:true})}
  /* Från kvittot: visa köpet direkt, även för den som handlat som gäst */
  const kg=e.target.closest("[data-gkgo]");if(kg){setGkTab(kg.dataset.gkgo);if(gkGate()){gkGuest=true;try{sessionStorage.setItem("skal-gk-guest","1")}catch(x){}}}
  if(e.target.closest("[data-guest]")){gkGuest=true;try{sessionStorage.setItem("skal-gk-guest","1")}catch(x){}renderGlasskap();scrollTo({top:0,behavior:"smooth"})}
  const m=e.target.closest("[data-mm]");
  if(m){closeMenu();/* Sök öppnas direkt i trycket, annars visar iPhone inget tangentbord */if(m.dataset.mm==="search"){openSearch(true);lastFocus=$("#menuBtn")}else $("#skinBtn").click()}
});
/* Mjuk påminnelse om inloggning när något sparas utan konto. Visas en gång per besök. */
const NUDGE={fav:["Spara dina favoriter.","Med ett gratis konto finns de kvar i Mitt glasskåp på alla dina enheter."],sparat:["Sparat i webbläsaren.","Med ett gratis konto följer det med dig till alla dina enheter."]};
/* Bara när något är klart och sparat. Aldrig mitt i ett steg (en ny bröllopslista) eller ovanpå ett resultat (stilen i Glas-swipe) */
function nudgeLogin(kind){
  if(!authOn()||AUTH.user)return;
  try{if(sessionStorage.getItem("skal-nudge"))return}catch(e){}
  const [h,p]=NUDGE[kind]||NUDGE.sparat;
  /* Når vi inte inloggningen frågar vi inte alls. Rutan kommer bara direkt efter trycket, aldrig långt senare */
  const at=Date.now();needAuth().then(ok=>{if(!ok||AUTH.user||Date.now()-at>4000)return;try{sessionStorage.setItem("skal-nudge","1")}catch(e){}
    setTimeout(()=>{if(!modal.classList.contains("open"))openLogin("",{h,p})},Math.max(0,300-(Date.now()-at)))});
}
onState(()=>{if(curView==="glasskap")keepForm($("#gk"),renderGlasskap)});
/* Ett tryck till krävs för det som inte går att ångra */
function sure(b,txt){b.dataset.sure="1";const old=b.textContent;b.textContent=txt;setTimeout(()=>{if(document.contains(b)){delete b.dataset.sure;b.textContent=old}},4000)}
$("#gk").addEventListener("click",e=>{
  const t=e.target;
  const tn=t.closest("[data-tn]");if(tn){tnDrink=tnDrink===tn.dataset.tn?"":tn.dataset.tn;skSel="";if(tnDrink)track("tool_use",{tool:"ikvall",drink:tnDrink});refocus($("#gk"),renderGlasskap);return}
  const br=t.closest("[data-broke]");if(br){breakFlow(+br.dataset.broke);return}
  const oc=t.closest("[data-ocount]");if(oc){const [i,d]=oc.dataset.ocount.split("~").map(Number),o=S.owned[i];if(!o)return;
    if(o.count+d<=0){takeAway("owned","Borttaget ur skåpet",()=>S.owned.splice(i,1));return}
    o.count+=d;save();return}
  const ld=t.closest("[data-ldel]");if(ld){const L=S.lists.find(l=>l.id===ld.dataset.ldel);
    if(L&&L.items.length&&!ld.dataset.sure){sure(ld,L.pub?"Länken slutar fungera. Ta bort?":"Tryck igen för att ta bort");return}
    if(L&&L.pub)unshareList(L.pub).catch(e=>console.warn("Den delade listan",e));
    S.lists=S.lists.filter(l=>l.id!==ld.dataset.ldel);save();toast("Listan är borttagen");return}
  const lr=t.closest("[data-lrm]");if(lr){const [lid,pid]=lr.dataset.lrm.split("~");const L=S.lists.find(l=>l.id===lid);takeAway("lists","Borttaget ur listan",()=>{L.items=L.items.filter(x=>x!==pid);if(L.n)delete L.n[pid]});return}
  const so=t.closest("[data-sopen]");if(so){const s=S.saved[+so.dataset.sopen];
    if(s.type==="dukning"){goto("dukning");/* utan egna kort öppnas bordet utan namn, inte med förra middagens */setTimeout(()=>loadDukning({...s.data,kort:(s.data||{}).kort||{}}),0)}
    else if(s.type==="kit"){const k=KITSET[s.data.kit];if(k){goto("set");const c=$(`#setList [data-set="${k}"]`);if(c)c.scrollIntoView({block:"start"})}else goto("set")}
    else if(s.type==="guide"){openModal(`<div class="co"><span class="mono">Sparade förslag</span><h2 style="margin:8px 0 16px">${esc(s.title)}</h2><div class="gk-list">${s.data.ids.map(id=>byId[id]).filter(Boolean).map(p=>{const packs=Math.ceil(s.data.count/p.pack);return `<div class="gk-item"><img src="${img(p,true)}" alt=""><div><b>${esc(p.name)}</b><small>${packs} × ${packTxt(p)}</small></div><button class="small-btn" data-add="${p.id}" data-qty="${packs}">Köp</button></div>`}).join("")}</div></div>`,"Sparade förslag","saved")}
    else if(s.type==="grupp"&&s.data&&s.data.code)goto("rum-"+s.data.code);
    else goto("upptack");
    return}
  const sd=t.closest("[data-sdel]");if(sd){const n=+sd.dataset.sdel,x=S.saved[n];
    /* En delad dukning: länken slutar fungera, så det krävs ett tryck till. Annars går det att ångra */
    if(x&&x.bord){if(!sd.dataset.sure){sure(sd,"Länken slutar fungera. Ta bort?");return}S.saved.splice(n,1);unshareBord(x.bord).catch(e=>console.warn("Den delade dukningen",e));save();return}
    takeAway("saved","Borttaget ur Sparade val",()=>S.saved.splice(n,1));return}
  const ws=t.closest("[data-wsett]");if(ws){const w=S.watches[+ws.dataset.wsett];if(w){w.snap=watchSnap(watchP(w));delete w.id;delete w.price;save()}return}
  const wd=t.closest("[data-wdel]");if(wd){takeAway("watches","Du följer inte serien längre",()=>S.watches.splice(+wd.dataset.wdel,1));return}
  const dd=t.closest("[data-ddel]");if(dd){takeAway("dates","Datumet är borttaget",()=>S.dates.splice(+dd.dataset.ddel,1));return}
  if(t.closest("#photoDrop")){$("#photoIn").click();return}
  /* Presentguiden öppnas med mottagaren, tillfället och budgeten som sparades med dagen */
  const gp=t.closest("[data-gpres]");if(gp){const d=S.dates[+gp.dataset.gpres];if(d){[["gWho",d.who],["gOcc",d.occ],["gBud",d.budget]].forEach(([id,v])=>{const s=$("#"+id);if([...s.options].some(o=>o.value===String(v)))s.value=String(v)});renderGift()}return}
  const pa=t.closest("[data-photoadd]");if(pa){S.owned.push({name:photoState.name||SHNAME[pa.dataset.photoadd],shape:pa.dataset.photoadd,count:1});save();toast("Glaset finns nu i ditt glasskåp");return}
  const ps=t.closest("[data-pshape]");if(ps){photoState.shape=ps.dataset.pshape;renderPhotoOut();return}
  if(t.closest("#gkData")){const a=document.createElement("a"),u=URL.createObjectURL(new Blob([JSON.stringify(S,null,1)],{type:"application/json"}));a.href=u;a.download="mitt-glasskap.json";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);toast("Filen med din data är sparad");return}
  if(t.closest("#gkWipe")){openModal(`<div class="co"><span class="mono">Radera data</span><h2 style="margin:8px 0 12px">Radera allt i Mitt glasskåp?</h2><p class="lead">Favoriter, listor, glas, sparade val${POINTS_ON?", poäng":""} och kvitton tas bort${cloud.on?" från ditt konto och den här webbläsaren":" från den här webbläsaren"}. Det går inte att ångra.</p><div class="pdp-actions" style="margin-top:20px"><button class="btn btn-ink" id="wipeYes">Ja, radera allt</button><button class="btn btn-ghost" data-mclose>Avbryt</button></div></div>`,"Radera data","wipe");
    $("#wipeYes").addEventListener("click",async e=>{const b=e.currentTarget;b.disabled=true;
      if(AUTH.user&&AUTH.rt&&await unshareAll()){b.disabled=false;toast(UNSHERR);return}
      const nu=Math.max(Date.now(),(S.ts||0)+1);S=DEF();S.ts=S.wiped=nu;save();glomResten(true);closeModal();toast("All din data är raderad")});}
});
$("#gk").addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.id==="photoDrop")$("#photoIn").click()});
$("#gk").addEventListener("submit",e=>{e.preventDefault();
  if(e.target.id==="ownAdd"){skAdd=true;const id=$("#ownSel").value,n=Math.max(1,+$("#ownCnt").value||1);if(!id){toast("Välj ett glas");$("#ownSel").focus();return}const p=byId[id],o=S.owned.find(x=>x.id===id);if(o)o.count+=n;else S.owned.push({id,name:p.name,shape:p.shape,count:n});e.target.reset();save()}
  if(e.target.id==="listNew"){const n=$("#listName").value.trim().slice(0,40);if(!n){toast("Ge listan ett namn");$("#listName").focus();return}
    if(S.lists.some(l=>l.name.toLowerCase()===n.toLowerCase())){toast("Du har redan en lista som heter "+qn(n));return}S.lists.push({id:"l"+Date.now(),name:n.slice(0,40),type:/bröllop/i.test(n)?"brollop":"egen",items:[]});e.target.reset();save()}
});
function breakFlow(i){
  const o=S.owned[i],p=byId[o.id];
  /* Glas med samma form först. Finns ingen visas glas ur samma familj, och då sägs det */
  const samma=p?[]:P.filter(x=>x.shape===o.shape),lik=samma.length?samma:p?[]:P.filter(x=>FAMILY[x.shape]===FAMILY[o.shape]);
  const bought=p&&S.orders.some(ord=>!ord.withdrawn&&ord.lines.some(l=>l.id===p.id&&kvarAv(l)));
  openModal(`<div class="co"><span class="mono">Ersätt ett glas</span><h2 style="margin:8px 0 12px">Tråkigt med ${esc(p?p.name:qn(o.name))}.</h2>
  ${bought&&KROSS?`<p class="lead">Glaset är köpt hos oss. Med krossgarantin skickar du en bild och får ett nytt glas utan kostnad.</p><div class="pdp-actions" style="margin-top:18px">${LIVE?`<a class="btn btn-ink" id="brMail" href="mailto:${esc(EPOST)}?subject=${encodeURIComponent("Ett glas gick sönder: "+p.name)}&body=${encodeURIComponent("Hej!\n\nEtt glas av "+p.name+" har gått sönder.\nOrdernummer: \n\nJag bifogar en bild.")}">Mejla en bild till oss</a>`:`<button class="btn btn-ink" id="brClaim">Skicka bild och beställ ersättning</button>`}</div>`
  :p&&!inStock(p)?`<p class="lead"><span>${esc(p.name)} är slut just nu.</span> <span>Spara glaset, så ligger det kvar i Mitt glasskåp.</span></p><div class="pdp-actions" style="margin-top:18px"><button class="small-btn" data-fav="${p.id}" aria-pressed="${isFav(p.id)}">${heartSvg} Spara</button></div>`
  :p?`<p class="lead">${esc(p.name)} finns i butiken. ${p.pack===1?"Lägg ett nytt i varukorgen":"Glasen säljs i "+packTxt(p)+". Lägg en förpackning i varukorgen"}, så blir setet helt igen.</p><div class="pdp-actions" style="margin-top:18px"><button class="btn btn-primary" id="brBuy">Lägg i varukorgen, ${kr(p.price)}</button></div>`
  :`<p class="lead"><span>Det här glaset finns inte i vårt sortiment.</span>${lik.length?` <span>${samma.length?"Här är glas med samma form.":"Här är glas med liknande form."}</span>`:""}</p><div class="gk-list">${stockFirst([...lik].sort((a,b)=>b.pop-a.pop)).slice(0,3).map(x=>`<a class="gk-item" href="glas/${x.id}/" data-open="${x.id}"><img src="${img(x,true)}" alt=""><div><b>${esc(x.name)}</b><small><span>${kr(per(x))} per glas</span>${inStock(x)?"":" · <span>Slut just nu</span>"}</small></div></a>`).join("")}</div>`}
  <p style="margin-top:14px"><button type="button" class="linkbtn" id="brLess">Räkna bara bort det från Mina glas</button></p>
  ${bought?`<p class="note" style="margin-top:14px">Var glaset trasigt redan när det kom? Då har du rätt att reklamera enligt lag. <a href="villkor/" data-lj="l-reklamation" data-mclose>Läs om reklamation</a></p>`:""}${LIVE?"":`<p class="note" style="margin-top:14px">${bought?"Visningsversion: krossgarantin är ett exempel och ingen beställning skickas.":"Visningsversion: ingen beställning skickas."}</p>`}</div>`,"Ersätt ett glas","break");
  $("#brClaim")?.addEventListener("click",()=>{$("#mbody").innerHTML=`<div class="co" style="text-align:center"><h2 style="margin:12px 0">Ersättningen är beställd.</h2><p class="lead" style="margin:0 auto">Skärvorna behöver vi inte.</p>[[v:<p class="note" style="margin-top:12px">Visningsversion: inget skickas.</p>|]]<div class="pdp-actions" style="justify-content:center;margin-top:20px"><button class="btn btn-ghost" data-mclose>Stäng</button></div></div>`;save()});
  const less=()=>{const k=S.owned.indexOf(o);if(k<0)return;o.count--;if(o.count<=0)S.owned.splice(k,1);save()};
  $("#brLess").addEventListener("click",()=>{less();closeModal();toast(o.count>0?"Borträknat. Du har "+o.count+" kvar.":"Borträknat. Det var det sista.")});
  $("#brBuy")?.addEventListener("click",()=>{if(addCart(p.id,1)===false)return;less();closeModal()});
}
/* Foto av eget glas */
$("#photoIn").addEventListener("change",async e=>{
  const f=e.target.files[0];e.target.value="";if(!f)return;
  if(photoState?.url)URL.revokeObjectURL(photoState.url);
  photoState={url:URL.createObjectURL(f),blob:f,shape:null,name:"",busy:true,ai:false};
  renderGlasskap();renderPhotoOut();
  const sample=await getSample();
  if(sample){try{
    const lim=await sample.limits();
    if(lim&&lim.images){
      const out=await sample.json(`Titta på bilden av ett dricksglas eller en kopp. Välj den form som stämmer bäst bland ${JSON.stringify(Object.keys(SHNAME))}. Svara bara med JSON: {"shape":"...","name":"kort svensk beskrivning av glaset, max fem ord","note":"en kort mening på svenska utan tankstreck om vad du ser"}. Om bilden inte visar ett glas, sätt shape till null.`,{images:[f],modelTier:"quick"});
      if(out&&SH[out.shape]){photoState.shape=out.shape;photoState.name=String(out.name||"").slice(0,50);photoState.note=String(out.note||"").slice(0,160);photoState.ai=true}
      else if(out&&out.shape===null)photoState.note="Vi ser inget glas på bilden. Välj formen själv nedan.";
    }
  }catch(err){if(err&&err.code==="not_granted")aiOff=true}}
  photoState.busy=false;track("tool_use",{tool:"fotografera-glas",ai:photoState.ai});renderPhotoOut();
});
function renderPhotoOut(){
  const out=$("#photoOut");if(!out||!photoState)return;
  if(photoState.busy){out.innerHTML='<p class="ai-note"><i class="spin"></i>Tittar på bilden</p>';return}
  const sh=photoState.shape;
  const match=sh?P.filter(p=>p.shape===sh):[];const fam=sh?P.filter(p=>p.shape!==sh&&FAMILY[p.shape]===FAMILY[sh]):[];
  out.innerHTML=`${photoState.note?`<p class="note">${esc(photoState.note)}</p>`:""}
  ${sh?`<p style="margin-top:10px">${photoState.ai?"Det ser ut som":"Du valde"}: <b>${esc(photoState.name||SHNAME[sh])}</b> (${esc(SHNAME[sh].toLowerCase())})</p>`:`<p class="note" style="margin-top:10px">Välj formen som liknar ditt glas mest:</p>`}
  <div class="shape-pick">${["rott","vitt","coupe","cocktail","whisky","tumbler","kaffe","dubbel"].map(k=>`<button data-pshape="${k}" aria-pressed="${k===sh}">${sil(k,"currentColor",6)}${SHNAME[k]}</button>`).join("")}</div>
  ${sh?`<div class="pdp-actions" style="margin-top:12px"><button class="small-btn" data-photoadd="${sh}">Lägg till i Mina glas</button></div>
  ${match.length||fam.length?`<div class="gk-list">${[...match,...fam].slice(0,3).map(p=>`<a class="gk-item" href="glas/${p.id}/" data-open="${p.id}"><img src="${img(p,true)}" alt=""><div><b>${esc(p.name)}</b><small>${p.shape===sh?"Samma form":"Kompletterar"}</small></div><span>${kr(p.price)}</span></a>`).join("")}</div>`:""}`:""}`;
}

/* ---------- Glassommelieren: Claude med verktyg, annars regler ---------- */
let samplePromise=null, aiOff=false;
function getSample(){
  if(aiOff||!window.claude||typeof window.claude.use!=="function")return Promise.resolve(null);
  if(!samplePromise)samplePromise=window.claude.use("sample").catch(()=>null);
  return samplePromise;
}
const conc=$("#conc"),msgs=$("#msgs");
let convo=[],busy=false;
function botBubble(){const d=document.createElement("div");d.className="msg bot";msgs.appendChild(d);return d}
/* Det kunden själv skriver översätts aldrig */
function meSay(t,own){const d=document.createElement("div");d.className="msg me";if(own)d.dataset.notr="";d.textContent=t;msgs.appendChild(d);msgs.scrollTop=msgs.scrollHeight}
function prodMini(p,qty){return `<div class="mp"><img src="${img(p,true)}" alt="" data-open="${p.id}" style="cursor:pointer"><div><b>${plink(p)}</b><small><span class="mp-kr">${p.cat==="karaff"?kr(p.price):kr(per(p))+" per glas"}</span> · ${cl(p.vol)}</small><small><span>${esc(p.mat)}</span>${p.props.includes("diskmaskin")?" · <span>tål diskmaskin</span>":""}</small></div><button class="round" data-add="${p.id}" ${qty?`data-qty="${qty}"`:""} aria-label="Lägg ${esc(p.name)} i varukorgen">+</button></div>`}
function renderAI(text){
  const parts=String(text).split(/\[\[([a-z0-9-]+)\]\]/);
  return parts.map((s,i)=>i%2?(byId[s]?prodMini(byId[s]):""):esc(s).trim().replace(/\n{2,}/g,"<br><br>").replace(/\n/g,"<br>").replace(/\*\*(.+?)\*\*/g,"<b>$1</b>")).join("");
}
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
      if(L3.length)return `<p><b>${esc(SHNAME[sh])}</b></p><p>${F.length?"Det här har vi i sortimentet:":"Den formen finns inte i sortimentet än. Närmast är:"}</p>`+L3.map(p=>prodMini(p)).join("")+(guide?`<p style="margin-top:8px">${lnk("journal/"+guide[5]+"/",esc(guide[2]))}</p>`:"")}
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
const SYS=`Du är Glassommelieren hos SKÅL & CO, en svensk webbutik som säljer glas, koppar och karaffer från europeiska glasbruk. [[v:Det här är en visningsversion med ett litet exempelsortiment.|Butiken är öppen.]]
Regler:
1. Svara kort och vänligt på enkel svenska, högst 110 ord. Använd aldrig tankstreck.
2. Använd bara fakta som verktygen ger. Gissa aldrig material, bly, ursprung, vikt eller diskmaskin. Saknas en uppgift, säg att den inte är verifierad än.
3. Visa en produkt genom att skriva [[produkt-id]] på en egen rad, till exempel [[bourgogne]]. Högst tre produkter per svar.
4. Räkna förpackningar: antal glas delat med förpackningens storlek, avrundat uppåt.
5. Lägg bara något i varukorgen när kunden uttryckligen ber om det.
6. Har kunden en stil eller ett set i Mitt glasskåp: hämta det med my_glasskap och utgå från det. Föreslå det som saknas, inte det kunden redan har.
7. Allmänna frågor om glas, dryck, servering, skötsel och dukning får du svara på med allmän kunskap. Säg aldrig att ett visst glas har en egenskap som inte står i produktdatan.
8. Frågor om sajten, verktygen, kontot och köpet: hämta svaret med site_info och länka gärna till rätt sida.
9. Frågor som inte handlar om glas, dryck, dukning eller butiken: svara artigt att du bara kan hjälpa till med det.`;
const pub=p=>({id:p.id,namn:p.name,material:p.mat,serie:p.series,volym_cl:p.vol,hojd_cm:p.h,diameter_cm:p.d,forpackning:p.pack,pris_kr:p.price,pris_per_glas:Math.round(per(p)),i_lager:inStock(p)?"ja":"nej, slut just nu",diskmaskin:dish(p)===1?"ja enligt tillverkaren":dish(p)===0?"nej, handdisk":"inte verifierat",egenskaper:p.props.map(x=>PROPS[x]),vikt:weightTxt(p)||"inte verifierat",bly:leadTxt(p)||"inte verifierat",tillverkningsland:p.origin||"inte verifierat",marke:p.brand||null,passar_till:p.drinks.map(d=>DRINKN[d]),stil:p.style.map(s=>STYLEN[s]),tillfallen:p.occ,varfor:p.why});
const TOOLS_AI=[
 {name:"search_products",description:"Sök i sortimentet. Alla fält är frivilliga.",inputSchema:{type:"object",properties:{drink:{type:"string",enum:Object.keys(DRINKN)},max_per_glass:{type:"number"},dishwasher:{type:"boolean"},style:{type:"string",enum:Object.keys(STYLEN)},occasion:{type:"string",enum:["vardag","middag","fest","hemmabar","frukost","present"]}}},
  execute:(i={})=>{let L=P.filter(p=>(!i.drink||p.drinks.includes(i.drink)||p.cat===i.drink)&&(!i.max_per_glass||per(p)<=i.max_per_glass)&&(i.dishwasher!==true||p.props.includes("diskmaskin"))&&(!i.style||p.style.includes(i.style))&&(!i.occasion||p.occ.includes(i.occasion)));if(i.drink!=="karaff")L=L.filter(p=>p.cat!=="karaff"||i.drink==="karaff");return {antal:L.length,produkter:L.map(pub)}}},
 {name:"get_product",description:"Hämta alla fakta om en produkt med dess id.",inputSchema:{type:"object",properties:{id:{type:"string"}},required:["id"]},execute:i=>{const p=byId[i&&i.id];if(!p)throw new Error("Okänt id");return {...pub(p),berattelse:p.story}}},
 {name:"add_to_cart",description:"Lägg en produkt i kundens varukorg. Använd bara när kunden ber om det. qty är antal förpackningar.",inputSchema:{type:"object",properties:{id:{type:"string"},qty:{type:"integer",minimum:1,maximum:12}},required:["id"]},execute:i=>{const p=byId[i&&i.id];if(!p)throw new Error("Okänt id");const q=Math.min(12,Math.max(1,parseInt(i.qty)||1));addCart(p.id,q,true);return {ok:true,lagt_till:q+" × "+p.name}}},
 {name:"site_info",description:"Fakta om sajten, verktygen (Glasguiden, Glas-swipe, Dukningsstudion, Jämför, Färdiga set, Bröllopslistan, Gissa glaset, Presentguiden, Mitt glasskåp, appen) och allmän kunskap om glas och dryck som sajten står för.",inputSchema:{type:"object",properties:{}},execute:()=>kbText()},
 {name:"my_glasskap",description:"Kundens sparade glas, favoriter och smakprofil från Mitt glasskåp.",inputSchema:{type:"object",properties:{}},execute:()=>({glas_hemma:S.owned.map(o=>({namn:o.name,form:SHNAME[o.shape],antal:o.count,id:o.id||null})),favoriter:S.favs,smakprofil:S.profile?S.profile.name+": "+S.profile.summary:null,glasguiden:S.finder?{sammanfattning:finderSummary(S.finder),valda_glas:S.finder.picks||[],krav:S.finder.must||[],budget_per_glas:S.finder.budget||null}:null})}
];
async function ask(q,raw,own){
  if(busy)return;busy=true;$("#sugg").hidden=true;conc.classList.remove("fresh");$(".conc-start")?.remove();
  meSay(q,own);const done=()=>{busy=false;$("#sugg").hidden=false;if(!sample)chips();/* Förslagen under svaret tar plats, så de ritas före scrollen. Ett långt svar läses uppifrån: frågan ligger kvar överst */const m=[...msgs.querySelectorAll(".msg.me")].pop();msgs.scrollTop=m&&msgs.scrollHeight-m.offsetTop+msgs.offsetTop>msgs.clientHeight?m.offsetTop-msgs.offsetTop-8:msgs.scrollHeight};
  const sample=await getSample();track("tool_use",{tool:"glassommelieren",ai:!!sample});
  const bub=botBubble();
  if(!sample){bub.innerHTML='<span class="spin"></span>';await new Promise(r=>setTimeout(r,reduce?0:400));bub.innerHTML=talk(raw||q);done();return}
  convo.push({role:"user",content:q});convo=convo.slice(-10);
  const messages=convo.map((m,i)=>i===0?{role:"user",content:SYS+(typeof lang!=="undefined"&&lang==="en"?"\n\nSidan visas på engelska. Svara på enkel engelska.":"")+"\n\nKunden skriver: "+m.content}:m);
  bub.innerHTML='<span class="spin"></span>';
  try{
    const res=await sample(messages,{tools:TOOLS_AI,cache:false,modelTier:"default",onText:({text})=>{bub.innerHTML=renderAI(text);msgs.scrollTop=msgs.scrollHeight}});
    const text=res&&res.text?res.text:"";
    bub.innerHTML=renderAI(text)||"Jag fick inget svar. Prova att fråga igen.";
    convo.push({role:"assistant",content:text||"(inget svar)"});
  }catch(e){
    convo.pop();
    if(e&&e.code==="not_granted"){aiOff=true;setConcMode()}
    bub.innerHTML=(e&&e.code==="rate_limited"?"Många frågor just nu. Här är ett snabbt svar så länge:<br>":"")+talk(raw||q);
  }
  done();
}
const SUG=["Fyra tunna vinglas för 1 000 kr","Vad passar till glasen jag har?","Present till en whiskyälskare","Är glasen blyfria?"];
function renderSugg(){const own=[];if(S.finder&&S.finder.picks&&S.finder.picks.length)own.push("Vad passar till mitt set?");else if(S.profile)own.push("Glas som passar min stil");$("#sugg").innerHTML=[...own,...SUG].slice(0,4).map(s=>`<button type="button" data-cq="${esc(s)}">${s}</button>`).join("")}
renderSugg();
/* Knapparna i ett svar: "Vad ska du dricka?" */
msgs.addEventListener("click",e=>{const b=e.target.closest("[data-cq]");if(b)ask(b.textContent,b.dataset.cq)});
$("#sugg").addEventListener("click",e=>{const b=e.target.closest("button");if(b)ask(b.textContent,b.dataset.cq,"notr" in b.dataset)});
$("#concForm").addEventListener("submit",e=>{e.preventDefault();const v=$("#concIn").value.trim();if(v){ask(v.slice(0,500),null,true);$("#concIn").value=""}});
async function setConcMode(){const s=await getSample();$("#concMode").textContent=s?"Drivs av Claude. Svarar bara utifrån vårt sortiment.":"Svarar utifrån vårt sortiment.[[v: Visningsversion.|]]"}
/* Det första man ser: glasen för de vanligaste dryckerna, i stället för en tom yta */
const concStart=()=>`<div class="conc-start" role="group" aria-label="Vad ska du dricka?">${[["Rött vin","rott",.4,"#8a2435"],["Vitt vin","vitt",.4,"#d2b362"],["Bubbel","flojt",.75,"#dcbc6c"],["Whisky","whisky",.25,"#b8722a"],["Drink","cocktail",.7,"#cfcbaa"],["Kaffe","dubbel",.8,"#5b3521"]].map(([n,s,f,c])=>`<button type="button" data-cq="${n==="Drink"?"Cocktail":n}">${glasF(s,f,c)}<span>${n}</span></button>`).join("")}</div>`;
let concFrom=null;
function openConc(q,prefill){
  if(!conc.classList.contains("open"))concFrom=document.activeElement;
  conc.inert=false;conc.classList.add("open");conc.setAttribute("aria-hidden","false");$("#concBtn").style.opacity=0;
  if(!msgs.children.length){const b=botBubble(),pk=(S.finder&&S.finder.picks||[]).length;
    b.innerHTML=S.profile||pk?`<span>Hej${cloud.name?" "+esc(qn(cloud.name.split(" ")[0])):""}!</span> ${S.profile?"<span>Din stil är "+esc(S.profile.name.toLowerCase())+".</span> ":""}${pk?"<span>Jag ser ditt set från Glasguiden.</span> ":""}<span>${pk?"Vill du att jag kompletterar det, eller letar du efter något annat?":"Vad letar du efter i dag?"}</span>`:"Hej! Jag hjälper dig hitta rätt glas. Vad ska du dricka, hur många glas behöver du och vad får det kosta?";
    b.innerHTML=`<div class="hej">${b.innerHTML}</div>`+concStart();conc.classList.add("fresh");renderSugg();setConcMode()}
  if(q)ask(q);
  const inp=$("#concIn");if(prefill)inp.value=prefill;
  setTimeout(()=>{inp.focus();if(prefill)inp.setSelectionRange(inp.value.length,inp.value.length)},200);
}
function closeConc(){if(!conc.classList.contains("open"))return;const had=conc.contains(document.activeElement);
  conc.classList.remove("open");conc.setAttribute("aria-hidden","true");conc.inert=true;$("#concBtn").style.opacity=1;
  if(had){const t=concFrom&&document.contains(concFrom)&&concFrom.offsetParent!==null?concFrom:$("#concBtn");t.focus({preventScroll:true})}}
$("#concBtn").addEventListener("click",()=>openConc());
$("#concX").addEventListener("click",closeConc);

/* ---------- Mörkt och ljust läge ---------- */
function setSkin(s){root.dataset.skin=s;try{localStorage.setItem("skal-skin",s)}catch(e){}$("#skinBtn").setAttribute("aria-label",s==="dark"?"Byt till ljust läge":"Byt till mörkt läge");document.querySelector('meta[name="theme-color"]').content=s==="dark"?"#141110":"#f3eee6";refreshImages();cmpScale()}
$("#skinBtn").addEventListener("click",()=>{
  const byt=()=>{setSkin(root.dataset.skin==="dark"?"light":"dark");if(modal.classList.contains("open")&&modal.dataset.kind==="product"&&pState.tab==="foto")renderStage()};
  if(document.startViewTransition&&!reduce)document.startViewTransition(byt);else byt()});

/* ---------- Meny ---------- */
const mm=$("#mmenu");
function closeMenu(){mm.classList.remove("open");mm.setAttribute("aria-hidden","true");mm.inert=true;$("#menuBtn").setAttribute("aria-expanded","false");root.classList.remove("lock-m")}
$("#menuBtn").addEventListener("click",()=>{const o=!mm.classList.contains("open");mm.classList.toggle("open",o);mm.setAttribute("aria-hidden",String(!o));mm.inert=!o;$("#menuBtn").setAttribute("aria-expanded",String(o));root.classList.toggle("lock-m",o);onScroll()});
mm.addEventListener("click",e=>{if(e.target.closest("a"))closeMenu()});
document.addEventListener("keydown",e=>{if(e.key!=="Escape")return;
  if(!mega.hidden){closeMega();megaBtn.focus()}else if(conc.classList.contains("open")&&conc.contains(document.activeElement))closeConc();else if($("#search").classList.contains("open"))openSearch(false);else if(drawer.classList.contains("open"))openCart(false);else if(modal.classList.contains("open"))closeModal();else if(conc.classList.contains("open"))closeConc();else if(mm.classList.contains("open")){closeMenu();$("#menuBtn").focus()}});

/* ---------- Avslöjanden ---------- */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.12,rootMargin:"0px 0px -6% 0px"});

/* ---------- Hjälte: filmen spelas i slinga, scrollen styr texterna ---------- */
const hero=$("#hero"),video=$("#heroVideo"),bands=$$(".band"),cue=$("#cue"),endImg=$(".hero-media img.end");
// Slutbilden hämtas bara när den visas (stillbildsläget)
function endLoad(){const s=endImg.previousElementSibling;if(s&&s.dataset.srcset){s.srcset=s.dataset.srcset;s.removeAttribute("data-srcset")}if(endImg.dataset.src){endImg.src=endImg.dataset.src;endImg.removeAttribute("data-src")}}
let staticMode=reduce||(navigator.connection&&navigator.connection.saveData)||location.protocol==="file:";
const heroPortrait=()=>matchMedia("(max-aspect-ratio: 1/1)").matches;
/* Filmen och scenen visas vid varje besök. Bara Minska rörelse ger stillbilden. Gamla markeringar från version 27 tas bort. */
try{localStorage.removeItem("skal-film");sessionStorage.removeItem("skal-film-nu")}catch(e){}
let ready=false,heroStarted=false,heroIO=null;const heroMedia=$(".hero-media");
const lastOp=new Map();
function progress(){const r=hero.getBoundingClientRect();return Math.min(1,Math.max(0,-r.top/(hero.offsetHeight-innerHeight)))}
function updateBands(p){
  bands.forEach(b=>{const a=+b.dataset.in,z=+b.dataset.out,w=Math.min((z-a)*.28,.1);
    let o=p<a?0:p<a+w?(p-a)/w:p<z-w?1:p<z?(z-p)/w:0; if(a===0&&p<w)o=1; o=Math.round(o*100)/100;
    if(lastOp.get(b)!==o){lastOp.set(b,o);b.style.opacity=o;const y=Math.round((1-o)*18);b.style.transform=y?"translateY("+y+"px)":"none"}});
  const c=p>.03?"0":"1";if(cue.style.opacity!==c)cue.style.opacity=c;
  if(staticMode)endImg.style.opacity=Math.min(1,Math.max(0,(p-.1)/.6)).toFixed(2);
}
/* Filmen spelas som vanlig video i en slinga (första och sista rutan är samma bild), så att webbläsaren avkodar den jämnt.
   Scrollen styr texterna ovanpå och en lätt inzoomning. Stående skärmar får ett stående utsnitt och en kortare sträcka.
   Reducerad rörelse: en skärm hög med stillbilden och den sista texten med knapparna. */
let heroLoop=false;
function startStill(){
  heroLoop=true;root.classList.add("hero-loop");
  const last=bands.length-1;
  bands.forEach((b,j)=>{const on=j===last;b.style.transition="none";b.style.opacity=on?1:0;b.style.transform=on?"none":"translateY(18px)";
    if(b.classList.contains("settle"))b.inert=!on});
}
function onScroll(){
  const home=curView==="hem";
  /* Mät allt först och ändra sedan */
  const y=scrollY,p=home&&!heroLoop?progress():0;
  nav.classList.toggle("solid",!home||mm.classList.contains("open")||!mega.hidden||y>hero.offsetHeight-innerHeight*.6);
  $("#concBtn").classList.toggle("mini",y>320);
  if(!home||heroLoop)return;
  updateBands(p);
  if(!staticMode)heroMedia.style.transform="scale("+(1+p*.07).toFixed(4)+")";
}
addEventListener("scroll",onScroll,{passive:true});addEventListener("resize",onScroll);
function heroPlay(){const q=video.play();if(q&&q.catch)q.catch(()=>{})}
function loadVideo(){
  if(document.readyState!=="complete"){addEventListener("load",()=>setTimeout(loadVideo,150),{once:true});return}
  // Fysiska pixlar avgör: Retina och stora skärmar får 2560, telefoner ett stående utsnitt i 1080x1920
  const px=innerWidth*(devicePixelRatio||1);
  video.muted=true;video.playsInline=true;video.loop=true;video.preload="auto";
  video.addEventListener("playing",()=>{ready=true;video.classList.add("ready")},{once:true});
  video.addEventListener("error",()=>{staticMode=true;endLoad();root.classList.add("static");heroMedia.style.transform="";onScroll()},{once:true});
  video.src=(heroPortrait()?"assets/hero-m.mp4":px>=2200?"assets/hero-2560.mp4":px>=1400?"assets/hero.mp4":"assets/hero-1280.mp4")+"?v=8";
  heroPlay();
  // Filmen pausar när den inte syns, så att den inte drar batteri längre ner på sidan eller på andra sidor
  if("IntersectionObserver" in window){heroIO=new IntersectionObserver(e=>{if(e[e.length-1].isIntersecting)heroPlay();else video.pause()});heroIO.observe(hero)}
  onScroll();
}
function startHero(){if(heroStarted)return;heroStarted=true;
  // Reducerad rörelse: en skärm hög med stillbilden och den sista texten, på dator och mobil
  /* Mycket låga fönster (kraftig zoom): stillbilden, så att texten får plats */
  if(reduce||innerHeight<340){startStill();return}
  if(staticMode){endLoad();root.classList.add("static")}
  else loadVideo();
}

/* ---------- Svävande partiklar ---------- */
/* Kornen rör sig med CSS (transform och opacity). Förr ritades hela skärmen om 30 gånger i sekunden, på alla sidor */
if(!reduce){const r=(a,b)=>(Math.random()*(b-a)+a).toFixed(2);
  $("#motes").innerHTML=Array.from({length:innerWidth<700?12:24},()=>{const t=+r(210,620),d=r(.9,3.4);return `<i style="left:${r(0,100)}%;width:${d}px;height:${d}px;--a:${r(.12,.42)};--t:${t}s;--d:-${r(0,t)}s"></i>`}).join("")}

/* ---------- Start ---------- */
/* Filmen sist: den mäter fönstret, och då ska allt annat redan vara ritat */
viewHooks.hem=()=>{renderJournalHome();renderForDig();renderRecent();startHero()};
viewHooks.handla=renderShop;
viewHooks.glasguiden=()=>{const d=fa.drinks[fa.drinks.length-1]||"rott";if(!$("#gLine").getAttribute("d"))drawShape(...DRINKSHAPE[d]);if(!G3)glass3d(d)};
viewHooks.upptack=()=>{if(swI<SWDECK.length)renderDeck()};

viewHooks.dukning=()=>{if(pendingSeason){applySeason(pendingSeason);if(pendingGuests){T.guests=gCl(pendingGuests);renderTable()}pendingSeason=null;pendingGuests=0}else renderTable()};
viewHooks.provladan=renderTrial;
viewHooks.set=renderSets;
viewHooks.present=renderGift;
viewHooks.glasskap=()=>{needAuth();renderGlasskap()};
viewHooks.journal=renderJournal;
viewHooks.varumarken=renderBrands;
onState(()=>{if(curView==="hem"){renderForDig()}});
setSkin(root.dataset.skin||"dark");
renderSeason();renderFinder(true);renderCart();refreshHearts();
$$(".rv").forEach(el=>io.observe(el));
loadGTM();
route();
connectCloud();
startAuth();
setConcMode();
/* Funktionen som omsluter allt stängs sist i 06-i18n.js */
