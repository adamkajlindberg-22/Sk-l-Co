
/* ---------- Öppna produkt via adress ---------- */
let opener=""; // glaset som trycktes på, så att fokus hittar tillbaka även efter ett tryck på bilden
function showProduct(id){
  if(modal.classList.contains("open")&&modal.dataset.kind==="product"){history.replaceState(null,"",urlFor("p-"+id));openProduct(id)}
  else{opener=id;openedByUs=true;underHref=location.href;history.pushState(null,"",urlFor("p-"+id));route()}
}
document.addEventListener("click",e=>{const o=e.target.closest("[data-open]");if(!o||e.target.closest("[data-add],.cmp,[data-fav]"))return;
  if((e.metaKey||e.ctrlKey||e.shiftKey)&&e.target.closest("a[href]"))return; // ny flik eller nytt fönster
  e.preventDefault();showProduct(o.dataset.open)});

/* ---------- Glasguiden: flera drycker, stilar och krav. Ett glas per dryck. ---------- */
const FQ=[
 {k:"drinks",multi:true,max:5,need:true,q:"Vad vill du dricka ur glasen?",hint:"Välj en eller flera. Vi sätter ihop ett glas för varje.",o:[["rott","Rött vin"],["vitt","Vitt vin"],["champagne","Bubbel"],["whisky","Whisky"],["cocktail","Cocktail"],["ol","Öl"],["vatten","Vatten"],["kaffe","Kaffe"],["te","Te"],["dessert","Dessert"]]},
 {k:"occ",multi:true,q:"När ska glasen användas?",hint:"Välj allt som stämmer.",o:[["vardag","Vardag"],["frukost","Frukost"],["middag","Middagsbjudning"],["fest","Fest"],["hemmabar","Hemmabar"],["present","Som present"]]},
 {k:"styles",multi:true,max:3,q:"Vilka stilar dras du till?",hint:"Välj upp till tre. Har du swipeat använder vi din stil om du hoppar över.",o:Object.entries(STYLEN)},
 {k:"must",multi:true,q:"Vad är viktigt för dig?",hint:"Det du väljer här räknas som krav.",o:[["diskmaskin","Tål diskmaskin"],["munblast","Tunt och munblåst"],["kristall","Kristall"],["stapelbart","Stapelbart"],["fargat","Färgat glas"],["klart","Klart glas"]]},
 {k:"budget",q:"Vad får ett glas kosta?",o:[["150","Upp till 150 kr"],["300","150 till 300 kr"],["9999","Över 300 kr"],["0","Spelar ingen roll"]]},
 {k:"count",q:"Hur många glas av varje?",o:[["2","2"],["4","4"],["6","6"],["8","8"],["12","12"]]}
];
/* Drycken väljs på glaset den hör hemma i */
const FGL={rott:["rott",.4,"#8a2435"],vitt:["vitt",.42,"#d2b362"],champagne:["flojt",.75,"#dcbc6c"],whisky:["whisky",.25,"#b8722a"],cocktail:["cocktail",.7,"#cfcbaa"],ol:["ol",.8,"#d6943a"],vatten:["tumbler",.65,"#8fb0bd"],kaffe:["dubbel",.8,"#5b3521"],te:["te",.75,"#b9672a"],dessert:["dessert",.7,"#b64a56"]};
/* Formen i ord, när glaset har den form som drycken mår bäst av */
const SHAPEW={rott:"bred bourgognekupa",vitt:"tulpanform",champagne:"flöjt",whisky:"tulpanform",cocktail:"litet glas på fot",vatten:"tumbler",kaffe:"dubbla väggar",te:"kopp i glas",ol:"tulpanform",dessert:"skål på fot"};
const DRINKSHAPE={rott:["rott","Bourgogne"],vin:["rott","Bourgogne"],vitt:["vitt","Tulpan"],champagne:["flojt","Flöjt eller coupe"],whisky:["whisky","Provglas"],cocktail:["cocktail","Nick & Nora"],vatten:["tumbler","Tumbler"],kaffe:["dubbel","Dubbelväggat"],te:["te","Glaskopp"],ol:["ol","Tulpan för öl"],dessert:["dessert","Dessertskål"]};
const FLAB=(k,v)=>(FQ.find(q=>q.k===k).o.find(o=>o[0]===v)||[])[1];
let fs=0; const fa={drinks:[],occ:[],styles:[],must:[]}; let fSwap={};
$("#dots").innerHTML=FQ.map(()=>"<i></i>").join("");
function drawShape(key,label){
  const l=$("#gLine"),f=$("#gFill"),fl=FILL[key];
  l.setAttribute("d",SH[key]);f.setAttribute("d",fl?fl[0]:"");
  // Enfärgad fyllning: url(#id) i SVG kan peka fel i Safari när sidan har <base>
  f.setAttribute("fill",fl?fl[1]:"#9a2a3a");
  l.classList.remove("draw");f.classList.remove("on");void l.getBoundingClientRect();l.classList.add("draw");requestAnimationFrame(()=>f.classList.add("on"));
  $("#gLabel").textContent=label||"";
}
function finderSummary(f){if(!f)return"";const ds=(f.drinks||[f.drink]).filter(Boolean).map(d=>FLAB("drinks",d)||DRINKN[d]||d);
  return [ds.join(", "),f.count?f.count+" av varje":"",(f.styles||[]).map(s=>STYLEN[s]).join(", ").toLowerCase()].filter(Boolean).join(" · ")}
/* Poäng för ett glas och en dryck. Krav som inte uppfylls räknas som miss. */
function scoreFor(p,d){
  const prim=p.cat===d||((d==="rott"||d==="vitt")&&p.cat==="vin"&&p.drinks.includes(d));
  if(!prim&&!p.drinks.includes(d))return null;
  const w=[];let s=prim?50:34,max=50;
  w.push((prim?"Gjort för ":"Fungerar också till ")+FLAB("drinks",d).toLowerCase());if(prim&&p.shape===DRINKSHAPE[d][0])w.push(SHAPEW[d]);
  if(fa.occ.length){max+=14;const hit=fa.occ.filter(o=>p.occ.includes(o));s+=Math.min(14,hit.length*8);if(hit.length)w.push("passar "+hit.map(o=>FLAB("occ",o).toLowerCase()).join(" och "))}
  const pw=(S.profile&&S.profile.w)||{};
  if(fa.styles.length){max+=20;const hit=fa.styles.filter(x=>p.style.includes(x));s+=Math.min(20,hit.length*10);if(hit.length)w.push(hit.map(x=>STYLEA[x]||STYLEN[x].toLowerCase()).join(" och ")+" stil")}
  else if(S.profile){max+=12;const b=p.style.reduce((n,x)=>n+Math.max(0,pw["s:"+x]||0),0);s+=Math.min(12,b*4);if(b>.5)w.push("passar din stil "+S.profile.name)}
  let miss=0;
  fa.must.forEach(m=>{max+=6;const ok=m==="klart"?!p.props.includes("fargat"):p.props.includes(m);if(ok){s+=6;w.push(FLAB("must",m).toLowerCase())}else miss++});
  const b=+fa.budget||0,pg=per(p),lo=b===9999?300:0;
  if(b){max+=12;if(pg<=b&&pg>lo){s+=12;w.push(kr(pg)+" per glas, inom budget")}else if(pg<=b)s+=8;else if(pg<=b*1.25){s+=2;w.push(kr(pg)+" per glas, lite över din budget")}else{/* Ju längre över budgeten, desto längre ner: det som kallas närmast ska vara det */s-=10+Math.min(40,(pg/b-1)*30);miss++;w.push(kr(pg)+" per glas, över din budget")}}
  return {p,s,pct:Math.max(40,Math.min(99,Math.round(s/max*100))),miss,why:w.join(", ").replace(/^./,c=>c.toUpperCase())+"."};
}
function finderSet(){
  const used=new Set();
  return fa.drinks.map(d=>{
    const all=P.filter(p=>p.cat!=="karaff").map(p=>scoreFor(p,d)).filter(Boolean).sort((a,b)=>!inStock(a.p)-!inStock(b.p)||a.miss-b.miss||b.s-a.s);
    if(!all.length)return {d,all:[]};
    let i=all.findIndex(r=>!used.has(r.p.id)&&r.miss===all[0].miss&&r.s>=all[0].s-8);if(i<0)i=all.findIndex(r=>!used.has(r.p.id)&&r.miss===all[0].miss);if(i<0)i=0;
    const ordered=[all[i],...all.filter((_,k)=>k!==i)];
    const sw=fSwap[d],pick=typeof sw==="string"?ordered.find(r=>r.p.id===sw)||ordered[0]:ordered[(sw||0)%ordered.length];used.add(pick.p.id);
    return {d,all:ordered,pick};
  });
}
let finderRes=[],fEdit=false,fDone=false,fOld=null;
/* fOpen: drycken vars andra glas visas. fShared: någon annans svar, öppnade med en länk. De sparas inte som mina */
let fOpen="",fShared=false,useHave=true;
/* Valen i verktygen (bordet, presenten, gästerna i seten, antalet drinkar) ligger kvar i fliken om sidan laddas om */
const VALK="skal-val";let VAL={};try{const v=JSON.parse(sessionStorage.getItem(VALK)||"{}");if(isObj(v))VAL=v}catch(e){}
const valSpar=(k,v)=>{VAL[k]=v;try{sessionStorage.setItem(VALK,JSON.stringify(VAL))}catch(e){}};
/* Halvfärdiga svar ligger kvar om sidan laddas om, och bakåtknappen går till förra frågan. Delade förslag ligger också kvar, som delade */
function fKeep(){try{fShared?sessionStorage.setItem("skal-guide",JSON.stringify({fa,fs,delad:1,swap:fSwap})):fs<FQ.length&&!fEdit&&(fs||fa.drinks.length)?sessionStorage.setItem("skal-guide",JSON.stringify({fa,fs})):fs>=FQ.length&&sessionStorage.removeItem("skal-guide")}catch(e){}}
const fPush=()=>{if(curView==="glasguiden"&&!fEdit)try{history.pushState({g:fs},"",location.href)}catch(e){}};
function finderBack(){
  if(fEdit){fCancel();renderFinder();return true}
  const g=history.state&&history.state.g;if(fs===0&&g==null)return false;
  const miss=FQ.findIndex(q=>q.need?!fa[q.k].length:!q.multi&&fa[q.k]==null);
  fs=Math.min(g||0,miss<0?FQ.length:miss);popNav=false;renderFinder();return true}
function fCancel(){if(fOld)fa[fOld[0]]=fOld[1];fOld=null;fs=FQ.length;fEdit=false}
/* Behåll tangentbordsfokus när en yta ritas om */
function refocus(root,fn){const a=document.activeElement,inside=!!(a&&root&&root.contains(a));let sel="";
  if(inside){if(a.id)sel="#"+CSS.escape(a.id);else sel=[...a.attributes].filter(x=>x.name.startsWith("data-")).map(x=>`[${x.name}="${CSS.escape(x.value)}"]`).join("")}
  fn();
  if(inside&&!root.contains(document.activeElement)){const n=(sel&&root.querySelector(sel))||root.querySelector("h2,h3,button,a");if(n){if(!n.matches("button,a,input,select,[tabindex]"))n.tabIndex=-1;n.focus({preventScroll:true})}}}
/* Ritar om en yta med formulär: det man har skrivit, öppna rader och markören ligger kvar */
function keepForm(root,fn){
  if(!root)return fn();
  const a=document.activeElement,sel=root.contains(a)&&/^(text|search|)$/.test(a.type||"-")&&a.selectionStart!=null?[a.selectionStart,a.selectionEnd]:null;
  const F=$$("input[id],textarea[id],select[id]",root).filter(x=>x.tagName==="SELECT"?x.selectedIndex>0:x.value!==x.defaultValue).map(x=>[x.id,x.value]);
  const open=$$("details[open]>summary",root).map(x=>x.textContent);
  refocus(root,fn);
  F.forEach(([id,v])=>{const x=document.getElementById(id);if(x&&root.contains(x))x.value=v});
  $$("details>summary",root).forEach(x=>{if(open.includes(x.textContent))x.parentNode.open=true});
  const b=document.activeElement;if(sel&&root.contains(b)&&b.setSelectionRange)try{b.setSelectionRange(...sel)}catch(e){}
}
function renderFinder(quiet){refocus($("#fq"),()=>drawFinder(quiet))}
function drawFinder(quiet){
  fKeep();
  $$("#dots i").forEach((d,i)=>d.classList.toggle("on",i<=fs));
  if(fs<FQ.length){
    const q=FQ[fs],val=fa[q.k];
    const on=o=>q.multi?val.includes(o):val===o;
    /* Drycker, stilar och krav som inget glas i sortimentet klarar visas inte */
    const has=v=>on(v)||P.some(p=>p.cat!=="karaff"&&(q.k==="drinks"?p.cat===v||p.drinks.includes(v):q.k==="styles"?p.style.includes(v):q.k==="must"?(v==="klart"?!p.props.includes("fargat"):p.props.includes(v)):true));
    $("#fq").innerHTML=`<div class="fq"><span class="mono">Fråga ${fs+1} av ${FQ.length}</span><h2 class="fq-h" style="margin-top:8px">${q.q}</h2>${q.hint?`<p class="note" style="margin:-8px 0 16px">${q.hint}</p>`:""}<div class="${q.k==="drinks"?"gv-g g5":"chips"}" ${q.multi?`role="group" aria-label="${esc(q.q)}"`:""}>${q.o.filter(o=>has(o[0])).map(o=>q.k==="drinks"?`<button type="button" data-fa="${o[0]}" aria-pressed="${on(o[0])}">${glasF(...FGL[o[0]])}<span>${o[1]}</span></button>`:`<button class="chip${q.multi?" multi":""}" data-fa="${o[0]}" aria-pressed="${on(o[0])}">${o[1]}</button>`).join("")}</div>
    <div class="fnav">${fEdit?'<button class="btn btn-ghost" id="fBack">Tillbaka till förslagen</button>':fs?'<button class="btn btn-ghost" id="fBack">Tillbaka</button>':""}${q.multi?`${q.need||fEdit?"":`<button class="btn btn-ghost" id="fSkip">${val.length?"Rensa och hoppa över":"Hoppa över"}</button>`}<button class="btn btn-ink" id="fNext" ${q.need&&!val.length?"disabled":""}>${fEdit?"Visa förslagen":"Nästa"}${val.length?" ("+val.length+")":""}</button>`:""}</div></div>`;
    return;
  }
  fEdit=false;
  const set=finderSet(),n=+fa.count;
  /* Samma glas för två drycker blir en rad, så att antal och summa stämmer */
  const rows=[];set.forEach(r=>{const o=r.pick&&rows.find(x=>x.pick&&x.pick.p.id===r.pick.p.id);if(o)o.ds.push(r.d);else rows.push({...r,ds:[r.d]})});
  finderRes=rows.filter(r=>r.pick).map(r=>r.pick);
  /* Glasen man redan har räknas bort */
  finderRes.forEach(r=>{r.have=haveN(r.p.id);r.packs=Math.ceil(Math.max(0,n-(useHave?r.have:0))/r.p.pack)});
  if(!quiet&&!fShared){S.finder={drinks:[...fa.drinks],drink:fa.drinks[0]==="rott"||fa.drinks[0]==="vitt"?"vin":fa.drinks[0],occ:fa.occ[0]||"",occs:[...fa.occ],style:fa.styles[0]||"",styles:[...fa.styles],must:[...fa.must],budget:fa.budget,count:fa.count,picks:finderRes.map(r=>r.p.id),swap:{...fSwap},ts:Date.now()};save(true)}
  if(fDone){fDone=false;track("tool_complete",{tool:"glasguiden",results:finderRes.length})}
  const buyable=finderRes.filter(r=>inStock(r.p)&&r.packs),total=buyable.reduce((t,r)=>t+r.packs*r.p.price,0),glasN=buyable.reduce((t,r)=>t+r.packs*r.p.pack,0),side=sideBySide(rows.filter(r=>r.pick).map(r=>({p:r.pick.p,d:r.d})));
  $("#gSide").innerHTML=side?`<span class="mono">Sida vid sida</span>${side}<p class="note">I rätt skala mot varandra.</p>`:"";
  const NUMW=["","Ett","Två","Tre","Fyra","Fem"],dName=d=>FLAB("drinks",d).toLowerCase(),andL=L=>L.length>1?L.slice(0,-1).join(", ")+" och "+L[L.length-1]:L[0];
  const editChip=(k,i)=>{const q=FQ[i],v=fa[k];const t=q.multi?(v.length?v.map(x=>FLAB(k,x)).join(", "):"Inget valt"):FLAB(k,v);return `<button class="fsum-chip" data-fedit="${i}"><small>${esc(q.q.replace(/\?$/,""))}</small>${esc(t)}</button>`};
  const nd=set.length;
  $("#fq").innerHTML=`<div class="fq fres-wrap">${fShared?`<p class="fshared">Förslagen är delade med dig. Ändra ett svar så blir de dina.</p>`:""}<span class="mono">${fShared?"Delade förslag":"Dina förslag"}</span><h2 class="fq-h" style="margin-top:8px">${nd===1?"Ditt glas för "+esc(dName(set[0].d))+".":rows.length<nd?NUMW[rows.length]+" glas för "+NUMW[nd].toLowerCase()+" drycker.":NUMW[nd]+" glas, ett för varje dryck."}</h2>
  <div class="fres">${rows.map(r=>{if(!r.pick)return `<div class="pick none"><div><span class="mono">${esc(FLAB("drinks",r.d))}</span><p>Vi har inget sådant glas i sortimentet just nu.</p></div></div>`;
    const p=r.pick.p,packs=r.pick.packs,has=r.pick.have;
    return `<article class="pick"><img src="${img(p,true)}" data-pimg="${p.id}" alt="" data-open="${p.id}" style="cursor:pointer"><div><span class="mono">${r.ds.map(d=>`<span>${esc(FLAB("drinks",d))}</span>`).join(" + ")}<em class="match">${r.pick.pct} % match</em></span><b>${plink(p)}</b><p>${esc(r.pick.why)}</p>${r.ds.length>1&&r.ds.some(d=>fSwap[d])?`<p class="note">${r.ds.length>2?"Samma glas till alla.":"Samma glas till båda."}</p>`:r.ds.length>1?`<p class="note">Inget annat glas uppfyller dina krav för ${esc(andL(r.ds.slice(1).map(dName)))}, så det här får göra ${r.ds.length>2?"alla":"båda"}.</p>`:""}${r.pick.miss?`<p class="fmiss">Uppfyller inte alla dina krav. Det här är närmast.</p>`:""}${has?`<p class="fhave">Du har redan ${has} hemma.</p>`:""}<p>${packs?`${packs} × ${packTxt(p)} = ${kr(packs*p.price)}`:"Det räcker, så du behöver inte köpa fler."}</p>
      <div class="pick-acts">${r.ds.some(d=>set.find(x=>x.d===d).all.length>1)?r.ds.filter(d=>set.find(x=>x.d===d).all.length>1).map(d=>`<button class="small-btn" data-fswap="${d}" aria-expanded="${fOpen===d}">${r.ds.length>1?"Annat för "+esc(dName(d)):"Byt glas ("+(r.all.length-1)+")"}</button>`).join(""):""}<label class="note" style="display:inline-flex;gap:6px;align-items:center;margin:0;cursor:pointer"><input type="checkbox" data-cmp="${p.id}" ${cmpSet.has(p.id)?"checked":""}> Jämför</label></div></div>${packs?`<button class="round" data-add="${p.id}" data-qty="${packs}" aria-label="Lägg ${esc(p.name)} i varukorgen">+</button>`:`<span class="round fok" aria-hidden="true">✓</span>`}${r.ds.includes(fOpen)?altStrip(set.find(x=>x.d===fOpen)):""}</article>`}).join("")}</div>
  ${finderRes.some(r=>!inStock(r.p))?`<p class="note">${qn(finderRes.filter(r=>!inStock(r.p)).map(r=>esc(r.p.name)).join(" och "))} är slut just nu och räknas inte med.</p>`:""}${buyable.length?`<div class="ftotal"><span>Hela setet, ${glasN} glas</span><b>${kr(total)}</b></div>`:finderRes.length&&finderRes.every(r=>!r.packs)?`<div class="ftotal"><span>Du har redan alla glas du behöver.</span></div>`:""}${finderRes.some(r=>r.have)?`<label class="note fhave-t"><input type="checkbox" id="fHave"${useHave?" checked":""}> Räkna bort glasen jag redan har</label>`:""}
  <div class="fnav"><button class="btn btn-ghost" id="fRestart">Börja om</button>${finderRes.length?'<button class="btn btn-ghost" id="fShare">Dela</button><button class="btn btn-ghost" id="fSave">Spara</button>':""}${buyable.length?'<button class="btn btn-primary" id="fAll">Lägg hela setet i varukorgen</button>':""}</div>
  <div class="fside-m">${side}</div>
  <div class="fadj"><h3 class="mono">Ändra dina svar</h3>
  <div class="fquick" role="group" aria-label="Justera förslagen"><span class="note">Justera:</span>${[["billigare","Billigare"],["lyx","Mer lyx"],["disk","Bara diskmaskin"],["farg","Med färg"]].map(([k,t])=>`<button class="chip" data-fquick="${k}" aria-pressed="${k==="disk"?fa.must.includes("diskmaskin"):k==="farg"?fa.must.includes("fargat"):k==="lyx"?fa.styles.includes("lyx"):fa.budget==="150"}">${t}</button>`).join("")}</div>
  <div class="fsum">${FQ.map((q,i)=>editChip(q.k,i)).join("")}</div></div></div>`;
}
/* Alla glas som går till drycken, som små kort att välja bland */
const altStrip=r=>`<div class="falt" role="group" aria-label="Välj glas för ${esc(FLAB("drinks",r.d).toLowerCase())}">${r.all.slice(0,8).map(x=>`<button type="button" data-fpick="${r.d}~${x.p.id}" aria-pressed="${x===r.pick}"><img src="${img(x.p,true)}" data-pimg="${x.p.id}" alt=""><span>${esc(x.p.name)}</span><small><span>${kr(per(x.p))} per glas</span>${x.miss?" <span>Uppfyller inte alla krav</span>":""}${inStock(x.p)?"":" <span>Slut just nu</span>"}</small></button>`).join("")}</div>`;
const fNow=()=>({drinks:fa.drinks,count:fa.count,styles:fa.styles});
$("#fq").addEventListener("change",e=>{if(e.target.id==="fHave"){useHave=e.target.checked;renderFinder(true)}});
/* Visa senaste förslagen direkt om de finns sparade */
if(S.finder&&(S.finder.drinks||[]).length&&S.finder.count){fa.drinks=[...S.finder.drinks];fa.occ=[...(S.finder.occs||(S.finder.occ?[S.finder.occ]:[]))];fSwap={...(S.finder.swap||{})};fa.styles=[...(S.finder.styles||[])];fa.must=[...(S.finder.must||[])];fa.budget=S.finder.budget;fa.count=S.finder.count;fs=FQ.length}
try{const g=JSON.parse(sessionStorage.getItem("skal-guide")||"null");if(isObj(g)&&isObj(g.fa)&&Array.isArray(g.fa.drinks)&&FQ[g.fs]){for(const q of FQ){const ok=v=>q.o.some(o=>o[0]===v),v=g.fa[q.k];if(q.multi?Array.isArray(v):ok(v))fa[q.k]=q.multi?v.filter(ok):v}fs=fa.drinks.length?g.fs:0}
  else if(isObj(g)&&g.delad&&isObj(g.fa)){const ok=(k,v)=>FQ.find(q=>q.k===k).o.some(o=>o[0]===v),d=arrOf(g.fa.drinks).filter(v=>ok("drinks",v));
    if(d.length&&ok("count",g.fa.count)&&ok("budget",g.fa.budget)){Object.assign(fa,{drinks:d,occ:arrOf(g.fa.occ).filter(v=>ok("occ",v)),styles:arrOf(g.fa.styles).filter(v=>ok("styles",v)),must:arrOf(g.fa.must).filter(v=>ok("must",v)),budget:g.fa.budget,count:g.fa.count});
      fSwap={};d.forEach(x=>{const id=isObj(g.swap)&&g.swap[x];if(byId[id])fSwap[x]=id});fs=FQ.length;fShared=true}}}catch(e){}
$("#fq").addEventListener("click",e=>{
  /* Glasen man har bytt till ligger kvar när bara antalet ändras, när svaret blev samma och för de drycker som är kvar */
  const step=()=>{const k=FQ[fs].k;if(!fEdit||k!=="count"&&k!=="drinks"&&!(fOld&&JSON.stringify(fOld[1])===JSON.stringify(fa[k])))fSwap={};else Object.keys(fSwap).forEach(d=>{if(!fa.drinks.includes(d))delete fSwap[d]});
    if(fEdit)fs=FQ.length;else{fs++;if(fs===FQ.length)fDone=true;fPush()}fOld=null;renderFinder()};
  const a=e.target.closest("[data-fa]");
  if(a){const q=FQ[fs],v=a.dataset.fa;
    const next=step;
    if(q.multi){const L=fa[q.k],i=L.indexOf(v);if(i>=0)L.splice(i,1);else{if(q.max&&L.length>=q.max){toast("Välj högst "+q.max);return}L.push(v);
        if(q.k==="must"&&(v==="fargat"||v==="klart")){const o=L.indexOf(v==="fargat"?"klart":"fargat");if(o>=0)L.splice(o,1)}}
      if(q.k==="drinks"&&L.length){const d=L[L.length-1];drawShape(...DRINKSHAPE[d]);glass3d(d)}renderFinder();return}
    fa[q.k]=v;next();return}
  if(e.target.closest("#fNext")){step();return}
  if(e.target.closest("#fSkip")){fa[FQ[fs].k]=[];step();return}
  if(e.target.closest("#fBack")){if(fEdit)fCancel();else if(history.state&&history.state.g===fs){history.back();return}else fs--;renderFinder();return}
  const ed=e.target.closest("[data-fedit]");if(ed||e.target.closest("[data-fpick],[data-fquick],#fRestart"))fShared=false;
  if(ed){fOpen="";fs=+ed.dataset.fedit;fEdit=true;const k=FQ[fs].k;fOld=[k,Array.isArray(fa[k])?[...fa[k]]:fa[k]];renderFinder();return}
  const sw=e.target.closest("[data-fswap]");if(sw){fOpen=fOpen===sw.dataset.fswap?"":sw.dataset.fswap;renderFinder(true);return}
  const fp=e.target.closest("[data-fpick]");if(fp){const [d,id]=fp.dataset.fpick.split("~");
    /* Glasen de andra dryckerna har ligger kvar, även om bytet frigör ett glas */
    finderSet().forEach(r=>{if(r.pick)fSwap[r.d]=r.pick.p.id});fSwap[d]=id;fOpen="";renderFinder();const b=$(`#fq [data-fswap="${d}"]`);if(b)b.focus({preventScroll:true});return}
  const qk=e.target.closest("[data-fquick]");if(qk){const k=qk.dataset.fquick,tog=(L,v)=>{const i=L.indexOf(v);i>=0?L.splice(i,1):L.push(v)};
    /* Billigare ska ge billigare glas, inte bara en lägre nivå: nivån sänks tills något glas blir billigare, annars väljs det billigaste till varje dryck */
    if(k==="billigare"){const sum=()=>finderSet().reduce((n,r)=>n+(r.pick?per(r.pick.p):0),0),s0=sum(),b0=fa.budget,w0=fSwap;fSwap={};
      const N=b0==="150"?[]:b0==="300"?["150"]:["300","150"];let ok=N.some(b=>{fa.budget=b;return sum()<s0});
      if(!ok){finderSet().forEach(r=>{const x=r.pick&&r.all.filter(y=>inStock(y.p)&&(y.p.cat===r.pick.p.cat||y.miss<=r.pick.miss)).sort((a,b)=>per(a.p)-per(b.p))[0];if(x&&per(x.p)<per(r.pick.p))fSwap[r.d]=x.p.id});ok=sum()<s0}
      if(!ok){fa.budget=b0;fSwap=w0;toast("Det finns inga billigare glas till dina drycker");return}
      fOpen="";renderFinder();return}
    if(k==="lyx"){if(!fa.styles.includes("lyx")&&fa.styles.length>=3)fa.styles.pop();tog(fa.styles,"lyx")}if(k==="disk")tog(fa.must,"diskmaskin");
    if(k==="farg"){tog(fa.must,"fargat");fa.must=fa.must.filter(m=>m!=="klart")}
    fSwap={};fOpen="";renderFinder();return}
  if(e.target.closest("#fRestart")){if(history.state&&history.state.g!=null)history.replaceState({g:0},"",location.href);fs=0;fEdit=false;fa.drinks=[];fa.occ=[];fa.styles=[];fa.must=[];delete fa.budget;delete fa.count;fSwap={};fOpen="";renderFinder();return}
  if(e.target.closest("#fSave")){saveOnce({type:"guide",title:"Glasguiden: "+finderSummary(fNow()),data:{ids:finderRes.map(r=>r.p.id),count:+fa.count}},"Sparat i Mitt glasskåp");return}
  if(e.target.closest("#fShare")){shareOut("Glas från SKÅL & CO",`Glas från SKÅL & CO\n${finderSummary(fNow())}\n`+finderRes.map(r=>`${r.p.name}, ${kr(per(r.p))} per glas`).join("\n"),guideUrl(),"Kopierat. Länken öppnar samma förslag.");return}
  if(e.target.closest("#fAll")){const out=finderRes.filter(r=>!inStock(r.p));finderRes.filter(r=>inStock(r.p)&&r.packs).forEach(r=>addCart(r.p.id,r.packs,true));toastKorg(out.length?`Setet ligger i varukorgen, utom ${qn(out.map(r=>r.p.name).join(" och "))} som är slut just nu`:"Hela setet ligger i varukorgen")}
});

/* Spara i Mitt glasskåp utan dubbletter: samma sak igen flyttas bara överst */
function saveOnce(o,msg){const k=JSON.stringify(o.data),i=S.saved.findIndex(x=>x.type===o.type&&x.title===o.title&&JSON.stringify(x.data)===k);
  if(i>=0){S.saved.unshift(S.saved.splice(i,1)[0]);save();toast("Finns redan i Mitt glasskåp");return false}
  S.saved.unshift({...o,ts:Date.now()});save();nudgeLogin("sparat");toast(msg);return true}

/* ---------- Glas-swipe ---------- */
const MOOD=[
 {mood:"m-middag",title:"Långa middagar",sub:"Levande ljus och kristall",t:{"s:klassisk":1,"s:lyx":.6,"d:vin":1}},
 {mood:"m-norr",title:"Ren nordisk form",sub:"Enkla linjer, klart glas",t:{"s:skandinavisk":1,"s:modern":.8,"c:klar":.6}},
 {mood:"m-bar",title:"Hemmabaren",sub:"Whisky och mörkt trä",t:{"d:whisky":1,"d:cocktail":.6,"t:high":.5}},
 {mood:"m-morgon",title:"Lugna morgnar",sub:"Kaffe i solen",t:{"d:kaffe":1,"s:skandinavisk":.5,"t:low":.5}},
 {mood:"m-present",title:"Presenten som imponerar",sub:"Silkespapper och tung ask",t:{"s:lyx":1,"t:high":1}},
 {mood:"m-1920",title:"1920-talets fest",sub:"Champagneskål och jazz",t:{"s:vintage":1,"d:champagne":1}}
];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
/* Varje runda blandas: tio glas ur sortimentet och de sex stämningsbilderna, varannan gång */
const SWDECK=[];
function buildDeck(){SWDECK.length=0;const ps=shuffle(P.filter(p=>p.cat!=="karaff")).slice(0,10),ms=shuffle(MOOD);ps.forEach((p,i)=>{SWDECK.push({p});if(ms[i])SWDECK.push(ms[i])})}
buildDeck();
/* Det här eller det där: upp till sju par, två glas med olika stil eller form i varje */
let swRoundK="stil",DUEL=[];
function buildDuel(){const ps=shuffle(P.filter(p=>p.cat!=="karaff"));DUEL=[];
  while(ps.length>1&&DUEL.length<7){const a=ps.shift();let k=ps.findIndex(b=>b.style[0]!==a.style[0]||b.shape!==a.shape);if(k<0)k=0;DUEL.push([a,ps.splice(k,1)[0]])}}
let swI=0,swW={},swLog=[];
const swLen=()=>swRoundK==="duell"?DUEL.length:SWDECK.length;
swResume();
const buzz=()=>{if(!reduce&&navigator.vibrate&&matchMedia("(pointer:coarse)").matches)try{navigator.vibrate(8)}catch(e){}};
/* Baksidan av ett kort: bara det som står i produktdatan */
function swBack(p){return `<div class="sback" aria-hidden="true"><span class="mono">Om glaset</span><b>${esc(p.name)}</b>${p.why?`<p>${esc(p.why)}</p>`:""}<dl><div><dt>Passar till</dt><dd>${esc(listJoin(drinkList(p)))}</dd></div><div><dt>Mått</dt><dd>${cl(p.vol)} · ${cm(p.h)} hög</dd></div><div><dt>Diskmaskin</dt><dd>${esc(dishTxt(p))}</dd></div><div><dt>Pris</dt><dd>${kr(per(p))} per glas · ${p.pack} i förpackningen</dd></div></dl><small>Tryck igen för att vända tillbaka</small></div>`}
function swFlip(){const el=$('.scard[data-top="true"]');if(!el||!$(".sback",el))return;const on=el.classList.toggle("flip");$(".sback",el).setAttribute("aria-hidden",String(!on));
  const n=$("#swSay");if(n)n.textContent=on?$(".sback",el).innerText.replace(/Tryck igen.*$/,""):""}
const PROFNAME={skandinavisk:["Nordiskt ljus","enkel nordisk form"],klassisk:["Klassisk kristall","tidlös kristall"],modern:["Ren modern","moderna linjer"],fargstark:["Färgglad vardag","glas med färg"],vintage:["Vintagesalongen","vintage och 1920-tal"],lyx:["Kvällslyx","lyx och tyngd"],rustik:["Rustik värme","hantverk och struktur"]};
function tagsOf(c){if(c.t)return c.t;const p=c.p,t={};p.style.forEach(s=>t["s:"+s]=1);p.drinks.forEach(d=>t["d:"+d]=.8);t["t:"+tier(p)]=.7;t[p.props.includes("fargat")?"c:farg":"c:klar"]=.6;return t}
/* Rundan ligger kvar i fliken om sidan laddas om */
function swKeep(){try{if(!swI||swI>=swLen())sessionStorage.removeItem("skal-svep");
  else sessionStorage.setItem("skal-svep",JSON.stringify({r:swRoundK,d:swRoundK==="duell"?DUEL.map(x=>x.map(p=>p.id)):SWDECK.map(c=>c.p?c.p.id:c.mood),l:swLog,w:swW}))}catch(e){}}
function swResume(){try{const k=JSON.parse(sessionStorage.getItem("skal-svep")||"null");if(!isObj(k)||!Array.isArray(k.d)||!Array.isArray(k.l)||!isObj(k.w)||!k.l.length||k.l.length>=k.d.length||Object.values(k.w).some(x=>typeof x!=="number"))return;
  const D=k.r==="duell"?k.d.map(x=>x.map(id=>byId[id])):k.d.map(id=>byId[id]?{p:byId[id]}:MOOD.find(m=>m.mood===id));if(D.some(x=>!x||Array.isArray(x)&&(x.length!==2||x.some(p=>!p))))return;
  if(k.r==="duell"){swRoundK="duell";DUEL=D}else{SWDECK.length=0;SWDECK.push(...D)}swLog=k.l.filter(isObj);swW=k.w;swI=swLog.length}catch(e){}}
function renderDeck(){
  const grp=swMode==="group"&&G&&G.deck,D=grp?G.deck:SWDECK,i=grp?G.i:swI;if(!grp)swKeep();
  const deck=$("#deck");deck.classList.remove("fin","g-fin");
  $("#swRound").hidden=swMode==="group";$$("[data-swround]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.swround===swRoundK)));
  const duel=!grp&&swRoundK==="duell";deck.classList.toggle("duel-on",duel);$("#sbtns").hidden=duel;$$(".kbd-hint,.touch-hint").forEach(h=>h.classList.toggle("duel-hide",duel));
  $("#swWrap").classList.remove("done");$("#swNow").hidden=grp||swI<(duel?3:6)||swI>=swLen()||!hasStyle(swW);
  if(duel){renderDuel();return}$("#sprog").style.width=(i/Math.max(1,D.length)*100)+"%";
  if(i>=D.length){grp?gDone():finishSwipe();return}
  const show=D.slice(i,i+3).reverse();
  deck.innerHTML=show.map((c,k)=>{const top=k===show.length-1,depth=show.length-1-k;const src=c.p?img(c.p):"assets/"+c.mood+".webp";
    return `<div class="scard" data-top="${top}" style="transform:translateY(${depth*12}px) scale(${1-depth*.04});z-index:${k}" ${top?`tabindex="0" aria-label="${esc(c.p?c.p.name+". Tryck Enter för att vända kortet.":c.title)}"`:"aria-hidden=\"true\""}><img src="${src}" alt=""><span class="stamp yes">GILLAR</span><span class="stamp no">NEJ</span><span class="stamp save">${c.p?"SPARA":"GILLAR"}</span>${c.p&&top?`<span class="sflip" aria-hidden="true">Vänd</span>`:""}<div class="t"><b>${esc(c.p?c.p.name:c.title)}</b><span>${esc(c.p?c.p.mat+" · "+kr(per(c.p))+" per glas":c.sub)}</span></div>${c.p&&top?swBack(c.p):""}</div>`}).join("");
  const el=$('.scard[data-top="true"]',deck);if(el)bindDrag(el);
  /* En stämningsbild går inte att spara som favorit. Då vilar knappen, och uppåt räknas som gillar */
  const sv=$('#sbtns [data-sw="save"]');if(sv)sv.disabled=!D[i].p;
  const un=$('#sbtns [data-sw="undo"]');if(un)un.disabled=grp?i<=0:!swLog.length;
  grp?renderGroupPanel():renderProfile(false);
}
function bindDrag(el){
  let sx=0,sy=0,dx=0,dy=0,on=false,t0=0;
  const st=s=>$(".stamp."+s,el);
  el.addEventListener("pointerdown",e=>{on=true;t0=e.timeStamp;sx=e.clientX;sy=e.clientY;el.setPointerCapture(e.pointerId);el.style.transition="none"});
  el.addEventListener("pointermove",e=>{if(!on)return;dx=e.clientX-sx;dy=e.clientY-sy;el.style.transform=`translate(${dx}px,${dy}px) rotate(${dx/18}deg)`;st("yes").style.opacity=Math.max(0,dx/110);st("no").style.opacity=Math.max(0,-dx/110);st("save").style.opacity=Math.max(0,-dy/110)*(Math.abs(dx)<60?1:0)});
  /* Långt eller snabbt: ett litet snärt med tummen räcker (minst 36 px och 0,45 px per ms) */
  const end=e=>{if(!on)return;on=false;el.style.transition="";
    const ms=Math.max(1,e.timeStamp-t0),far=(d,o)=>e.type!=="pointercancel"&&(d>110||d>36&&d/ms>.45&&d>Math.abs(o)*1.2);
    if(far(dx,dy))swipe("yes");else if(far(-dx,dy))swipe("no");else if(far(-dy,dx))swipe("save");
    else{el.style.transform="";$$(".stamp",el).forEach(s=>s.style.opacity=0);if(Math.abs(dx)<6&&Math.abs(dy)<6)swFlip()}dx=dy=0};
  el.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")){e.preventDefault();swFlip()}});
  el.addEventListener("pointerup",end);el.addEventListener("pointercancel",end);
}
function flyCard(kind){const el=$('.scard[data-top="true"]');
  if(el){const x=kind==="yes"?600:kind==="no"?-600:0,y=kind==="save"?-700:40;el.style.transform=`translate(${x}px,${y}px) rotate(${x/20}deg)`;el.style.opacity=0;}}
const swK=kind=>kind==="yes"?1:kind==="save"?1.5:-.6;
let swBusy=false;
/* Ett svep i taget: nästa räknas först när kortet har flugit iväg */
function swNext(){swBusy=true;setTimeout(()=>{swBusy=false;renderDeck()},reduce?0:260)}
function swipe(kind){
  if(swBusy)return;
  if(swMode==="group"){if(G&&G.deck)gSwipe(kind);return}
  if(kind==="undo"){if(!swLog.length)return;const l=swLog.pop();swI--;const t=tagsOf(SWDECK[swI]);for(const key in t)swW[key]-=t[key]*swK(l.kind);
    if(l.fav){S.favs=S.favs.filter(x=>x!==l.id);save(true);refreshHearts()}renderDeck();return}
  const c=SWDECK[swI];if(!c)return;
  if(kind==="save"&&!c.p)kind="yes";
  flyCard(kind);buzz();
  const k=swK(kind),t=tagsOf(c);
  for(const key in t)swW[key]=(swW[key]||0)+t[key]*k;
  const fav=kind==="save"&&!!c.p&&!isFav(c.p.id);
  swLog.push({kind,id:c.p?c.p.id:c.mood,fav});
  if(fav){S.favs.unshift(c.p.id);save(true);refreshHearts()}
  swI++;swNext();
}
$("#sbtns").addEventListener("click",e=>{const b=e.target.closest("[data-sw]");if(b)swipe(b.dataset.sw)});
document.addEventListener("keydown",e=>{if(curView!=="upptack"||e.altKey||e.ctrlKey||e.metaKey||document.querySelector(".modal.open,.drawer.open,.search.open,.mmenu.open,.conc.open,.lb.open")||/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))return;
  if(swMode!=="group"&&swRoundK==="duell"){const m={ArrowLeft:"0",ArrowRight:"1",ArrowDown:"skip",Backspace:"undo"}[e.key];if(m){e.preventDefault();duelPick(m)}return}
  if(e.key==="ArrowRight"){e.preventDefault();swipe("yes")}else if(e.key==="ArrowLeft"){e.preventDefault();swipe("no")}else if(e.key==="ArrowUp"){e.preventDefault();swipe("save")}else if(e.key==="Backspace"){e.preventDefault();swipe("undo")}});
/* Duellen: välj det glas du helst ställer fram. Valet räknas som gillar, det andra lite som nej */
function renderDuel(){
  const deck=$("#deck");$("#sprog").style.width=(swI/Math.max(1,DUEL.length)*100)+"%";
  if(swI>=DUEL.length){finishSwipe();return}
  const pair=DUEL[swI];
  deck.innerHTML=`<p class="duel-q">Vilket ställer du helst fram?</p><div class="duel">${pair.map((p,k)=>`<button type="button" class="dcard" data-duel="${k}" aria-label="${esc(p.name)}, ${esc(p.mat)}, ${kr(per(p))} per glas"><img src="${img(p)}" alt=""><span class="dkey" aria-hidden="true">${k?"→":"←"}</span><span class="t"><b>${esc(p.name)}</b><span>${esc(p.mat)} · ${kr(per(p))} per glas</span></span></button>`).join(`<span class="dvs" aria-hidden="true">eller</span>`)}</div>
    <div class="duel-bar"><button type="button" class="small-btn" data-duel="undo" ${swLog.length?"":"disabled"}>Ångra</button><span class="mono">${swI+1} av ${DUEL.length}</span><button type="button" class="small-btn" data-duel="skip">Vet inte</button></div>`;
  renderProfile(false);
}
let duBusy=false;
function duelPick(m){
  if(duBusy)return;
  if(m==="undo"){if(!swLog.length)return;const l=swLog.pop();swI--;if(l.pair){const [a,b]=DUEL[swI],t=tagsOf({p:l.pick===a.id?a:b}),o=tagsOf({p:l.pick===a.id?b:a});for(const k in t)swW[k]-=t[k];for(const k in o)swW[k]+=o[k]*.4}renderDeck();return}
  const pair=DUEL[swI];if(!pair)return;
  if(m==="skip"){swLog.push({kind:"skip",id:"",pair:false});swI++;renderDeck();return}
  const win=pair[+m],lose=pair[1-m],t=tagsOf({p:win}),o=tagsOf({p:lose});
  for(const k in t)swW[k]=(swW[k]||0)+t[k];for(const k in o)swW[k]=(swW[k]||0)-o[k]*.4;
  swLog.push({kind:"yes",id:win.id,pick:win.id,pair:true});buzz();
  const el=$(`.dcard[data-duel="${m}"]`);if(el&&!reduce){el.classList.add("won");duBusy=true;setTimeout(()=>{duBusy=false;swI++;renderDeck()},320)}else{swI++;renderDeck()}
}
$("#deck").addEventListener("click",e=>{const b=e.target.closest("[data-duel]");if(b)duelPick(b.dataset.duel)});
/* Välj runda: Din stil (svep) eller Det här eller det där (duell). Varje start blandar om */
function swStart(k){swRoundK=k||swRoundK;swI=0;swW={};swLog=[];if(swRoundK==="duell")buildDuel();else buildDeck();track("tool_use",{tool:"glas-swipe",round:swRoundK});renderDeck()}
document.addEventListener("click",e=>{const b=e.target.closest("[data-swround]");if(!b)return;if(b.dataset.swround===swRoundK&&swI===0)return;swStart(b.dataset.swround)});
const swLiked=()=>[...new Set(swLog.filter(l=>(l.kind==="yes"||l.kind==="save")&&byId[l.id]).map(l=>l.id))].map(id=>byId[id]);
/* Har man bara svept nej finns ingen stil att sätta namn på */
const hasStyle=w=>Object.keys(STYLEN).some(s=>(w["s:"+s]||0)>0);
function buildProfile(w){
  const styles=Object.keys(STYLEN).filter(s=>(w["s:"+s]||0)>0).sort((a,b)=>w["s:"+b]-w["s:"+a]);
  const drinks=Object.keys(DRINKN).filter(d=>(w["d:"+d]||0)>0).sort((a,b)=>w["d:"+b]-w["d:"+a]);
  const top=styles[0]||"skandinavisk";
  const summary=[styles.slice(0,2).map(s=>PROFNAME[s][1]).join(" och "),drinks.length?"gärna "+drinks.slice(0,2).map(d=>DRINKN[d].toLowerCase()).join(" och "):""].filter(Boolean).join(", ");
  return {name:PROFNAME[top][0],summary:summary||"öppen för det mesta",w:{...w},ts:Date.now()};
}
function renderProfile(done){
  if(done&&!hasStyle(swW)){
    $("#profile").innerHTML=`<span class="mono">Din stil</span><h2 class="pc-h">Ingen tydlig stil än.</h2><p class="lead" style="font-size:17px">Inget glas stack ut den här gången. Prova en runda till, eller börja med vad du ska dricka i Glasguiden.</p><div class="pdp-actions"><button class="btn btn-ink" id="swAgain">Igen med nya glas</button><a class="btn btn-ghost" href="glasguiden/">Glasguiden</a></div>`;
    $("#swAgain").addEventListener("click",()=>swStart());return}
  const w=swW,keys=Object.keys(w).filter(k=>k.startsWith("s:")||k.startsWith("d:")).filter(k=>w[k]>0).sort((a,b)=>w[b]-w[a]).slice(0,4);
  const max=Math.max(1,...keys.map(k=>w[k]));
  const label=k=>k.startsWith("s:")?STYLEN[k.slice(2)]:DRINKN[k.slice(2)];
  const prof=done?buildProfile(w):null;
  const liked=done?swLiked():[],neg=done?Object.keys(STYLEN).filter(st=>(w["s:"+st]||0)<0).sort((a,b)=>w["s:"+a]-w["s:"+b])[0]:null,other=swRoundK==="duell"?["stil","Svep en runda"]:["duell","Prova Det här eller det där"];
  /* Tre glas av olika slag, med glasets eget skäl i stället för samma mening tre gånger */
  /* Ett glas man nyss sa nej till föreslås inte */
  const nej=new Set(swLog.filter(l=>l.kind==="no").map(l=>l.id).filter(id=>!liked.some(p=>p.id===id)));
  const rec=[];if(done)recommend(P.length).forEach(r=>{if(rec.length<3&&!nej.has(r.p.id)&&r.p.cat!=="karaff"&&inStock(r.p)&&!rec.some(x=>x.p.cat===r.p.cat||sameSer(x.p,r.p)))rec.push(r)});
  $("#profile").innerHTML=done?`<div class="pr-a"><span class="mono">Din stil</span><h2 class="pc-h" tabindex="-1">${esc(prof.name)}</h2><p class="lead" style="font-size:17px">Du gillar ${esc(prof.summary)}.</p><div class="bars">${keys.map(k=>`<div>${esc(label(k))}<i style="--w:${Math.round(w[k]/max*100)}%"></i></div>`).join("")}</div>${neg?`<p class="note sw-neg">Minst lockar: ${esc(PROFNAME[neg][1])}.</p>`:""}
    <div class="pdp-actions"><button class="btn btn-ink btn-sm" id="swPic">Gör en bild av min stil</button><button class="small-btn" id="swShare">${canShare()?"Dela min stil":"Kopiera min stil"}</button></div>
    <p class="note"><span>${authOn()&&!AUTH.user?"Stilen är sparad i den här webbläsaren. Logga in så följer den med till dina andra enheter.":"Din stil är sparad i Mitt glasskåp."}</span> <span>Glasguiden och förslagen på sajten använder den.</span></p>
    <div class="pdp-actions"><button class="small-btn" id="swAgain">Igen, med nya glas</button><button class="small-btn" data-swround="${other[0]}">${other[1]}</button></div></div>
    <div class="pr-b">${liked.length?`<span class="mono">Glasen du gillade</span><div class="sw-liked">${liked.slice(0,8).map(p=>`<a href="glas/${p.id}/" data-open="${p.id}" title="${esc(p.name)}"><img src="${img(p,true)}" data-pimg="${p.id}" alt="${esc(p.name)}"></a>`).join("")}</div>${liked.length>1?`<p style="margin:0 0 18px"><button class="small-btn" id="swCmp">Jämför ${Math.min(liked.length,MAXCMP)} av dem</button></p>`:""}`:""}<span class="mono">Tre glas för dig</span><div class="gk-list">${rec.map(r=>`<a class="gk-item" href="glas/${r.p.id}/" data-open="${r.p.id}"><img src="${img(r.p,true)}" data-pimg="${r.p.id}" alt=""><div><b>${esc(r.p.name)}</b><small>${esc(r.p.why||r.why)}</small></div><span>${kr(r.p.price)}</span></a>`).join("")}</div></div>`
  :!swI&&S.profile&&S.profile.name?`<span class="mono">Din stil</span><h2 class="pc-h">${esc(S.profile.name)}</h2><p class="lead" style="font-size:17px">Du gillar ${esc(S.profile.summary||"")}.</p><p class="note">Swipea igen för att uppdatera din stil. Glasguiden och förslagen på sajten använder den.</p>`
  :`<span class="mono">Din smak hittills</span><h2 class="pc-h">${swI>=3&&hasStyle(w)?"Just nu: "+esc(buildProfile(w).name):swI?"Vi lär oss.":swRoundK==="duell"?"Välj ett av två.":"Börja swipea."}</h2>${keys.length?`<div class="bars">${keys.map(k=>`<div>${esc(label(k))}<i style="--w:${Math.round(w[k]/max*100)}%"></i></div>`).join("")}</div>`:`<p class="note">${swRoundK==="duell"?`Två glas i taget. Välj det du helst ställer fram. Efter ${DUEL.length} par`:`Varje bild säger något om din stil. Efter ${SWDECK.length} bilder`} får du ett namn på din stil och tre glas som passar.${swRoundK==="duell"?"":" Tryck på ett glas för att vända det och läsa mer."}</p>`}<p class="note">${swI} av ${swLen()} ${swRoundK==="duell"?"par":"bilder"}</p>`;
  if(done){
    $("#swAgain").addEventListener("click",()=>swStart());
    $("#swPic").addEventListener("click",async e=>{const b=e.currentTarget;b.disabled=true;
      try{const L=[...new Set([...liked,...rec.map(r=>r.p)])];await sendPic(await stylePic(prof,L),"min-glasstil-skal-co.jpg","Min glasstil","Bilden av din stil är sparad.");track("share",{method:"stilbild"})}
      catch(x){console.warn(x);toast("Bilden gick inte att göra. Försök igen.")}finally{b.disabled=false}});
    $("#swShare").addEventListener("click",()=>shareOut("Min glasstil",`Min glasstil hos SKÅL & CO: ${prof.name}.\nJag gillar ${prof.summary}.`,urlFor("upptack"),"Din stil är kopierad"));
    const cb=$("#swCmp");if(cb)cb.addEventListener("click",()=>{cmpSet.clear();$$("[data-cmp]").forEach(x=>x.checked=false);liked.slice(0,MAXCMP).forEach(p=>cmpSet.add(p.id));$$("[data-cmp]").forEach(x=>x.checked=cmpSet.has(x.dataset.cmp));cmpBar();openMatch()});
  }
}
/* Se stilen innan rundan är slut: resten av korten tas bort */
$("#swNow").addEventListener("click",()=>{if(swBusy||duBusy)return;(swRoundK==="duell"?DUEL:SWDECK).length=swI;renderDeck()});
function finishSwipe(){
  const act=document.activeElement,mine=!act||act===document.body||$("#swWrap").contains(act);
  $("#deck").classList.add("fin");$("#swWrap").classList.add("done");$("#swNow").hidden=true;
  $("#deck").innerHTML=`<div class="scard" style="cursor:default;display:grid;place-items:center;text-align:center;padding:30px"><div class="t" style="position:relative;inset:auto"><b>Klart!</b><span>${!hasStyle(swW)?"Vi hittade ingen tydlig stil.":authOn()&&!AUTH.user?"Logga in för att spara din stil på kontot.":"Din stil är sparad i Mitt glasskåp."}</span></div></div>`;
  if(!hasStyle(swW)){track("tool_complete",{tool:"glas-swipe",style:"ingen"});renderProfile(true);if(mine){const h=$("#profile .pc-h");h.tabIndex=-1;h.focus({preventScroll:true})}return}
  S.profile=buildProfile(swW);track("tool_complete",{tool:"glas-swipe",style:buildProfile(swW).name});S.saved=S.saved.filter(x=>x.type!=="swipe");S.saved.unshift({type:"swipe",title:"Glas-swipe: "+S.profile.name,data:{log:swLog.slice(-20)},ts:Date.now()});save();
  renderProfile(true);if(mine)$("#profile .pc-h").focus({preventScroll:true});
}
/* Webbläsare inne i andra appar (Instagram, Facebook) stoppar ofta clipboard. Då kopieras texten på det gamla sättet,
   och går inte det heller visas texten så att den går att markera */
function copyOld(text){const a=document.activeElement,t=document.createElement("textarea");t.value=text;t.readOnly=true;t.style.cssText="position:fixed;top:0;left:0;opacity:0;font-size:16px";(a&&a.closest&&a.closest(".modal,.drawer,.conc")||document.body).append(t);t.focus({preventScroll:true});t.setSelectionRange(0,text.length);let ok=false;try{ok=document.execCommand("copy")}catch(e){}t.remove();if(a&&a.focus)a.focus({preventScroll:true});return ok}
async function copy(text,msg){track("share",{method:"kopiera"});let ok=false;try{await navigator.clipboard.writeText(text);ok=true}catch(e){ok=copyOld(text)}
  if(ok)toast(msg||"Kopierat");else window.prompt(document.documentElement.lang==="en"?"Copy the text here:":"Kopiera texten här:",text)}

/* ---------- Glasen i skala (i Jämför) ---------- */
/* Handen ritas i en ruta på 85 x 190, alltså millimeter, och skalas som glasen */
const HAND="M26 190C26 176 22 166 16 154C8 140 3 122 1 104C0 95 9 92 12 100C15 110 18 117 24 121L20 25C20 15 32 15 33 24L37 86L38 9C38 -1 50 -1 50 9L51 86L54 19C55 9 67 10 66 20L64 90L69 45C71 36 82 38 80 47L76 102C76 130 71 150 65 164C62 172 62 182 62 190";
const REFS=[["hand","Hand",8.5,19],["flaska","Vinflaska",7.5,30],["mobil","Mobil",7,15]];
/* Långa namn delas på två rader, så att glasen kan stå tätare */
function wallName(n){const w=String(n).split(" ");if(w.length<2||n.length<=11)return [n];const k=Math.ceil(w.length/2);return [w.slice(0,k).join(" "),w.slice(k).join(" ")]}
function scaleSvg(L,refKey,shelf){
  const ref=REFS.find(r=>r[0]===refKey);
  const base=420, ppc=360/36, small=matchMedia("(max-width:640px)").matches;
  const items=[...(ref?[{ref}]:[]),...L];
  /* Varje glas får plats för sitt namn, så att texten kan vara läsbar utan att krocka */
  let x=56;
  const pos=items.map(it=>{const w=(it.ref?it.ref[2]:it.d)*ppc,slot=Math.max(w+34,(it.ref?12:Math.max(...wallName(it.name).map(t=>t.length)))*8.3+18);const cx=x+slot/2;x+=slot;return {it,cx,w,slot}});
  const W=Math.max(360,x+24),top=Math.max(0,base-(Math.max(shelf,...items.map(it=>it.ref?it.ref[3]:it.h))+3)*ppc);
  const col=getComputedStyle(root).getPropertyValue("--ink").trim(),mut=getComputedStyle(root).getPropertyValue("--muted").trim(),acc=getComputedStyle(root).getPropertyValue("--accent").trim();
  let svg=`<svg viewBox="0 ${top} ${W} ${496-top}" style="width:${Math.round(W*(small?.7:1))}px" role="img" aria-label="Glasen i skala"><line x1="20" y1="${base}" x2="${W-20}" y2="${base}" stroke="${mut}" stroke-width="1"/>`;
  for(let c=0;c<=35;c+=5)if(base-c*ppc>top+6)svg+=`<g opacity=".5"><line x1="20" y1="${base-c*ppc}" x2="34" y2="${base-c*ppc}" stroke="${mut}"/><text x="38" y="${base-c*ppc+4}" font-family="IBM Plex Mono,monospace" font-size="12" fill="${mut}">${c}</text></g>`;
  svg+=`<line x1="20" y1="${base-shelf*ppc}" x2="${W-20}" y2="${base-shelf*ppc}" stroke="${acc}" stroke-dasharray="6 6"/><text x="${W-24}" y="${base-shelf*ppc-8}" text-anchor="end" font-family="IBM Plex Mono,monospace" font-size="12" letter-spacing="1" fill="${acc}">HYLLA ${shelf} CM</text>`;
  pos.forEach(({it,cx,w,slot})=>{
    if(it.ref){const [,name,rw,rh]=it.ref,h=rh*ppc;
      const shape=it.ref[0]==="flaska"?`<path d="M${cx-rw*ppc/2} ${base} L${cx-rw*ppc/2} ${base-h*.62} Q${cx-rw*ppc/2} ${base-h*.72} ${cx-rw*ppc*.18} ${base-h*.78} L${cx-rw*ppc*.18} ${base-h} L${cx+rw*ppc*.18} ${base-h} L${cx+rw*ppc*.18} ${base-h*.78} Q${cx+rw*ppc/2} ${base-h*.72} ${cx+rw*ppc/2} ${base-h*.62} L${cx+rw*ppc/2} ${base} Z"/>`:it.ref[0]==="hand"?`<path d="${HAND}" transform="translate(${cx-rw*ppc/2} ${base-h}) scale(${rw*ppc/85} ${h/190})" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"/>`:`<rect x="${cx-rw*ppc/2}" y="${base-h}" width="${rw*ppc}" height="${h}" rx="10"/><line x1="${cx-9}" y1="${base-h+9}" x2="${cx+9}" y2="${base-h+9}"/>`;
      svg+=`<g fill="none" stroke="${mut}" stroke-width="1.4" opacity=".8">${shape}</g><text x="${cx}" y="${base+22}" text-anchor="middle" font-family="IBM Plex Mono,monospace" font-size="12" letter-spacing="1" fill="${mut}">${esc(name.toUpperCase())} ${rh} CM</text>`;
      return}
    const p=it,tall=p.h>shelf;
    const pl=pours(p).filter(x=>x[0]!=="Halvfullt")[0],k=SH[p.shape]?p.shape:"tumbler";
    svg+=`<g><g transform="${placeSil(k,cx,base,p.d*ppc,p.h*ppc)}">${pl?`<path fill="${pourC(p,pl[0])}" opacity=".85" d="${liquid(k,fillY(k,Math.min(1,pl[1]/p.vol)))}"/>`:""}<path d="${SH[p.shape]||SH.tumbler}" fill="none" stroke="${tall?"#d0475a":col}" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" stroke-width="2"/></g><text data-notr x="${cx}" y="${base+22}" text-anchor="middle" font-family="Hanken Grotesk,sans-serif" font-size="${small?16:15}" fill="${col}">${wallName(p.name).map((t,i)=>`<tspan x="${cx}" dy="${i?17:0}">${esc(t)}</tspan>`).join(" ")}</text> <text x="${cx}" y="${base+59}" text-anchor="middle" font-family="IBM Plex Mono,monospace" font-size="12" fill="${tall?"#d0475a":mut}">${esc(cm(p.h))}${tall?" · FÖR HÖG":""}</text></g>`;
  });
  return svg+"</svg>";
}

/* ---------- Dukningsstudion 2.0 ---------- */
const STY={skandinavisk:["Skandinavisk","#e9e1d4","#d9cdb9","#b48a5a","#2b2622",null],lyx:["Modern lyx","#191512","#2a221d","#0c0b0a","#e9dcc4","rgba(196,154,94,.18)"],naturlig:["Naturlig","#e6dfd0","#d6ccb8","#a88b62","#3d3a2c","rgba(109,113,86,.18)"],klassisk:["Klassisk","#f6f2ea","#ebe4d8","#fbf8f2","#3a332d",null],minimal:["Minimalistisk","#dcdad6","#cfccc7","#9a9894","#222222",null],fargstark:["Färgstark","#f1e7d6","#e5d6bd","#d8b98a","#2f5a3c","rgba(80,140,90,.28)"],vintage:["Vintage","#2b2118","#3a2c20","#4a3423","#d9a55a","rgba(217,165,90,.22)"]};
const ROLES=[["vatten","Vattenglas",["bolja","boljahigh"]],["vin","Rött vin",["bourgogne"]],["vitt","Vitt vin",["vitvin"]],["bubbel","Bubbel",["perla","coupe","vitvin"]],["drink","Drink",["nora","coupe","boljahigh"]],["ol","Öl",["humle"]],["avec","Avec",["whisky"]],["dessert","Dessert",["svala"]],["karaff","Karaff",["karaff"]],["kaffe","Kaffe",["svavar","kaffe","anga"]]];
const TABLES={stil:["Stilens bord",null],ek:["Ek","#6b4a2f"],marmor:["Marmor","#e6e1d8"],linne:["Linneduk","#d8d0bf"],kol:["Kolsvart","#161311"]};
const SEASONS={middag:["Middag",{style:"lyx",guests:6,on:["vatten","vin","bubbel","karaff"]}],julbord:["Julbord",{style:"lyx",guests:12,on:["vatten","vin","bubbel","karaff","avec"]}],nyar:["Nyår",{style:"vintage",guests:8,on:["vatten","bubbel","drink"]}],midsommar:["Midsommar",{style:"fargstark",guests:10,on:["vatten","bubbel","avec"]}],krafta:["Kräftskiva",{style:"naturlig",guests:10,on:["vatten","ol","avec"]}],brollop:["Bröllop",{style:"klassisk",guests:12,on:["vatten","vin","bubbel","karaff","dessert","kaffe"]}]};
/* Så många gäster räknar vi på. Bordet visar högst 12 platser, glasen räknas för alla */
const GMAX=40,GBORD=12,gCl=n=>Math.min(GMAX,Math.max(2,+n||6));
/* rose: platsen för vitt vin har rosé. per: glas per gäst när drycken räknas */
const T={season:"middag",style:"lyx",guests:6,on:new Set(SEASONS.middag[1].on),pick:{},view:"side",why:"",table:"stil",per:1,rose:false};
/* Dryckens färg på bordet när platsen säger mer än glaset: rött, vitt eller rosé */
const rollFarg=k=>k==="vin"?"#8a2435":k==="vitt"?T.rose?"#d98a83":"#d2b362":"";
/* Sant när kunden själv har valt stilen. Annars börjar varje ny beskrivning från början */
let tHand=false;
const tNytt=()=>{T.why="";$("#menuNote").textContent=""};
/* Databasens regler tar bara emot vissa fält, så v, per och rose följer med i pick. v är 2 sedan rött och vitt vin fick varsin plats */
const bordData=()=>({season:T.season,style:T.style,guests:T.guests,on:[...T.on],pick:{...T.pick,v:"2",per:String(T.per),...(T.rose&&T.on.has("vitt")?{rose:"1"}:{})},table:T.table});
/* Rollens val: först glasen ovan, sedan alla andra glas som är gjorda för samma sak. En roll utan glas försvinner */
ROLES.forEach(r=>{r.plats=r[2].find(id=>byId[id])||r[2].find(id=>slot(id))||r[2][0];const vd=r[0]==="vitt"?"vitt":r[0]==="vin"?"rott":"",own=[...P].filter(p=>ROLEOF[p.cat]===(vd?"vin":r[0])).sort((a,b)=>vd&&tnHuvud(b,vd)-tnHuvud(a,vd)||(b.pop||0)-(a.pop||0)).map(p=>p.id);r[2]=[...new Set([...r[2].map(id=>(slot(id)||{}).id).filter(Boolean),...own])]});
ROLES.splice(0,ROLES.length,...ROLES.filter(r=>r[2].length));
/* Bordet från början: glas som hör ihop, helst ur samma serie */
function bordVal(){const L=samla(ROLES.map(r=>r.plats));return Object.fromEntries(ROLES.map((r,i)=>[r[0],L[i]&&r[2].includes(L[i].id)?L[i].id:r[2][0]]))}
let bordStd=bordVal();Object.assign(T.pick,bordStd);
/* Ett glas som inte finns kvar byts mot rollens första, och ett glas från en annan roll får en rad i menyn */
function fixPicks(){ROLES.forEach(r=>{const id=T.pick[r[0]];if(!byId[id]){T.pick[r[0]]=r[2][0];return}
  if(!r[2].includes(id)){r[2].push(id);$(`[data-tp="${r[0]}"]`)?.add(new Option(byId[id].name,id))}});
  $$("[data-tp] option").forEach(o=>{const p=byId[o.value],s=p.name+(inStock(p)?"":" (slut)");if(o.dataset.s!==s){o.dataset.s=s;o.textContent=s}})}
$("#tSeason").innerHTML=Object.entries(SEASONS).map(([k,v])=>`<button class="chip" data-tse="${k}">${v[0]}</button>`).join("");
$("#tStyle").innerHTML=Object.entries(STY).map(([k,v])=>`<button class="chip" data-ts="${k}">${v[0]}</button>`).join("");
$("#tTable").innerHTML=Object.entries(TABLES).map(([k,v])=>`<button class="chip" data-tt="${k}">${v[0]}</button>`).join("");
$("#tTable").addEventListener("click",e=>{const b=e.target.closest("[data-tt]");if(b){T.table=b.dataset.tt;renderTable()}});
/* Många glas att välja på: favoriterna först, sedan märke för märke i bokstavsordning */
function roleOpts(L){const o=id=>`<option value="${id}">${esc(byId[id].name)}</option>`,B=[...new Set(L.map(id=>byId[id].brand||""))].filter(Boolean).sort((a,b)=>a.localeCompare(b,"sv"));
  if(L.length<9||!B.length)return L.map(o).join("");const rest=L.slice(4).sort((a,b)=>byId[a].name.localeCompare(byId[b].name,"sv",{numeric:true}));
  return `<optgroup label="Våra favoriter">${L.slice(0,4).map(o).join("")}</optgroup>`+[...B,""].map(b=>[b,rest.filter(id=>(byId[id].brand||"")===b)]).filter(x=>x[1].length).map(([b,X])=>`<optgroup label="${b?esc(b):"Fler glas"}"${b?" data-notr":""}>${X.map(o).join("")}</optgroup>`).join("")}
/* Varje roll är ett glas: tryck så ställs det på bordet och fylls. Menyn under byter glas, och saknas fler att välja på är den bara en text */
$("#tRoles").innerHTML=ROLES.map(r=>`<div class="role" data-rol="${r[0]}"><input type="checkbox" data-tr="${r[0]}" id="tr-${r[0]}" aria-label="${r[1]}"><label class="ro-g" for="tr-${r[0]}" aria-hidden="true"></label><b aria-hidden="true">${r[1]}</b><select data-tp="${r[0]}" aria-label="Glas för ${r[1].toLowerCase()}">${roleOpts(r[2])}</select></div>`).join("");
function drawRoles(){$$("#tRoles .role").forEach(el=>{const k=el.dataset.rol,p=byId[T.pick[k]],on=T.on.has(k),g=$(".ro-g",el);el.classList.toggle("on",on);
  if(k==="vitt"){const n=T.rose?"Rosé":"Vitt vin",b=$("b",el);if(b.textContent!==n&&el.dataset.n!==n){el.dataset.n=n;b.textContent=n;$("input",el).setAttribute("aria-label",n)}}
  const s=$("select",el);s.disabled=s.options.length<2;
  const fc=rollFarg(k);if(g.dataset.p!==p.id+fc){g.dataset.p=p.id+fc;g.innerHTML=glasP(p,{...(on?{}:{from:0}),col:fc})}
  const f=g.firstChild;f.style.setProperty("--y",on?f.style.getPropertyValue("--til"):"100%")})}
function applySeason(k){const s=SEASONS[k];if(!s)return;T.season=k;T.style=s[1].style;T.guests=s[1].guests;T.table="stil";T.on=new Set(s[1].on);T.rose=false;tNytt();renderTable()}
$("#tSeason").addEventListener("click",e=>{const b=e.target.closest("[data-tse]");if(b)applySeason(b.dataset.tse)});
$("#tStyle").addEventListener("click",e=>{const b=e.target.closest("[data-ts]");if(b){T.style=b.dataset.ts;tHand=true;renderTable()}});
$("#tRoles").addEventListener("change",e=>{const c=e.target.closest("[data-tr]");if(c){c.checked?T.on.add(c.dataset.tr):T.on.delete(c.dataset.tr);if(c.dataset.tr==="vitt")T.rose=false;tNytt();renderTable()}const s=e.target.closest("[data-tp]");if(s){T.pick[s.dataset.tp]=s.value;T.on.add(s.dataset.tp);tNytt();renderTable()}});
$("#tView").addEventListener("click",e=>{const b=e.target.closest("[data-tv]");if(b){T.view=b.dataset.tv;if(T3){$$("[data-tv]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));T3.view(T.view)}else renderTable()}});
/* Håll in knappen så går antalet fortare */
[["#gMinus",-1],["#gPlus",1]].forEach(([q,d])=>{const b=$(q);let w=0,held=false;const ga=()=>{const n=gCl(T.guests+d);if(n!==T.guests){T.guests=n;tNytt();renderTable()}},slut=()=>{clearTimeout(w);w=0;setTimeout(()=>held=false,60)};
  b.addEventListener("click",()=>{if(held){held=false;return}ga()});
  b.addEventListener("pointerdown",e=>{if(e.button)return;clearTimeout(w);held=false;const igen=()=>{held=true;ga();w=b.disabled?0:setTimeout(igen,130)};w=setTimeout(igen,480)});
  ["pointerup","pointerleave","pointercancel"].forEach(x=>b.addEventListener(x,slut));b.addEventListener("contextmenu",e=>e.preventDefault())});
function tableOrder(){return ROLES.filter(r=>T.on.has(r[0])).map(r=>{const p=byId[T.pick[r[0]]];const need=r[0]==="karaff"?Math.ceil(T.guests/6):T.guests;return {role:r,p,packs:Math.ceil(need/p.pack),need}})}
/* Det som faktiskt ska köpas: samma glas i två roller räknas ihop */
function tableBuy(){const m=new Map();tableOrder().forEach(x=>{const o=m.get(x.p.id);if(o)o.need+=x.need;else m.set(x.p.id,{p:x.p,need:x.need})});return [...m.values()].map(x=>{const have=haveN(x.p.id);return {...x,have,packs:Math.ceil(Math.max(0,x.need-(useHave?have:0))/x.p.pack)}})}
function renderTable(){
  fixPicks();valSpar("bord",bordData());
  $$("[data-tse]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.tse===T.season)));
  $$("[data-ts]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.ts===T.style)));
  $$("[data-tt]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.tt===T.table)));
  $$("[data-tr]").forEach(c=>c.checked=T.on.has(c.dataset.tr));
  $$("[data-tp]").forEach(s=>s.value=T.pick[s.dataset.tp]);drawRoles();
  $$("[data-tv]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.tv===T.view)));
  $("#gNum").textContent=T.guests;$("#gMinus").disabled=T.guests<=2;$("#gPlus").disabled=T.guests>=GMAX;
  $("#gNote").hidden=T.guests<=GBORD;$("#gNote").textContent=`Bordet visar ${GBORD} platser. Glasen räknas för alla ${T.guests}.`;
  const s=[...STY[T.style]];if(TABLES[T.table][1])s[3]=TABLES[T.table][1];const items=tableOrder();
  $("#scene").style.background=`linear-gradient(180deg,${s[1]},${s[2]})`;
  /* Bordet i 3D (042-3d.js). Tills den är hämtad, eller om den inte går att visa, ritas teckningen */
  if(!table3d()){$("#tableSvg").innerHTML=T.view!=="top"?sideSvg(s,items):topSvg(s,items);
    $("#tableSvg").setAttribute("viewBox",T.view!=="top"?"0 0 1000 420":"0 0 1000 560")}
  const all=tableBuy(),buy=all.filter(x=>inStock(x.p)&&x.packs),out=all.filter(x=>!inStock(x.p)&&x.packs),own=all.filter(x=>!x.packs),total=buy.reduce((a,x)=>a+x.packs*x.p.price,0);
  $("#tTotal").textContent=!items.length?"Välj vad som ska stå på bordet":own.length===all.length?"Du har redan allt på bordet":kr(total);
  $("#tHaveL").hidden=!all.some(x=>x.have);$("#tHave").checked=useHave;
  $("#tDetail").textContent=[...buy.map(x=>`${x.packs} × ${x.p.name}`),...out.map(x=>`${qn(x.p.name)} är slut just nu`),...own.map(x=>`${qn(x.p.name)} har du redan`)].join(" · ");
  ["tAdd","tSave","tCopy","tShare"].forEach(id=>{const b=$("#"+id);if(b)b.disabled=!items.length});if(!buy.length)$("#tAdd").disabled=true;
  $("#tWhy").textContent=T.why;
  const dr=tableDrinks();$("#tDryck").hidden=!dr.length;
  $("#tDryckT").innerHTML=dr.map(([n,a,e])=>`<span>${n}: ${a} ${e}</span>`).join(" · ");
  $("#tDryckN").textContent=T.per===1?"Så mycket går åt med ett glas per gäst.":`Så mycket går åt med ${T.per} glas per gäst.`;
  $$("[data-tg]").forEach(b=>b.setAttribute("aria-pressed",String(+b.dataset.tg===T.per)));
  if(koReady)koRita(); /* 0445-kort.js läses in senare */
}
/* Hur mycket dryck som går åt: samma hällningar som på produktsidan (POUR) och flaskor på 75 cl. Bara räkning, inga råd om hur mycket man ska dricka */
function tableDrinks(){const n=T.guests*T.per,fl=a=>{const x=Math.ceil(n*a/75-1e-9);return [x,x===1?"flaska":"flaskor"]};
  return [["vin","Rött vin",15],["vitt",T.rose?"Rosé":"Vitt vin",15],["bubbel","Bubbel",12],["ol","Öl",33]].filter(x=>T.on.has(x[0])&&ROLES.some(r=>r[0]===x[0])).map(([k,l,a])=>k==="ol"?[l,n,"st à 33 cl"]:[l,...fl(a)])}
$("#tDryck").addEventListener("click",e=>{const b=e.target.closest("[data-tg]");if(b){T.per=+b.dataset.tg;renderTable()}});
function sideSvg(s,items){
  const glasses=items.filter(x=>!["karaff","kaffe","dessert"].includes(x.role[0])), side=items.filter(x=>["karaff","kaffe","dessert"].includes(x.role[0]));
  const plate=`<ellipse cx="0" cy="372" rx="70" ry="12" fill="${s[4]}" opacity=".08"/><ellipse cx="0" cy="368" rx="54" ry="8" fill="none" stroke="${s[4]}" stroke-opacity=".5" stroke-width="1.4"/>`;
  const glassG=(sh,cx,sc,i)=>`<g transform="translate(${cx-100*sc},${362-284*sc}) scale(${sc})"><g style="opacity:0;animation:fadeup .8s ${i*.06}s var(--ease) forwards">${FILL[sh]&&sh!=="tumbler"?`<path d="${FILL[sh][0]}" fill="${FILL[sh][1]}" opacity=".85"/>`:""}${s[5]?`<path d="${SH[sh]}" fill="${s[5]}" stroke="none"/>`:""}<path d="${SH[sh]}" fill="none" stroke="${s[4]}" stroke-width="${2.2/sc}" stroke-linecap="round" stroke-linejoin="round"/></g></g>`;
  let svg=`<style>@keyframes fadeup{from{opacity:0;transform:translateY(10px)}to{opacity:1}}</style><rect x="0" y="360" width="1000" height="60" fill="${s[3]}"/><rect x="0" y="358" width="1000" height="3" fill="${s[4]}" opacity=".12"/>`;
  const show=Math.min(T.guests,3), span=760/show; let i=0;
  const scale=p=>Math.max(.42,Math.min(.82,p.h/23.5*.78));
  for(let g=0;g<show;g++){const cx=120+span*g+span/2;svg+=`<g transform="translate(${cx},0)">${plate}</g>`;
    glasses.forEach((x,j)=>{svg+=glassG(x.p.shape,cx+(j-(glasses.length-1)/2)*Math.min(58,200/glasses.length),scale(x.p),i++)});}
  let r=0;side.forEach(x=>{const k=x.role[0]==="karaff";svg+=glassG(x.p.shape,k?78:940-(r++)*62,k?.88:.45,i++)});
  if(T.guests>3)svg+=`<text x="500" y="404" text-anchor="middle" font-family="IBM Plex Mono,monospace" font-size="13" letter-spacing="2" fill="${s[4]}" opacity=".7">${T.guests} KUVERT · 3 VISAS FRÅN SIDAN</text>`;
  return svg;
}
function topSvg(s,items){
  const n=Math.min(GBORD,T.guests),perSide=Math.ceil(n/2),tx=110,tw=780,ty=110,th=340;
  const LIQ={vin:"#7a1f2b",champagne:"#d9b86a",whisky:"#b0702a",cocktail:"#d8d0b0",vatten:"#9fb7bd",kaffe:"#3a2416",te:"#a8742c",ol:"#c98a2a",dessert:"#e9dcc4"};
  let svg=`<rect x="${tx}" y="${ty}" width="${tw}" height="${th}" rx="26" fill="${s[3]}" stroke="${s[4]}" stroke-opacity=".25"/>`;
  const glasses=items.filter(x=>!["karaff"].includes(x.role[0]));
  for(let i=0;i<n;i++){
    const top=i<perSide,idx=top?i:i-perSide,cnt=top?perSide:n-perSide;
    const cx=tx+tw*(idx+.5)/cnt,cy=top?ty+62:ty+th-62,dir=top?1:-1;
    svg+=`<circle cx="${cx}" cy="${cy}" r="36" fill="${s[4]}" fill-opacity=".06" stroke="${s[4]}" stroke-opacity=".45" stroke-width="1.4"/><circle cx="${cx}" cy="${cy}" r="24" fill="none" stroke="${s[4]}" stroke-opacity=".25"/>`;
    svg+=`<path d="M${cx-48} ${cy-20} v40 M${cx+48} ${cy-20} v40" stroke="${s[4]}" stroke-opacity=".4" stroke-width="2" stroke-linecap="round"/>`;
    const two=glasses.length>3,cols=two?Math.ceil(glasses.length/2):glasses.length,sp=Math.min(24,(tw/cnt-18)/Math.max(1,cols));
    glasses.forEach((x,j)=>{const c=two?j>>1:j,row=two?j%2:0,r=Math.max(5,Math.min(x.p.d*1.3,sp/2-1)),gx=cx-dir*((c-(cols-1)/2)*sp+(cols<3?16:0)),gy=cy+dir*(50+row*Math.min(22,sp));
      svg+=`<circle cx="${gx}" cy="${gy}" r="${r}" fill="${rollFarg(x.role[0])||LIQ[x.p.drinks[0]]||"#9fb7bd"}" fill-opacity=".55" stroke="${s[4]}" stroke-opacity=".7" stroke-width="1.2"/>`});
  }
  items.filter(x=>x.role[0]==="karaff").forEach(x=>{const m=Math.min(3,x.need);for(let k=0;k<m;k++){const cx=tx+tw*(k+.5)/m;svg+=`<circle cx="${cx}" cy="${ty+th/2}" r="22" fill="${vitBord()?rollFarg("vitt"):"#7a1f2b"}" fill-opacity=".5" stroke="${s[4]}" stroke-opacity=".8"/>`}});
  svg+=`<text x="500" y="${ty+th+70}" text-anchor="middle" font-family="IBM Plex Mono,monospace" font-size="13" letter-spacing="2" fill="${s[4]}" opacity=".7">${n} KUVERT OVANIFRÅN</text>`;
  return svg;
}
$("#tAdd").addEventListener("click",()=>{track("tool_add_all",{tool:"dukning",guests:T.guests});const L=tableBuy(),out=L.filter(x=>!inStock(x.p)&&x.packs);const max=L.filter(x=>inStock(x.p)&&x.packs>QMAX);L.filter(x=>inStock(x.p)&&x.packs).forEach(x=>addCart(x.p.id,Math.min(QMAX,x.packs),true));toastKorg(max.length?`Högst ${QMAX} av samma vara. Varukorgen har nu ${QMAX}.`:out.length?`Dukningen ligger i varukorgen, utom ${qn(out.map(x=>x.p.name).join(" och "))} som är slut just nu`:"Hela dukningen ligger i varukorgen")});
$("#tSave").addEventListener("click",()=>{if(!T.on.size)return;saveOnce({type:"dukning",title:`${SEASONS[T.season][0]} för ${T.guests}, ${STY[T.style][0].toLowerCase()}`,data:{...bordData(),...(koNagot()?{kort:{...KO}}:{})}},"Dukningen är sparad i Mitt glasskåp")});
$("#tCopy").addEventListener("click",()=>{const all=tableBuy(),it=all.filter(x=>x.packs&&inStock(x.p)),slut=all.filter(x=>x.packs&&!inStock(x.p));if(!all.length)return;const txt=`Dukning från SKÅL & CO\n${SEASONS[T.season][0]} för ${T.guests}\n`+it.map(x=>`${x.packs} × ${x.p.name} (${packTxt(x.p)}) ${kr(x.packs*x.p.price)}`).join("\n")+slut.map(x=>`\n${x.p.name} är slut just nu`).join("")+`\nTotalt ${kr(it.reduce((a,x)=>a+x.packs*x.p.price,0))}`+(tableDrinks().length?"\n"+tableDrinks().map(([n,a,e])=>`${n}: ${a} ${e}`).join("\n"):"")+koLista(),url=tableUrl();
  const pts=POINTS_ON&&!S.pointsLog.some(l=>l.why==="Delad dukning"&&Date.now()-l.ts<864e5);if(pts){addPoints(25,"Delad dukning");save(true)}
  shareOut("Dukning från SKÅL & CO",txt,url,pts?"Inköpslistan är kopierad. 25 skålpoäng för att du delar.":"Listan är kopierad. Länken öppnar samma bord.")});
$("#tHave").addEventListener("change",e=>{useHave=e.target.checked;renderTable()});
$("#menuEx").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;$("#menuIn").value=b.textContent.trim();$("#menuGo").click()});
/* Sparade och delade dukningar kan vara gamla: okända val hoppas över */
function bordUr(d){T.season=SEASONS[d.season]?d.season:"middag";T.style=STY[d.style]?d.style:"lyx";T.guests=gCl(Math.round(+d.guests||6));T.on=new Set((Array.isArray(d.on)?d.on:Object.values(d.on||{})).filter(k=>ROLES.some(r=>r[0]===k)));Object.entries(isObj(d.pick)?d.pick:{}).forEach(([k,id])=>{if(byId[id])T.pick[k]=id});const dp=isObj(d.pick)?d.pick:{},byt=(a,id)=>{T.on.delete(a);if(ROLES.some(r=>r[0]==="vitt"))T.on.add("vitt");if(byId[id])T.pick.vitt=id};T.rose=dp.rose==="1";T.per=[1,2,3].includes(+dp.per)?+dp.per:1;
  /* Bord som sparades när vinet hade en enda plats: det vita låg på platsen för bubbel, eller var det enda vinet */
  if(dp.vitt==="bubbel"){if(T.on.has("bubbel"))byt("bubbel",dp.bubbel)}else if(dp.v!=="2"&&T.on.has("vin")&&!T.on.has("vitt")&&byId[dp.vin]&&rollFor(byId[dp.vin])==="vitt")byt("vin",dp.vin);
  T.table=TABLES[d.table]?d.table:"stil";T.why=""}
function loadDukning(d){d=d||{};bordUr(d);$("#menuNote").textContent="";koLadda(d.kort);renderTable()}
if(isObj(VAL.bord))bordUr(VAL.bord);
$("#menuGo").addEventListener("click",async()=>{
  const q=$("#menuIn").value.trim();if(q.length<6){toast("Beskriv middagen med några ord");return}
  const note=$("#menuNote"),btn=$("#menuGo");btn.disabled=true;note.innerHTML='<i class="spin"></i>Tänker';
  let plan=null;
  const sample=await getSample();
  if(sample){try{
    const out=await sample.json(`Du hjälper en kund att duka i en svensk glasbutik. Kundens beskrivning: """${q.slice(0,500)}""". Välj roller bland ${JSON.stringify(ROLES.map(r=>r[0]))} (vatten=vattenglas, vin=rött vin, vitt=vitt vin eller rosé, bubbel=champagne, drink=cocktail, ol=öl, avec=whisky eller avec, dessert=dessertskål, karaff=karaff, kaffe=kaffe efter maten). Välj stil bland ${JSON.stringify(Object.keys(STY))}. Svara bara med JSON: {"guests":heltal 2 till ${GMAX},"roles":[...],"style":"...","why":"en kort mening på svenska utan tankstreck"}.`,{modelTier:"quick"});
    if(out&&Array.isArray(out.roles))plan={guests:gCl(parseInt(out.guests)),roles:out.roles.filter(r=>ROLES.some(x=>x[0]===r)),style:STY[out.style]?out.style:T.style,why:String(out.why||"").slice(0,200),ai:true};
  }catch(e){if(e&&e.code==="not_granted")aiOff=true}}
  if(!plan){try{await prat()}catch(e){note.innerHTML=pratFel(e);btn.disabled=false;return}plan=menuRules(q)}
  track("tool_use",{tool:"beskriv-middagen",ai:!!plan.ai});
  T.guests=plan.guests;T.on=new Set(plan.roles.length?plan.roles:[ROLES[0][0]]);T.rose=!!plan.rose;T.style=plan.style;T.why=plan.why;tHand=false;/* Glasen från förra beskrivningen hör inte till den nya */Object.assign(T.pick,bordStd,plan.pick||{});if(plan.season)T.season=plan.season;
  renderTable();btn.disabled=false;note.textContent=plan.ai?"Förslag från Claude. Ändra det du vill.":plan.barn?"Ett kalas för barn, så bordet har bara vattenglas.":plan.none?"Vi hittade ingen dryck i texten, så bordet har bara vattenglas. Skriv gärna vad ni ska dricka.":plan.many?`Studion räknar på högst ${GMAX} gäster. Lägg till resten i varukorgen.`:"Förslag utifrån dina ord. Ändra det du vill.";
});
/* Tillfället i texten sätter bordets tillfälle, och engelska översätts först. Juli och Julia är inte jul */
const JUL="jul(?:en|s|(?:bord|afton|dag|middag|lunch|mat|fest|mingel|glögg|fika|frukost|helg|firande|kalas)[a-zåäöé]*)?|christmas|xmas";
const MSEASON=[["julbord",JUL],["krafta","kräft[a-zåäöé]*|crayfish"],["midsommar","midsommar[a-zåäöé]*|midsummer"],["nyar","nyår[a-zåäöé]*|new year[a-z']*"],["brollop","bröllop[a-zåäöé]*|vigsel[a-zåäöé]*"]];
/* Rätt glas för drycken i texten: te får inte espressoglaset, och en drink får glaset den brukar serveras i */
function menuPick(raw,roles){
  const out={},form=formTill(raw);
  const val=(r,ok)=>{const R0=ROLES.find(x=>x[0]===r);if(!R0||!roles.includes(r))return;const p=R0[2].map(i=>byId[i]).filter(Boolean).filter(inStock).find(ok);if(p)out[r]=p.id};
  if(form)val("drink",p=>form.includes(p.shape));
  if(/(?:^|[^a-zåäö])(?:te|tea|teet)(?![a-zåäö])/.test(raw)&&!/kaffe|espresso|coffee/.test(raw))val("kaffe",p=>tnMain(p.drinks,"te"));
  else if(/espresso/.test(raw))val("kaffe",p=>p.shape==="dubbel");
  else if(/kaffe|varm choklad|coffee|hot chocolate/.test(raw))val("kaffe",p=>p.shape==="kaffe");
  return out}
/* Klockslag, datum, antal rätter och åldrar är inte gäster: "kl 19", "den 5 mars", "tre-rätters", "50-årsfest", "fyller 80" */
function utanTal(s){const N="(?:\\d{1,4}|"+Object.keys(NUMSV).join("|")+")",G="(?! ?(?:st|gäst|pers|vän|kompis|vuxna|barn))";
  return ["(?:kl\\.?|klockan|at) ?\\d{1,2}(?:[.:]\\d\\d)?(?: ?[ap]\\.?m\\.?)?(?!\\d)"+G,"\\d{1,2}(?:[.:]\\d\\d(?!\\d)| ?[ap]\\.?m(?![a-zåäö])\\.?)",
    "(?:den |the )?\\d{1,2}(?::?[ae]|st|nd|rd|th)? (?:jan|feb|mar|apr|maj|may|jun|jul|aug|sep|okt|oct|nov|dec)[a-z]*(?![a-zåäö])","(?:den|the) \\d{1,2}(?::?[ae]|st|nd|rd|th)?(?![\\da-zåäö])"+G,
    N+"[- ]?(?:rätters|course)[a-zåäö]*",N+"[- ]?års?(?:en|dag|fest|kalas|jubileum|firande)?[a-zåäö]*",N+"[- ]?åring[a-zåäö]*","(?:fyller|turns|turning) "+N+"(?![a-zåäö])","\\d{1,3}(?:th|st|nd|rd) (?:birthday|födelsedag|anniversary|bröllopsdag|årsdag)[a-zåäö]*"]
    .reduce((a,r)=>a.replace(new RegExp("(^|[^a-zåäö\\d])(?:"+r+")","g"),"$1 "),s)}
/* Kalas för någon under 18. Då föreslås inget med alkohol av sig självt */
function barnKalas(s){if(/barnkalas|kids'? party|children'?s party/.test(s))return true;const N="(\\d{1,2}|"+Object.keys(NUMSV).join("|")+")",m=s.match(new RegExp("(?:^|[^\\da-zåäö])"+N+"[- ]?(?:åring|års(?:kalas|fest|dag))"))||s.match(new RegExp("(?:fyller|turns|turning) "+N+"(?![\\da-zåäö])")),a=m?+m[1]||NUMSV[m[1]]:0;return a>0&&a<18}
function menuRules(q){
  const raw=svQuery(tolka(q)).toLowerCase();
  /* "inget vin" och "utan kaffe" ska inte räknas som vin och kaffe */
  const t=" "+raw.replace(/\b(inget|ingen|inga|utan|ej|inte|no|without)\s+(?:(?:dricker|vill ha|tar)\s+)?[a-zåäöé]+/g," ")+" ";
  const W="[a-zåäöé]*",re1=re=>new RegExp("(^|[^a-zåäöé])(?:"+re+")(?![a-zåäöé])"),has=re=>re1(re).test(t),N=Object.keys(NUMSV).join("|"),num=x=>+x||NUMSV[x]||0;
  /* "Alkoholfritt bubbel" är fortfarande bubbel. "Utan alkohol" tar bara bort det man brukar dricka till maten, inte en dryck som står i texten */
  const dry=/alkoholfri|utan alkohol|ingen alkohol|nykter|no alcohol|non-alcoholic/.test(raw),barn=barnKalas(raw);
  const tg=utanTal(t),fk=folkI(utanTal(raw));
  let g=fk.tal?fk.n:0;
  if(!g&&/bara (?:jag|för mig|till mig)|mig själv|(?:^|\s)ensam|just me|by myself|alone/.test(tg))g=1;
  if(!g){const m=tg.match(new RegExp("(?:för|blir|är|vi|for)\\s+(\\d{1,3}|"+N+")(?![\\da-zåäö]|\\s*(?:rätt|sort|olika|kr|cl))"))||tg.match(new RegExp("(?:^|[^a-zåäö])("+N+")(?![a-zåäö]|\\s+(?:rätt|sort|olika))"));if(m)g=num(m[1])}
  /* "7 st", "jag och min sambo", "på tu man hand", eller bara en siffra */
  if(!g){const m=tg.match(/(?:^|[^\d])(\d{1,2})\s*st(?![a-zåäö])/);if(m)g=+m[1]}
  if(!g&&/(?:jag|mig) och (?:min |mitt )?(?:sambo|man|fru|make|maka|partner|pojkvän|flickvän|kille|tjej|vän|kompis|mamma|pappa)(?![a-zåäö])|(?:sambo|man|fru|make|maka|partner|pojkvän|flickvän|kille|tjej)(?:n|en)? och (?:jag|mig)(?![a-zåäö])|tu man hand|romantisk|(?:^|[^a-zåäö])dejt|alla hjärtans|bröllopsdag|årsdag/.test(tg))g=2;
  /* "te med farmor", "fika med en vän" */
  if(!g&&/(?:^|\s)med (?:min |en |mitt )?(?:fru|man|sambo|make|maka|partner|pojkvän|flickvän|kille|tjej|mamma|pappa|mor|far|mormor|morfar|farmor|farfar|syster|bror|faster|moster|vän|väninna|kompis|kollega|granne|chef|dotter|son)(?![a-zåäö])/.test(t))g=2;
  if(!g){const m=tg.match(/(?:^|[^\d,.:])(\d{1,2})(?![\d:%]|[.,]\d|\s*(?:rätt|sort|olika|kr|cl|år|-?tal|flask|timm|minut|grad|dec|jan|jun|jul|aug))/);if(m&&+m[1]>1)g=+m[1]}
  /* las är det som står i texten, så att man ser vad studion har förstått. why är det studion själv lägger till */
  const roles=["vatten"],las=[],why=[],till=r=>{if(!roles.includes(r))roles.push(r)},laser=(r,w)=>{till(r);if(!las.includes(w))las.push(w)};
  const fri=(re,a,b)=>dry&&new RegExp("alkoholfri"+W+" (?:"+re+")").test(raw)?a:b;
  const fisk=has("sushi|fisk"+W+"|skaldjur"+W+"|lax"+W+"|räk"+W+"|ostron|musslor|hummer"+W),sak="(?! (?:bord|porslin|glas|tema|te(?![a-zåäö])|hem|linne|duk))",
    rod=new RegExp("(?:^|[^a-zåäöé])rött"+sak+"|rödvin|red wine").test(t)||V(REDW).test(t),rose=has("rosé"+W+"|rosevin"+W+"|rose wine"),vt=t.replace(/ros(?:é|e)(?:vin[a-zåäö]*)?/g," "),vit=new RegExp("(?:^|[^a-zåäöé])vitt"+sak+"|vitvin|white wine").test(vt)||V(WHITEW).test(vt);
  if(rod)laser("vin","rött vin");
  if(vit)laser("vitt","vitt vin");
  if(rose)laser("vitt","rosé");
  if(!rod&&!vit&&!rose&&has("vin(?:et|er|glas)?|vinprovning"+W))laser(fisk?"vitt":"vin",fri("vin","alkoholfritt vin","vin"));
  if(has("sake"))laser("vitt","sake");
  if(has("bubbel|mimosa"+W+"|skumpa"+W+"|mousserande|champagne"+W+"|crémant|cava|prosecco"))laser("bubbel",fri("bubbel|mousserande|skumpa|champagne|cava|prosecco","alkoholfritt bubbel","bubbel"));
  if(has("drink"+W+"|cocktail"+W+"|mocktail"+W+"|martini|spritz|negroni|margarita"+W+"|mojito"+W+"|gin|vodka|tequila|(?:mörk|ljus|vit) rom|rom och cola"))laser("drink",dry||has("mocktail"+W)?"alkoholfria drinkar":"drinkar");
  if(has("whisk"+W))laser("avec","whisky");
  if(has("snaps"+W+"|schnapps|nubbe"+W+"|akvavit"))laser("avec","snaps");
  if(has("avec|cognac|konjak|likör"+W+"|digestif"))laser("avec","avec");
  if(has("öl|ölen|ölglas|ölprovning"+W+"|ipa|lager|pilsner"))laser("ol",fri("öl","alkoholfri öl","öl"));
  if(has("kaffe(?:t|rep"+W+")?|espresso|latte|cappuccino|fika"+W+"|coffee"))laser("kaffe","kaffe");
  if(has("te|tea|teet"))laser("kaffe","te");
  if(has("glögg"+W))laser("kaffe","glögg");
  if(/varm choklad|hot chocolate/.test(t))laser("kaffe","varm choklad");
  if(has("efterrätt"+W+"|dessert"+W+"|panna cotta|glass"))laser("dessert","efterrätt");
  const named=roles.length>1,season=(MSEASON.find(([,re])=>re1(re).test(" "+raw+" "))||[])[0]||null,inget=/(?:inget|utan|inte|ej) vin/.test(raw);
  /* Ingen dryck i texten, men maten eller tillfället säger vad man brukar dricka. Inget av det till barn eller utan alkohol */
  if(!dry&&!barn){const lagg=(r,w)=>{if(!roles.includes(r)){till(r);why.push(w)}},vinet=()=>roles.includes("vin")||roles.includes("vitt");
    if(has("skål(?:a|en)?|fördrink"+W)||season==="nyar")lagg("bubbel","bubbel till skålen");
    if(has("julbord"+W)||season==="krafta"){lagg("avec","avecglas");lagg("ol","ölglas")}
    if(!vinet()&&!inget&&!roles.includes("ol")&&!(named&&!has("lamm"+W+"|oxfilé"+W+"|vilt"+W+"|ostbricka"+W))){
      if(fisk)lagg("vitt","vinglas till maten");
      else if(has("lamm"+W+"|kött"+W+"|oxfilé"+W+"|vilt"+W+"|ost(?:ar|bricka)?|pasta|romantisk"+W+"|kyckling"+W+"|biff"+W+"|entrecote|gryta"+W+"|tapas|risotto|raclette|fondue|trerätters|tre rätter|två rätter"))lagg("vin","vinglas till maten")}
    if(roles.length<2&&!has("vatten"+W)){
      if(has("pizza"+W+"|taco"+W+"|burgare|hamburgare|korv|grill"+W+"|bbq|curry"+W+"|kebab"+W+"|fotboll"+W+"|match"))lagg("ol","ölglas");
      else if(has("mingel"+W+"|student"+W+"|examen"+W+"|dop|dopet|invigning"+W+"|jubileum"+W+"|förlovning"+W+"|möhippa"+W+"|babyshower|inflyttning"+W+"|födelsedag"+W+"|[a-zåäöé]*årsfest|kalas"+W))lagg("bubbel","bubbel till skålen")}
  }
  const known=roles.length>1;if(dry&&!known)las.push("utan alkohol");
  if(season&&!known&&!dry&&!barn)SEASONS[season][1].on.forEach(r=>{if(ROLES.some(x=>x[0]===r))till(r)});
  /* Karaff till rött vin när man är flera, eller när den nämns. Vitt vin står i kylen */
  const val=menuPick(raw,roles);
  if(has("karaff"+W+"|dekanter"+W+"|dekantera")||roles.includes("vin")&&(+g||6)>=4)till("karaff");
  const style=has(JUL+"|elegant"+W+"|fin|fint|fina|lyx"+W)?"lyx":has("sommar"+W+"|midsommar"+W+"|färg"+W)?"fargstark":has("vintage|20-tal")?"vintage":has("enkel|enkelt|simple|vardag"+W)?"skandinavisk":season?SEASONS[season][1].style:tHand?T.style:"lyx";
  /* Ett glas som inte finns i sortimentet lovas inte bort */
  const finns=r=>ROLES.some(x=>x[0]===r),saknas=roles.some(r=>r!=="vatten"&&r!=="karaff"&&!finns(r)),H={vin:/^vinglas/,bubbel:/^bubbel/,avec:/^avec/,ol:/^ölglas/},ny=why.filter(w=>{const r=Object.keys(H).find(k=>H[k].test(w));return !r||finns(r)||r==="vin"&&finns("vitt")});
  const gs=gCl(g||(season?SEASONS[season][1].guests:6)),L=[g>1?`${g} gäster`:"",...las].filter(Boolean);
  const txt=[L.length?`Vi uppfattade: ${L.join(", ")}.`:"",ny.length?"Vi lade till "+ny.join(", ")+".":"",vit&&rose?"Vitt vin och rosé delar glas.":"",saknas?"Alla glas finns inte i sortimentet just nu.":"",g>GMAX?`Studion räknar på högst ${GMAX} gäster.`:"",g===1?"Bordet har minst två platser.":"",g?"":`Vi räknade med ${gs} gäster. Ändra om det inte stämmer.`].filter(Boolean).join(" ");
  return {guests:gs,roles:roles.filter(finns),style,season:season||"middag",why:txt,none:!known&&!season&&!dry&&!barn&&!has("vatten"+W),barn:barn&&!known,many:g>GMAX,pick:val,rose:rose&&!vit};
}

/* Barstudion ligger nu i Färdiga set. Sparade barkit öppnar setet som motsvarar kitet */
const KITSET={whisky:"whiskyhornan",cocktail:"cocktailbaren",gt:"cocktailbaren",bubbel:"bubbel",klassisk:"hemmabaren",allt:"hemmabaren"};

/* ---------- Provlådan ---------- */
const trialSel=new Set();
function trialAdd(id){if(trialSel.has(id)){toast("Glaset ligger redan i provlådan");return}if(trialSel.size>=3){toast("Provlådan rymmer tre glas. Ta bort ett på sidan Provlådan.");return}trialSel.add(id);renderTrial();toast(`${byId[id].name} i provlådan, ${trialSel.size} av 3`)}
function renderTrial(){
  // Pausad: visa beskedet i stället för valen
  $("#trialPaused").hidden=TRIAL_ON;$('[data-view="provladan"] .page-head .lead').hidden=!TRIAL_ON;$("#trialOn").hidden=!TRIAL_ON;$("#trial").hidden=!TRIAL_ON;$("#trialAdd").closest(".scene").hidden=!TRIAL_ON;
  if(TRIAL_ON)refocus($("#trial"),drawTrial)}
function drawTrial(){
  $("#trial").innerHTML=P.filter(p=>p.cat!=="karaff").map(p=>`<label><input type="checkbox" data-trial="${p.id}" ${trialSel.has(p.id)?"checked":""}><img src="${img(p,true)}" data-pimg="${p.id}" alt=""><span><b style="display:block;font-weight:500">${esc(p.name)}</b><small style="color:var(--muted)">${esc(p.mat)} · ${cl(p.vol)}</small></span></label>`).join("");
  $("#trialSum").textContent=trialSel.size===3?"Tre glas valda: "+[...trialSel].map(i=>byId[i].name).join(", "):`Välj ${3-trialSel.size} glas till`;
  $("#trialAdd").disabled=trialSel.size!==3;
}
$("#trial").addEventListener("change",e=>{const c=e.target.closest("[data-trial]");if(!c)return;if(c.checked){if(trialSel.size>=3){c.checked=false;toast("Provlådan rymmer tre glas");return}trialSel.add(c.dataset.trial)}else trialSel.delete(c.dataset.trial);renderTrial()});
$("#trialAdd").addEventListener("click",()=>{addCart("provlada",1,false,{items:[...trialSel].sort()});trialSel.clear();renderTrial()});

/* ---------- Presentguiden ---------- */
/* Presentguiden poängsätter alla glas mot svaren. Skälen som visas kommer från produktdatan. */
const GINT={
  vin:["vinälskaren",p=>p.drinks.includes("vin")||p.cat==="karaff"],
  bubbel:["den som gillar bubbel",p=>p.drinks.includes("champagne")],
  whisky:["whiskyvännen",p=>p.drinks.includes("whisky")],
  cocktail:["cocktailblandaren",p=>p.drinks.includes("cocktail")],
  kaffe:["kaffe- och tedrickaren",p=>p.drinks.includes("kaffe")||p.drinks.includes("te")],
  vard:["den som bjuder",p=>p.occ.includes("middag")||p.occ.includes("fest")],
  allt:["den som har allt",()=>true]
};
const GOCC={
  brollop:["bröllop",{occ:["middag","fest","present"],props:["kristall"],style:["klassisk","lyx"]}],
  forlovning:["förlovning",{occ:["fest","present"],drinks:["champagne"],style:["lyx"]}],
  arsdag:["årsdag",{occ:["middag","present"],props:["kristall"],style:["lyx","klassisk"]}],
  fodelsedag:["födelsedag",{occ:["present","fest"]}],
  jul:["jul",{occ:["fest","middag"]}],
  inflyttning:["inflyttning",{occ:["vardag","middag"],props:["diskmaskin"]}],
  examen:["examen",{occ:["fest"],drinks:["champagne"]}],
  foretag:["företagsgåva",{occ:["present"],props:["diskmaskin"]}],
  tack:["tack",{occ:["present"]}]
};
/* Glaset som främst är gjort för drycken går före ett som också fungerar */
const GMAIN={vin:["rott","vitt"],bubbel:["champagne"],whisky:["whisky"],cocktail:["cocktail"],kaffe:["kaffe","te"]};
function giftScore(p,a){
  const int=GINT[a.who][1](p),o=GOCC[a.occ][1],why=[];
  let sc=int?6:0;const mitt=GMAIN[a.who];if(int&&mitt&&mitt.some(d=>tnMain(p.drinks,d)))sc+=p.drinks.length<2?2.8:2;if(int&&a.who!=="allt")why.push("Till "+GINT[a.who][0]);
  const occHit=(o.occ||[]).filter(x=>p.occ.includes(x)).length+(o.drinks||[]).filter(x=>p.drinks.includes(x)).length;
  sc+=occHit*1.5;if(occHit)why.push("Passar till "+GOCC[a.occ][0]);
  (o.props||[]).forEach(x=>{if(p.props.includes(x)){sc+=1.2;why.push(x==="kristall"&&p.cat!=="karaff"&&ADDP.grav!==null?"Kristall, kan graveras":PROPS[x])}});
  (o.style||[]).forEach(x=>{if(p.style.includes(x))sc+=.6});
  if(a.style&&p.style.includes(a.style)){sc+=3;why.push(STYLEN[a.style])}
  if(a.for==="par"&&p.pack>=2){sc+=1;why.push(p.pack+" st i förpackningen")}
  if(a.for==="en"&&p.pack<=2)sc+=.5;
  if(!why.length)why.push("Passar till: "+drinkList(p).slice(0,3).join(", "));
  return {p,sc:sc+p.pop*.05,int,why:[...new Set(why)].slice(0,3)};
}
// Kompletterar med glas för samma dryck, eller som används vid samma tillfälle (till exempel hemmabar). Aldrig två glas av samma slag
const giftFits=(p,r)=>r.int||r.p.occ.some(o=>o!=="present"&&o!=="vardag"&&p.occ.includes(o));
const giftLika=(a,b)=>a.shape===b.shape||a.cat===b.cat&&a.drinks.join()===b.drinks.join();
/* Det billigaste paret som hör ihop, när inget set ryms i budgeten */
function giftNara(ranked,all){let b=null;ranked.forEach(s=>all.forEach(r=>{if(r.p===s.p||!giftFits(s.p,r)||giftLika(s.p,r.p))return;const sum=s.p.price+r.p.price;if(!b||sum<b.sum)b={set:[s.p,r.p],sum}}));return b}
// Ett set: bästa glaset plus glas som kompletterar det, inom budget. Samma serie först.
function giftSet(start,ranked,bud){
  const set=[start.p];let sum=start.p.price;
  const rest=ranked.filter(r=>r.p!==start.p&&giftFits(start.p,r)).sort((x,y)=>(y.int-x.int)||sameSer(y.p,start.p)-sameSer(x.p,start.p)||y.sc-x.sc);
  let other=0;
  for(const r of rest){if(set.length>=3)break;if(set.some(q=>giftLika(q,r.p)))continue;if(sum+r.p.price>bud)continue;if(!r.int&&other)continue;if(!r.int)other++;set.push(r.p);sum+=r.p.price}
  return set.length>1?{set,sum}:null;
}
/* De två viktigaste valen är knappar: ett glas för det mottagaren gillar, och budgeten. Menyerna #gWho och #gBud bär fortfarande värdet */
const GWHO={vin:["rott",.4,"#8a2435"],bubbel:["flojt",.75,"#dcbc6c"],whisky:["whisky",.25,"#b8722a"],cocktail:["cocktail",.7,"#cfcbaa"],kaffe:["dubbel",.8,"#5b3521"],vard:["karaff",.45,"#8a2435"],allt:["coupe",.55,"#d98a83"]};
/* Knapparna ligger i index.html, så att sidan inte hoppar. Här ritas bara glaset */
$$("#gvWho .gf-p").forEach(x=>{x.outerHTML=glasF(...GWHO[x.parentElement.dataset.v])});
/* En mottagare som inget glas i sortimentet passar visas inte */
$$("#gWho option").forEach(o=>{if(!GINT[o.value]||P.some(GINT[o.value][1]))return;const b=$(`[data-gv="gWho"][data-v="${o.value}"]`);if(b)b.remove();o.remove()});
if(isObj(VAL.present))Object.entries(VAL.present).forEach(([id,v])=>{const s=/^g[A-Z]\w+$/.test(id)&&$("#"+id);if(s&&[...s.options].some(o=>o.value===v))s.value=v});
$$("[data-gv]").forEach(b=>b.addEventListener("click",()=>{const s=$("#"+b.dataset.gv);s.value=b.dataset.v;s.dispatchEvent(new Event("change",{bubbles:true}))}));
function renderGift(){
  $$("[data-gv]").forEach(b=>b.setAttribute("aria-pressed",String($("#"+b.dataset.gv).value===b.dataset.v)));
  const a={who:$("#gWho").value,for:$("#gFor").value,occ:$("#gOcc").value,style:$("#gStyle").value,set:$("#gSet").value};
  const bud=+$("#gBud").value;valSpar("present",Object.fromEntries(["gWho","gFor","gOcc","gBud","gStyle","gSet"].map(id=>[id,$("#"+id).value])));
  const all=P.filter(p=>p.avail!==false).map(p=>giftScore(p,a)).sort((x,y)=>y.sc-x.sc),ranked=all.filter(r=>r.int);
  const card=r=>`<article class="g"><a href="glas/${r.p.id}/" data-open="${r.p.id}" tabindex="-1" aria-hidden="true"><img src="${img(r.p,true)}" data-pimg="${r.p.id}" alt=""></a><div><b>${plink(r.p)}</b>${kr(r.p.price)}<small class="g-why">${r.why.map(esc).join(" · ")}</small><button type="button" class="small-btn" data-add="${r.p.id}">Lägg i varukorg</button></div></article>`;
  let html="";
  const setsFor=max=>{const out=[];for(const r of ranked){if(r.p.price>max)continue;const s=giftSet(r,all,max),key=s&&s.set.map(q=>q.id).sort().join();if(s&&!out.some(x=>x.key===key))out.push({...s,key});if(out.length>=2)break}return out};
  if(a.set==="set"){
    let sets=setsFor(bud),near="";
    /* Ryms inget set: visa det billigaste som går att sätta ihop, med priset rakt ut */
    if(!sets.length){const n=giftNara(ranked,all);sets=n?[n]:[];if(n)near=`<p class="lead" style="grid-column:1/-1;margin:0">Ett helt set ryms inte i ${kr(bud)}. Det här är närmast:</p>`}
    html=near+sets.map((s,i)=>`<div class="g-set"><span class="mono">${i?"Ett annat set":"Vårt förslag"}</span><div class="g-set-imgs">${s.set.map(p=>`<a href="glas/${p.id}/" data-open="${p.id}"><img src="${img(p,true)}" data-pimg="${p.id}" alt="${esc(p.name)}"></a>`).join("")}</div><p>${s.set.map(p=>esc(p.name)).join(" + ")}</p><div class="g-set-foot"><b>${kr(s.sum)}</b><button class="btn btn-primary btn-sm" data-addall="${s.set.map(p=>p.id).join(",")}" data-tool="presentguiden">Lägg setet i varukorgen</button></div></div>`).join("");
    if(!html)html=ranked.length?'<p class="lead">Inget av glasen går att sätta ihop till ett set just nu. Välj en sak i stället.</p>':'<p class="lead">Vi har inget sådant glas i sortimentet just nu.</p>';
  }else{
    const L=ranked.filter(r=>r.p.price<=bud).slice(0,3);
    const near=L.length?null:[...ranked].filter(r=>inStock(r.p)).sort((x,y)=>x.p.price-y.p.price)[0];
    html=L.map(card).join("")||(near?`<p class="lead" style="grid-column:1/-1;margin:0">Inget ryms i budgeten. Det här är närmast:</p>`+card(near):'<p class="lead">Vi har inget sådant glas i sortimentet just nu.</p>');
  }
  $("#gRes").innerHTML=html;$("#gSend").disabled=!$("#gRes [data-add],#gRes [data-addall]");
}
$("#gSend").addEventListener("click",()=>{const L=$$("#gRes .g .plink,#gRes .g-set>p").map(x=>x.textContent);if(L.length)shareOut("Presenttips från SKÅL & CO","Presenttips från SKÅL & CO:\n"+L.join("\n"),giftUrl(),"Kopierat. Länken öppnar samma förslag.")});
["gWho","gFor","gOcc","gBud","gStyle","gSet"].forEach(id=>$("#"+id).addEventListener("change",()=>{renderGift();track("tool_use",{tool:"presentguiden",who:$("#gWho").value,occasion:$("#gOcc").value,set:$("#gSet").value})}));
const dMin=()=>{$("#dDate").min=YEARLY.includes($("#gOcc").value)?"":isoDay()};dMin();$("#gOcc").addEventListener("change",dMin);
$("#dateForm").addEventListener("submit",e=>{e.preventDefault();const n=$("#dName").value.trim(),d=$("#dDate").value;if(!n||!d){toast("Fyll i namn och datum");$(n?"#dDate":"#dName").focus();return}
  if(d<isoDay()&&!YEARLY.includes($("#gOcc").value)){toast("Välj ett datum som inte har varit");$("#dDate").focus();return}
  S.dates.push({name:n.slice(0,40),date:d,budget:+$("#gBud").value,who:$("#gWho").value,occ:$("#gOcc").value});save();$("#dName").value="";$("#dDate").value="";nudgeLogin("sparat");toast("Datumet är sparat i Mitt glasskåp")});

/* ---------- Glasjournalen ----------
   [ämne, lästid, rubrik, ingress, stycken, adress]. Lästiden räknas ut från texten (readMin). Ett stycke som börjar med "## " är en underrubrik. Varje guide har en egen sida: journal/{adress}/ (pages.mjs).
   Nya guider läggs sist, eftersom S.read sparar platsen i listan. Inga produktfakta i texten, bara allmän kunskap. */
const ART=[
 ["vin","","Vilka vinglas passar till vilka viner?","Två eller tre former räcker långt. Så väljer du dem.",["Börja med en bred kupa för röda viner med mycket doft, som Pinot Noir. Ytan låter vinet andas och den smalare kanten samlar doften.","Ett mindre tulpanglas fungerar för vitt, rosé och lättare röda. Det håller temperaturen bättre.","Har du bara plats för ett glas: välj ett vinglas runt 50 cl med lagom bred kupa. Det klarar det mesta bra.","## Så läser du ett vinglas","Titta på tre saker: hur bred kupan är, hur mycket den smalnar av upptill och hur tunn kanten är. Bredden bestämmer hur mycket luft vinet får. Avsmalningen samlar doften. En tunn kant gör att du märker vinet mer än glaset.","Fyll aldrig högre än till kupans bredaste del. Utrymmet ovanför är till för doften, och det är där en stor del av smaken sitter.","## En enkel guide till druvorna","Pinot Noir och Nebbiolo trivs i en bred, rund kupa. Cabernet Sauvignon, Merlot och Syrah passar i en högre kupa med rakare sidor. Riesling och Sauvignon Blanc blir bäst i en mindre och smalare kupa, och en fyllig Chardonnay vill ha lite mer plats.","Är du osäker, häll samma vin i två olika glas hemma och jämför doften. Skillnaden märks oftast direkt."],"vinglas-till-vilka-viner"],
 ["kristall","","Kristall eller vanligt glas?","Vad du märker i handen och i munnen, och när det är värt pengarna.",["Kristall går att blåsa tunnare, så kanten blir finare mot läppen. Det märks mest i vin och bubbel.","Vanligt glas är tåligare och billigare. Till vardag och vatten räcker det långt.","Fråga alltid om glaset tål diskmaskin. Det står på varje produkt hos oss, enligt tillverkaren.","## Så känner du skillnaden","Håll upp glaset mot ljuset. Kristall bryter ljuset mer, så det glittrar i kanter och slipningar. Knacka försiktigt på kupan: ett tunt kristallglas klingar ofta länge, medan vanligt glas låter kort och dovt.","Känn sedan på kanten. En slipad, tunn kant är nästan osynlig mot läppen. En rullad kant är lite tjockare och tål mer.","## Vad är blyfri kristall?","Förr fick kristall sin glans av blyoxid. I dag görs mycket kristall utan bly, med till exempel barium, zink eller titan i stället. Vill du veta vad som gäller för ett visst glas är det tillverkaren som har svaret.","## När är det värt pengarna?","Lägg pengarna på glaset du dricker långsamt ur, till exempel vinglaset eller champagneglaset. Till vatten, saft och barnens glas är vanligt, tåligt glas ofta det klokaste valet."],"kristall-eller-glas"],
 ["middag","","Så dukar du ett elegant middagsbord","Ordningen på glasen, avstånden och vad som faktiskt behövs.",["Glasen står till höger om tallriken, i den ordning de används. Vattenglaset närmast.","Ett vinglas, ett vattenglas och ett bubbelglas räcker för de flesta middagar.","Prova Dukningsstudion, så räknar vi ut hur många förpackningar du behöver.","## Glasens ordning","Ställ vattenglaset ovanför kniven. Vinglasen står till höger om det, i en rak eller lätt böjd linje. Glaset till förrätten står ytterst, så att man arbetar sig inåt under kvällen. Bubbelglaset kan stå bakom de andra, eller delas ut före middagen.","Räkna med ungefär 60 centimeter bredd per gäst. Då får armbågarna plats, och ingen råkar ta grannens glas.","## Små saker som gör stor skillnad","Polera glasen strax innan gästerna kommer. Dämpa taklampan och tänd ljus i låga stakar, så att alla ser varandra över bordet. Ett glas som glittrar i ljusskenet gör mer än en stor bukett.","Fyll vattenglasen innan alla sätter sig, och ställ en karaff med vatten inom räckhåll i varje ände av bordet."],"duka-middagsbord"],
 ["whisky","","Whiskyglas du bör ha hemma","Provglas, tumbler eller båda? Det beror på hur du dricker.",["Ett tulpanformat provglas samlar doften och passar när du vill smaka.","En tumbler passar is, drinkar och avslappnade kvällar.","En droppe vatten öppnar många whiskyer. Häll i provglaset och vänta en minut.","## Prova whisky steg för steg","Häll upp 2 till 3 centiliter och låt glaset stå någon minut. Lukta först på avstånd, med munnen lite öppen, så att spriten inte sticker i näsan. Ta sedan en liten klunk och låt den ligga kvar en stund innan du sväljer.","Tillsätt några droppar vatten i rumstemperatur och lukta igen. Ofta kommer nya dofter fram. Det är inte fusk, det är så många whiskymakare själva provar.","## Is eller inte?","Is kyler och dämpar doften. Vill du ha whiskyn kall och lättdrucken är det helt rätt, och då är en tumbler med plats för en stor isbit bäst. En stor bit smälter långsammare än flera små, så drinken blir inte vattnig lika fort."],"whiskyglas"],
 ["skotsel","","Så tar du hand om dina glas","Diskmaskin, handdisk och torkning som får glasen att hålla.",["Följ alltid tillverkarens råd. Munblåst glas diskas oftast för hand.","Torka med en luddfri linneduk direkt, så slipper du fläckar.","Håll i kupan, inte i foten, när du torkar. Vrids kupan och foten åt olika håll kan stjälken gå av.","## Diska för hand utan att oroa dig","Diska ett glas i taget i ljummet vatten med lite diskmedel. Lägg gärna en handduk i botten av diskhon, så blir det mjukt om du tappar glaset. Skölj noga, eftersom rester av diskmedel dämpar skummet i öl och bubblorna i mousserande vin.","Ta av ringar innan du diskar tunna glas. Metall och hårda stenar kan ge repor som gör glaset svagare.","## Förvara glasen rätt","Ställ glasen upprätt och med lite luft emellan. Trava bara glas som är gjorda för det. Har två glas fastnat i varandra kan du hälla kallt vatten i det övre och ställa det undre i ljummet vatten, så släpper de.","Har glasen stått länge i ett skåp kan de lukta damm eller trä. Skölj dem i varmt vatten och torka dem innan gästerna kommer."],"skota-glas"],
 ["champagne","","Glas mot glas: flöjt eller coupe?","Två klassiker, olika styrkor. Så väljer du till din fest.",["Flöjten håller bubblorna längst eftersom ytan mot luften är liten. Den passar när du vill att bubblet ska hålla hela talet.","Coupen är festligast och fungerar till cocktails, men bubblorna försvinner fortare.","Vill du känna mest doft, prova ett vitvinsglas. Många sommelierer väljer det till fin champagne.","## Lite historia","Den breda skålen var glaset för champagne under en stor del av 1900-talet, på fester och på film. Flöjten tog över när man ville visa och bevara bubblorna. I dag är båda tillbaka på borden, och många väljer efter känsla.","## Så väljer du","Välj flöjt till långa tal, många gäster och när du vill att glaset ska se elegant ut på brickan. Välj coupe till en kort skål, till cocktails utan is och när du vill ha lite 1920-tal i rummet.","En coupe är lättare att spilla ur, så fyll den bara till ungefär två tredjedelar. Flöjten hälls i två omgångar: lite först, vänta tills skummet lagt sig och fyll sedan på."],"flojt-eller-coupe"],
 ["servis","","Fem glas varje hem bör ha","En grund som klarar nästan allt, från vardag till middag.",["Ett vattenglas som tål diskmaskin. Det används mest av allt.","Ett vinglas runt 45 till 60 cl som passar både rött och vitt.","Ett bubbelglas, ett tumblerglas och ett par kaffeglas. Resten lägger du till när du bjuder oftare.","## De fem, i den ordning du behöver dem","Först vattenglaset, sedan vinglaset. Därefter en tumbler till whisky, drinkar och saft, ett glas till bubbel och till sist koppar eller glas till kaffe och te. Med de fem klarar du både en vanlig tisdag och en födelsedag.","## Köp rätt antal från början","Sex av varje är en bra grund för två till fyra personer. Bjuder du ofta hem folk är åtta eller tolv bättre. Välj serier som går att fylla på senare, så att ett trasigt glas inte blir ett problem.","Blanda gärna enkelt och exklusivt. Ett tåligt vattenglas bredvid ett tunt vinglas ser genomtänkt ut, och du är rädd om det som behöver det."],"fem-glas-hemma"],
 ["vin","","Den perfekta hällningen","Hur mycket ska det vara i glaset? Mindre än du tror.",["Rött vin: ungefär en tredjedel av kupan, ofta 12 till 15 cl. Då finns plats för doften.","Vitt vin och bubbel: lite mer, men aldrig ända upp. Bubbel hälls i två omgångar.","Whisky: 2 till 4 cl i ett provglas räcker. Prova fliken Form och storlek på produktsidan för att se hur det ser ut.","## Hur många glas räcker en flaska till?","En vanlig vinflaska rymmer 75 centiliter. Häller du 15 centiliter i varje glas räcker den till fem glas, och med 12 centiliter till sex. En flaska bubbel räcker till ungefär sju skålar med 10 centiliter i varje.","Ska du duka för en hel middag räknar Dukningsstudion ut flaskorna åt dig, efter hur många glas du tänker hälla upp.","## Häll utan att spilla","Håll flaskan långt bak och låt halsen vila strax ovanför kanten, utan att röra glaset. Vrid flaskan lätt när du slutar hälla, så stannar sista droppen kvar.","Låt glaset stå kvar på bordet när du häller vin. Öl och bubbel är undantaget: luta glaset lite, så skummar det mindre."],"hallningen"],
 ["servis","","Bygg en komplett glasservis","Från fyra glas till en hel servis, steg för steg.",["Börja med det du använder mest: vattenglas och ett vinglas.","Lägg till bubbel och ett avecglas när du bjuder oftare.","Spara dina glas i Mitt glasskåp, så ser du vad som saknas i serien.","## Steg ett: vardagen","Börja med sex till åtta vattenglas som tål diskmaskin och lika många vinglas som fungerar till både rött och vitt. Det är glasen du tar fram flest gånger om året, så välj dem du tycker om att hålla i.","## Steg två: festen","Lägg till glas för bubbel och drinkar när du märker att du saknar dem. Vill du ha separata glas för rött och vitt är det dags nu. Håll dig gärna till en eller två serier, så ser bordet lugnt ut även när glasen är olika.","## Steg tre: detaljerna","En karaff, små glas till avec och glas till efterrätten gör servisen hel. Köp dem i lugn och ro, gärna som önskningar till födelsedagar och högtider.","Skriv upp seriens namn när du köper. Det är det enda du behöver för att hitta samma glas igen om fem år."],"glasservis"],
 ["cocktail","","Vilket glas till gin och tonic?","Högt och smalt, eller stort och runt. Båda är rätt, men de ger olika drink.",["Ett highballglas är högt och smalt. Ytan mot luften är liten, så kolsyran i tonicen håller längre. Det är det klassiska valet.","Ett stort ballongglas är den spanska varianten. Det rymmer mycket is, håller drinken kall länge och samlar doften av gin och garnityr.","En tumbler fungerar också. Drinken blir kortare och starkare, eftersom det får plats mindre tonic.","## Så blir den god","Fyll glaset med is ända upp. Mycket is håller drinken kall och smälter långsammare än lite is. Häll 4 till 5 centiliter gin över isen och sedan dubbelt till tre gånger så mycket kall tonic.","Häll tonicen försiktigt längs insidan av glaset och rör bara ett varv. Då blir bubblorna kvar.","## Garnera för näsan","Garnityret luktar man på mer än man smakar. En skiva gurka, ett skal av citron eller en kvist rosmarin räcker. I ett ballongglas samlas doften under kanten, och i ett highballglas kommer den fram när du lyfter glaset."],"glas-till-gin-och-tonic"],
 ["vin","","Vilket glas till rosévin?","Ett mellanstort glas som håller vinet svalt.",["Rosé serveras kall, så ett glas med lagom stor kupa passar bäst. Vinet hinner inte bli varmt innan det är slut.","Ett vitvinsglas är ett säkert val. En något bredare kupa lyfter fram doften i en fylligare rosé.","Fyll inte mer än till hälften. Det som står kvar i flaskan håller sig kallare än det i glaset.","## Ljus eller mörk rosé?","En ljus och torr rosé är lätt och frisk. Den passar i samma glas som ett friskt vitt vin. En mörkare rosé har mer frukt och kropp, och kan serveras i ett glas som ligger mellan vitvinsglaset och rödvinsglaset.","Mousserande rosé hör hemma i en flöjt eller ett tulpanformat glas, precis som annat bubbel.","## Håll den kall ute på altanen","Ställ flaskan i en hink med hälften is och hälften vatten. Det kyler snabbare än bara is. Servera vid 8 till 12 grader, och undvik is i glaset om du vill behålla smaken.","Glas med stjälk är värt mycket på sommaren. Du håller i stjälken och solen är den enda som värmer vinet."],"glas-till-rose"],
 ["ol","","Vilket glas till öl?","Formen styr skummet och doften. Tre former räcker till det mesta.",["Ett högt och smalt glas visar färgen och bubblorna i ljus lager och veteöl, och ger plats åt ett ordentligt skum.","Ett tulpanformat glas med smalare mynning samlar doften. Det passar humlerik ale, IPA och starkare öl.","En rak tumbler eller ett pintglas är tåligt och enkelt. Bra till vardag och när många ska dricka samtidigt.","## Skummet är inte i vägen","Ett par fingrar skum skyddar ölet mot luften och bär upp doften av humle och malt. Luta glaset när du börjar hälla och räta upp det mot slutet, så får du lagom mycket.","Glaset måste vara helt rent. Fett och rester av diskmedel slår ihjäl skummet. Ser du bubblor som sitter fast på insidan är glaset inte riktigt rent.","## Vilken öl i vilket glas","Ljus lager och pilsner passar i ett högt, smalt glas. IPA och belgisk öl vill ha ett tulpanglas. Porter och stout trivs i ett rakt glas eller i ett tulpanglas när de är starka. Veteöl behöver ett högt glas med gott om plats för skum.","Frys inte glaset. Is på insidan smälter ner i ölet, och riktigt kall öl doftar nästan ingenting."],"glas-till-ol"],
 ["kaffe","","Vilket glas till kaffe och latte?","Värme, tyngd och att se lagren. Välj efter hur du dricker.",["Ett dubbelväggat glas håller espresson varm och utsidan sval, så det går att hålla i glaset direkt.","Till latte och cortado är ett vanligt glas fint. Mjölken, kaffet och skummet syns i lager.","En kopp i stengods har tyngd och håller värmen länge. Den passar bryggkaffe och långa morgnar.","## Storleken avgör","En espresso är 3 till 4 centiliter och ska ha ett litet glas på 6 till 9 centiliter. En cappuccino behöver 15 till 18 centiliter, och en latte 25 till 35. Är glaset för stort blir kaffet kallt och skummet tunt.","## Tre knep för varmt kaffe","Värm koppen med hett vatten innan du häller i kaffet. Välj tjock vägg eller dubbel vägg om du dricker långsamt. Fyll hellre på än häll upp allt på en gång.","Häll aldrig kokhett kaffe i ett vanligt dricksglas. Glaset ska vara gjort för varma drycker, annars kan det spricka."],"glas-till-kaffe"],
 ["dessert","","Vilket glas till dessertvin och avec?","Små glas och små mängder. Doften gör jobbet.",["Dessertvin är sött och fylligt, och man dricker lite åt gången. Ett litet tulpanformat glas samlar doften utan att mängden ser snål ut.","Till avec som konjak och calvados fungerar ett provglas eller en liten kupa. Handen värmer drycken lite, vilket lyfter doften.","Häll ungefär 6 till 8 cl dessertvin, och 2 till 4 cl avec.","## Portvin, madeira och sherry","Starkvin serveras i mindre glas än vanligt vin, men glaset ska ändå ha en kupa som smalnar av. Ett litet vitvinsglas fungerar utmärkt. Fyll bara en tredjedel, så får doften plats.","Servera ljusa och söta dessertviner kalla, runt 8 grader. Rött portvin får gärna vara lite svalare än rummet, omkring 16 grader.","## Cognac och calvados","Den stora cognackupan ser fin ut, men en smalare tulpan samlar doften bättre och låter spriten sticka mindre. Låt glaset stå några minuter innan du luktar.","Till en mörk chokladdessert räcker det med 4 centiliter. Sött och starkt mättar snabbt."],"glas-till-dessertvin"],
 ["vatten","","Vilket glas till vatten vid middagen?","Det glas som används mest. Välj ett som tål vardag.",["Vattenglaset står närmast tallriken. Ett glas runt 30 cl räcker, så det inte behöver fyllas på hela tiden.","En tumbler passar till vardag och de flesta middagar. Ett vattenglas på fot gör bordet högtidligare.","Välj ett vattenglas som tål diskmaskin om du kan. Det är det glas som diskas oftast.","## Tumbler, fot eller högt glas","En tumbler är låg och stadig och passar vid alla måltider. Ett glas på fot lyfter upp vattnet i samma höjd som vinet och känns mer som fest. Ett högt glas är praktiskt till bubbelvatten med is och citron.","## Färg på bordet","Vattenglaset är det enklaste stället att våga lite färg. Vinglas bör vara klara, så att vinet syns, men grönt, bärnsten eller rökfärgat glas till vattnet ger bordet karaktär utan att störa.","Ställ fram en karaff med kallt vatten och några skivor gurka eller citron. Gästerna fyller på själva, och du slipper springa."],"glas-till-vatten"],
 ["kristall","","Tål kristall diskmaskin?","Det beror på glaset. Så vet du, och så diskar du skonsamt.",["Svaret står hos tillverkaren. Hos oss står det på varje glas. Saknas uppgiften skriver vi det, vi gissar aldrig.","Även glas som tål diskmaskin håller längre med ett skonsamt program, lägre värme och glas som inte står mot varandra.","Munblåst glas och tunna kanter diskas oftast för hand. Ljummet vatten, lite diskmedel och en luddfri duk räcker.","## Därför blir glas grumliga i maskinen","Hög värme, starkt diskmedel och mjukt vatten nöter på ytan. Efter många diskar kan den bli matt. Det kallas glaskorrosion och går inte att ta bort. Kalk ser likadant ut men försvinner med lite ättika.","## Om du använder maskinen","Välj ett glasprogram eller högst 50 grader. Ställ glasen i överkorgen så att de inte rör varandra, och låt inte långa stjälkar slå i armen som snurrar. Öppna luckan när programmet är klart, så att ångan försvinner.","Använd rätt mängd salt och sköljmedel efter hur hårt vattnet är där du bor. Det gör större skillnad än vilket diskmedel du köper."],"tal-kristall-diskmaskin"],
 ["cocktail","","Vilket glas till cocktails?","Tre former täcker nästan alla drinkar.",["Ett lågt glas med tjock botten passar drinkar som serveras på is, som Old Fashioned och Negroni. Det rymmer en stor isbit och ligger stadigt i handen.","Ett högt och rakt glas passar långa drinkar med is och kolsyra, som Mojito och Tom Collins. Höjden håller kvar bubblorna längre.","Ett glas på fot passar drinkar som serveras kalla utan is, som Martini och Daiquiri. Foten gör att handen inte värmer drycken.","## Kyl glaset först","En drink utan is håller sig bara kall så länge glaset gör det. Ställ glaset i kylen en stund, eller fyll det med is och vatten medan du blandar. Frysen är för hård mot tunt glas. Häll ut isen precis innan du serverar.","## Skaka eller röra?","Drinkar med juice, grädde eller ägg skakas, så att de blir kalla och luftiga. Drinkar med bara sprit och vermouth rörs, så att de förblir klara. En Negroni rörs, en Daiquiri skakas.","## Lagom är bäst","En klassisk cocktail är ofta bara 8 till 12 centiliter. Välj hellre ett litet glas som blir fullt än ett stort som ser halvtomt ut."],"glas-till-cocktails"],
 ["champagne","","Champagne, prosecco och cava: samma glas?","Ja, samma glas fungerar. Välj efter vad du vill få ut av vinet.",["Alla mousserande viner har det gemensamt att bubblorna och doften ska bevaras. Därför fungerar samma glas till champagne, prosecco, cava och crémant.","Ett tulpanformat glas är det säkraste valet. Kupan ger doften plats och den smalare mynningen håller kvar bubblorna.","En flöjt visar bubblorna bäst och passar till skålen. Ett vitvinsglas fungerar bra till lagrade viner med mycket doft.","## Vad skiljer dem åt?","Champagne och cava jäser en andra gång på flaskan, vilket ofta ger små bubblor och dofter av bröd och nötter. Prosecco jäser oftast i tank och är fruktigare och lättare. Därför kan en flöjt passa prosecco utmärkt, medan en lagrad champagne vinner på en bredare kupa.","## Kylan bevarar bubblorna","Servera vid 6 till 8 grader. Varmt bubbel skummar över och tappar kolsyran fort. En flaska blir kall på ungefär 20 minuter i is och vatten, eller tre timmar i kylskåpet.","Håll i korken och vrid flaskan, inte tvärtom. Då kommer korken ut med en suck i stället för en smäll, och du får behålla allt vin."],"glas-till-mousserande"],
 ["vin","","Vilket glas till vitt vin?","En mindre kupa håller vinet kallt och doften samlad.",["Vitt vin serveras kallt. Ett glas med mindre kupa än rödvinsglaset gör att vinet hinner drickas innan det blir varmt.","Friska och lätta viner, som Riesling och Sauvignon Blanc, passar i en smal kupa som samlar doften.","Fylliga viner som lagrats på ekfat, till exempel många Chardonnay, får mer plats i en bredare kupa. Håll i foten, så värmer handen inte vinet.","## Kallt, men inte iskallt","Ett kylskåp håller 4 till 6 grader, och det är för kallt för de flesta vita viner. Ta fram flaskan en kvart innan du häller upp. Friska viner är goda vid 8 till 10 grader, och fylliga vid 10 till 12.","## Behöver du ett eget glas för vitt?","Inte alltid. Dricker du mest vitt räcker ett vitvinsglas även till lätta röda viner. Dricker du mest rött kan du använda rödvinsglaset och hälla upp mindre åt gången, så att vinet inte hinner bli varmt.","Ett bra vitvinsglas fungerar dessutom till bubbel, cider och en alkoholfri dryck som ska kännas lite finare."],"glas-till-vitt-vin"],
 ["vin","","Vilket glas till rött vin?","Två former räcker: en hög och en bred.",["Rött vin behöver luft. En stor kupa ger vinet yta, och doften får plats ovanför.","Kraftiga viner med mycket strävhet, som Cabernet Sauvignon och Syrah, passar i en hög kupa med rakare sidor.","Lättare viner med mycket doft, som Pinot Noir, passar i en bred kupa med smalare mynning. Fyll till kupans bredaste punkt, inte högre.","## Snurra glaset","Håll foten mot bordet och rör glaset i små cirklar. Vinet får mer yta, och doften kliver fram. Lukta före och efter, så märker du varför kupan behöver plats ovanför vinet.","## Rumstemperatur är för varmt","Rådet om rumstemperatur kommer från en tid då rummen var kallare. Servera fylliga röda viner vid 16 till 18 grader och lätta vid 12 till 14. En kvart i kylskåpet före middagen räcker ofta.","Barolo och annan Nebbiolo är starka i strävheten men lätta i färgen. De trivs i samma breda kupa som Pinot Noir, gärna efter en stund i karaff."],"glas-till-rott-vin"],
 ["servis","","Hur många glas behöver du hemma?","Räkna från hur många ni brukar vara vid bordet.",["Utgå från det största sällskap du brukar bjuda hem, och lägg till två glas. Då klarar du ett trasigt glas och en extra gäst.","Många glas säljs i förpackningar om två, fyra eller sex. Det avgör ofta antalet mer än något annat.","Börja med vattenglas och ett vinglas som fungerar till både rött och vitt. Bygg på med glas för bubbel och drinkar när du märker att de saknas.","## Räkna på en kväll","Till en middag för åtta behöver du åtta vattenglas och åtta vinglas. Serverar du både vitt och rött blir det sexton vinglas, eller en paus där du sköljer glasen. Lägg till åtta glas för bubbel om ni börjar med en skål.","Vid en mingelfest går det åt fler. Folk ställer ifrån sig glasen, så räkna med ett och ett halvt glas per person.","## Så mycket får plats","Tolv vinglas tar ungefär en halv meter hyllplan i två rader. Mät höjden i skåpet innan du köper höga glas. I Jämför kan du ställa in hyllans höjd och se vilka glas som får plats."],"hur-manga-glas"],
 ["vatten","","Vilket glas till alkoholfritt?","Samma glas som till drycken det liknar.",["Alkoholfritt vin och alkoholfritt bubbel serveras i samma glas som vin och bubbel. Formen gör samma jobb för doften och bubblorna.","Alkoholfria drinkar passar i samma glas som drinken de liknar. Ett högt glas med is till det långa och friska, ett glas på fot till det som serveras utan is.","Ställ fram samma sorts glas till alla vid bordet. Då blir det alkoholfria ett lika självklart val som resten.","## Gör det festligt","Samma glas, samma is och samma garnering gör att ingen behöver förklara vad som finns i glaset. En alkoholfri spritz i ett stort vinglas med apelsin ser precis lika god ut som originalet.","## Tänk på temperaturen","Alkoholfritt vin är ofta sötare, så servera det lite kallare än vanligt vin. Alkoholfri öl vinner på ett rent, högt glas och ett ordentligt skum. Juice, must och kombucha blir vuxnare i ett vinglas än i ett dricksglas.","Till barnen är en stadig tumbler bäst. Vill de skåla med de vuxna räcker det med lite must och en skiva frukt på kanten."],"glas-till-alkoholfritt"],
 ["kaffe","","Vilket glas till te?","Glas visar färgen. Välj ett som tål värmen.",["Te i glas visar färgen, från ljust grönt till djupt rött. Välj ett glas som är gjort för varma drycker.","Ett dubbelväggat glas håller teet varmt längre, och utsidan blir inte het. Ett glas med öra är lättare att hålla i.","Iste passar i ett högt glas med gott om plats för is. Vanliga dricksglas är inte alltid gjorda för kokhett vatten, så läs vad tillverkaren skriver.","## Rätt värme för rätt te","Svart te tål nästan kokande vatten. Grönt och vitt te blir beskt om vattnet är för hett, så låt det svalna till 70 till 80 grader. Örtte får gärna dra länge, fem minuter eller mer.","## Skydda glaset och fingrarna","Häll först i en skvätt varmt vatten och snurra runt, så värms glaset jämnt. Då minskar risken för att det spricker. Har glaset inget öra är det skönt med dubbel vägg eller ett fat att lyfta i.","Te lämnar gärna en brun hinna. Bikarbonat och varmt vatten tar bort den utan att repa."],"glas-till-te"],
 ["kaffe","","Vilket glas till glögg?","Små glas som tål värme, och gärna med öra.",["Glögg serveras varm och i små mängder. En liten mugg eller ett litet glas med öra gör att du slipper bränna fingrarna.","Välj glas som är gjorda för varma drycker. Ett dubbelväggat glas håller värmen och visar färgen.","Fyll bara till hälften, så får russin och mandel plats, och glöggen hinner inte kallna innan den är slut.","## Hur varm ska glöggen vara?","Värm glöggen till ungefär 60 till 70 grader, tills den ångar. Den ska inte koka, för då försvinner både alkohol och kryddor. Häll den i glas som är rumsvarma, inte kalla från fönsterbrädan.","## Glöggmingel för många","Räkna med 10 till 15 centiliter per person första rundan. Ställ fram russin, mandel och små skedar bredvid, så att var och en fyller själv. Ha en alkoholfri kanna med samma sorts glas.","Små teglas och espressoglas med dubbel vägg fungerar utmärkt till glögg, och du använder dem resten av året också."],"glas-till-glogg"],
 ["vin","","Karaff: när ska vinet luftas?","Unga och strama viner vinner mest. Gamla viner hälls varsamt.",["Luft öppnar upp vinet. Unga röda viner med mycket strävhet blir ofta mjukare av en stund i karaff.","Äldre viner kan ha bottensats. Häll dem långsamt över i en karaff strax före servering, och sluta när bottensatsen når flaskhalsen.","En karaff med bred botten ger vinet mest yta. Har du ingen karaff hjälper det att hälla upp vinet i stora glas en stund innan ni dricker.","## Hur länge?","En ung och sträv Cabernet, Syrah eller Barolo kan stå en till två timmar i karaff. Ett medelfylligt rött vin klarar sig med en halvtimme. Smaka då och då, för vin kan också luftas för mycket.","Gamla viner är ömtåliga. Häll över dem strax innan ni dricker, och låt dem inte stå.","## Karaffen till annat","Även en fyllig Chardonnay kan bli öppnare av tio minuter i karaff. Och till vardags är den perfekt till kallt vatten med citron.","## Så diskar du en karaff","Skölj den med ljummet vatten direkt efter middagen. Sitter det kvar fläckar kan du skaka runt grovt salt med lite ättika och skölja noga. Låt den torka upp och ner i ett ställ, så att luften kommer in."],"karaff-och-luftning"],
 ["skotsel","","Så får du bort fläckar och beläggning på glas","Kalk går att få bort. Repor och etsning gör det inte.",["En vit hinna efter disken är oftast kalk. Lägg glaset en stund i ljummet vatten med lite ättika eller citronsyra, skölj och torka.","Är glaset fortfarande grumligt efter det kan ytan vara etsad av många diskar i maskin. Det går inte att polera bort.","Torka glasen med en luddfri duk medan de är lite fuktiga, så slipper du vattenfläckar. Håll i kupan när du torkar, inte i foten.","## Testa vad det är","Gnid en droppe ättika på fläcken. Försvinner den är det kalk, och då går hela glaset att rädda. Blir det ingen skillnad är ytan förmodligen nött, och då hjälper ingen puts.","## Läppstift, te och rödvin","Läppstift är fett och går bort med lite diskmedel på fingret före disken. Brun hinna av te och kaffe löser du med bikarbonat och varmt vatten. Rödvin som torkat in mjuknar om glaset får stå med ljummet vatten en stund.","## Slipp fläckarna nästa gång","Diska samma kväll, skölj i varmt vatten och torka direkt. Låter du glasen självtorka blir det nästan alltid ringar där vattnet stod."],"flackar-pa-glas"]
];
/* Lästid: 200 ord i minuten, avrundat uppåt. Samma uträkning finns i pages.mjs */
const readMin=a=>Math.max(1,Math.ceil([a[3],...a[4]].join(" ").split(/\s+/).length/200))+" min";
ART.forEach(a=>{a[1]=readMin(a)});
const artP=t=>t.startsWith("## ")?`<h2>${t.slice(3)}</h2>`:`<p>${t}</p>`;
const artOf=slug=>ART.find(a=>a[5]===slug);
let curArt=null;
document.addEventListener("click",e=>{const b=e.target.closest("[data-jt]");if(!b)return;jTopic=b.dataset.jt;refocus($("#jTopics"),renderJournal)});
function artCard(a){const i=ART.indexOf(a);return `<a class="art" href="journal/${a[5]}/" data-art="${i}">${artGlas(a,S.read.includes(i)?{cls:"full"}:{from:0})}<span class="mono">${a[1]}${S.read.includes(i)?" · läst":""}</span><h3>${a[2]}</h3><p>${a[3]}</p><span class="more">Läs guiden →</span></a>`}
/* Ämnen i Journalen, så att listan blir kort på mobil */
const JTOPIC=[["alla","Alla",null],["vin","Vin och bubbel",["vin","champagne","dessert"]],["bar","Bar, öl och sprit",["whisky","cocktail","ol"]],["kaffe","Kaffe, te och vatten",["kaffe","vatten"]],["hem","Hemma och skötsel",["servis","middag","skotsel","kristall"]]];
let jTopic="alla";
function renderJournal(){const t=JTOPIC.find(x=>x[0]===jTopic)||JTOPIC[0];
  $("#jTopics").innerHTML=JTOPIC.map(([k,l,L])=>`<button type="button" class="chip" data-jt="${k}" aria-pressed="${k===jTopic}">${l} <small>${L?ART.filter(a=>L.includes(a[0])).length:ART.length}</small></button>`).join("");
  $("#jRead").innerHTML=`<span>Glaset fylls när du har läst guiden.</span> <span>${ART.filter((a,i)=>S.read.includes(i)).length} av ${ART.length} lästa.</span>`;
  $("#journalGrid").innerHTML=ART.filter(a=>!t[2]||t[2].includes(a[0])).map(artCard).join("")}
const renderJournalHome=()=>{$("#journalHome").innerHTML=ART.slice(0,3).map(artCard).join("")};
// Glas som hör till guidens ämne
const artRel=x=>stockFirst(P.filter(p=>p.cat===x[0]||p.drinks.includes(x[0])||(x[0]==="kristall"&&p.props.includes("kristall"))||(x[0]==="middag"&&p.occ.includes("middag"))||(x[0]==="servis"&&p.occ.includes("vardag")))).slice(0,3);
const ARTTOOL={vin:["glasguiden/","Starta Glasguiden"],champagne:["glasguiden/","Starta Glasguiden"],cocktail:["drinkar/","Öppna Drinkboken"],whisky:["set/","Se färdiga set"],middag:["dukning/","Öppna Dukningsstudion"],servis:["set/","Se Färdiga set"],kristall:["handla/kristallglas/","Se alla kristallglas"],skotsel:["glasskap/","Öppna Mitt glasskåp"]};
function renderArticle(slug){
  const x=artOf(slug||curSub);if(!x)return;curArt=x;const i=ART.indexOf(x);
  if(!S.read.includes(i)){S.read.push(i);save(true)}
  const rel=artRel(x),tool=ARTTOOL[x[0]]||["glasguiden/","Starta Glasguiden"],more=ART.filter(a=>a!==x&&a[0]!==x[0]).slice(i%5,i%5+3);
  $("#artV").innerHTML=`<article class="article art-page"><div class="art-side" id="artGlas">${artGlas(x,{from:0})}</div><div id="artText"><nav class="crumbs" aria-label="Brödsmulor"><a href="journal/">Glasjournalen</a></nav><span class="mono">${x[1]} läsning</span><h1>${x[2]}</h1><p class="lead">${x[3]}</p>${x[4].map(artP).join("")}</div>
    <div class="pdp-actions"><a class="btn btn-ink" href="${tool[0]}">${tool[1]}</a><a class="btn btn-ghost" href="hitta/">Hitta ditt glas</a></div>
    ${rel.length?`<section class="story"><h2>Glas som passar</h2><div class="complete">${rel.map(p=>`<a href="glas/${p.id}/" data-open="${p.id}"><img src="${img(p,true)}" data-pimg="${p.id}" alt=""><b style="display:block;font-weight:500">${esc(p.name)}</b><span style="color:var(--muted)">${kr(p.price)}</span></a>`).join("")}</div></section>`:""}
    <section class="story"><h2>Fler guider</h2><div class="journal">${more.map(artCard).join("")}</div></section></article>`;
  document.title=x[2]+" · SKÅL & CO";artRead();
}
viewHooks.artikel=renderArticle;
// Gamla knappar med data-art (glasskåpet) öppnar guidens sida
document.addEventListener("click",e=>{const a=e.target.closest("button[data-art]");if(!a)return;const x=ART[+a.dataset.art];if(x)goto("journal/"+x[5])});
const FAQ=[["Vad händer om ett glas kommer trasigt?","Ta en bild och skicka den till oss, så skickar vi ett nytt glas. Skärvorna behöver vi inte."],["Behöver jag ett konto?","Nej. Du kan handla som gäst. Mitt glasskåp sparar dina val i webbläsaren. Loggar du in med Google eller e-post finns allt kvar på alla dina enheter."],["Varför kan min order komma i flera paket?","Många glas skickas direkt från glasbruket eller deras lager i Europa. Det går snabbare och glasen hanteras färre gånger. Du ser antal paket i varukorgen och får spårning för varje."],["Tål glasen diskmaskin?","Det står på varje glas, enligt tillverkarens egen information. Finns uppgiften inte skriver vi det, vi gissar aldrig."],["Kan jag köpa ett enstaka glas?","Det beror på glaset. Hur många som ingår står på varje glas. Har ett glas i setet gått sönder väljer du det i Mitt glasskåp, så ser du hur du får setet helt igen."],["Kan jag prova glasen hemma först?","Provlådan är pausad tills leverantörerna är med på upplägget. Jämför glasen sida vid sida i butiken, där de också visas i skala."],...(POINTS_ON?[["Vad är skålpoäng?","Du får poäng när du handlar, skriver recensioner och delar dukningar. Poängen kan bli gravyr eller presentinslagning.[[v: Värdet är ett exempel i visningsversionen.|]]"]]:[]),["Vem ansvarar om något är fel?","Vi. Det är SKÅL & CO du handlar av, och det är oss du vänder dig till vid ånger, retur eller reklamation."],["Hur kan jag betala?",BETALT+"."]];
const faqHtml=L=>L.map(f=>`<details><summary>${f[0]}<i></i></summary><div class="a">${f[1]}</div></details>`).join("");
$("#faqAll").innerHTML=faqHtml(FAQ);

/* ---------- Färdiga set: glas som hör ihop, valda för en stund ----------
   it: [produkt, "gäst"] = en per gäst, [produkt, n] = n per påbörjat sextal gäster (karaff).
   Inget eget setpris: summan av förpackningarna som behövs. */
const SETS=[
 {k:"vinkvallen",name:"Vinkvällen",when:"Middag",img:"assets/l-middag.webp",lead:"Rött och vitt i var sitt glas, vatten bredvid och en karaff som låter vinet öppna sig.",guests:6,season:"middag",it:[["bourgogne","gäst"],["vitvin","gäst"],["bolja","gäst"],["karaff",1]]},
 {k:"bubbel",name:"Bubbel för festen",when:"Fest och nyår",img:"assets/set-bubbel.webp",lead:"Flöjten håller bubblorna länge. Highballglaset tar vatten och drinkar när skålen är över.",guests:8,season:"nyar",it:[["perla","gäst"],["boljahigh","gäst"]]},
 {k:"julbordet",name:"Julbordet",when:"Jul",img:"assets/set-jul.webp",lead:"Vatten, vin, bubbel till skålen och ett litet glas till avecen. Allt som behövs för en lång kväll.",guests:10,season:"julbord",it:[["bolja","gäst"],["bourgogne","gäst"],["perla","gäst"],["whisky","gäst"],["karaff",1]]},
 {k:"whiskyhornan",name:"Whiskyhörnan",when:"Hemmabar",img:"assets/set-whisky.webp",lead:"Provglas som samlar doften och en tumbler för whisky med is eller ett glas vatten bredvid.",guests:4,it:[["whisky","gäst"],["bolja","gäst"]]},
 {k:"cocktailbaren",name:"Cocktailbaren",when:"Hemmabar",img:"assets/set-cocktail.webp",lead:"Ett glas på fot för drinkar utan is och ett högt glas för allt med is och tonic.",guests:4,season:"nyar",it:[["nora","gäst"],["boljahigh","gäst"]]},
 {k:"hemmabaren",name:"Hemmabaren",when:"Hemmabar",img:"assets/l-bar.webp",lead:"Ett glas för varje sorts drink: provglas för whisky, cocktailglas på fot, skål för bubbel och en tumbler. Karaffen står framme.",guests:4,it:[["whisky","gäst"],["nora","gäst"],["coupe","gäst"],["bolja","gäst"],["karaff",1]]},
 {k:"langfrukost",name:"Långfrukosten",when:"Helg",img:"assets/l-kaffe.webp",lead:"Espresso, te och en stor kopp för den som vill ha mer. Dubbla väggar håller värmen.",guests:4,it:[["svavar","gäst"],["anga","gäst"],["kaffe","gäst"]]}
];
/* Ett set visas bara när varje glas i det har sin form i sortimentet, annars stämmer inte texten */
/* Glas till flera platser på en gång, så att de hör ihop: serien som täcker flest av formerna och inte är bland de dyraste, annars samma märke och ungefär samma pris.
   Finns exempelglaset kvar används det som det är */
function samla(ids){
  const K=ids.map(id=>{if(byId[id])return [byId[id]];const s=SLOT[id];if(!s)return [];const A=P.filter(p=>p.shape===s[1]),B=A.filter(p=>p.cat===s[0]);return B.length?B:A}),
    fri=K.filter((L,i)=>!byId[ids[i]]).flat(),mitt=L=>L.length?L.map(per).sort((a,b)=>a-b)[L.length>>1]:0,M=mitt(P.filter(p=>p.cat!=="karaff")),ser=k=>P.filter(p=>p.series&&serK(p)===k&&p.cat!=="karaff"),med=k=>K.filter(L=>L.some(p=>inStock(p)&&p.series&&serK(p)===k)).length,topp=k=>Math.max(...fri.filter(p=>p.series&&serK(p)===k).map(p=>p.pop||0)),
    k=[...new Set(fri.filter(p=>p.series&&inStock(p)).map(serK))].map(k=>{const d=Math.log2((mitt(ser(k))||M)/M);return [k,med(k)/K.length-(d>0?.3*d:-.15*d)+(topp(k)-5)*.06]}).sort((a,b)=>b[1]-a[1])[0],S=k?ser(k[0]):[],m=mitt(S),r=S[0],
    /* Hur långt ett annat glas ligger från serien i pris. Samma märke får vara lite dyrare eller billigare */
    bort=p=>r?(p.cat==="karaff"?0:Math.abs(Math.log2(per(p)/m)))-(r.brand&&p.brand===r.brand?.8:0):0;
  return K.map(L=>[...L].sort((a,b)=>inStock(b)-inStock(a)||(r?sameSer(b,r)-sameSer(a,r)||bort(a)-bort(b):0)||(b.pop||0)-(a.pop||0))[0]||null)}
const setIt=x=>samla(x.org.map(([id])=>id)).map((p,i)=>[p&&p.id,x.org[i][1]]).filter(([id],i,L)=>id&&L.findIndex(y=>y[0]===id)===i);
SETS.forEach(x=>{x.org=x.it;x.n=x.it.length;x.it=setIt(x)});
SETS.splice(0,SETS.length,...SETS.filter(x=>x.it.length===x.n));
/* När lagret har hämtats: ett glas som är slut byts mot ett likadant i lager, i seten och i den färdiga dukningen. Det kunden själv har valt eller fått i en länk rörs inte */
function lagerVal(){SETS.forEach(x=>{const L=setIt(x);if(L.length===x.n)x.it=L});
  if(!tableLinked){const f=bordStd;bordStd=bordVal();ROLES.forEach(r=>{if(T.pick[r[0]]===f[r[0]])T.pick[r[0]]=bordStd[r[0]]})}}
const setG={};SETS.forEach(x=>setG[x.k]=isObj(VAL.set)&&+VAL.set[x.k]>0?gCl(VAL.set[x.k]):x.guests);
function setLines(x,g){return x.it.map(([id,n])=>{const p=byId[id];if(!p)return null;const need=n==="gäst"?g:Math.ceil(g/6)*n;const packs=Math.ceil(need/p.pack);return {p,need,packs,sum:packs*p.price}}).filter(Boolean)}
/* På mobil är listan över glasen hopfälld, så att sidan blir kortare. Bilderna i raden visar ändå vad som ingår. */
const setOpenDefault=()=>!matchMedia("(max-width:640px)").matches;
/* Setens bilder i tre bredder. -2200 finns för dem som visas störst (hela kortets höjd på dator med skarp skärm) */
const setSrc=x=>{const b=x.img.replace(".webp","");return `src="${esc(x.img)}" srcset="${esc(b)}-800.webp 800w, ${esc(x.img)} ${/set-/.test(b)?1344:1600}w${/set-jul/.test(b)?"":`, ${esc(b)}-2200.webp 2200w`}" sizes="(max-width:900px) 100vw, 1100px"`};
/* Varje glas i setet får en egen plats på bordet: är första rollen upptagen tas nästa som glaset passar i. ut: de som inte får plats */
function setPlats(x){const pick={},ut=[];x.it.forEach(([id])=>{const egen=byId[id]&&rollFor(byId[id]),ledig=r=>!pick[r[0]],r=(ROLES.find(r=>r[0]===egen&&ledig(r))||ROLES.find(r=>r[2].includes(id)&&ledig(r))||[])[0];if(r)pick[r]=id;else if(byId[id])ut.push(byId[id].name)});return {pick,ut}}
function setCard(x,big,open){
  const g=setG[x.k],L=setLines(x,g),slut=L.filter(l=>!inStock(l.p)),sum=L.reduce((a,l)=>a+(inStock(l.p)?l.sum:0),0);if(open==null)open=big||setOpenDefault();
  return `<article class="setc${big?" big":""}" data-set="${x.k}"><div class="setc-img"><img ${setSrc(x)} alt="" loading="lazy"><span class="mono">${esc(x.when)}</span></div>
  <div class="setc-b"><h2 class="setc-h">${esc(x.name)}</h2><p>${esc(x.lead)}</p>
  <details class="setc-d"${open?" open":""}><summary><span>Vad ingår</span><span class="setc-th" aria-hidden="true">${L.map(l=>`<img src="${img(l.p,true)}" alt="">`).join("")}</span></summary><ul class="setc-l">${L.map(l=>`<li><button type="button" data-open="${l.p.id}"><img src="${img(l.p,true)}" alt=""><span><b>${esc(l.p.name)}</b><small>${l.p.pack>1?`${l.packs} × ${esc(packTxt(l.p))}, ${l.packs*l.p.pack} glas${l.packs*l.p.pack>l.need?`, ${l.need} behövs`:""}`:`${l.need} st`}</small></span></button><span class="setc-p">${inStock(l.p)?kr(l.sum):"Slut just nu"}</span></li>`).join("")}</ul></details>
  <div class="setc-g" role="group" aria-label="Antal gäster för ${esc(x.name)}"><span>Antal gäster</span><button type="button" data-sg="${x.k}~-1" aria-label="Färre gäster"${g<=2?" disabled":""}>−</button><output aria-live="polite">${g}</output><button type="button" data-sg="${x.k}~1" aria-label="Fler gäster"${g>=GMAX?" disabled":""}>+</button></div>
  ${slut.length&&sum?`<p class="note">${qn(slut.map(l=>esc(l.p.name)).join(" och "))} är slut just nu och räknas inte med.</p>`:""}<div class="setc-sum"><div>${sum?`<b>${kr(sum)}</b><small>${kr(Math.round(sum/g))} per gäst</small>`:"<b>Slut just nu</b>"}</div>
  <div class="setc-a"><button type="button" class="btn btn-primary" data-setbuy="${x.k}"${sum?"":" disabled"}>${slut.length&&sum?"Lägg resten i varukorgen":"Lägg hela setet i varukorgen"}</button>${x.season||!setPlats(x).ut.length?`<button type="button" class="small-btn" data-settable="${x.k}">Öppna i dukningen</button>`:""}<button type="button" class="small-btn" data-setsave="${x.k}">Spara som lista</button></div></div></div></article>`;
}
function renderSets(){$("#setList").innerHTML=SETS.map(x=>setCard(x)).join("")||`<p class="lead">Nya set är på väg. Duka själv så länge i Dukningsstudion.</p>`}
document.addEventListener("click",e=>{
  const sg=e.target.closest("[data-sg]");
  if(sg){const [k,d]=sg.dataset.sg.split("~");setG[k]=gCl(setG[k]+ +d);valSpar("set",setG);
    const host=sg.closest("[data-set]").parentNode;
    $$(`[data-set="${k}"]`).forEach(c=>{const d=c.querySelector(".setc-d");c.outerHTML=setCard(SETS.find(x=>x.k===k),c.classList.contains("big"),d?d.open:null)});
    const card=host.querySelector(`[data-set="${k}"]`),f=card&&(card.querySelector(`[data-sg="${sg.dataset.sg}"]:not([disabled])`)||card.querySelector("[data-sg]:not([disabled])"));if(f)f.focus();return}
  const b=e.target.closest("[data-setbuy]");
  if(b){const x=SETS.find(s=>s.k===b.dataset.setbuy),L=setLines(x,setG[x.k]),out=L.filter(l=>!inStock(l.p));L.filter(l=>inStock(l.p)).forEach(l=>addCart(l.p.id,Math.min(QMAX,l.packs),true));track("tool_add_all",{tool:"set",set:x.k});
    toastKorg(out.length?`${qn(x.name)} ligger i varukorgen, utom ${qn(out.map(l=>l.p.name).join(" och "))} som är slut just nu`:`${x.name} för ${setG[x.k]} ligger i varukorgen`);return}
  const t=e.target.closest("[data-settable]");
  if(t){const x=SETS.find(s=>s.k===t.dataset.settable);const {pick,ut}=setPlats(x);applySeason(x.season||"middag");T.guests=gCl(setG[x.k]);T.on=new Set(Object.keys(pick));Object.assign(T.pick,pick);
    T.why=ut.length?ut.join(", ")+" fick inte plats i studion.":"";
    pendingSeason=null;goto("dukning");renderTable();return}
  const v=e.target.closest("[data-setsave]");
  if(v){const x=SETS.find(s=>s.k===v.dataset.setsave),items=x.it.map(i=>i[0]).filter(i=>byId[i]),name=x.name.slice(0,40);
    if(S.lists.some(l=>l.name===name&&l.items.join()===items.join())){toast(x.name+" finns redan som lista i Mitt glasskåp");return}
    const n={};setLines(x,setG[x.k]).forEach(l=>{n[l.p.id]=Math.min(QMAX,Math.max(1,l.packs))});S.lists.push({id:"l"+Date.now(),name,type:"egen",items:[...new Set(items)],n});save();toast(x.name+" är sparat som lista i Mitt glasskåp");nudgeLogin("list")}
});

/* ---------- Gissa glaset: fem snabba frågor av tre slag ----------
   glas: vilket av tre glas är gjort för drycken (tnFit 2, de andra två är gjorda för något annat och har en annan form).
   dryck: ett glas, tre drycker. mått: vilket rymmer mest eller är högst, när alla ritas lika höga.
   Svaren är produktdata: glasets why, volym och höjd. Inga nya påståenden. */
const GAME_KEY="skal-gissa";
let GG=null;
const gShuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const gPool=()=>P.filter(p=>p.cat!=="karaff"&&p.avail!==false);
const GQ={
  glas(used){
    for(const [d,label] of gShuffle(FQ[0].o)){
      if(used.has(d))continue;
      const right=gShuffle(gPool().filter(p=>p.why&&!used.has(p.id)&&tnFit(p.drinks,d)===2&&tnMain(p.drinks,d)))[0];if(!right)continue;
      const wrong=[];gShuffle(gPool().filter(p=>tnFit(p.drinks,d)===0&&p.shape!==right.shape)).forEach(p=>{if(wrong.length<2&&!wrong.some(w=>w.shape===p.shape))wrong.push(p)});
      if(wrong.length<2)continue;
      return {key:[d,right.id],q:`Vilket glas är gjort för ${label.toLowerCase()}?`,hint:"Titta på formen. Svaret och skälet kommer när du har valt.",tag:label,d,p:right,right,opts:gShuffle([right,...wrong]),res:[right.name+".",right.why]};
    }},
  dryck(used){
    for(const p of gShuffle(gPool().filter(p=>p.why&&!used.has(p.id)))){
      const o=FQ[0].o,fit=o.filter(([d])=>tnFit(p.drinks,d)===2&&!used.has(d)),right=fit.find(([d])=>tnMain(p.drinks,d)),wrong=gShuffle(o.filter(([d])=>tnFit(p.drinks,d)===0)).slice(0,2);
      if(!right||wrong.length<2)continue;
      return {key:[right[0],p.id],q:"Vad är det här glaset gjort för?",hint:"Titta på formen. Svaret och skälet kommer när du har valt.",tag:right[1],d:right[0],p,show:p,right,opts:gShuffle([right,...wrong]),res:[p.name+".",p.why]};
    }},
  matt(used,f,q,tag,txt){
    for(let i=0;i<30;i++){
      const L=[];gShuffle(gPool()).forEach(p=>{if(L.length<3&&+p[f]&&!L.some(x=>x.shape===p.shape))L.push(p)});L.sort((a,b)=>b[f]-a[f]);
      if(L.length<3||L[0][f]<L[1][f]*1.12||used.has(L[0].id))continue;
      return {key:[f,L[0].id],q,hint:"Här är de ritade lika höga. Gå på formen.",tag,p:L[0],right:L[0],opts:gShuffle(L),val:p=>f==="vol"?cl(p.vol):cm(p.h),res:L.map(p=>`${p.name} ${txt(p)}.`)};
    }},
  vol:u=>GQ.matt(u,"vol","Vilket rymmer mest?","Rymmer mest",p=>`rymmer ${cl(p.vol)}`),
  hojd:u=>GQ.matt(u,"h","Vilket är högst på riktigt?","Högst",p=>`är ${cm(p.h)} högt`)
};
function gameRounds(){
  const out=[],used=new Set();
  ["glas","dryck",...gShuffle(["vol","hojd"]).slice(0,1),"dryck","glas"].forEach(k=>{const r=GQ[k](used)||GQ.glas(used)||GQ.dryck(used);if(r){r.key.forEach(x=>used.add(x));out.push(r)}});
  return out;
}
/* Räknas när alla filer är lästa */
queueMicrotask(()=>{if(new Set(P.map(p=>p.shape)).size<6&&gameRounds().length<3)$$("[data-game]").forEach(b=>b.remove())});
function gameBest(){try{return +localStorage.getItem(GAME_KEY)||0}catch(e){return 0}}
function openGame(){
  const R=gameRounds();
  if(R.length<3){toast("Spelet behöver fler glas i sortimentet");return}
  GG={R,i:0,score:0};openModal(`<div class="game" id="game"></div>`,"Gissa glaset","game");renderGame();track("tool_use",{tool:"gissa-glaset"});
}
/* Glaset fylls med sin dryck när svaret visas */
const gSil=(p,d)=>{const pr=d&&pourFor(p,d);return useSil(p,pr?Math.min(1,pr[1]/p.vol):0,pr?pr[0]:"",d||"")};
function renderGame(){
  const el=$("#game");if(!el||!GG)return;
  if(GG.i>=GG.R.length){
    const n=GG.score,all=GG.R.length,best=Math.max(gameBest(),n);try{localStorage.setItem(GAME_KEY,best)}catch(e){}
    const msg=n===all?"Alla rätt. Du kan dina glas.":n>=all-1?"Nästan alla rätt. Bra öga.":n>=Math.ceil(all/2)?"Mer än hälften rätt. Glasguiden tar dig resten av vägen.":"Formen spelar större roll än man tror. Läs varför i korten nedan.";
    el.innerHTML=`<span class="mono">Gissa glaset</span><h2 class="game-h" tabindex="-1">${n} av ${all} rätt.</h2><p class="lead">${msg}</p>${best>n?`<p class="note">Ditt bästa: ${best} av ${all}.</p>`:""}
      <div class="pdp-actions game-a"><button type="button" class="btn btn-ink" data-game>Spela igen</button><button type="button" class="btn btn-ghost" id="gChall">Utmana en vän</button></div>
      <div class="game-sum">${GG.R.map(r=>`<button type="button" class="game-row" data-open="${r.p.id}">${useSil(r.p,0)}<span><span class="mono">${esc(r.tag)}</span><b>${esc(r.p.name)}</b><small>${esc(r.val?r.val(r.p):r.p.why)}</small></span><i class="${r.pick===r.right?"":"x"}" aria-hidden="true">${r.pick===r.right?"✓":"✕"}</i><span class="sr-only">${r.pick===r.right?"Rätt":"Fel"}</span></button>`).join("")}</div>
      <p><a class="small-btn" href="glasguiden/">Hitta dina glas med Glasguiden</a></p>`;
    $(".game-h",el).focus();track("tool_complete",{tool:"gissa-glaset",score:n});return;
  }
  const r=GG.R[GG.i],done=!!r.pick,cls=o=>done?(o===r.right?" right":o===r.pick?" wrong":" dim"):"";
  el.innerHTML=`<div class="game-top"><span class="mono">Gissa glaset · ${GG.i+1} av ${GG.R.length}</span><span class="game-dots" aria-hidden="true">${GG.R.map((x,k)=>`<i class="${k<GG.i||k===GG.i&&done?(x.pick===x.right?"ok":"no"):k===GG.i?"on":""}"></i>`).join("")}</span></div>
    <h2 class="game-h" tabindex="-1">${esc(r.q)}</h2>
    ${r.show?`<div class="game-show${done?" fill":""}">${gSil(r.show,done?r.d:"")}</div>`:""}
    <div class="game-opts${r.show?" txt":""}" role="group" aria-label="${r.show?"Tre drycker":"Tre glas"}">${r.opts.map((o,k)=>r.show?`<button type="button" class="game-opt${cls(o)}" data-gpick="${k}"${done?" disabled":""}><span>${esc(o[1])}</span></button>`
      :`<button type="button" class="game-opt${cls(o)}${done&&o===r.right?" fill":""}" data-gpick="${k}"${done?" disabled":""} aria-label="${done?esc(o.name):"Glas "+(k+1)}">${gSil(o,done&&o===r.right?r.d:"")}<span>${done?esc(o.name):"Glas "+(k+1)}</span>${done&&r.val?`<small>${r.val(o)}</small>`:""}</button>`).join("")}</div>
    <div class="game-out" aria-live="polite">${done?`<p class="game-res"><b>${r.pick===r.right?"Rätt.":"Inte riktigt."}</b> ${r.res.map(x=>`<span>${esc(x)}</span>`).join(" ")}</p><button type="button" class="btn btn-ink" id="gNext">${GG.i+1<GG.R.length?"Nästa fråga":"Se resultatet"}</button>`:`<p class="note">${r.hint}</p>`}</div>`;
  if(done)$("#gNext",el).focus();
}
document.addEventListener("click",e=>{
  if(e.target.closest("[data-game]")){e.preventDefault();if($("#mmenu").classList.contains("open"))closeMenu();openGame();return}
  const o=e.target.closest("[data-gpick]");
  if(o&&GG&&o.closest("#game")){const r=GG.R[GG.i];if(r.pick)return;r.pick=r.opts[+o.dataset.gpick];if(r.pick===r.right){GG.score++;buzz()}renderGame();return}
  if(e.target.closest("#gChall")&&GG){shareOut("Gissa glaset",`Jag fick ${GG.score} av ${GG.R.length} rätt i Gissa glaset hos SKÅL & CO. Hur många klarar du?`,urlFor("hitta")+"?spel","Utmaningen är kopierad. Klistra in den var du vill.");return}
  if(e.target.closest("#gNext")&&GG){GG.i++;renderGame();const h=$("#game .game-h");if(h&&GG.i<GG.R.length)h.focus()}
});
