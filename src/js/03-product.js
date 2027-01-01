
/* ---------- Produktsida ---------- */
const POUR={vin:[["Vin, 15 cl",15],["Provsmakning, 8 cl",8]],champagne:[["Bubbel, 12 cl",12]],whisky:[["Whisky, 4 cl",4],["Whisky med vatten, 6 cl",6]],cocktail:[["Martini, 9 cl",9]],vatten:[["Vatten, 25 cl",25],["Gin & tonic, 20 cl",20]],kaffe:[["Espresso, 3 cl",3],["Kaffe, 15 cl",15],["Latte, 20 cl",20]],te:[["Te, 20 cl",20]],ol:[["Öl, 33 cl",33]],karaff:[["En flaska, 75 cl",75]]};
/* En martini hör hemma i ett glas på fot, en gin och tonic i ett rakt glas */
const pourOk=(p,l)=>/^Martini/.test(l)?["cocktail","coupe"].includes(p.shape):/^Gin/.test(l)?!["cocktail","coupe"].includes(p.shape):true;
/* "Vin, 15 cl fyller ungefär 24 % av glaset" */
const pourTxt=(p,l,cl)=>l==="Halvfullt"?`Halvfullt är ungefär ${Math.round(p.vol/2)} cl`:`${esc(l)} fyller ungefär ${Math.round(Math.min(1,cl/p.vol)*100)} % av ${p.cat==="karaff"?"karaffen":p.shape==="kaffe"||p.shape==="te"?"koppen":"glaset"}`;
const pours=p=>{if(p.cat==="karaff")return POUR.karaff;const L=[];[p.cat,...p.drinks].forEach(d=>(POUR[d]||[]).forEach(x=>{if(!L.some(y=>y[0]===x[0])&&x[1]<=p.vol&&pourOk(p,x[0]))L.push(x)}));if(p.shape==="highball")L.sort((a,b)=>/^Gin/.test(b[0])-/^Gin/.test(a[0]));if(p.cat==="kaffe"&&p.vol>=18)L.sort((a,b)=>/^Espresso/.test(a[0])-/^Espresso/.test(b[0]));return L.length?L:[["Halvfullt",p.vol/2]]};
const FAMILY={rott:"stjalk",vitt:"stjalk",flojt:"stjalk",coupe:"stjalk",cocktail:"stjalk",dessert:"stjalk",tumbler:"lag",whisky:"lag",kaffe:"varm",dubbel:"varm",te:"varm",karaff:"karaff",ol:"stjalk",highball:"lag"};
/* Profiler för fyllnadsgrad i Form och storlek: [radie 0..1, höjd 0..1], b = var skålen börjar */
const PROF={
 rott:{b:4,pts:[[.62,0],[.62,.012],[.07,.03],[.05,.4],[.18,.43],[.72,.5],[.98,.62],[1,.72],[.9,.88],[.76,1]]},
 vitt:{b:4,pts:[[.6,0],[.6,.012],[.07,.03],[.05,.42],[.2,.45],[.8,.55],[1,.7],[.92,.88],[.8,1]]},
 coupe:{b:4,pts:[[.58,0],[.58,.015],[.06,.04],[.05,.6],[.25,.64],[.75,.74],[.97,.88],[1,1]]},
 cocktail:{b:4,pts:[[.55,0],[.55,.015],[.06,.04],[.05,.56],[.2,.6],[.7,.8],[1,1]]},
 whisky:{b:3,pts:[[.85,0],[.85,.07],[.3,.1],[.28,.18],[.7,.32],[1,.52],[.86,.8],[.7,1]]},
 tumbler:{b:1,pts:[[.86,0],[.9,.04],[1,1]]},
 kaffe:{b:1,pts:[[.62,0],[.78,.05],[.94,.35],[1,1]]},
 dubbel:{b:1,pts:[[.82,0],[.95,.08],[1,1]]},
 karaff:{b:1,pts:[[.72,0],[.95,.08],[1,.28],[.75,.52],[.22,.68],[.16,.74],[.16,1]]},
 flojt:{b:4,pts:[[1.2,0],[1.2,.015],[.08,.03],[.06,.39],[.45,.41],[.85,.47],[1,.6],[.98,.8],[.75,1]]},
 dessert:{b:4,pts:[[.68,0],[.68,.02],[.08,.05],[.06,.54],[.6,.58],[.92,.75],[1,1]]},
 ol:{b:4,pts:[[.73,0],[.73,.02],[.1,.04],[.08,.27],[.75,.3],[.98,.45],[1,.55],[.8,.7],[.68,.8],[.72,.92],[.77,1]]},
 te:{b:1,pts:[[.62,0],[.8,.05],[.83,.17],[1,1]]},
 highball:{b:1,pts:[[.9,0],[.93,.03],[1,1]]}
};
const profOf=sh=>PROF[sh]||PROF.tumbler;
const bowlSeg={}; // skålens volym nerifrån, räknad en gång per form
function bowlVol(k){
  if(bowlSeg[k])return bowlSeg[k];
  const Q=bowlP(k),ys=Q.map(q=>q[1]),top=Math.min(...ys),bot=Math.max(...ys),N=100;
  const wide=y=>{const x=[];for(let i=1;i<Q.length;i++){const [x0,y0]=Q[i-1],[x1,y1]=Q[i];if((y0-y)*(y1-y)<=0&&y0!==y1)x.push(x0+(x1-x0)*(y-y0)/(y1-y0))}return x.length>1?Math.max(...x)-Math.min(...x):0};
  const seg=[];let tot=0;for(let i=0;i<N;i++){const w=wide(bot-(bot-top)*(i+.5)/N);tot+=w*w;seg.push(tot)}
  return bowlSeg[k]={seg,tot,top,bot,N};
}
function fillY(sh,frac){ // höjd där vätskan står, givet andel av volymen. Räknas på skålens insida i silhuetten (BOWL)
  const k=BOWL[sh]?sh:"tumbler",b=BOX[k],{seg,tot,top,bot,N}=bowlVol(k);
  const goal=Math.min(.98,frac)*tot,i=seg.findIndex(v=>v>=goal),y=bot-(bot-top)*((i<0?N:i)+1)/N;
  return (b.y+b.h-y)/b.h}
/* Skålens insida i silhuetten (samma mått som SH), från kant till kant. Drycken ritas som den del som ligger under ytan */
const BOWL={
 rott:"M64 38 C60 52 46 80 44 115 C42 150 60 184 100 184 C140 184 158 150 156 115 C154 80 140 52 136 38",
 vitt:"M74 45 C70 65 62 100 61 135 C60 165 72 192 100 192 C128 192 140 165 139 135 C138 100 130 65 126 45",
 flojt:"M85 25 C84 40 81 70 80 110 C79 150 84 182 100 182 C116 182 121 150 120 110 C119 70 116 40 115 25",
 coupe:"M44 110 C48 132 70 148 100 150 C130 148 152 132 156 110",
 whisky:"M86 122 C84 140 70 156 62 180 C54 205 58 236 80 252 L120 252 C142 236 146 205 138 180 C130 156 116 140 114 122",
 cocktail:"M52 118 C56 150 78 166 100 168 C122 166 144 150 148 118",
 tumbler:"M66 160 L72 270 Q100 278 128 270 L134 160",
 ol:"M66 40 C66 50 68 65 70 85 C72 105 60 120 58 150 C56 185 66 214 100 216 C134 214 144 185 142 150 C140 120 128 105 130 85 C132 65 134 50 134 40",
 kaffe:"M58 170 L64 240 C66 258 80 266 100 266 C120 266 134 258 136 240 L142 170",
 dubbel:"M75 172 C70 196 71 222 80 239 C85 248 92 252 100 252 C108 252 115 248 120 239 C129 222 130 196 125 172",
 te:"M56 180 C56 236 72 266 100 266 C128 266 144 236 144 180",
 karaff:"M84 30 C92 62 93 100 91 128 C86 172 22 184 20 236 C20 262 50 273 100 273 C150 273 180 262 180 236 C178 184 114 172 109 128 C107 100 108 62 116 30",
 dessert:"M56 130 C54 170 70 198 100 200 C130 198 146 170 144 130",
 highball:"M70 40 L75 270 Q100 278 125 270 L130 40"
};
const bowlPts={};
/* 161 punkter jämnt längs skålen. Räknas här (M, L, C och Q), eftersom webbläsarens getPointAtLength är för långsam vid start */
function bowlP(k){
  if(bowlPts[k])return bowlPts[k];
  const n=BOWL[k].match(/[MLCQ]|-?[\d.]+/g),D=[];let i=0,p=null;
  while(i<n.length){
    const c=n[i++],m={M:1,L:1,Q:2,C:3}[c],q=[];for(let a=0;a<m;a++)q.push([+n[i++],+n[i++]]);
    if(c==="M"){D.push(p=q[0]);continue}
    const K=[p,...q],g=c==="L"?1:60;
    for(let a=1;a<=g;a++){let L=K;const t=a/g;while(L.length>1)L=L.slice(1).map((e,b)=>[L[b][0]+(e[0]-L[b][0])*t,L[b][1]+(e[1]-L[b][1])*t]);D.push(L[0])}
    p=q[m-1]}
  const len=[0];for(let a=1;a<D.length;a++)len.push(len[a-1]+Math.hypot(D[a][0]-D[a-1][0],D[a][1]-D[a-1][1]));
  let b=1;const tot=len[len.length-1];
  return bowlPts[k]=Array.from({length:161},(_,a)=>{const l=tot*a/160;while(b<D.length-1&&len[b]<l)b++;const t=(l-len[b-1])/(len[b]-len[b-1]||1);return[D[b-1][0]+(D[b][0]-D[b-1][0])*t,D[b-1][1]+(D[b][1]-D[b-1][1])*t]});
}
function liquid(sh,h){ // h: ytans höjd som andel av glasets höjd
  const k=BOWL[sh]?sh:"tumbler",b=BOX[k];
  const y=b.y+b.h*(1-h),I=bowlP(k).filter(q=>q[1]>y);if(I.length<3)return"";
  return "M"+[[I[0][0],y],...I,[I[I.length-1][0],y]].map(q=>q[0].toFixed(1)+" "+q[1].toFixed(1)).join("L")+"Z"}
/* Dryckens färg efter namnet på hällningen, annars efter glasets kategori */
function pourC(p,lab,drink=""){
  const t=lab.toLowerCase();
  const k=/^(vin|provsmakning|en flaska)/.test(t)?(drink==="vitt"||(!drink&&p.shape==="vitt")?"vitt":"rott"):/^bubbel/.test(t)?"bubbel":/^whisky/.test(t)?"whisky":/^martini/.test(t)?"martini":/^(vatten|gin)/.test(t)?"vatten":/^latte/.test(t)?"latte":/^(espresso|kaffe)/.test(t)?"kaffe":/^te\b/.test(t)?"te":/^öl/.test(t)?"ol":p.cat==="dessert"?"dessert":p.cat==="ol"?"ol":"vatten";
  return {rott:"#8a2435",vitt:"#d2b362",bubbel:"#dcbc6c",whisky:"#b8722a",martini:"#cfcbaa",vatten:"#8fb0bd",latte:"#ad8059",kaffe:"#5b3521",te:"#b9672a",ol:"#d6943a",dessert:"#b64a56"}[k]}
// Sista beställningsdag för leverans före jul: räkna vardagar bakåt från 23 december
// Visas 1 november till 23 december. Helgdagar räknas inte som leveransdagar
function xmasLine(p){const now=new Date(),y=now.getFullYear(),m=now.getMonth();if(m<10||(m===11&&now.getDate()>23)||!inStock(p))return"";
  const d=new Date(y,11,23);let n=0;while(n<SUP[p.sup][1]){d.setDate(d.getDate()-1);if(workday(d))n++}
  const today=new Date(y,m,now.getDate());
  if(today>d)return `<p class="deliv xmas"><i></i>Leveranser som beställs nu hinner inte fram före jul.</p>`;
  return `<p class="deliv xmas"><i></i>Beställ senast ${today.getTime()===d.getTime()?"i dag":d.toLocaleDateString("sv-SE",{weekday:"long",day:"numeric",month:"long"})} för leverans före jul.</p>`}
function deliveryDate(days=3){const d=new Date();let n=0;while(n<days){d.setDate(d.getDate()+1);if(workday(d))n++}return d.toLocaleDateString("sv-SE",{weekday:"long",day:"numeric",month:"long"})}

const PAIRS={vin:["karaff","bolja","vitvin","bourgogne"],champagne:["vitvin","bolja","perla"],whisky:["karaff","bolja"],cocktail:["coupe","nora","boljahigh"],vatten:["boljahigh","karaff","bolja"],kaffe:["svavar","anga","kaffe"],te:["svavar","kaffe"],ol:["bolja","whisky"],dessert:["coupe","svavar"],karaff:["bourgogne","bolja"]};
const tnHuvud=(p,d)=>p.drinks.find(x=>x!=="vin")===d;
/* Platsen på bordet för ett glas: ett vinglas som främst är gjort för vitt hör till det vita vinet */
const rollFor=p=>ROLEOF[p.cat]==="vin"&&tnHuvud(p,"vitt")&&!p.drinks.includes("rott")?"vitt":ROLEOF[p.cat];
const ROLEOF={vin:"vin",champagne:"bubbel",cocktail:"drink",whisky:"avec",vatten:"vatten",karaff:"karaff",kaffe:"kaffe",te:"kaffe",dessert:"dessert",ol:"ol"};
function qa(p){return [
 ["Tål glaset diskmaskin?",dish(p)===1?"Ja, enligt tillverkaren. Ställ glasen så att de inte slår i varandra.":dish(p)===0?"Tillverkaren rekommenderar handdisk.":"Det vet vi inte än. Uppgiften visas när tillverkaren har bekräftat den."],
 ["Hur många glas ingår?",p.pack===1?(p.cat==="karaff"?"En karaff.":"Ett glas. Det säljs styckvis."):`${p.pack} glas i förpackningen. Det blir ${kr(per(p))} per glas.`],
 ["Kan jag köpa ett enstaka glas?",p.pack===1?"Ja, det säljs styckvis.":`Glasen säljs i förpackningar om ${p.pack}. Har du glaset i Mitt glasskåp trycker du på det och väljer Ett gick sönder.`],
 ["Är glaset blyfritt?",p.lead?leadTxt(p)+".":"Den uppgiften visar vi först när den är verifierad i tillverkarens produktblad. Vi gissar aldrig."],
 ["Vad händer om det kommer trasigt?","Då har du rätt att reklamera enligt lag. Hör av dig med en bild på skadan.[[v: Krossgarantin, som gäller glas som går sönder hemma, är ett exempel i visningsversionen.|[[kross: Krossgarantin gäller också om glaset går sönder hemma.|]]]]"]]}
let pState={};
function openProduct(id,om){ /* om: samma ruta ritas om, räknas inte som ett nytt besök */
  const p=byId[id]; if(!p)return;
  if(!om){pushRecent(id);track("view_item",{items:[itemOf(p)]})}document.title=p.name+" · SKÅL & CO";
  const fam=FAMILY[p.shape];
  const similar=P.filter(x=>x.id!==id&&FAMILY[x.shape]===fam).sort((a,b)=>Math.abs(per(a)-per(p))-Math.abs(per(b)-per(p))).slice(0,3);
  const complete=stockFirst(P.filter(x=>x.id!==id&&!sameSer(x,p)&&x.occ.some(o=>p.occ.includes(o))&&FAMILY[x.shape]!==fam)).slice(0,4);
  const specs=[["Glastyp",p.mat],["Färger",(p.cnames||[]).length?listJoin(p.cnames):""],["Volym",cl(p.vol)+" ("+Math.round(p.vol*10)+" ml)"],["Prisnivå",TIERN[tier(p)]],["Vikt",weightTxt(p)||"Uppgift saknas än. Vi gissar aldrig."],["Tillverkningsland",p.origin||"Visas när uppgiften är verifierad"],["Bly",leadTxt(p)],["Höjd",cm(p.h)],["Diameter",cm(p.d)],["Förpackning",packTxt(p)],["Diskmaskin",dishTxt(p)],["Tillverkning",p.props.includes("munblast")?"Munblåst":"Uppgift saknas än"],["Serie",p.series],["Produkt-ID",p.sku||"SK-"+p.id.toUpperCase()],["EAN",p.ean],["Varning",p.warn],["Tillverkare",p.maker||"Visas när avtalet med glasbruket är klart"],["Ansvarig i EU",p.eu]].filter(s=>s[1]);
  const mine=S.reviews.filter(r=>r.id===id);
  const revRow=r=>`<div style="padding:12px 0;border-bottom:1px solid var(--line)"><span style="color:var(--accent)" role="img" aria-label="${r.stars} av 5">${"★".repeat(r.stars)}</span> <b>Ditt omdöme</b><p style="color:var(--ink2)">${esc(r.text)}</p><small class="note">Bara du ser det.</small></div>`;
  const bought=S.orders.some(o=>!o.withdrawn&&(o.lines||[]).some(l=>l.id===id&&kvarAv(l)));
  const watching=S.watches.some(w=>!w.brand&&p.series&&(w.series===serK(p)||w.series===p.series));
  const owned=S.owned.some(o=>o.id===id);
  const canEngrave=p.props.includes("kristall")&&p.cat!=="karaff",engraveOn=fam==="stjalk"?"foten":"glaset";
  const series=stockFirst(P.filter(x=>x.id!==id&&sameSer(x,p))),serBuy=[p,...series].filter(inStock);
  const pairs=(PAIRS[p.cat]||[]).map(slot).filter((x,i,L)=>x&&inStock(x)&&x.id!==id&&!series.some(y=>y.id===x.id)&&L.indexOf(x)===i).slice(0,2);
  pState={id,tab:"foto",pour:0,shot:0};
  /* Direkt till ett glas: bild, namn och pris ligger redan i sidan (prodShell i pages.mjs). Bilden behålls, så att inget blinkar */
  const forst=modal.classList.contains("forst")?$("#mstage>img"):null;
  openModal(`<div class="pdp ny">
  <div class="gal">${pdpTabs()}
    <div class="mstage" id="mstage"></div>
    <div class="thumbs${pShots(p).length<2?" en":""}" id="pThumbs">${pShots(p).map((x,i)=>`<button data-shot="${i}" aria-pressed="${i===0}" aria-label="${esc(x[1])}"><img src="${esc(x[2])}" alt=""></button>`).join("")}</div>
  </div>
  <div class="body">${pdpTop(p)}
  <div class="opts"${inStock(p)?"":" hidden"}>
    ${canEngrave&&ADDP.grav!==null?`<label class="opt"><input type="checkbox" id="oGrav"> Gravyr på ${engraveOn}, +${kr(ADDP.grav)}${p.pack>1?" per förpackning":""}</label><label class="opt" id="oGravRow" hidden><input type="text" id="oGravTxt" maxlength="20" placeholder="Max 20 tecken, till exempel E &amp; J 2026" aria-label="Text för gravyr"></label><p class="note" id="oGravNote" style="margin:0 0 8px" hidden>Ett glas med gravyr görs efter din beställning och omfattas normalt inte av ångerrätten.</p>`:""}
    ${ADDP.wrap!==null?`<label class="opt"><input type="checkbox" id="oWrap"> Presentinslagning med kort, +${kr(ADDP.wrap)}${p.pack>1?" per förpackning":""}</label>`:""}
  </div>
  <div class="buy"><div class="pq" role="group" aria-label="Antal"${inStock(p)?"":" hidden"}><button type="button" id="qMinus" aria-label="Färre">−</button><output id="qN">1</output><button type="button" id="qPlus" aria-label="Fler">+</button></div><button class="btn ${inStock(p)?"btn-primary":"btn-ghost"}" id="pAdd"${inStock(p)?"":" disabled"}>${inStock(p)?"Lägg i varukorg":"Slut just nu"}</button><button class="small-btn" data-fav="${p.id}" aria-pressed="${isFav(p.id)}">${heartSvg} <span class="sv">Spara</span></button></div>
  <output class="q-sum" id="qSum" for="qN" hidden></output>
  ${inStock(p)?`<p class="deliv"><i${STOCK[p.id]?' style="background:#d9a55a"':""}></i>${stockTxt(p)}. Beställ i dag, hemma senast ${deliveryDate(SUP[p.sup][1])}.</p>${xmasLine(p)}`
    :`<p class="deliv out"><i></i>Slut just nu hos glasbruket. Spara glaset, så ligger det kvar i Mitt glasskåp.</p>${(alt=>alt.length?`<div class="pdp-alt"><span class="mono">Liknande glas i lager</span>${alt.map(x=>`<a href="glas/${x.id}/" class="pdp-alt-i"><img src="${img(x,true)}" alt="" width="48" height="60"><span><b>${esc(x.name)}</b><small>${kr(x.price)}</small></span></a>`).join("")}</div>`:"")(P.filter(x=>x.id!==p.id&&inStock(x)&&(x.cat===p.cat||FAMILY[x.shape]===FAMILY[p.shape])).sort((a,b)=>(b.cat===p.cat)-(a.cat===p.cat)||b.pop-a.pop).slice(0,3))}`}
  ${EUREK}<details class="pdp-more"><summary>Mer med glaset</summary>
  <div class="pdp-tools" role="group" aria-label="Mer med glaset">
    ${TRIAL_ON?'<button type="button" class="pt" id="pTrial">Lägg i provlådan</button>':""}
    <button type="button" class="pt" id="pTable">Se i en dukning</button>
    <button type="button" class="pt" id="pAsk">Fråga sommelieren</button>${drLank(p.id,p.shape,p.vol,"pt")}
    <button type="button" class="pt" id="pOwn" aria-pressed="${owned}">${owned?"Finns i mitt glasskåp":"Jag har detta glas"}</button>
    ${p.series?`<button type="button" class="pt" id="pWatch" aria-pressed="${watching}">Bevaka serien ${esc(p.series)}</button>`:""}
  </div>
  <div class="inline-form pdp-list"><select id="pList" aria-label="Välj lista">${S.lists.map(l=>`<option value="${esc(l.id)}">${esc(l.id==="onske"?l.name:qn(l.name))}</option>`).join("")}<option value="__ny">Ny lista</option></select><input id="pListNew" placeholder="Namn på listan, till exempel Bröllop" hidden aria-label="Namn på ny lista"><button class="small-btn" id="pListGo">Spara i lista</button></div>
  <div class="pdp-cmp"><label class="small-btn" style="cursor:pointer"><input type="checkbox" data-cmp="${p.id}" ${cmpSet.has(p.id)?"checked":""}> Jämför</label></div></details>
  ${p.why?`<div class="story story-why">${glasP(p,{cls:"gf-in"})}<h3>Varför formen fungerar</h3><p>${esc(p.why)}</p></div>`:""}
  ${p.story?`<div class="story"><h3>Berättelsen bakom glaset</h3><p>${esc(p.story)}</p></div>`:""}
  <div class="story"><h3>Skötselråd</h3><ul class="care">${care(p).map(c=>`<li>${c}</li>`).join("")}</ul></div>
  <table class="spectable">${specs.map(s=>`<tr><th>${s[0]}</th><td${/^(EAN|Serie|Tillverkare|Ansvarig i EU|Produkt-ID)$/.test(s[0])&&s[1]!=="Visas när avtalet med glasbruket är klart"?" data-notr":""}>${esc(s[1])}</td></tr>`).join("")}</table>
  ${similar.length?`<div class="story"><h3>Liknande form, annat pris</h3><div class="complete">${similar.map(x=>`<button data-open="${x.id}"><img src="${img(x,true)}" alt=""><b style="display:block;font-weight:500">${esc(x.name)}</b><span style="color:var(--muted)">${kr(per(x))} per glas · ${per(x)<per(p)?"billigare":"dyrare"}</span></button>`).join("")}</div></div>`:""}
  ${pairs.length&&inStock(p)?`<div class="story"><h3>Passar ihop med</h3><div class="pairs">${pairs.map(x=>`<label class="opt"><input type="checkbox" data-pair="${x.id}" checked><img src="${img(x,true)}" alt=""><span>${esc(x.name)}<small style="display:block;color:var(--muted)">${kr(x.price)}</small></span></label>`).join("")}</div><button class="small-btn" id="pPairs" style="margin-top:10px"></button></div>`:""}
  ${series.length?`<div class="story"><h3>Hela serien ${esc(p.series)}</h3><div class="complete">${series.slice(0,4).map(x=>`<button data-open="${x.id}"><img src="${img(x,true)}" alt=""><b style="display:block;font-weight:500">${esc(x.name)}</b><span style="color:var(--muted)">${inStock(x)?kr(x.price):"Slut just nu"}</span></button>`).join("")}</div><div class="ser-go">${inStock(p)&&serBuy.length>1&&serBuy.length<7?`<button class="small-btn" id="pSeries">${serBuy.length===series.length+1?"Köp hela serien":"Köp de som finns i lager"}, ${kr(serBuy.reduce((a,x)=>a+x.price,0))}</button>`:""}${series.length>4?`<a class="small-btn" href="handla/" data-go="serie:${esc(serK(p))}">Se hela serien (${series.length+1})</a>`:""}</div></div>`:""}
  ${complete.length?`<div class="story"><h3>Komplettera samlingen</h3><div class="complete">${complete.map(x=>`<button data-open="${x.id}"><img src="${img(x,true)}" alt=""><b style="display:block;font-weight:500">${esc(x.name)}</b><span style="color:var(--muted)">${kr(x.price)}</span></button>`).join("")}</div></div>`:""}
  <div class="reviews"><h3 style="font-family:var(--mono);font-weight:400;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:var(--accent)">Omdömen</h3>
    <div id="pRevs">${mine.length?mine.map(revRow).join(""):`<p class="note">Inga omdömen än. Här visar vi bara omdömen från verifierade köp.</p>`}</div>
    ${bought?`<form class="revform" id="revForm"><div class="stars-in" role="radiogroup" aria-label="Betyg">${[1,2,3,4,5].map(n=>`<button type="button" role="radio" aria-checked="${!!mine[0]&&mine[0].stars===n}" tabindex="${n===(mine[0]?mine[0].stars:1)?0:-1}" class="${mine[0]&&n<=mine[0].stars?"on":""}" data-star="${n}" aria-label="${n} av 5">★</button>`).join("")}</div><textarea id="revTxt" rows="3" maxlength="600" placeholder="Hur fungerar glaset hos dig?" aria-label="Ditt omdöme">${mine[0]?esc(mine[0].text):""}</textarea><p class="note" style="margin:0">Omdömet sparas i Mitt glasskåp, så att du minns vad du tyckte.</p><button class="btn btn-ink" style="justify-self:start;padding:11px 18px">${mine.length?"Spara ändringen":POINTS_ON?"Spara omdömet, +50 skålpoäng":"Spara omdömet"}</button></form>`:`<p class="note">Du kan skriva ett omdöme när du har köpt glaset här.</p>`}
  </div>
  <div class="story"><h3>Frågor och svar</h3><div class="faq qa">${qa(p).map(([q,a])=>`<details><summary>${q}<i></i></summary><div class="a">${a}</div></details>`).join("")}</div><button class="small-btn" id="pQ" style="margin-top:10px">Ställ en egen fråga</button></div>
  <p class="note">[[v:Måtten är exempel i visningsversionen. I butiken kommer de från tillverkarens verifierade produktdata.|Måtten kommer från tillverkaren. Ett handgjort glas kan skilja några millimeter.]]</p></div></div>
  <div class="buybar"><div><b>${kr(p.price)}</b><small class="note" style="display:block;margin:0">${packTxt(p)}</small></div><button class="btn ${inStock(p)?"btn-primary":"btn-ghost"}" data-pbuy${inStock(p)?"":" disabled"}>${inStock(p)?"Lägg i varukorg":"Slut just nu"}</button></div>`,p.name,"product");
  renderStage();
  if(forst){const n=$("#mstage>img");if(n&&n.getAttribute("src")===forst.getAttribute("src")){forst.classList.add("ok");n.replaceWith(forst)}setTimeout(()=>modal.classList.remove("forst"),900)}
  setTimeout(()=>{const d=$(".pdp.ny",modal);if(d)d.classList.remove("ny")},reduce?60:620);
  const mb=$("#mbody");hemmaLank(p);
  /* Raden längst ner på mobil vilar när den stora köpknappen syns, så att det bara finns en */
  const bar=$(".buybar",mb),big=$("#pAdd",mb);
  if(bar&&big&&"IntersectionObserver" in window)new IntersectionObserver(E=>bar.classList.toggle("off",E[E.length-1].isIntersecting),{threshold:.6}).observe(big);
  $$("[data-mt]",mb).forEach(b=>b.addEventListener("click",()=>{pState.tab=b.dataset.mt;$$("[data-mt]",mb).forEach(x=>x.setAttribute("aria-selected",String(x===b)));renderStage()}));
  $$("[data-shot]",mb).forEach(b=>b.addEventListener("click",()=>{pState.shot=+b.dataset.shot;pState.tab="foto";$$("[data-mt]",mb).forEach(x=>x.setAttribute("aria-selected",String(x.dataset.mt==="foto")));$$("[data-shot]",mb).forEach(x=>x.setAttribute("aria-pressed",String(x===b)));renderStage()}));
  let qty=1;const ettNu=()=>p.price+($("#oGrav",mb)?.checked?ADDP.grav:0)+($("#oWrap",mb)?.checked?ADDP.wrap:0);
  const upd=()=>{const g=$("#oGrav",mb)?.checked;if($("#oGravRow",mb))$("#oGravRow",mb).hidden=$("#oGravNote",mb).hidden=!g;const ett=ettNu();$("#pPrice",mb).textContent=kr(ett);const bb=$(".buybar b",mb);if(bb){bb.textContent=kr(ett*qty);bb.nextElementSibling.textContent=qty<2?packTxt(p):p.pack>1?`${qty} × ${packTxt(p)}`:qty+" st"}
    const q=$("#qSum",mb);q.hidden=qty<2;q.innerHTML=qty<2?"":`<span>${qty*p.pack} ${p.pack>1?"glas":"st"}</span><b>${kr(ett*qty)}</b>`};
  const upd2=()=>{upd();parT();serT()};$("#oGrav",mb)?.addEventListener("change",upd2);$("#oWrap",mb)?.addEventListener("change",upd2);
  const setQ=n=>{if(n>QMAX)toast(`Högst ${QMAX} av samma vara. Hör av dig om du behöver fler.`);qty=Math.max(1,Math.min(QMAX,n));$("#qN",mb).textContent=qty;upd2()};
  $("#qMinus",mb).addEventListener("click",()=>setQ(qty-1));$("#qPlus",mb).addEventListener("click",()=>setQ(qty+1));
  const addMain=n=>{const g=$("#oGrav",mb)?.checked,txt=($("#oGravTxt",mb)?.value||"").trim();if(g&&!fieldErrs([["oGravTxt",!!txt,"Skriv texten för gravyren."]]))return false;return addCart(p.id,n,true,{grav:g?txt:"",wrap:$("#oWrap",mb)?.checked})!==false};
  const buy=()=>{if(addMain(qty))openCart(true)};
  $("#pTable",mb).addEventListener("click",()=>{const role=rollFor(p);if(role){T.pick[role]=p.id;T.on.add(role)}pendingSeason=null;if(!role)T.why="";
    /* Adressen till glaset byts mot sidan under, annars backar webbläsaren förbi studion */
    history.replaceState(null,"",openedByUs&&underHref?underHref:urlFor(curView));openedByUs=false;closeModal(true);goto("dukning")});
  $("#pQ",mb).addEventListener("click",()=>openConc(null,inLang(`Jag har en fråga om ${p.name}:`)+" "));
  $("#pSeries",mb)?.addEventListener("click",()=>{if(!addMain(qty))return;serBuy.filter(x=>x!==p).forEach(x=>addCart(x.id,1,true));openCart(true)});
  /* Priset på knappen är det som hamnar i varukorgen, med antal och tillval för glaset man tittar på */
  const serT=()=>{const b=$("#pSeries",mb);if(b)b.textContent=`${serBuy.length===series.length+1?"Köp hela serien":"Köp de som finns i lager"}, ${kr(serBuy.reduce((a,x)=>a+(x===p?ettNu()*qty:x.price),0))}`};
  /* Summan för glaset och de man har valt står på knappen, så att inget kommer som en överraskning i varukorgen */
  const parT=()=>{const b=$("#pPairs",mb);if(!b)return;const L=$$("[data-pair]",mb).filter(c=>c.checked).map(c=>byId[c.dataset.pair]),ett=ettNu();
    b.textContent=`Lägg ${L.length+1} ${L.length?"sorter":"sort"} i varukorgen, ${kr(ett*qty+L.reduce((a,x)=>a+x.price,0))}`};
  $$("[data-pair]",mb).forEach(c=>c.addEventListener("change",parT));parT();
  $("#pPairs",mb)?.addEventListener("click",()=>{if(!addMain(qty))return;$$("[data-pair]",mb).filter(c=>c.checked).forEach(c=>addCart(c.dataset.pair,1,true));openCart(true)});
  $("#pAdd",mb).addEventListener("click",buy);$("[data-pbuy]",mb).addEventListener("click",buy);
  $("#pTrial",mb)?.addEventListener("click",()=>{trialAdd(p.id)});
  $("#pWatch",mb)?.addEventListener("click",e=>{const i=S.watches.findIndex(w=>!w.brand&&(w.series===serK(p)||w.series===p.series));if(i>=0){S.watches.splice(i,1);toast("Du bevakar inte längre "+qn(p.series))}else{S.watches.push({series:serK(p),snap:watchSnap(P.filter(x=>sameSer(x,p)||x===p)),ts:Date.now()});toast("Du bevakar nu serien "+qn(p.series)+". Den ligger i Mitt glasskåp.")}save();e.currentTarget.setAttribute("aria-pressed",String(i<0))});
  /* Att ta bort glasen går att ångra, annars försvinner tolv glas på ett tryck */
  $("#pOwn",mb).addEventListener("click",e=>{const b=e.currentTarget,i=S.owned.findIndex(o=>o.id===p.id),rita=()=>{const on=S.owned.some(o=>o.id===p.id);b.textContent=on?"Finns i mitt glasskåp":"Jag har detta glas";b.setAttribute("aria-pressed",String(on))};
    if(i>=0){const was=JSON.stringify(S.owned);S.owned.splice(i,1);save();toastUndo(p.name+" är borttaget ur ditt glasskåp",()=>{S.owned=JSON.parse(was);save();rita()})}
    else{S.owned.push({id:p.id,name:p.name,shape:p.shape,count:p.pack});save();toast(p.name+" finns nu i ditt glasskåp");nudgeLogin("sparat")}
    rita()});
  $("#pAsk",mb).addEventListener("click",()=>openConc(`Berätta om ${p.name}. Vad passar det till och hur sköter jag det?`));
  $("#pList",mb).addEventListener("change",e=>{$("#pListNew",mb).hidden=e.target.value!=="__ny";if(e.target.value==="__ny")$("#pListNew",mb).focus()});
  $("#pListGo",mb).addEventListener("click",()=>{let lid=$("#pList",mb).value;
    if(lid==="__ny"){const inp=$("#pListNew",mb),sel=$("#pList",mb),name=inp.value.trim().slice(0,40);if(!name){toast("Ge listan ett namn");inp.focus();return}
      const old=S.lists.find(l=>l.name.toLowerCase()===name.toLowerCase());
      if(old)lid=old.id;else{lid="l"+Date.now();S.lists.push({id:lid,name,type:/bröllop/i.test(name)?"brollop":"egen",items:[]});const o=document.createElement("option");o.value=lid;o.textContent=name;sel.insertBefore(o,sel.lastElementChild)}
      sel.value=lid;inp.value="";inp.hidden=true}
    const L=S.lists.find(l=>l.id===lid);if(L.items.includes(p.id)){toast(p.name+" finns redan i "+qn(L.name));return}L.items.push(p.id);save();toast(p.name+" sparad i "+qn(L.name))});
  let stars=mine[0]?mine[0].stars:0;
  const starS=n=>{stars=n;$$("[data-star]",mb).forEach(x=>{const v=+x.dataset.star;x.classList.toggle("on",v<=n);x.setAttribute("aria-checked",String(v===n));x.tabIndex=v===n?0:-1})};
  $$("[data-star]",mb).forEach(b=>{b.addEventListener("click",()=>starS(+b.dataset.star));
    b.addEventListener("keydown",e=>{const d={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];if(!d)return;e.preventDefault();const n=Math.max(1,Math.min(5,(stars||1)+(stars?d:0)));starS(n);$(`[data-star="${n}"]`,mb).focus()})});
  $("#revForm",mb)?.addEventListener("submit",e=>{e.preventDefault();const t=$("#revTxt",mb).value.trim();if(!stars||t.length<5){toast("Välj betyg och skriv några ord");return}
    const first=!S.reviews.some(r=>r.id===p.id)&&!S.pointsLog.some(l=>l.why==="Recension av "+p.name);
    S.reviews=S.reviews.filter(r=>r.id!==p.id);S.reviews.push({id:p.id,stars,text:t.slice(0,600),ts:Date.now()});if(first)addPoints(50,"Recension av "+p.name);save();toast(first&&POINTS_ON?"Tack! 50 skålpoäng tillagda":first?"Omdömet är sparat":"Omdömet är ändrat");
    /* Bara omdömet ritas om, så att man stannar där man är på sidan */
    $("#pRevs",mb).innerHTML=revRow(S.reviews.find(r=>r.id===p.id));$("#revForm .btn",mb).textContent="Spara ändringen"});
}
function renderStage(){const s=$("#mstage");if(s)refocus(s,drawStage)}
/* Bilden som ligger under tas bort först när den nya har tonat in */
function wasOut(st){
  const im=$(":scope>img",st),w=$(".was",st);if(!im||!w)return;
  const bort=()=>setTimeout(()=>w.remove(),700);
  if(im.complete)bort();else{im.addEventListener("load",bort);im.addEventListener("error",bort)}
}
function drawStage(){
  const p=byId[pState.id],st=$("#mstage");if(!st)return;
  $("#pThumbs").hidden=pState.tab!=="foto";
  if(pState.tab==="foto"){
    const src=pState.shot===0?img(p):(pShots(p)[pState.shot]||pShots(p)[0])[0],ask=src.includes("s-ask"); /* asken visar ett annat glas, och det ska stå */
    /* Den förra bilden ligger kvar under tills den nya är framme, så att bytet blir en mjuk toning och aldrig en svart ruta */
    const old=$(":scope>img",st),under=old&&old.naturalWidth&&old.getAttribute("src")!==src?old.getAttribute("src"):"";
    st.innerHTML=`${under?`<div class="was" aria-hidden="true"><img src="${esc(under)}" alt=""></div>`:""}<img src="${src}" alt="${ask?"Så packas det":esc(p.name)}">${ask?`<span class="shot-cap"><b>Så packas det.</b> Glaset på bilden är ett exempel.</span>`:""}`+(ask?"":hemmaKnapp(p));
    if(under)wasOut(st);
  } else if(pState.tab==="hemma"){st.innerHTML=hemmaRuta(p)} else if(pState.tab==="form"){
    const pl=pours(p),[lab,cl]=pl[pState.pour]||pl[0];
    const frac=Math.min(1,cl/p.vol);
    const lvl=fillY(p.shape,frac),was=pState.lvl??0;pState.lvl=lvl;
    /* Glaset och handen i samma skala, så stora som ryms, och mitt i rutan */
    const ppc=340/Math.max(p.h+2,21.5),gh=p.h*ppc,gw=p.d*ppc,hw=8.5*ppc,cx=(400-(gw+30+hw))/2+gw/2,hx=cx+gw/2+30;
    st.innerHTML=`<div class="form" style="background:linear-gradient(180deg,#221c18,#141110);color:#eee5d6">
      <svg viewBox="0 0 400 470" role="img" aria-label="${esc(p.name)} i skala bredvid en hand">
        <line x1="20" y1="400" x2="380" y2="400" stroke="#6b5f52" stroke-width="1"/>
        <g transform="${placeSil(p.shape,cx,400,gw,gh)}"><path id="pLiq" fill="${pourC(p,lab)}" d="${liquid(p.shape,was)}"/><path d="${SH[p.shape]}" fill="none" stroke="#eee5d6" stroke-width="2.4" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round"/></g>
        <line x1="${cx-gw/2-12}" y1="${400-gh*lvl}" x2="${cx+gw/2+12}" y2="${400-gh*lvl}" stroke="#c49a5e" stroke-dasharray="4 4"/>
        <g transform="translate(${hx},${400-19*ppc})" opacity=".55"><path d="${HAND}" transform="scale(${ppc/10})" fill="none" stroke="#a89c8c" stroke-width="1.6" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"/><text x="${hw/2}" y="${19*ppc+18}" text-anchor="middle" font-family="IBM Plex Mono,monospace" font-size="11" fill="#a89c8c" letter-spacing="1">HAND 19 CM</text></g>
        <text x="${cx}" y="${400-gh-14}" text-anchor="middle" font-family="IBM Plex Mono,monospace" font-size="12" fill="#c49a5e" letter-spacing="1">${esc(cm(p.h).toUpperCase())} · Ø ${esc(cm(p.d).toUpperCase())}</text>
        <text x="200" y="452" text-anchor="middle" font-family="Hanken Grotesk,sans-serif" font-size="15" fill="#d9cfbf">${pourTxt(p,lab,cl)}</text>
      </svg></div>
      <div class="pourbar" role="group" aria-label="Häll upp">${pl.map((x,i)=>`<button data-pour="${i}" aria-pressed="${i===pState.pour}">${esc(x[0])}</button>`).join("")}</div>`+hemmaKnapp(p);
    /* Drycken stiger eller sjunker till den nya nivån */
    const lq=$("#pLiq",st),t0=performance.now(),D=reduce?1:900;
    (function up(t){if(!lq.isConnected)return;const k=Math.min(1,Math.max(0,(t-t0)/D)),e=1-Math.pow(1-k,3);lq.setAttribute("d",liquid(p.shape,was+(lvl-was)*e));if(k<1)requestAnimationFrame(up)})(reduce?t0+1:t0);
    $$("[data-pour]",st).forEach(b=>b.addEventListener("click",()=>{pState.pour=+b.dataset.pour;renderStage()}));
  }
}


/* ---------- Varukorg ---------- */
let cart=[],rawCart=null;
/* Rader som inte går att förstå faller bort. Antalet hålls mellan 1 och QMAX */
function readCart(raw){
  let a=[];try{a=JSON.parse(raw||"[]")}catch(e){}
  return (Array.isArray(a)?a:[]).filter(l=>isObj(l)&&(byId[l.id]||(l.id==="provlada"&&Array.isArray(l.items)))).map(l=>{
    const grav=typeof l.grav==="string"?l.grav:"",items=Array.isArray(l.items)?l.items:null;
    return {key:l.id+"|"+grav+"|"+(l.wrap?1:0)+(items?"|"+items.join(","):""),id:l.id,q:Math.min(QMAX,Math.max(1,Math.round(+l.q)||1)),grav,wrap:!!l.wrap,items}});
}
try{rawCart=localStorage.getItem("skal-cart");cart=readCart(rawCart)}catch(e){}
const badge=$("#badge"), drawer=$("#drawer");
const unit=l=>l.id==="provlada"?149:byId[l.id].price+(l.grav?ADDP.grav||0:0)+(l.wrap?ADDP.wrap||0:0);
const cartTotal=()=>cart.reduce((a,l)=>a+unit(l)*l.q,0);
function saveCart(){try{const raw=JSON.stringify(cart);localStorage.setItem("skal-cart",raw);rawCart=raw}catch(e){}}
/* Samma varukorg i alla flikar. Står kassan öppen stängs den, eftersom summan inte längre stämmer */
function pullCart(){
  let raw=null;try{raw=localStorage.getItem("skal-cart")}catch(e){return}
  if(!raw||raw===rawCart)return;
  rawCart=raw;cart=readCart(raw);renderCart();
  if($("#coForm")){closeModal();openCart(true);toast("Varukorgen ändrades i en annan flik.")}
}
function pullTabs(){pullState();pullCart()}
addEventListener("storage",e=>{if(e.key===KEY)pullState();else if(e.key==="skal-cart")pullCart()});
addEventListener("pageshow",e=>{if(e.persisted)pullTabs()});
document.addEventListener("visibilitychange",()=>{if(!document.hidden){pullTabs();cloudPull()}});
function addCart(id,q=1,quiet,opt={}){
  if(byId[id]&&byId[id].avail===false){toast(byId[id].name+" är slut just nu.");return false}
  const key=id+"|"+(opt.grav||"")+"|"+(opt.wrap?1:0)+(opt.items?"|"+opt.items.join(","):"");
  const L=cart.find(l=>l.key===key);
  if(id!=="provlada")track("add_to_cart",{items:[itemOf(byId[id],q)]});else track("add_to_cart",{items:[{item_id:"provlada",item_name:"Provlåda",price:149,quantity:1}]});
  /* Högst QMAX av samma vara, som plusknappen i varukorgen */
  const had=L?L.q:0,nq=Math.min(QMAX,had+q);if(nq===had){toast(`Högst ${QMAX} av samma vara. Hör av dig om du behöver fler.`);return false}
  if(L)L.q=nq;else cart.push({key,id,q:nq,grav:opt.grav||"",wrap:!!opt.wrap,items:opt.items||null});
  saveCart();renderCart();popIt(badge);
  if(had+q>QMAX){toast(`Högst ${QMAX} av samma vara. Varukorgen har nu ${QMAX}.`);return true}
  if(!quiet){if(byId[id]&&!drawer.classList.contains("open"))toastCart(byId[id]);else toast((id==="provlada"?"Provlådan":byId[id].name)+" ligger i varukorgen")}
}
document.addEventListener("click",e=>{
  const a=e.target.closest("[data-add]");if(a){e.preventDefault();addCart(a.dataset.add,+(a.dataset.qty||1),false);return}
  const q=e.target.closest("[data-q]");if(q){const cut=q.dataset.q.lastIndexOf("~"),k=q.dataset.q.slice(0,cut),d=q.dataset.q.slice(cut+1);const L=cart.find(l=>l.key===k);if(L){if(+d>0&&L.q>=QMAX){toast(`Högst ${QMAX} av samma vara. Hör av dig om du behöver fler.`);return}if(+d<0&&L.q<=1){cartOut(L);return}L.q+=+d;if(+d<0&&byId[L.id])track("remove_from_cart",{items:[itemOf(byId[L.id],1)]})}saveCart();renderCart()}
  const del=e.target.closest("[data-del]");if(del){const L=cart.find(l=>l.key===del.dataset.del);if(L)cartOut(L);return}
  if(e.target.closest("#drawer .line a[data-open]"))openCart(false);
  const cl=e.target.closest("[data-close]");/* Andra klicket i ett dubbelklick på köpknappen hamnar på bakgrunden */if(cl&&!(cl.classList.contains("shade")&&performance.now()-cartAt<600))openCart(false);
});
/* En rad som tas bort går att ångra, med gravyr och antal som förut */
function cartOut(L){const i=cart.indexOf(L);if(byId[L.id])track("remove_from_cart",{items:[itemOf(byId[L.id],L.q)]});cart.splice(i,1);saveCart();renderCart();
  toastUndo((L.id==="provlada"?"Provlådan":byId[L.id].name)+" är borttaget ur varukorgen",()=>{const x=cart.find(l=>l.key===L.key);if(x)x.q=Math.min(QMAX,x.q+L.q);else cart.splice(Math.min(i,cart.length),0,L);saveCart();renderCart()})}
$("#cartBtn").addEventListener("click",()=>openCart(true));
let cartAt=0;
function openCart(on){if(on&&!drawer.classList.contains("open"))cartAt=performance.now();const was=drawer.classList.contains("open");drawer.classList.toggle("open",on);drawer.setAttribute("aria-hidden",String(!on));drawer.inert=!on;document.documentElement.classList.toggle("lock",on);
  if(on){if(!was)cartFrom=document.activeElement;$("[data-close].icon-btn",drawer).focus()}else if(was){const t=cartFrom&&document.contains(cartFrom)&&cartFrom.offsetParent!==null?cartFrom:$("#cartBtn");t.focus({preventScroll:true})}}
let cartFrom=null;
function renderCart(){refocus($("#lines"),drawCart)}
function drawCart(){
  let n=0;const sups=new Set();
  const rows=cart.map(l=>{n+=l.q;
    if(l.id==="provlada"){sups.add("A");return `<div class="line"><img src="assets/s-ask.webp" alt=""><div><b>Provlåda</b><span>${l.items.map(i=>byId[i]?.name).filter(Boolean).map(esc).join(", ")}</span><div class="qty"><button data-q="${esc(l.key)}~-1" aria-label="Minska antalet provlådor">−</button>${l.q}<button data-q="${esc(l.key)}~1" aria-label="Öka antalet provlådor">+</button></div></div><span>${kr(149*l.q)}</span></div>`}
    const p=byId[l.id];sups.add(p.sup);
    return `<div class="line"><a href="glas/${p.id}/" data-open="${p.id}" tabindex="-1" aria-hidden="true"><img src="${img(p,true)}" data-pimg="${p.id}" alt=""></a><div><b><a href="glas/${p.id}/" data-open="${p.id}">${esc(p.name)}</a></b><span>${inStock(p)?"":`<em class="line-out">Slut just nu. Ta bort glaset för att gå vidare.</em>`}${packTxt(p)}${l.grav?` · gravyr: ”${esc(l.grav)}”`:""}${l.wrap?" · presentinslagning":""}</span><div class="qty"><button data-q="${esc(l.key)}~-1" aria-label="Minska antalet ${esc(p.name)}">−</button>${l.q}<button data-q="${esc(l.key)}~1" aria-label="Öka antalet ${esc(p.name)}"${l.q>=QMAX||!inStock(p)?" disabled":""}>+</button><button type="button" class="linkbtn line-del" data-del="${esc(l.key)}">Ta bort<span class="sr-only"> ${esc(p.name)}</span></button></div></div><span>${kr(unit(l)*l.q)}</span></div>`});
  const t=cartTotal();
  badge.textContent=n;badge.classList.toggle("on",n>0);$("#cartBtn").setAttribute("aria-label",`Varukorg, ${n} varor`);
  $("#lines").innerHTML=(rows.join("")||`<div class="cart-empty"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="M20 94 V44 A30 30 0 0 1 80 44 V94 Z" fill="none" stroke="currentColor" stroke-width="2.5"/><g fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M35 36 C34 60 42 67 50 67 C58 67 66 60 65 36"/><path d="M50 67 V83"/><path d="M41 86 H59"/></g></svg><h3>Här är det tomt än.</h3><p>Glasguiden hjälper dig att hitta rätt glas på en minut.</p><div class="cart-empty-go"><a class="btn btn-ink" href="glasguiden/" data-close>Hitta ditt glas</a><a class="btn btn-ghost" href="handla/" data-close>Se hela butiken</a></div></div>`)+(sups.size>1?`<p class="split">Din order skickas i ${sups.size} paket direkt från glasbruken. Du får spårning för varje paket.</p>`:"");
  $("#total").textContent=kr(t);
  const left=Math.max(0,SHIP.free-t);
  // Förslag som räcker till fri frakt: billigaste glaset som täcker det som fattas och inte redan ligger i korgen
  const inCart=new Set(cart.map(l=>l.id)),tip=left&&left<=500?P.filter(p=>!inCart.has(p.id)&&inStock(p)&&p.price>=left).sort((a,b)=>a.price-b.price)[0]:null;
  $("#ship").innerHTML=`<div class="ship-g">${glasF("vitt",Math.min(1,shipWas)*.8,"var(--accent)")}<p>`+(left?`Du har <b>${kr(left)}</b> kvar till fri frakt.`:"Du har fri frakt till ombud och paketskåp.")+"</p></div>"+(tip?`<div class="ship-tip"><img src="${img(tip,true)}" alt=""><span><b>${esc(tip.name)}</b><small>${kr(tip.price)}, ger fri frakt</small></span><button type="button" class="small-btn" data-shipadd="${tip.id}">Lägg till</button></div>`:"");shipGlass(Math.min(1,t/SHIP.free));
  const outN=cart.filter(l=>byId[l.id]&&!inStock(byId[l.id])).length;
  $("#checkout").disabled=!cart.length||outN>0;drawer.classList.toggle("is-empty",!cart.length);
}

$("#ship").addEventListener("click",e=>{const b=e.target.closest("[data-shipadd]");if(b)addCart(b.dataset.shipadd,1)});

/* Raderna i ett köp bär med sig namn, pris och förpackning. Kvittot ska stämma även när glaset har utgått eller fått nytt pris */
const orderLines=L=>L.map(l=>({id:l.id,q:l.q,grav:l.grav,wrap:l.wrap,items:l.items,n:l.id==="provlada"?"Provlåda":byId[l.id]?.name||"",kr:unit(l),pk:byId[l.id]?.pack||1}));
/* Köpta glas läggs i Mitt glasskåp */
function addOwned(L){L.forEach(l=>{const p=byId[l.id];if(!p)return;const o=S.owned.find(x=>x.id===p.id);if(o)o.count+=p.pack*l.q;else S.owned.push({id:p.id,name:p.name,shape:p.shape,count:p.pack*l.q})})}
/* ---------- Kassa (visning) ---------- */
let coKeep={};
/* Fel i ett formulär står vid fältet och ligger kvar tills det är rättat. Det första fältet får fokus.
   L är [id, godkänd?, text]. Ger true när allt stämmer */
function fieldErrs(L){let first=null;
  L.forEach(([id,ok,msg])=>{const x=$("#"+id);if(!x)return;let e=$("#"+id+"Err");
    if(ok){x.removeAttribute("aria-invalid");if(e)e.remove();x.removeAttribute("aria-describedby");return}
    if(!e){e=document.createElement("p");e.className="f-err";e.id=id+"Err";x.after(e);x.setAttribute("aria-describedby",e.id);
      x.addEventListener("input",()=>fieldErrs([[id,true]]),{once:true})}
    e.textContent=msg;x.setAttribute("aria-invalid","true");first=first||x});
  if(first)first.focus();return !first}
const mailOk=v=>/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v);
$("#checkout").addEventListener("click",()=>{
  if(!cart.length||cart.some(l=>byId[l.id]&&!inStock(byId[l.id])))return;openCart(false);$("#toast").classList.remove("on");if(modal.classList.contains("open")&&modal.dataset.kind==="product"){history.replaceState(null,"",openedByUs&&underHref?underHref:urlFor(curView));openedByUs=false;closeModal(true)}track("begin_checkout",{value:cartTotal()});
  const t=cartTotal(),sups=new Set(cart.map(l=>l.id==="provlada"?"A":byId[l.id].sup));
  const free=t>=SHIP.free,DEL=[["ombud","Hämta hos ombud",free?0:SHIP.ombud],["skap","Paketskåp",free?0:SHIP.skap],["hem","Hemleverans kväll",SHIP.hem]];
  openModal(`<div class="co"><span class="mono">Kassa · visningsversion</span><h2 style="margin:8px 0 6px;font-size:clamp(28px,3vw,40px)">Nästan klart.</h2><p class="note" style="margin-bottom:10px">Inget köp genomförs och ingen betalning tas. Så här kommer kassan att fungera.</p>
  <form id="coForm" class="co-grid" novalidate><div>
    <h3>Dina uppgifter</h3><p class="note" style="margin:0 0 8px">Du kan handla som gäst. Konto behövs inte.</p>
    <div class="f-w"><label for="coName">För- och efternamn</label><input class="field" id="coName" autocomplete="name" required></div>
    <div class="f-w"><label for="coMail">E-post för orderbekräftelse</label><input class="field" id="coMail" type="email" autocomplete="email" required></div>
    <h3>Leverans</h3>
    ${DEL.map((o,i)=>`<label class="radio"><input type="radio" name="del" value="${o[0]}" data-fee="${o[2]}" ${i===0?"checked":""}> ${o[1]}<span>${o[2]?kr(o[2]):"Fri frakt"}</span></label>`).join("")}
    <div id="coAddr" class="co-addr" hidden><div class="f-w"><label for="coStreet">Gatuadress</label><input class="field" id="coStreet" autocomplete="street-address"></div><div class="f-w"><label for="coZip">Postnummer</label><input class="field" id="coZip" autocomplete="postal-code" inputmode="numeric" pattern="[0-9 ]{5,6}"></div><div class="f-w"><label for="coCity">Ort</label><input class="field" id="coCity" autocomplete="address-level2"></div></div>
    <h3>Betalning</h3>
    ${/* Betaltjänstlagen 7 a kap: ett sätt att betala på kredit får inte ligga först eller vara förvalt */[["kort","Kort, Apple Pay eller Google Pay"],["swish","Swish"],["klarna","Klarna, betala senare"]].map((o,i)=>`<label class="radio"><input type="radio" name="pay" value="${o[0]}" ${i===0?"checked":""}> ${o[1]}</label>`).join("")}
  </div><div>
    <div class="co-ord"><h3>Din order</h3><button type="button" class="linkbtn" id="coBack">Ändra varukorgen</button></div>
    ${cart.map(l=>`<div class="co-row"><span><span>${l.q} × ${l.id==="provlada"?"Provlåda":esc(byId[l.id].name)}</span>${byId[l.id]?.pack>1?`<small>${packTxt(byId[l.id])}</small>`:""}${l.grav?`<small>gravyr: ”${esc(qn(l.grav))}”</small>`:""}${l.wrap?"<small>presentinslagning</small>":""}</span><span>${kr(unit(l)*l.q)}</span></div>`).join("")}
    <div class="co-row"><span>Frakt</span><span id="coShip">${DEL[0][2]?kr(DEL[0][2]):"Fri frakt"}</span></div>
    <div class="co-row co-sum" aria-live="polite"><b>Totalt</b><b id="coTotal">${kr(t+DEL[0][2])}</b></div>
    ${sups.size>1?`<p class="split" style="margin:0 0 12px">Kommer i ${sups.size} paket, med spårning för varje.</p>`:""}
    ${POINTS_ON?`<p class="note">Du får ${Math.floor(t/10)} skålpoäng för köpet.</p>`:""}<p class="note">Du har 14 dagars ångerrätt enligt lag. Ångra med knappen Ångra avtalet här i sidfoten eller vid köpet i Mitt glasskåp. 60 dagars öppet köp är ett exempel i visningsversionen. Läs <a href="villkor/" data-lj="l-kop">köpvillkoren</a>.</p>${EUREK}
    <button class="btn btn-primary" style="width:100%;margin-top:10px">Köp och betala (visning)</button>
  </div></form></div>`,"Kassa","co");
  const fee=()=>+($('#coForm input[name="del"]:checked')?.dataset.fee||0);
  $("#coForm").addEventListener("change",e=>{if(e.target.name!=="del")return;$("#coShip").textContent=fee()?kr(fee()):"Fri frakt";$("#coTotal").textContent=kr(t+fee());
    const home=e.target.value==="hem";$("#coAddr").hidden=!home;/* Dolda fält stängs av, annars kan ett felskrivet postnummer stoppa köpet utan att kunden ser varför */$$("#coAddr input").forEach(i=>{i.required=home;i.disabled=!home})});
  $("#coBack").addEventListener("click",()=>{closeModal();openCart(true)});
  $$("#coAddr input").forEach(i=>i.disabled=true);
  /* Det man skrivit ligger kvar om man råkar stänga kassan. Det sparas bara så länge fliken är öppen */
  $$("#coForm .field").forEach(i=>{if(coKeep[i.id])i.value=coKeep[i.id]});
  $("#coForm").addEventListener("input",e=>{if(e.target.id)coKeep[e.target.id]=e.target.value;else if(e.target.type==="radio")coKeep[e.target.name]=e.target.value});
  ["del","pay"].forEach(n=>{const x=coKeep[n]&&$(`#coForm input[name="${n}"][value="${coKeep[n]}"]`);if(x&&!x.checked){x.checked=true;x.dispatchEvent(new Event("change",{bubbles:true}))}});
  $("#coForm").addEventListener("submit",e=>{e.preventDefault();
    const ok=fieldErrs([["coName",v=>v.length>1,"Skriv ditt namn."],["coMail",v=>mailOk(v),"Skriv en giltig e-postadress."],["coStreet",v=>v.length>2,"Skriv din gatuadress."],["coZip",v=>/^\d{3}\s?\d{2}$/.test(v),"Postnumret ska ha fem siffror."],["coCity",v=>v.length>1,"Skriv din ort."]].map(([id,f,m])=>{const x=$("#"+id);x.value=x.value.trim();return [id,x.disabled||f(x.value),m]}));
    if(!ok)return;
    coKeep={};$("#toast").classList.remove("on");
    const pick=n=>($(`#coForm input[name="${n}"]:checked`)||{}).value||"";
    const order={id:"SK"+String(Date.now()).slice(-6),ts:Date.now(),total:t+fee(),ship:fee(),del:pick("del"),pay:pick("pay"),pts:Math.floor(t/10),lines:orderLines(cart)};
    S.orders.unshift(order);
    addOwned(cart);
    addPoints(Math.floor(t/10),"Köp "+order.id);track("purchase",{transaction_id:order.id,value:t,shipping:order.ship,currency:"SEK"});
    const gava=giftBought(order.lines); // före save(), som ritar om listan när den ligger under kassan
    cart=[];saveCart();renderCart();save();
    $("#mbody").innerHTML=`<div class="co" style="text-align:center;padding:clamp(32px,4vw,56px) clamp(20px,6vw,80px) clamp(40px,6vw,80px)">${skalSvg(order.lines.map(l=>l.id))}<span class="mono">Order ${order.id} · visning</span><h2 style="margin:12px 0" tabindex="-1" id="coDone">Tack för din beställning.</h2><p class="note" style="margin:0 auto 12px">Visningsversion: inget är betalt och inget skickas.</p><p class="lead" style="margin:0 auto">Glasen finns nu i Mitt glasskåp. Där kan du ersätta ett trasigt glas med två klick och se vad som saknas i serien.</p><div class="ctas" style="justify-content:center;margin-top:24px;display:flex;gap:10px;flex-wrap:wrap"><a class="btn btn-ink" href="glasskap/" data-mclose data-gkgo="kop">Se köpet i Mitt glasskåp</a><button class="btn btn-ghost" data-mclose>Fortsätt handla</button></div>${authOn()&&!AUTH.failed&&!AUTH.user?`<p class="note rc-konto"><span>Köpet sparas bara i den här webbläsaren.</span> <button type="button" class="linkbtn" data-login>Spara det på ett konto</button></p>`:""}
      <div class="rc-ord">${orderCard(order,true)}</div>
      ${gava?`<div class="rc-gava"><p>Du köpte från listan <b>${esc(qn(gava.name))}</b>. Markera glaset som köpt, så köper ingen annan samma.</p><a class="btn btn-ghost" href="#lista-${esc(gava.id)}" data-mclose>Öppna listan</a></div>`:""}
      <div class="rc-use"><span class="mono">Så använder du glasen</span>${[...new Set(order.lines.map(l=>l.id))].map(id=>byId[id]).filter(Boolean).map((p,i)=>`<details class="use-d"${i?"":" open"}><summary>${esc(p.name)}</summary>${useCard(p)}</details>`).join("")}</div></div>`;
    $(".box",modal).scrollTop=0;$("#coDone").focus({preventScroll:true});
  });
});
