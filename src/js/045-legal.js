
/* ---------- Villkor: hopp till avsnitt ---------- */
document.addEventListener("click",e=>{
  const j=e.target.closest("[data-lj]");if(!j)return;e.preventDefault();
  const go=()=>{const t=$("#"+j.dataset.lj);if(t)t.scrollIntoView({behavior:reduce?"auto":"smooth",block:"start"})};
  const sida=j.dataset.lj==="kort"?"dukning":"villkor";
  if(curView!==sida){goto(sida);setTimeout(go,60)}else go();
});

/* ---------- Samtycke och mätpunkter ---------- */
const CONSENT_KEY="skal-consent";
let consent=null;try{consent=localStorage.getItem(CONSENT_KEY)}catch(e){}
const TRACKLOG=[];
/* Händelsenamn följer GA4:s e-handelsnamn, så att en statistiktjänst kan kopplas på utan ändringar.
   Inget skickas förrän besökaren har sagt ja OCH en tjänst är kopplad (till exempel Google Tag Manager som läser dataLayer). */
function track(name,params={}){
  const ev={event:name,...params,ts:new Date().toISOString(),view:curView};
  TRACKLOG.unshift(ev);if(TRACKLOG.length>80)TRACKLOG.pop();
  if(consent==="yes"){window.dataLayer=window.dataLayer||[];window.dataLayer.push(ev)}
}

/* Google Tag Manager. Lämnas tomt tills ett konto finns. Fyll i till exempel "GTM-ABC1234".
   GTM laddas bara efter ja i samtyckesrutan. Annonslagring är alltid nekad (Consent Mode v2). */
const GTM_ID={{js_gtm}};
/* Adressen som tar emot en ånger (namn, order, e-post, tidpunkt) och mejlar kunden ett kvitto. Tom i visningsversionen:
   då visas kvittot men inget skickas. Får bara vara en https-adress som svarar med 2xx när ångern är sparad. */
const ANGER_URL={{js_anger}};
let gtmLoaded=false;
function gtag(){window.dataLayer=window.dataLayer||[];window.dataLayer.push(arguments)}
function loadGTM(){
  if(gtmLoaded||!GTM_ID||consent!=="yes")return;gtmLoaded=true;
  gtag("consent","default",{analytics_storage:"granted",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"});
  window.dataLayer.push({"gtm.start":Date.now(),event:"gtm.js"});
  const s=document.createElement("script");s.async=true;s.src="https://www.googletagmanager.com/gtm.js?id="+encodeURIComponent(GTM_ID);document.head.appendChild(s);
}
const itemOf=(p,q=1)=>({item_id:p.id,item_name:p.name,item_category:p.cat,price:p.price,quantity:q});
/* Vi frågar bara när det finns något att fråga om. Utan GTM_ID mäts ingenting, och då ska ingen ruta ligga i vägen.
   ?samtycke visar rutan ändå, så att den går att granska innan statistiken slås på. */
const ASKSTAT=!!GTM_ID||/[?&]samtycke(?:[=&]|$)/.test(location.search);
$$("[data-consent-open]").forEach(b=>b.hidden=!ASKSTAT);
if(ASKSTAT&&consent===null)$("#consent").hidden=false;
/* Fel i webbläsaren räknas som en mätpunkt (GA4: exception), aldrig med något kunden har skrivit */
{const seen=new Set(),err=(m,src,line)=>{const d=(String(m||"").slice(0,90)+" "+String(src||"").split("/").pop().split("?")[0]+(line?":"+line:"")).trim();if(!d||seen.has(d)||seen.size>4)return;seen.add(d);track("exception",{description:d,fatal:false})};
addEventListener("error",e=>{if(e.message)err(e.message,e.filename,e.lineno)});addEventListener("unhandledrejection",e=>err(e.reason&&e.reason.name||"promise"))}
function showConsent(on,focus=true){$("#consent").hidden=!on;if(on&&focus)setTimeout(()=>$("#consent [data-consent='no']").focus(),50)}
function setConsent(v){consent=v;try{localStorage.setItem(CONSENT_KEY,v)}catch(e){}showConsent(false);toast(v==="yes"?"Tack! Statistik är tillåten.":"Okej, vi mäter ingenting.");if(v==="yes"){if(gtmLoaded)statSay(true);loadGTM();track("consent_granted");track("page_view",{page:curView,page_location:location.href.split("#")[0]})}else if(gtmLoaded)statSay(false)}
const statSay=ok=>gtag("consent","update",{analytics_storage:ok?"granted":"denied"});
/* Svaret gäller alla öppna flikar */
addEventListener("storage",e=>{if(e.key!==CONSENT_KEY||e.newValue===consent)return;consent=e.newValue;showConsent(ASKSTAT&&consent===null,false);if(gtmLoaded)statSay(consent==="yes");else loadGTM()});
document.addEventListener("click",e=>{
  const c=e.target.closest("[data-consent]");if(c){setConsent(c.dataset.consent);return}
  if(e.target.closest("[data-consent-open]")){e.preventDefault();showConsent(true)}
});

/* ---------- Ångerfunktion ---------- */
/* Det som är kvar av en rad när en del redan är ångrad (bk) */
const kvarAv=l=>Math.max(0,(l.q||1)-(l.bk||0));
/* Vad som skiljer en rad från en annan med samma glas: förpackningen, gravyren och inslagningen */
const radTill=l=>[l.pk>1?`${l.pk}-pack`:"",l.grav?`${inLang("gravyr")}: ”${l.grav}”`:"",l.wrap?inLang("presentinslagning"):""].filter(Boolean).join(", ");
/* En ångrad del tar med sig glasen ur Mitt glasskåp och poängen som köpet gav. rader är [rad, antal] */
function angraRader(o,rader,ts){
  rader.forEach(([l,n])=>{const p=byId[l.id],i=p?S.owned.findIndex(x=>x.id===p.id):-1;l.bk=(l.bk||0)+n;if(i<0)return;
    S.owned[i].count-=(l.pk||p.pack)*n;if(S.owned[i].count<=0)S.owned.splice(i,1)});
  if(o.lines.every(l=>!kvarAv(l)))o.withdrawn=ts;
  const gav=o.pts!=null?o.pts:Math.floor((o.total-(o.ship||0))/10),bort=Math.min(S.points||0,gav-(o.ptsBk||0),o.withdrawn?gav:Math.floor(rader.reduce((s,[l,n])=>s+(l.kr||0)*n,0)/10));
  if(bort>0){o.ptsBk=(o.ptsBk||0)+bort;addPoints(-bort,"Ångrat köp "+o.id)}
  save();
}
function openAnger(orderId){
  /* Läs alltid köpet ur S när det behövs. En annan flik eller molnet kan ha bytt ut S medan rutan var öppen */
  const openNu=()=>S.orders.filter(o=>!o.withdrawn&&Date.now()-o.ts<Math.max(60,OPPET+14)*864e5),open=openNu(),byO=id=>openNu().find(o=>o.id===id);
  openModal(`<div class="co"><span class="mono">Ångerrätt</span><h2 style="margin:8px 0 10px">Ångra ett köp.</h2><p class="lead" style="font-size:17px">Du har 14 dagars ångerrätt enligt lag. [[v:60 dagars öppet köp är ett exempel i visningsversionen. |[[oppet:Hos oss har du {{oppetdagar}} dagars öppet köp. |]]]]Fyll i uppgifterna, så får du ett kvitto direkt.</p>
  <form id="angerForm" novalidate style="display:grid;gap:10px;margin-top:16px;max-width:520px">
    <label class="note" style="margin:0" for="aName">Ditt namn</label><input class="field" id="aName" autocomplete="name" maxlength="80" required>
    <label class="note" style="margin:0" for="${open.length?"aOrder":"aOrderTxt"}">Vilket köp</label>
    ${open.length?`<select class="field" id="aOrder" data-notr>${open.map(o=>`<option value="${esc(o.id)}" ${o.id===orderId?"selected":""}>${esc(o.id)}, ${inLang(fmtDate(o.ts))}, ${inLang(kr(o.total))}</option>`).join("")}<option value="">${inLang("Annat ordernummer")}</option></select>`:""}
    <input class="field" id="aOrderTxt" maxlength="40" placeholder="Ordernummer, till exempel [[shop:#1042|SK123456]]" aria-label="Ordernummer" hidden><p class="note" id="aNr" style="margin:0" hidden>Skriv gärna ordernumret från orderbekräftelsen, så går det fortare.</p>
    <div id="aVad"></div>
    <div class="f-w" id="aMailW"><label for="aMail">Din e-post, dit vi skickar kvittot</label><input class="field" id="aMail" type="email" autocomplete="email"></div>
    <button class="btn btn-ink" style="justify-self:start">Fortsätt</button>
  </form></div>`,"Ångra ett köp","anger");
  const mb=$("#mbody"),val=()=>byO($("#aOrder",mb)?.value||"");
  /* Vad som ångras: raderna i köpet när vi känner till det, annars ett fält */
  const vad=()=>{const o=val(),L=o?o.lines.filter(kvarAv):[];
    /* Ett köp hos Shopify har inget ordernummer här. Kunden kan fylla i det, men det krävs inte: tiden, namnet och e-posten räcker för att hitta köpet */
    $("#aOrderTxt",mb).hidden=!!o&&!o.shop;$("#aNr",mb).hidden=!(o&&o.shop);
    $("#aVad",mb).innerHTML=!o?`<div class="f-w"><label for="aVaror">Vilka glas gäller det? Lämna tomt om du ångrar hela köpet.</label><input class="field" id="aVaror" maxlength="300"></div>`
      :L.length===1&&kvarAv(L[0])===1?"":`<fieldset class="a-vad"><legend class="note">Vad vill du ångra?</legend>${L.map((l,i)=>{const k=kvarAv(l);
        return `<label class="radio"><input type="checkbox" name="aRad" value="${i}"${l.grav?"":" checked"}><b><span>${lineName(l)}</span>${radTill(l)?`<small data-notr>${esc(radTill(l))}</small>`:""}${l.kr?`<small data-notr>${inLang(kr(l.kr))}</small>`:""}</b>${k>1?`<select class="field" data-aq aria-label="Antal att ångra">${Array.from({length:k},(_,j)=>`<option value="${k-j}">${k-j} st</option>`).join("")}</select>`:""}</label>`}).join("")}</fieldset>`;
    if(L.some(l=>l.grav))$("#aVad",mb).insertAdjacentHTML("beforeend",`<p class="note" style="margin:0">Ett glas med gravyr görs efter din beställning. Sådana varor omfattas normalt inte av ångerrätten. Är det något fel på glaset kan du alltid reklamera.</p>`)};
  const valda=o=>{const L=o.lines.filter(kvarAv),B=$$("[name=aRad]",mb);return B.length?B.filter(x=>x.checked).map(x=>[L[+x.value],+($("[data-aq]",x.closest("label"))?.value||1)]):L.map(l=>[l,kvarAv(l)])};
  vad();
  $("#aOrder",mb)?.addEventListener("change",()=>{fieldErrs([["aOrderTxt",true]]);vad()});
  $("#angerForm",mb).addEventListener("submit",e=>{e.preventDefault();
    let o=val();const name=$("#aName",mb).value.trim(),onr=$("#aOrderTxt",mb).value.trim();
    /* Ett eget ordernummer som skrivs för hand är samma köp som i listan */
    if(!o&&onr){const nr=onr.replace(/[\s#]/g,"").toLowerCase(),m=openNu().find(x=>x.id.toLowerCase()===nr);
      if(!m&&S.orders.some(x=>x.withdrawn&&x.id.toLowerCase()===nr)){toast("Köpet är redan ångrat.");return}
      if(m&&$("#aOrder",mb)){$("#aOrder",mb).value=m.id;vad();o=val();if($("[name=aRad]",mb)){toast("Vi hittade köpet. Välj vad du vill ångra.");$("[name=aRad]",mb).focus();return}}}
    const oid=o&&!(o.shop&&onr)?o.id:onr,mail=$("#aMail",mb).value.trim(),rader=o?valda(o):[];
    if(!fieldErrs([["aName",!!name,"Skriv ditt namn."],["aOrderTxt",!!oid,"Skriv ordernumret. Det står i orderbekräftelsen."],["aMail",mailOk(mail),"Skriv en giltig e-postadress."]]))return;
    if(o&&!rader.length){toast("Välj minst ett glas att ångra");$("[name=aRad]",mb).focus();return}
    const hela=o?o.lines.every(l=>!l.bk)&&rader.length===o.lines.length&&rader.every(([l,n])=>n===l.q):!$("#aVaror",mb).value.trim();
    const lista=rader.map(([l,n])=>`${n} × ${byId[l.id]?.name||l.n||inLang("Ett glas som har utgått")}${radTill(l)?` (${radTill(l)})`:""}`),varor=[hela?inLang("Hela köpet"):"",o?lista.join(", "):$("#aVaror",mb).value.trim()].filter(Boolean).join(": "),pris=rader.reduce((s,[l,n])=>s+(l.kr||0)*n,0),nyckel=o?rader.map(([l,n])=>[o.lines.indexOf(l),n]):[];
    $("#mbody").innerHTML=`<div class="co"><span class="mono">Bekräfta</span><h2 style="margin:8px 0 12px">Vill du ångra köpet ${esc(qn(oid))}?</h2><p class="a-lista" data-notr>${esc(varor)}</p><p class="lead" style="font-size:17px">${esc(qn(name))}, när du bekräftar har du frånträtt avtalet. Du får sedan instruktioner för returen.</p><div class="pdp-actions" style="margin-top:18px"><button class="btn btn-ink" id="aYes">Bekräfta ånger</button><button class="btn btn-ghost" data-mclose>Avbryt</button></div></div>`;
    $("#aYes").addEventListener("click",async e=>{
      const at=new Date(),b=e.currentTarget;let nr="",mejlat=true;
      /* Köpet och raderna hämtas på nytt, före och efter att ångern skickats */
      const nu=()=>{const x=o&&S.orders.find(y=>y.id===o.id&&y.ts===o.ts);return x?[x,nyckel.map(([i,n])=>[x.lines[i],Math.min(n,x.lines[i]?kvarAv(x.lines[i]):0)]).filter(r=>r[1]>0)]:[null,[]]};
      if(o&&nu()[0]&&!nu()[1].length){toast("Köpet är redan ångrat.");closeModal();return}
      if(ANGER_URL){
        /* Säg aldrig att ångern är mottagen förrän den är det */
        b.disabled=true;b.textContent="Skickar";
        const j=await sendTo(ANGER_URL,{typ:"anger",namn:name,order:o?.shop?[onr,o.id,kr(o.total)].filter(Boolean).join(", "):oid,varor,epost:mail,tid:at.toISOString()});
        if(!j){b.disabled=false;b.textContent="Bekräfta ånger";toast("Ångern kunde inte skickas. Försök igen eller mejla oss, så gäller den från i dag.");return}
        nr=String(j.nr||"").slice(0,20);if(j.mejl===false)mejlat=false;
      }
      const [ox,rx]=nu();if(ox)angraRader(ox,rx,at.getTime());
      track("refund_request",{transaction_id:oid});
      if(!b.isConnected)return;
      const stamp=at.toLocaleString(isEn()?"en-GB":"sv-SE",{dateStyle:"long",timeStyle:"short"});
      const receipt=[["Bekräftelse på ånger"],["",FNAMN],[],["Namn",name],["Order",oid],["Gäller",varor],...pris?[["Pris för det du ångrar",inLang(kr(pris))]]:[],...nr?[["Ärende",nr]]:[],["Ångern mottogs",stamp],[],["Skicka tillbaka varan inom 14 dagar. Vi betalar tillbaka inom 14 dagar från i dag, men vi får vänta tills varan kommit tillbaka."],...ANGER_URL?[]:[[],["Visningsversion. Inget köp har gjorts."]]]
        .map(r=>r.length>1?(r[0]?inLang(r[0])+": ":"")+r[1]:inLang(r[0]||"")).join("\n");
      let link="";try{link=URL.createObjectURL(new Blob([receipt],{type:"text/plain;charset=utf-8"}))}catch(err){}
      $("#mbody").innerHTML=`<div class="co"><span class="mono">Kvitto</span><h2 style="margin:8px 0 12px">Ångern är mottagen.</h2><p class="lead" style="font-size:17px">Vi tog emot din ånger för order ${esc(qn(oid))} den ${esc(qn(stamp))}.</p><p class="a-lista" data-notr>${esc(varor)}</p>${pris?`<p class="note"><span>Pris för det du ångrar</span> <b>${kr(pris)}</b></p>`:""}${nr?`<p class="note"><span>Ärende</span> <b data-notr>${esc(nr)}</b></p>`:""}<p style="color:var(--ink2);margin-top:10px">Skicka tillbaka varan inom 14 dagar. Vi betalar tillbaka inom 14 dagar från i dag, men vi får vänta tills varan kommit tillbaka.</p>
      <p class="note">${mejlat?`Bekräftelsen skickas till ${esc(qn(mail))}.${ANGER_URL?"":" Visningsversion: inget e-postmeddelande skickas."}`:"Mejlet med bekräftelsen gick inte iväg. Spara kvittot som fil nedan."}</p>
      <div class="pdp-actions" style="margin-top:16px">${link?`<a class="btn ${mejlat?"btn-ghost":"btn-ink"}" href="${link}" download="angerkvitto-${esc(oid.replace(/[^\w-]+/g,"-"))}.txt">Ladda ner kvittot</a>`:""}<button class="btn btn-ghost" data-mclose>Stäng</button></div></div>`;
    });
  });
}
document.addEventListener("click",e=>{const a=e.target.closest("[data-anger]");if(a){e.preventDefault();openAnger(a.dataset.anger||"")}});
/* Länken i orderbekräftelsen: ?angra=%231042 öppnar ångerfunktionen med ordernumret ifyllt */
(()=>{const q=new URLSearchParams(location.search);if(!q.has("angra"))return;
  const id=(q.get("angra")||"").trim().slice(0,40);
  history.replaceState(history.state,"",location.pathname+location.hash);
  const go=()=>{openAnger(id);if(!id||S.orders.some(o=>o.id===id))return;const s=$("#aOrder"),t=$("#aOrderTxt"),K=S.orders.filter(o=>o.shop&&!o.withdrawn);if(s){s.value=K.length===1?K[0].id:"";if(!s.value)s.value="";s.dispatchEvent(new Event("change"))}if(t)t.value=id};
  if(document.readyState==="complete")setTimeout(go,300);else addEventListener("load",()=>setTimeout(go,300),{once:true});
})();
/* Länkarna i mejlet om nyhetsbrevet: ?brev=nyckel bekräftar, ?brevslut=nyckel avslutar. Ett tryck krävs, eftersom mejlprogram öppnar länkar på egen hand */
(()=>{const q=new URLSearchParams(location.search),slut=q.has("brevslut"),k=(q.get(slut?"brevslut":"brev")||"").trim().slice(0,60);if(!k)return;
  history.replaceState(history.state,"",location.pathname+location.hash);if(!NEWS_URL)return;
  const go=()=>{openModal(`<div class="co"><span class="mono">Nyhetsbrevet</span><h2 style="margin:8px 0 12px">${slut?"Vill du sluta få nyhetsbrevet?":"Vill du ha nyhetsbrevet?"}</h2><p class="lead" style="font-size:17px">${slut?"Vi raderar din adress från listan.":"Tryck på knappen, så är du med. Du kan avsluta när du vill."}</p><div class="pdp-actions" style="margin-top:18px"><button class="btn btn-ink" id="brevJa">${slut?"Avsluta":"Ja, jag är med"}</button><button class="btn btn-ghost" data-mclose>Avbryt</button></div></div>`,"Nyhetsbrevet","brev");
    $("#brevJa").addEventListener("click",async e=>{const b=e.currentTarget;b.disabled=true;const j=await sendTo(NEWS_URL,{typ:"brevsvar",nyckel:k,svar:slut?"nej":"ja"},true);
      if(!j){b.disabled=false;toast("Det gick inte att nå oss. Försök igen om en stund.");return}
      if(!b.isConnected)return;S.newsletter=j.ok&&!slut;save(true);
      $("#mbody").innerHTML=`<div class="co"><h2 style="margin:8px 0 12px">${!j.ok?"Länken gäller inte längre.":slut?"Du är borttagen.":"Tack. Du är med."}</h2><p class="lead" style="font-size:17px">${!j.ok?"Anmäl dig igen längst ner på sidan om du vill ha nyhetsbrevet.":slut?"Vi har raderat din adress.":"Du kan avsluta när du vill, med länken i varje mejl."}</p><button class="btn btn-ink" data-mclose>Stäng</button></div>`})};
  if(document.readyState==="complete")setTimeout(go,300);else addEventListener("load",()=>setTimeout(go,300),{once:true});
})();
