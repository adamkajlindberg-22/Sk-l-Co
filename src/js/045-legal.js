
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
function setConsent(v){consent=v;try{localStorage.setItem(CONSENT_KEY,v)}catch(e){}showConsent(false);toast(v==="yes"?"Tack! Statistik är tillåten.":"Okej, vi mäter ingenting.");if(v==="yes"){loadGTM();track("consent_granted");track("page_view",{page:curView,page_location:location.href})}else if(gtmLoaded)gtag("consent","update",{analytics_storage:"denied"})}
document.addEventListener("click",e=>{
  const c=e.target.closest("[data-consent]");if(c){setConsent(c.dataset.consent);return}
  if(e.target.closest("[data-consent-open]")){e.preventDefault();showConsent(true)}
});

/* ---------- Ångerfunktion ---------- */
function openAnger(orderId){
  const open=S.orders.filter(o=>!o.withdrawn&&Date.now()-o.ts<Math.max(60,OPPET+14)*864e5);
  openModal(`<div class="co"><span class="mono">Ångerrätt</span><h2 style="margin:8px 0 10px">Ångra ett köp.</h2><p class="lead" style="font-size:17px">Du har 14 dagars ångerrätt enligt lag. [[v:60 dagars öppet köp är ett exempel i visningsversionen. |[[oppet:Hos oss har du {{oppetdagar}} dagars öppet köp. |]]]]Fyll i uppgifterna, så får du ett kvitto direkt.</p>
  <form id="angerForm" novalidate style="display:grid;gap:10px;margin-top:16px;max-width:520px">
    <label class="note" style="margin:0" for="aName">Ditt namn</label><input class="field" id="aName" autocomplete="name" required>
    <label class="note" style="margin:0" for="${open.length?"aOrder":"aOrderTxt"}">Vilket köp</label>
    ${open.length?`<select class="field" id="aOrder" data-notr>${open.map(o=>`<option value="${esc(o.id)}" ${o.id===orderId?"selected":""}>${esc(o.id)}, ${inLang(fmtDate(o.ts))}, ${inLang(kr(o.total))}</option>`).join("")}<option value="">${inLang("Annat ordernummer")}</option></select>`:""}
    <input class="field" id="aOrderTxt" placeholder="Ordernummer, till exempel SK123456" ${open.length?"hidden":""} aria-label="Ordernummer">
    <fieldset style="border:0;display:grid;gap:6px"><legend class="note" style="margin:0 0 6px">Hur vill du få bekräftelsen?</legend>
      <label class="radio"><input type="radio" name="aForm" value="mail" checked> Med e-post</label>
      <label class="radio"><input type="radio" name="aForm" value="fil"> Som fil att spara</label></fieldset>
    <div class="f-w" id="aMailW"><label for="aMail">Din e-post</label><input class="field" id="aMail" type="email" autocomplete="email"></div>
    <button class="btn btn-ink" style="justify-self:start">Fortsätt</button>
  </form></div>`,"Ångra ett köp","anger");
  const mb=$("#mbody");
  $("#aOrder",mb)?.addEventListener("change",e=>{fieldErrs([["aOrderTxt",true]]);$("#aOrderTxt",mb).hidden=!!e.target.value});
  $$("[name=aForm]",mb).forEach(r=>r.addEventListener("change",()=>{$("#aMailW",mb).hidden=$("[name=aForm]:checked",mb).value!=="mail"}));
  $("#angerForm",mb).addEventListener("submit",e=>{e.preventDefault();
    const name=$("#aName",mb).value.trim(),oid=($("#aOrder",mb)?.value||$("#aOrderTxt",mb).value).trim(),form=$("[name=aForm]:checked",mb).value,mail=$("#aMail",mb).value.trim();
    if(!fieldErrs([["aName",!!name,"Skriv ditt namn."],["aOrderTxt",!!oid,"Skriv ordernumret. Det står i orderbekräftelsen."],["aMail",form!=="mail"||mailOk(mail),"Skriv en giltig e-postadress."]]))return;
    $("#mbody").innerHTML=`<div class="co"><span class="mono">Bekräfta</span><h2 style="margin:8px 0 12px">Vill du ångra köpet ${esc(qn(oid))}?</h2><p class="lead" style="font-size:17px">${esc(qn(name))}, när du bekräftar har du frånträtt avtalet. Du får sedan instruktioner för returen.</p><div class="pdp-actions" style="margin-top:18px"><button class="btn btn-ink" id="aYes">Bekräfta ånger</button><button class="btn btn-ghost" data-mclose>Avbryt</button></div></div>`;
    $("#aYes").addEventListener("click",async e=>{
      const at=new Date();
      if(ANGER_URL){
        /* Säg aldrig att ångern är mottagen förrän den är det */
        const b=e.currentTarget;b.disabled=true;let ok=false;
        try{ok=(await fetch(ANGER_URL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({namn:name,order:oid,epost:form==="mail"?mail:"",tid:at.toISOString()})})).ok}catch(err){}
        if(!ok){b.disabled=false;toast("Ångern kunde inte skickas. Försök igen eller mejla oss, så gäller den från i dag.");return}
        if(!b.isConnected)return;
      }
      const stamp=at.toLocaleString("sv-SE",{dateStyle:"long",timeStyle:"short"});
      /* Ett ångrat köp tar med sig glasen ur Mitt glasskåp och poängen som köpet gav */
      const o=S.orders.find(x=>x.id===oid);
      if(o&&!o.withdrawn){o.withdrawn=at.getTime();
        (o.lines||[]).forEach(l=>{const p=byId[l.id],i=p?S.owned.findIndex(x=>x.id===p.id):-1;if(i<0)return;S.owned[i].count-=(l.pk||p.pack)*l.q;if(S.owned[i].count<=0)S.owned.splice(i,1)});
        const pts=Math.min(S.points||0,o.pts!=null?o.pts:Math.floor((o.total-(o.ship||0))/10));if(pts>0)addPoints(-pts,"Ångrat köp "+o.id);
        save()}
      track("refund_request",{transaction_id:oid});
      const receipt=`Bekräftelse på ånger\n${FNAMN}\n\nNamn: ${name}\nOrder: ${oid}\nÅngern mottogs: ${stamp}\n\nSkicka tillbaka varan inom 14 dagar. Vi betalar tillbaka inom 14 dagar från i dag, men vi får vänta tills varan kommit tillbaka.\n\n${ANGER_URL?"":"(Visningsversion. Inget köp har gjorts.)"}`;
      let link="";if(form==="fil"){try{link=URL.createObjectURL(new Blob([receipt],{type:"text/plain;charset=utf-8"}))}catch(err){}}
      $("#mbody").innerHTML=`<div class="co"><span class="mono">Kvitto</span><h2 style="margin:8px 0 12px">Ångern är mottagen.</h2><p class="lead" style="font-size:17px">Vi tog emot din ånger för order ${esc(qn(oid))} den ${esc(qn(stamp))}.</p><p style="color:var(--ink2);margin-top:10px">Skicka tillbaka varan inom 14 dagar. Vi betalar tillbaka inom 14 dagar från i dag, men vi får vänta tills varan kommit tillbaka.</p>
      <p class="note">${form==="mail"?`Bekräftelsen skickas till ${esc(qn(mail))}.${ANGER_URL?"":" Visningsversion: inget e-postmeddelande skickas."}`:"Spara kvittot som fil nedan."}</p>
      <div class="pdp-actions" style="margin-top:16px">${link?`<a class="btn btn-ink" href="${link}" download="angerkvitto-${esc(oid)}.txt">Ladda ner kvittot</a>`:""}<button class="btn btn-ghost" data-mclose>Stäng</button></div></div>`;
    });
  });
}
document.addEventListener("click",e=>{const a=e.target.closest("[data-anger]");if(a){e.preventDefault();openAnger(a.dataset.anger||"")}});
/* Länken i orderbekräftelsen: ?angra=%231042 öppnar ångerfunktionen med ordernumret ifyllt */
(()=>{const q=new URLSearchParams(location.search);if(!q.has("angra"))return;
  const id=(q.get("angra")||"").trim().slice(0,40);
  history.replaceState(history.state,"",location.pathname+location.hash);
  const go=()=>{openAnger(id);if(!id||S.orders.some(o=>o.id===id))return;const s=$("#aOrder"),t=$("#aOrderTxt");if(s)s.value="";if(t){t.hidden=false;t.value=id}};
  if(document.readyState==="complete")setTimeout(go,300);else addEventListener("load",()=>setTimeout(go,300),{once:true});
})();
