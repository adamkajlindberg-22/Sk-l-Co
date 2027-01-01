/* ---------- Delat: önskelistor gäster kan köpa från, dukningar man röstar på, påminnelser i grupper ----------
   listor/{ID}/meta {owner, ownerName, name, type, items:[id], ts}   ägaren skriver. Alla med länken kan läsa.
   listor/{ID}/kopt/{produktid} {name, ts}                           vem som helst kan markera köpt en gång. Ägaren kan ångra.
   bord/{ID}/meta {owner, ownerName, title, data, ts}                ägaren skriver. Inloggade med länken kan läsa.
   bord/{ID}/rost/{uid} {name, v: 1|-1, c, ts}                       var och en skriver sin egen röst.
   rum/{KOD}/paminn/{uid} tidpunkt                                    den som skapade gruppen kan påminna. */
const id10=()=>{const A="ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";let s="";for(let i=0;i<10;i++)s+=A[Math.floor(Math.random()*A.length)];return s};
/* Antalet i en lista räknas i förpackningar. Det man själv har valt (L.n) går före, annars räknas det ut efter hur många man vill duka för (L.g).
   I databasen ligger ett glas en gång per förpackning i items, och varje köpt förpackning har sin egen nyckel i kopt: glasets id,
   och för nummer två och framåt id + z + två bokstäver. Då ryms allt i databasens regler, och två gäster kan köpa var sin del. */
/* En gäst köper högst QMAX av samma glas, men listan får önska fler, eftersom flera gäster köper. Databasen tar 999 rader */
const lTak=L=>Math.min(LMAX,Math.floor(999/Math.max(1,L.items.length)));
const lAnt=(L,id)=>{const p=byId[id];return Math.max(1,Math.min(lTak(L),(L.n||{})[id]||(L.g&&p?Math.ceil((p.cat==="karaff"?L.g/6:L.g)/p.pack):1)))};
const lRad=L=>L.items.filter(id=>byId[id]);
const lUt=L=>L.items.flatMap(id=>Array(lAnt(L,id)).fill(id)).slice(0,999);
const lSum=L=>lRad(L).reduce((s,id)=>{const n=lAnt(L,id),p=byId[id];return {n:s.n+n,g:s.g+(p.cat==="karaff"?0:n*p.pack),kr:s.kr+n*p.price}},{n:0,g:0,kr:0});
const AZ="abcdefghijklmnopqrstuvwxy",kNyckel=(id,i)=>i?id+"z"+AZ[i/25|0]+AZ[i%25]:id;
const kNycklar=id=>Array.from({length:LMAX},(_,i)=>kNyckel(id,i));
/* Listan som gästen ser: ett glas per rad, med hur många som önskas och vilka som är köpta */
const lGrupp=(items,kopt)=>{const M=new Map();(Array.isArray(items)?items:Object.values(items||{})).forEach(id=>{if(byId[id])M.set(id,(M.get(id)||0)+1)});
  return [...M].map(([id,n])=>{const K=kNycklar(id).filter(k=>kopt[k]);return {p:byId[id],n,K,kvar:Math.max(0,n-K.length)}})};
const idOk=s=>/^[A-Za-z0-9]{10}$/.test(s||"");
const shareLink=h=>urlFor(h);
const firstName=()=>gMe().split(" ")[0];
/* Det man höll på med när inloggningen kom i vägen görs klart efteråt */
let afterLogin=null;
function shareReady(h,title,text,url){
  openModal(`<div class="co"><span class="mono">Klart att dela</span><h2 style="margin:8px 0 12px">${esc(h)}</h2><p class="lead" style="font-size:17px">Skicka länken i sms, WhatsApp eller mejl.</p><div class="pdp-actions" style="margin-top:18px"><button class="btn btn-ink" id="shGo">Dela länken</button><button class="btn btn-ghost" data-mclose>Stäng</button></div></div>`,"Dela","dela");
  $("#shGo").addEventListener("click",()=>shareOut(title,text,url));
}
function needLogin(h,p,next){if(next&&!(AUTH.user&&AUTH.rt))afterLogin={fn:next,ts:Date.now()};if(!authOn()){toast("Det här fungerar på den publicerade sajten med inloggning.");return true}if(!AUTH.user||!AUTH.rt){openLogin("",{h,p});return true}return false}

/* ===== 1. Delade listor ===== */
const listSynced={};
async function pubList(L,late){
  if(needLogin("Dela listan.","Med ett gratis konto kan gästerna öppna listan, köpa glas och se vad som redan är köpt.",()=>{const x=S.lists.find(l=>l.id===L.id);if(x)pubList(x,true)}))return;
  if(needName(()=>pubList(L,true)))return;
  const rt=AUTH.rt;if(!L.pub){L.pub=id10();save()}
  try{await rt.set(rt.ref("listor/"+L.pub+"/meta"),{owner:AUTH.user.uid,ownerName:firstName(),name:L.name,type:L.type||"egen",items:lUt(L),ts:Date.now()});listSynced[L.pub]=JSON.stringify([L.name,lUt(L)]);
    track("share",{method:"lank",content_type:"lista"});
    const txt=`${L.name}: här är glasen jag önskar mig hos SKÅL & CO. Du ser vad som redan är köpt.`,url=shareLink("lista-"+L.pub);
    if(late)shareReady("Listan går att dela nu.",L.name,txt,url);else shareOut(L.name,txt,url);
  }catch(e){gErr(e)}
}
/* Håll den delade listan i takt med ändringar i Mitt glasskåp */
onState(()=>{if(!AUTH.user||!AUTH.rt||!cloud.on)return;const uid=AUTH.user.uid;S.lists.forEach(L=>{
  if(!L.pub)return;const pub=L.pub,k=JSON.stringify([L.name,lUt(L)]),was=listSynced[pub];if(was===k)return;listSynced[pub]=k;
  const ref=AUTH.rt.ref("listor/"+pub+"/meta"),put=()=>AUTH.rt.update(ref,{name:L.name,items:lUt(L),ts:Date.now()});
  /* Första gången: jämför med det gästerna ser, om listan ändrades innan inloggningen var klar */
  (was!==undefined?put():AUTH.rt.get(ref).then(s=>{const m=s.val();if(m&&!m.borta&&m.owner===uid&&JSON.stringify([m.name,m.items||[]])!==k)return put()})).catch(e=>console.warn("Den delade listan",e))})});
const LKOPT={};
function listBought(pub){/* antal köpta av det som önskas nu, hämtas i bakgrunden */
  if(!AUTH.rt||!pub)return null;const c=LKOPT[pub],L=S.lists.find(l=>l.pub===pub),sum=k=>L&&k?lGrupp(lUt(L),k).reduce((s,x)=>s+x.n-x.kvar,0):null;
  if(!c||Date.now()-c.t>30000){LKOPT[pub]={k:c?c.k:null,t:Date.now()};AUTH.rt.get(AUTH.rt.ref("listor/"+pub+"/kopt")).then(s=>{const k=s.val()||{},ny=JSON.stringify(Object.keys(k)),old=LKOPT[pub].k&&JSON.stringify(Object.keys(LKOPT[pub].k));LKOPT[pub]={k,t:Date.now()};if(old!==ny&&curView==="glasskap")keepForm($("#gk"),renderGlasskap);if(old!==ny&&curView==="brollop")renderWed()}).catch(()=>{})}
  return sum(LKOPT[pub].k);
}
let LV=null,listPending=null;
const listGone=()=>{$("#listaV").innerHTML=`<div class="lv-empty"><span class="mono">Önskelista</span><h1>Vi hittar inte listan.</h1><p class="lead">Länken kan vara fel, eller så har listan tagits bort.</p><a class="btn btn-ghost" href="handla/">Titta på glasen</a></div>`};
/* Köp från någons lista: gästen påminns om att markera glaset, på kvittot och på listan. Annars köper två gäster samma.
   {id, name, ids: lagda i varukorgen från listan, done: köpta men inte markerade, ts} i webbläsaren, högst två veckor */
const LISTK="skal-lista-kop";
function listKop(o){
  if(o!==undefined){try{o?localStorage.setItem(LISTK,JSON.stringify(o)):localStorage.removeItem(LISTK)}catch(e){}return o}
  try{const r=JSON.parse(localStorage.getItem(LISTK)||"null");return isObj(r)&&idOk(r.id)&&Array.isArray(r.ids)&&Array.isArray(r.done)&&Date.now()-r.ts<12096e5?r:r?listKop(null):null}catch(e){return null}
}
listKop(); // rensar det som är för gammalt
// Ett köp är klart: vilka glas kom från listan?
function giftBought(lines){const r=listKop();if(!r)return null;const n=r.ids.filter(id=>lines.some(l=>l.id===id));if(!n.length)return null;
  r.q={...r.q};n.forEach(id=>{r.q[id]=lines.filter(l=>l.id===id).reduce((s,l)=>s+(+l.q||1),0)});
  r.ids=r.ids.filter(id=>!n.includes(id));r.done=[...new Set([...r.done,...n])];return listKop(r)}
const listFel=()=>`<div class="lv-empty"><span class="mono">Önskelista</span><h1>Listan kunde inte hämtas.</h1><p class="lead">Kontrollera nätet och ladda om sidan.</p><button type="button" class="btn btn-ghost" data-laddaom>Ladda om</button></div>`;
function openList(id){
  const el=$("#listaV");if(!el)return;
  if(LV&&LV.id===id){if(LV.meta)renderListView();return}
  if(LV&&LV.off)try{LV.off()}catch(e){}LV=null;
  if(!authOn()){el.innerHTML=`<div class="lv-empty"><h1>Listan kan inte visas här.</h1><p class="lead">Öppna länken på den publicerade sajten.</p></div>`;return}
  if(!AUTH.rt&&AUTH.failed){listPending=null;el.innerHTML=listFel();return}
  if(!AUTH.rt){needAuth();listPending=id;el.innerHTML=`<p class="ai-note" style="padding:40px 0"><i class="spin"></i>Hämtar listan</p>`;return}
  listPending=null;LV={id,meta:null,kopt:{}};
  if(!el.innerHTML)el.innerHTML=`<p class="ai-note" style="padding:40px 0"><i class="spin"></i>Hämtar listan</p>`;
  /* Firebase försöker för alltid utan att säga till. Efter åtta sekunder får gästen veta det. Kommer listan sedan ritas den ändå */
  setTimeout(()=>{if(LV&&LV.id===id&&!LV.meta&&el.querySelector(".spin"))el.innerHTML=listFel()},8000);
  LV.off=AUTH.rt.onValue(AUTH.rt.ref("listor/"+id),s=>{if(!LV||LV.id!==id)return;const v=s.val();if(!v||!v.meta||v.meta.borta){LV.meta=null;listGone();return}
    LV.meta=v.meta;LV.kopt=v.kopt||{};if(curView==="lista")renderListView()},e=>{el.innerHTML=`<div class="lv-empty"><h1>Listan kunde inte hämtas.</h1><p class="lead">Prova att ladda om sidan.</p></div>`;console.warn(e)});
}
function renderListView(){refocus($("#listaV"),drawListView)}
function drawListView(){
  const el=$("#listaV"),m=LV.meta,k=LV.kopt,mine=AUTH.user&&AUTH.user.uid===m.owner;
  document.title="Delad lista · SKÅL & CO"; // inte listans namn: titeln följer med i statistiken
  const all=lGrupp(m.items,k),items=[...all.filter(x=>x.kvar),...all.filter(x=>!x.kvar)],tot=all.reduce((s,x)=>s+x.n,0),n=all.reduce((s,x)=>s+x.n-x.kvar,0);
  /* Vem som köpte, bara för den som äger listan: "Anna, Bo (2)" */
  const vem=x=>{const C={};x.K.forEach(y=>{const nm=String(k[y].name||"");C[nm]=(C[nm]||0)+1});return Object.keys(C).map(a=>esc(qn(a))+(C[a]>1?" ("+C[a]+")":"")).join(", ")};
  const r=mine?null:listKop(),mark=r&&r.id===LV.id?r.done.map(id=>byId[id]).filter(p=>p&&all.some(x=>x.p===p&&x.kvar)):[];
  el.innerHTML=`<header class="page-head lv-head"><span class="mono">${m.type==="brollop"?"Bröllopslista":"Önskelista"}</span><h1>${esc(m.name)}</h1><p class="lead">${mine?"Det här är din lista. Dela länken, så ser gästerna vad som redan är köpt.":esc(qn(m.ownerName||"Någon"))+" önskar sig de här glasen. Köp ett och markera det, så köper ingen annan samma."}</p>
    <div class="lv-prog"><span><b>${n}</b> av ${tot} köpta</span><i style="--w:${tot?Math.round(n/tot*100):0}%"></i></div>
    ${mine?`<div class="pdp-actions"><button class="btn btn-ink" data-lvshare>Dela listan</button><a class="btn btn-ghost" href="glasskap/" data-gtab="sparat">Ändra i Mitt glasskåp</a></div>`:""}${mark.length?`<div class="lv-mark" role="status"><p>Har du köpt det här? Markera det, så köper ingen annan samma.</p>${mark.map(p=>`<div><b>${esc(p.name)}</b><button class="btn btn-ink btn-sm" data-lvbuy="${p.id}">Markera som köpt</button></div>`).join("")}</div>`:""}</header>
  <div class="lv-grid">${items.map(x=>{const p=x.p,b=!x.kvar,fl=x.n>1;return `<article class="lv-item${b?" bought":""}"><div class="lv-img" data-open="${p.id}"><img src="${img(p,true)}" data-pimg="${p.id}" alt="${esc(p.name)}" loading="lazy">${b?`<span class="lv-tag">${mine&&!fl?"Köpt av "+vem(x):fl?"Alla är köpta":"Redan köpt"}</span>`:""}</div>
    <div class="lv-body"><b>${plink(p)}</b><small>${esc(p.mat)} · ${packTxt(p)}</small><span class="lv-p">${kr(p.price)}</span>${fl?`<div class="lv-n"><span>Önskar ${x.n} förpackningar</span> <span>${b?"Alla är köpta":x.K.length?`${x.kvar} kvar att köpa`:p.pack>1?`${x.n*p.pack} glas`:""}</span><i style="--w:${Math.round((x.n-x.kvar)/x.n*100)}%"></i></div>`:""}${mine&&fl&&x.K.length?`<p class="note" style="margin:4px 0 0">Köpt av ${vem(x)}</p>`:""}
    <div class="pdp-actions">${mine&&x.K.length?`<button class="small-btn" data-lvundo="${x.K[x.K.length-1]}">${x.K.length>1?"Ångra en köpt":"Ångra köpt"}</button>`:""}${b?(mine?"":`<span class="note" style="margin:0">Tack, den är redan köpt.</span>`):`${inStock(p)?`<button class="small-btn" data-add="${p.id}">Lägg i varukorgen</button>`:`<span class="note" style="margin:0">Slut just nu</span>`}<button class="small-btn" data-lvbuy="${p.id}">${fl?"Jag har köpt":"Jag har köpt den"}</button>`}</div></div></article>`}).join("")||'<p class="lead">Listan är tom än så länge.</p>'}</div>
  ${mine?"":`<p class="lv-skal"><a class="small-btn" href="skal/" data-hs="bubbel" data-hstill="${esc(m.ownerName||"")}">${m.type==="brollop"?"Skicka en skål till paret":"Skicka en skål"}</a></p>`}[[v:<p class="note" style="margin-top:24px">Visningsversion: inget köp görs på riktigt.</p>|]]`;
}
function markBought(pid){
  const p=byId[pid],kvar=()=>(lGrupp(LV.meta.items,LV.kopt).find(x=>x.p===p)||{kvar:0}).kvar;if(!p||!LV)return;
  const max=Math.max(1,kvar()),rk=listKop(),fore=Math.min(max,rk&&rk.id===LV.id&&rk.q&&+rk.q[pid]||1);
  openModal(`<div class="co"><span class="mono">Markera som köpt</span><h2 style="margin:8px 0 10px">${esc(p.name)}</h2><p class="lead" style="font-size:17px">Då ser alla andra att den redan är köpt. ${esc(qn(LV.meta.ownerName||"Den som önskar"))} kan se ditt namn.</p>
    <form id="lvForm" novalidate style="display:grid;gap:10px;margin-top:14px">${max>1?`<label class="note" for="lvAnt" style="margin:0">Hur många förpackningar?</label><select class="field" id="lvAnt">${Array.from({length:max},(_,i)=>`<option value="${i+1}"${i+1===fore?" selected":""}>${p.pack>1?`${i+1} × ${packTxt(p)}`:i+1}</option>`).join("")}</select>`:""}<label class="note" for="lvName" style="margin:0">Ditt namn</label><input class="field" id="lvName" maxlength="40" value="${esc(gMe())}" autocomplete="name" required><button class="btn btn-ink">Markera som köpt</button></form></div>`,"Markera som köpt","lvbuy");
  $("#lvForm").addEventListener("submit",async e=>{e.preventDefault();const name=$("#lvName").value.trim().slice(0,40);if(!fieldErrs([["lvName",!!name,"Skriv ditt namn."]]))return;
    const kn=$("#lvForm button");kn.disabled=true;kn.forsok=kn.forsok||{ts:Date.now(),k:[]};const F=kn.forsok;
    /* En nyckel per förpackning. Hann någon annan ta en av dem går det vidare till nästa lediga */
    const vill=Math.min(max,+($("#lvAnt")||{}).value||1),skriv=key=>Promise.race([AUTH.rt.set(AUTH.rt.ref("listor/"+LV.id+"/kopt/"+key),{name,ts:F.ts}),new Promise((_,no)=>setTimeout(()=>no(new Error("timeout")),10000))]);
    /* Försvann nätet mitt i kan skrivningen ändå komma fram senare. Ett nytt försök tar därför samma nycklar och räknar det som redan är vårt */
    const LVid=LV.id,onsk=lGrupp(LV.meta.items,LV.kopt).find(x=>x.p===p),egen=k=>LV.kopt[k]&&LV.kopt[k].ts===F.ts,alla=kNycklar(pid).slice(0,onsk?onsk.n:1);let klara=0,sist=null;
    try{for(const key of [...F.k,...alla.filter(k=>!F.k.includes(k))]){if(klara>=vill||!LV||LV.id!==LVid)break;if(egen(key)){klara++;continue}if(LV.kopt[key])continue;
        if(!F.k.includes(key))F.k.push(key);
        try{await skriv(key);klara++}catch(x){if(!/permission/i.test(String(x&&(x.code||x.message))))throw x;sist=x}}
      if(!klara)throw sist||new Error("permission");const r=listKop();if(r&&r.id===LV.id){r.ids=r.ids.filter(x=>x!==pid);r.done=r.done.filter(x=>x!==pid);listKop(r.ids.length||r.done.length?r:null)}
      closeModal();if(curView==="lista")renderListView();toast(klara<vill?`Bara ${klara} var kvar. Resten hann någon annan köpa.`:klara>1?`Tack! ${klara} är markerade som köpta.`:"Tack! Den är markerad som köpt.");track("tool_use",{tool:"delad-lista",action:"kopt"})}
    catch(x){if(x&&x.message==="timeout"){kn.disabled=false;toast("Ingen kontakt just nu. Prova igen när du har nät.");return}closeModal();toast(/permission/i.test(String(x&&(x.code||x.message)))?"Någon hann markera den före dig.":"Det gick inte. Prova igen.")}});
}

/* ===== 2. Rösta på en dukning ===== */
let BV=null,bordPending=null;
let bordBusy=false;
/* Länken bär med sig bordet, så att vännen ser det innan hen loggar in. Rösten kräver ett konto */
const bordLink=(id,d)=>(d?tableUrl(d):BASE)+"#bord-"+id;
async function shareBord(late){
  if(needLogin("Dela dukningen.","Med ett gratis konto kan familj och vänner rösta och kommentera, och du ser svaren i Mitt glasskåp.",()=>shareBord(true))||bordBusy||needName(()=>shareBord(true)))return;bordBusy=true;
  const id=id10(),title=`${SEASONS[T.season][0]} för ${T.guests}, ${STY[T.style][0].toLowerCase()}`,data=bordData();
  try{await AUTH.rt.set(AUTH.rt.ref("bord/"+id+"/meta"),{owner:AUTH.user.uid,ownerName:firstName(),title,data,ts:Date.now()});
    S.saved.unshift({type:"dukning",title,data,bord:id,ts:Date.now()});save();
    track("share",{method:"lank",content_type:"dukning"});
    history.replaceState(null,"",urlFor("bord-"+id));openBord(id);
    const h="Vad tycker du om dukningen?",txt=`Vad tycker du om dukningen till ${title.toLowerCase()}? Rösta och kommentera hos SKÅL & CO.`,url=bordLink(id,data);
    if(late)shareReady("Dukningen går att dela nu.",h,txt,url);else shareOut(h,txt,url);
  }catch(e){gErr(e)}finally{bordBusy=false}
}
function openBord(id){
  const el=$("#bordVote");if(!el)return;el.hidden=false;
  if(BV&&BV.id===id)return;
  if(BV&&BV.off)try{BV.off()}catch(e){}BV=null;
  if(!authOn()){el.innerHTML=`<p class="lead">Röstning fungerar på den publicerade sajten.</p>`;return}
  if(!AUTH.user||!AUTH.rt){if(!AUTH.api)needAuth();bordPending=id;el.innerHTML=`<div class="bv"><div><span class="mono">Rösta på dukningen</span><h2>Någon vill veta vad du tycker.</h2><p class="lead" style="font-size:17px">${tableLinked?"Bordet ser du här nedanför. Med ett gratis konto kan du rösta och kommentera.":"Med ett gratis konto ser du bordet och kan rösta och kommentera."}</p></div><div class="pdp-actions"><button class="btn btn-google" data-login="google">${GSVG} Fortsätt med Google</button><button class="btn btn-ghost" data-login>E-post</button></div></div>`;
    if(AUTH.ready&&AUTH.api&&!AUTH.user&&!bordAsked&&!tableLinked){bordAsked=true;openLogin("",{h:"Vad tycker du om dukningen?",p:"Med ett gratis konto ser du bordet och kan rösta och kommentera."})}return}
  bordPending=null;bvPick=null;BV={id,meta:null,rost:{},loaded:false};
  BV.off=AUTH.rt.onValue(AUTH.rt.ref("bord/"+id),s=>{if(!BV||BV.id!==id)return;const v=s.val();
    if(!v||!v.meta||v.meta.borta){el.innerHTML=`<div class="bv"><div><h2>Vi hittar inte dukningen.</h2><p class="lead" style="font-size:17px">Länken kan vara fel, eller så har dukningen tagits bort.</p></div><button class="small-btn" data-bvclose>Stäng</button></div>`;return}
    BV.meta=v.meta;BV.rost=v.rost||{};if(!BV.loaded){BV.loaded=true;if(v.meta.data){loadDukning(v.meta.data);if(v.meta.data.table&&TABLES[v.meta.data.table]){T.table=v.meta.data.table;renderTable()}}}
    renderBordVote()},e=>{gErr(e)});
}
let bordAsked=false;
function renderBordVote(){keepForm($("#bordVote"),drawBordVote)}
function drawBordVote(){
  const el=$("#bordVote"),m=BV.meta,uid=AUTH.user.uid,mine=uid===m.owner,R=Object.entries(BV.rost).map(([u,r])=>({u,...r})).sort((a,b)=>b.ts-a.ts),me=BV.rost[uid];
  const up=R.filter(r=>r.v>0).length,dn=R.filter(r=>r.v<0).length;
  el.innerHTML=`<div class="bv"><div class="bv-main"><span class="mono">${mine?"Din delade dukning":"Rösta på dukningen"}</span><h2>${mine?esc(m.title):esc(qn(m.ownerName||"Någon"))+" vill veta vad du tycker."}</h2>
    ${mine?`<p class="lead" style="font-size:17px">Dela länken med familj och vänner. Rösterna syns här direkt.</p>`:`<p class="lead" style="font-size:17px">${esc(m.title)}. Titta på bordet nedanför, byt gärna glas och säg vad du tycker.</p>
    <form id="bvForm"><div class="bv-vote" role="group" aria-label="Din röst"><button type="button" data-bvv="1" aria-pressed="${(bvPick||(me&&me.v)||0)>0}">Snyggt, kör på det</button><button type="button" data-bvv="-1" aria-pressed="${(bvPick||(me&&me.v)||0)<0}">Jag skulle byta något</button></div>
    <label class="note" for="bvC">Kommentar, om du vill</label><textarea class="field" id="bvC" maxlength="200" placeholder="Till exempel: ta coupe i stället för flöjt">${esc(me&&me.c||"")}</textarea><button class="btn btn-ink">${me?"Uppdatera min röst":"Skicka min röst"}</button></form>`}
    </div>
    <div class="bv-side"><div class="bv-tally"><div><b>${up}</b><small>gillar</small></div><div><b>${dn}</b><small>vill byta</small></div></div>
      <ul class="bv-list">${R.map(r=>`<li><span class="g-av" aria-hidden="true">${esc((r.name||"?")[0].toUpperCase())}</span><div><b>${esc(r.u===uid?"Du":r.name||"Gäst")}</b> <small>${r.v>0?"gillar":"vill byta"}</small>${r.c?`<p>${esc(r.c)}</p>`:""}</div></li>`).join("")||'<li class="note">Inga röster än.</li>'}</ul>
      <div class="pdp-actions">${mine?'<button class="small-btn" data-bvshare>Dela igen</button>':""}<button class="small-btn" data-bvclose>Stäng röstningen</button></div></div></div>`;
}
let bvPick=null;
document.addEventListener("click",e=>{
  if(e.target.closest("#tShare")){shareBord();return}
  const v=e.target.closest("[data-bvv]");if(v){bvPick=+v.dataset.bvv;$$("[data-bvv]").forEach(b=>b.setAttribute("aria-pressed",String(b===v)));return}
  if(e.target.closest("[data-bvshare]")&&BV){shareOut("Vad tycker du om dukningen?",`Vad tycker du om dukningen till ${BV.meta.title.toLowerCase()}? Rösta hos SKÅL & CO.`,bordLink(BV.id,BV.meta.data));return}
  if(e.target.closest("[data-bvclose]")){if(BV&&BV.off)try{BV.off()}catch(x){}BV=null;$("#bordVote").hidden=true;$("#bordVote").innerHTML="";history.replaceState(null,"",urlFor("dukning"));return}
  if(e.target.closest("[data-lvshare]")&&LV){const L=S.lists.find(l=>l.pub===LV.id);if(L)pubList(L);else shareOut(LV.meta.name,LV.meta.name+" hos SKÅL & CO",shareLink("lista-"+LV.id));return}
  const la=e.target.closest("#listaV [data-add]");if(la&&LV&&LV.meta&&!(AUTH.user&&AUTH.user.uid===LV.meta.owner)){const r=listKop(),o=r&&r.id===LV.id?r:{id:LV.id,ids:[],done:[]};o.name=String(LV.meta.name||"").slice(0,60);o.ts=Date.now();o.ids=[...new Set([...o.ids,la.dataset.add])];listKop(o)}
  const lb=e.target.closest("[data-lvbuy]");if(lb){markBought(lb.dataset.lvbuy);return}
  const lu=e.target.closest("[data-lvundo]");if(lu&&LV){AUTH.rt.remove(AUTH.rt.ref("listor/"+LV.id+"/kopt/"+lu.dataset.lvundo)).catch(gErr);return}
  if(e.target.closest("[data-laddaom]")){location.reload();return}
  const lq=e.target.closest("[data-lqr]");if(lq){const L=S.lists.find(l=>l.id===lq.dataset.lqr);if(L&&L.pub)listaKod(L).catch(()=>toast("Bilden gick inte att göra. Försök igen."));return}
  const lp=e.target.closest("[data-lpub]");if(lp){const L=S.lists.find(l=>l.id===lp.dataset.lpub);if(L)pubList(L);return}
  if(e.target.closest("[data-glist]")&&G){const st=gStats(),ids=(st.matches.length?st.matches:st.ranked).slice(0,8).map(x=>x.p.id);if(!ids.length){toast("Swipea lite först, så finns det något att lägga i listan.");return}
    const name=(G.meta.name||"Vår lista").slice(0,40),had=S.lists.find(l=>l.rum===G.code),L=had||{id:"l"+Date.now(),name,type:/bröllop/i.test(name)?"brollop":"egen",items:[],rum:G.code};
    L.items=[...new Set([...L.items,...ids])];if(!had)S.lists.push(L);save();pubList(L);return}
  const rm=e.target.closest("[data-gremind]");if(rm&&G){const f=(G.folk||{})[rm.dataset.gremind],left=G.deck.filter(c=>!(f&&f.votes&&f.votes[c.p.id]!=null)).length;
    if(AUTH.user&&G.meta.host===AUTH.user.uid)AUTH.rt.set(AUTH.rt.ref("rum/"+G.code+"/paminn/"+rm.dataset.gremind),Date.now()).catch(()=>{});
    shareOut("Swipea glas med oss",`Hej ${String(f&&f.name||"").split(" ")[0]}! Du har ${left} glas kvar att swipea i ${G.meta.name||"vår grupp"}. Det tar en minut.`,gLink(G.code),"Påminnelsen är kopierad. Skicka den i sms eller WhatsApp.");return}
});
document.addEventListener("submit",async e=>{
  if(e.target.id!=="bvForm"||!BV)return;e.preventDefault();
  const me=BV.rost[AUTH.user.uid],v=bvPick||(me&&me.v);if(!v){toast("Välj om du gillar dukningen eller vill byta något");return}
  try{await AUTH.rt.set(AUTH.rt.ref("bord/"+BV.id+"/rost/"+AUTH.user.uid),{name:firstName(),v,c:$("#bvC").value.trim().slice(0,200),ts:Date.now()});toast("Tack för din röst!");track("tool_use",{tool:"dukning-rost"})}catch(x){gErr(x)}
});

/* ===== 4. Påminnelser och "alla är klara" ===== */
let roomsChecked=false;
function seenGet(){try{return JSON.parse(localStorage.getItem("skal-rum-sett")||"{}")}catch(e){return {}}}
function seenSet(o){try{localStorage.setItem("skal-rum-sett",JSON.stringify(o))}catch(e){}}
async function checkRooms(){
  if(roomsChecked||!AUTH.user||!AUTH.rt||!(S.rooms||[]).length)return;roomsChecked=true;
  const uid=AUTH.user.uid,seen=seenGet(),notes=[];
  for(const r of S.rooms.slice(0,6)){
    try{const s=await AUTH.rt.get(AUTH.rt.ref("rum/"+r.code));if(!s.exists())continue;const v=s.val(),deck=(v.meta&&v.meta.deck)||[],folk=v.folk||{},me=folk[uid];if(!me)continue;
      const left=f=>deck.filter(id=>!(f.votes&&f.votes[id]!=null)).length,myLeft=left(me),ppl=Object.values(folk),allDone=ppl.length>=2&&ppl.every(f=>left(f)===0);
      const pm=v.paminn&&v.paminn[uid],sn=seen[r.code]||{};
      const matches=allDone?deck.filter(id=>ppl.every(f=>f.votes&&f.votes[id]>0)).length:0;
      if(pm&&myLeft&&pm>(sn.pm||0)){notes.push({code:r.code,k:"pm",v:pm,t:`${esc(qn((v.meta&&v.meta.hostName)||"Någon"))} påminner dig: ${myLeft} glas kvar i ${esc(qn(v.meta.name))}.`,b:"Swipea nu"});continue}
      if(allDone&&!sn.done){notes.push({code:r.code,k:"done",v:1,t:`Alla i ${esc(qn(v.meta.name))} är klara. ${matches?(matches===1?"Ni matchar på ett glas.":"Ni matchar på "+matches+" glas."):"Se vad ni gillar mest."}`,b:"Se resultatet"});continue}
      if(myLeft&&myLeft<deck.length&&!sessionStorage.getItem("skal-rum-left-"+r.code))notes.push({code:r.code,k:"left",v:1,t:`Du har ${myLeft} glas kvar i ${esc(qn(v.meta.name))}.`,b:"Fortsätt"});
    }catch(e){}
  }
  if(notes.length)showNotis(notes[0]);
}
function showNotis(n){
  let el=$("#notis");if(!el){el=document.createElement("div");el.id="notis";el.className="notis";el.setAttribute("role","status");document.body.appendChild(el)}
  el.innerHTML=`<span class="mono">Swipea tillsammans</span><p>${n.t}</p><div class="pdp-actions"><a class="btn btn-ink btn-sm" href="#rum-${esc(n.code)}" data-notisok>${n.b}</a><button class="small-btn" data-notisx>Senare</button></div>`;
  requestAnimationFrame(()=>el.classList.add("on"));
  const done=()=>{const s=seenGet();s[n.code]=s[n.code]||{};if(n.k==="pm")s[n.code].pm=n.v;if(n.k==="done")s[n.code].done=true;seenSet(s);if(n.k==="left")try{sessionStorage.setItem("skal-rum-left-"+n.code,"1")}catch(e){}el.classList.remove("on")};
  $("[data-notisok]",el).addEventListener("click",done);$("[data-notisx]",el).addEventListener("click",done);
}
/* Väntande länkar och påminnelser när inloggningen är klar */
onState(()=>{
  if(afterLogin&&AUTH.user&&AUTH.rt&&cloud.on&&!AUTH.nyss){const a=afterLogin;afterLogin=null;if(Date.now()-a.ts<6e5)setTimeout(a.fn,0)}
  if(listPending&&(AUTH.rt||AUTH.failed))openList(listPending);else if(LV&&LV.meta&&curView==="lista")renderListView();
  if(bordPending&&AUTH.user&&AUTH.rt)openBord(bordPending);else if(bordPending&&AUTH.ready&&AUTH.api&&!AUTH.user&&curView==="dukning")openBord(bordPending);
  if(AUTH.user&&AUTH.rt&&!roomsChecked)setTimeout(checkRooms,1500);
});

/* ---------- Bröllopslistan (brollop/): en delad lista av typen "brollop" ----------
   Samma lista som i Mitt glasskåp, med en egen sida för att skapa, fylla och dela den. */
/* Ett kort med QR-kod att lägga i den tryckta inbjudan: gästen riktar kameran mot det och ser listan */
async function listaKod(L){
  const M=qrKod(shareLink("lista-"+L.pub)),W=1200,H=1500,c=document.createElement("canvas"),g=c.getContext("2d");c.width=W;c.height=H;
  await Promise.all(["72px Fraunces","30px 'Hanken Grotesk'","26px 'IBM Plex Mono'"].map(f=>document.fonts.load(f)));
  g.fillStyle="#fbf6ea";g.fillRect(0,0,W,H);g.strokeStyle="#c49a5e";g.lineWidth=4;g.strokeRect(50,50,W-100,H-100);g.textAlign="center";
  g.fillStyle="#7a5a2a";g.font="26px 'IBM Plex Mono', monospace";g.fillText(inLang("Önskelista").toUpperCase(),W/2,190);
  let q=92;do{g.font=`${q}px Fraunces, serif`;q-=4}while(g.measureText(L.name).width>W-200&&q>36);g.fillStyle="#2a211b";g.fillText(L.name,W/2,300);
  if(L.date){g.fillStyle="#5d4f3f";g.font="32px 'Hanken Grotesk', sans-serif";g.fillText(dateTxt(L.date),W/2,362)}
  /* Hela punkter i koden, så att den går att läsa också när den trycks litet */
  const n=M.length,k=Math.floor(700/n),x0=Math.round((W-n*k)/2),y0=460;g.fillStyle="#1c1512";M.forEach((r,y)=>r.forEach((b,x)=>{if(b)g.fillRect(x0+x*k,y0+y*k,k,k)}));
  g.fillStyle="#2a211b";g.font="34px 'Hanken Grotesk', sans-serif";g.fillText(inLang("Rikta kameran mot koden och se glasen vi önskar oss."),W/2,y0+n*k+96);
  g.fillStyle="#7a5a2a";g.font="30px Fraunces, serif";g.fillText("SKÅL & CO",W/2,H-110);
  track("share",{method:"qr",content_type:"lista"});await sendPic(c,"onskelista-kod.jpg",L.name,"Kortet med koden är sparat.")}
const wedList=()=>(S.lists||[]).find(l=>l.type==="brollop");
function renderWed(){keepForm($("#wed"),drawWed)}
function drawWed(){
  const el=$("#wed");if(!el)return;const L=wedList();$("#wedSteg").hidden=!!L;
  if(!L){el.innerHTML=`<div class="wed-start"><form class="wed-new" id="wedNew" novalidate><h2>Skapa er lista</h2><div class="row"><label>Era namn<input id="wedNames" maxlength="30" placeholder="Till exempel Anna och Kim" autocomplete="off"></label><label>Bröllopsdagen<input id="wedDate" type="date"></label></div><button class="btn btn-ink">Skapa bröllopslistan</button><p class="note">Listan sparas i Mitt glasskåp. För att dela den behöver du logga in.</p></form><img src="assets/w-brollop.webp" srcset="assets/w-brollop-800.webp 800w, assets/w-brollop.webp 1200w" sizes="(max-width:900px) 92vw, 560px" alt="" loading="lazy" width="1200" height="904"></div>`;
    $("#wedDate").min=isoDay();return}
  const items=lRad(L),tot=lSum(L),bought=L.pub?listBought(L.pub):null;
  el.innerHTML=`<section class="wed-head"><div><span class="mono">${L.date?dayTxt(daysTo(L.date),"Dagen har varit")+" · "+esc(dateTxt(L.date)):"Er lista"}</span><h2 data-notr>${esc(L.name)}</h2><p>${items.length?`<span>${tot.n===1?"En förpackning":`${tot.n} förpackningar`}${tot.g?`, ${tot.g} glas`:""}.</span> <span>${kr(tot.kr)} totalt.</span>${bought!=null?` <span>${Math.min(bought,tot.n)} av ${tot.n} köpta.</span>`:""}`:"Inga glas än. Välj nedan, eller börja med ett färdigt set."}</p></div>
    <div class="pdp-actions">${items.length?`<button class="btn btn-ink" data-lpub="${esc(L.id)}">${L.pub?"Dela länken igen":"Dela med gästerna"}</button>`:""}${L.pub?`<a class="btn btn-ghost" href="#lista-${esc(L.pub)}">Se listan som gäst</a><button type="button" class="small-btn" data-lqr="${esc(L.id)}">Kod till inbjudan</button>`:""}<a class="small-btn" href="glasskap/" data-gtab="sparat">Ändra i Mitt glasskåp</a></div>
    <details class="wed-edit"><summary>Ändra namn eller datum</summary><form class="inline-form" id="wedEdit" novalidate><input class="field" id="weName" maxlength="40" value="${esc(L.name)}" aria-label="Listans namn"><input class="field" id="weDate" type="date" value="${esc(L.date||"")}"${L.date&&L.date<isoDay()?"":` min="${isoDay()}"`} aria-label="Bröllopsdagen"><button class="small-btn">Spara</button></form></details></section>
  <section class="wed-sets"><h2>Börja med ett set</h2><div class="wed-chips">${SETS.map((x,i)=>`<button type="button" class="chip" data-wedset="${i}">${esc(x.name)}</button>`).join("")}</div></section>
  <section><div class="wed-vh"><h2>Välj glasen</h2><label>Vi vill kunna duka för <input class="field" id="wedG" type="number" inputmode="numeric" min="1" max="200" value="${L.g||""}" placeholder="Antal"> personer</label></div><p class="note wed-gn">${L.g?"Antalet förpackningar räknas ut åt er. Ändra med plus och minus.":"Skriv hur många ni vill kunna duka för, så räknar vi ut antalet förpackningar. Flera gäster kan köpa var sin del."}</p><div class="wed-grid">${P.filter(p=>p.avail!==false||L.items.includes(p.id)).map(p=>{const on=L.items.includes(p.id);return `<div class="wed-p${on?" on":""}"><a href="glas/${p.id}/" data-open="${p.id}"><img src="${img(p,true)}" data-pimg="${p.id}" alt="" loading="lazy"><b>${esc(p.name)}</b><small>${kr(p.price)} · ${packTxt(p)}</small></a>${on?lSteg(L,p):""}<button type="button" class="small-btn" data-wed="${p.id}" aria-pressed="${on}">${on?"På listan":"Lägg till"}<span class="sr-only"> ${esc(p.name)}</span></button></div>`}).join("")}</div></section>`;
}
document.addEventListener("submit",e=>{if(e.target.id!=="wedEdit")return;e.preventDefault();const L=wedList(),n=$("#weName").value.trim();if(!L)return;
  if(!n){toast("Ge listan ett namn");$("#weName").focus();return}
  const ny=$("#weDate").value;if(ny&&ny<isoDay()&&ny!==(L.date||"")){toast("Välj ett datum som inte har varit");$("#weDate").focus();return}
  L.name=n.slice(0,40);L.date=ny;e.target.parentNode.open=false;$$("input",e.target).forEach(x=>x.defaultValue=x.value);save();toast("Listan är uppdaterad")});
document.addEventListener("submit",e=>{if(e.target.id!=="wedNew")return;e.preventDefault();
  const n=$("#wedNames").value.trim(),d=$("#wedDate").value;
  if(!n){toast("Skriv era namn");$("#wedNames").focus();return}
  if(d&&d<isoDay()){toast("Välj ett datum som inte har varit");$("#wedDate").focus();return}
  S.lists.push({id:"l"+Date.now(),name:("Bröllop "+n).slice(0,40),type:"brollop",date:d||"",items:[]});save();
  track("tool_use",{tool:"brollopslistan"});toast("Bröllopslistan är skapad");
  requestAnimationFrame(()=>{const h=$("#wed h2");if(h){h.tabIndex=-1;h.focus({preventScroll:true})}})});
document.addEventListener("click",e=>{
  const w=e.target.closest("[data-wed]");if(w){const L=wedList();if(!L)return;const id=w.dataset.wed;
    if(L.items.includes(id)){L.items=L.items.filter(x=>x!==id);if(L.n)delete L.n[id];toast(byId[id].name+" är borttaget från listan")}else{L.items.push(id);toast(byId[id].name+" ligger på listan")}save();return}
  const ws=e.target.closest("[data-wedset]");if(ws){const L=wedList(),x=SETS[+ws.dataset.wedset];if(!L||!x)return;
    const add=x.it.map(i=>i[0]).filter(id=>byId[id]&&!L.items.includes(id));L.items.push(...add);save();
    toast(add.length?add.length+" glas från "+qn(x.name)+" ligger på listan":"Allt i setet finns redan på listan")}
});
/* Antalet på ett glas i en lista: plus och minus, med glasen uträknade */
function lSteg(L,p){const n=lAnt(L,p.id);return `<div class="wed-q"><span class="qty"><button type="button" data-lan="${esc(L.id)}~${p.id}~-1" aria-label="Minska antalet ${esc(p.name)}"${n<2?" disabled":""}>−</button><output>${n}</output><button type="button" data-lan="${esc(L.id)}~${p.id}~1" aria-label="Öka antalet ${esc(p.name)}"${n>=lTak(L)?" disabled":""}>+</button></span><small>${p.pack>1?`<span>${n*p.pack} glas</span> · `:""}<span>${kr(n*p.price)}</span></small></div>`}
document.addEventListener("click",e=>{const b=e.target.closest("[data-lan]");if(!b)return;const [lid,pid,d]=b.dataset.lan.split("~"),L=S.lists.find(l=>l.id===lid);if(!L||!byId[pid])return;
  L.n={...L.n,[pid]:Math.max(1,Math.min(lTak(L),lAnt(L,pid)+ +d))};save()});
document.addEventListener("change",e=>{if(e.target.id!=="wedG")return;const L=wedList(),g=Math.round(+e.target.value);if(!L)return;
  if(!(g>=1&&g<=200)){toast("Skriv ett antal mellan 1 och 200");e.target.value=L.g||"";return}
  L.g=g;delete L.n;e.target.defaultValue=String(g);save();toast(`Antalet är uträknat för ${g} personer`)});
viewHooks.brollop=renderWed;
onState(()=>{if(curView==="brollop")renderWed()});
