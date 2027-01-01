/* ---------- Skåpet: glasen man har hemma på riktiga hyllor ----------
   Varje glas ritas i skala efter sina mått. Välj kvällens dryck, så fylls rätt glas. Tryck på ett glas för att se hur det används.
   Streckade glas saknas i en serie man har börjat på. Egna glas har inga kända mått och ritas med vanliga mått för formen. */
const SKHYLL=[["Vin och bubbel",["rott","vitt","flojt","coupe","karaff"]],["Drinkar, öl och vatten",["cocktail","whisky","highball","ol","tumbler"]],["Kaffe, te och dessert",["kaffe","dubbel","te","dessert"]]];
const SKDIM={...FORM3,coupe:{h:16,d:11},highball:{h:15,d:7},kaffe:{h:7.5,d:9},karaff:{h:28,d:20}};
/* Vad en form brukar användas till. Gäller egna glas när sortimentet saknar formen */
const SKDRICK={rott:["vin","rott"],vitt:["vin","vitt"],flojt:["champagne"],coupe:["champagne","cocktail"],whisky:["whisky"],cocktail:["cocktail"],tumbler:["vatten"],highball:["cocktail","vatten"],ol:["ol"],kaffe:["kaffe"],dubbel:["kaffe"],te:["te"],dessert:["dessert"],karaff:[]};
const skKey=o=>o.id&&byId[o.id]?o.id:"eget:"+o.name+"~"+o.shape;
const skShape=o=>{const p=byId[o.id];return p?p.shape:SH[o.shape]?o.shape:"tumbler"};
/* Ett eget glas som inte fått ett eget namn heter som formen, och då kan namnet översättas */
const skAnon=o=>!byId[o.id]&&o.name===SHNAME[o.shape];
const skName=o=>`<span${byId[o.id]||skAnon(o)?"":" data-notr"}>${esc(o.name)}</span>`;
let skSel="",skAdd=false;
/* Glas som saknas i en serie man har börjat på, högst tre */
function skMissing(){const has=new Set(S.owned.map(o=>o.id));return P.filter(p=>!has.has(p.id)&&inStock(p)&&S.owned.some(o=>sameSer(byId[o.id],p))).sort((a,b)=>b.pop-a.pop).slice(0,3)}
/* Ett glas på hyllan: upp till tre ritas bakom varandra, antalet står under */
function skGlas({sh,h,d,n,frac,col}){
  const c=Math.min(3,Math.max(1,n));
  return `<span class="sk-gl" style="--h:${h};--w:${d};--n:${c}">${Array.from({length:c},(_,k)=>c-1-k).map(k=>`<i style="--i:${k}">${glasF(sh,k?0:frac,col,{fri:true,cls:frac&&!k?"gf-in":""})}</i>`).join("")}</span>`}
function skFill(o,hits){
  const p=byId[o.id],sh=skShape(o),sel=skSel===skKey(o);
  if(!sel&&!hits.has(o))return [0,"#8fb0bd"];
  const pr=p?(hits.has(o)&&!sel?pourFor(p,tnDrink):pours(p)[0]):null,dr=hits.has(o)&&!sel?tnDrink:(SKDRICK[sh]||[]).at(-1)||"";
  /* Karaffen fylls bara när man har tryckt på den */
  return [p&&pr?Math.min(1,pr[1]/p.vol):sel&&!p?0:.42,p&&pr?pourC(p,pr[0],tnDrink):{rott:"#8a2435",vitt:"#d2b362",champagne:"#dcbc6c",whisky:"#b8722a",cocktail:"#cfcbaa",ol:"#d6943a",kaffe:"#5b3521",te:"#b9672a",dessert:"#b64a56"}[dr]||"#8fb0bd"]}
function skHyllor(hits){
  const own=S.owned.map((o,i)=>({o,i,sh:skShape(o)})),miss=skMissing();
  return SKHYLL.map(([lab,shapes])=>{
    const L=own.filter(x=>shapes.includes(x.sh)).sort((a,b)=>shapes.indexOf(a.sh)-shapes.indexOf(b.sh)),M=miss.filter(p=>shapes.includes(p.shape));
    if(!L.length&&!M.length)return"";
    const dim=x=>byId[x.o.id]||SKDIM[x.sh]||SKDIM.tumbler,H=Math.max(...L.map(x=>dim(x).h),...M.map(p=>p.h));
    return `<div class="sk-hylla" role="group" aria-label="${lab}" style="--sh:${H}"><span class="mono sk-hl" aria-hidden="true">${lab}</span><div class="sk-rad">${L.map(x=>{const k=skKey(x.o),m=dim(x),[f,c]=skFill(x.o,hits);
      return `<button type="button" class="sk-g${hits.has(x.o)?" fyll":""}" data-sk="${esc(k)}" aria-pressed="${skSel===k}">${skGlas({sh:x.sh,h:m.h,d:m.d,n:x.o.count,frac:f,col:c})}<span class="sk-l"><b>${skName(x.o)}</b><small>${x.o.count} st</small></span></button>`}).join("")}${M.map(p=>`<button type="button" class="sk-g miss" data-sk="saknas:${p.id}" aria-pressed="${skSel==="saknas:"+p.id}">${skGlas({sh:p.shape,h:p.h,d:p.d,n:1,frac:0,col:"#8fb0bd"})}<span class="sk-l"><b>${esc(p.name)}</b><small>Saknas</small></span></button>`).join("")}</div></div>`}).join("")}
/* Det som står bredvid skåpet: svaret på kvällens dryck, glaset man tryckt på, eller hur man gör */
function skInfo(tnOut){
  if(skSel.startsWith("saknas:")){const p=byId[skSel.slice(7)];if(p&&!haveN(p.id))return `<div class="sk-kort"><span class="mono">Saknas i serien</span><h3 class="gk-h">${esc(p.name)}</h3><p>${p.why?esc(p.why):"Hör ihop med glasen du redan har."}</p><p class="sk-pris"><b>${kr(p.price)}</b> <small>${packTxt(p)}</small></p><div class="pdp-actions"><button type="button" class="btn btn-primary btn-sm" data-add="${p.id}">Lägg i varukorg</button><button type="button" class="small-btn" data-open="${p.id}">Se glaset</button></div></div>`}
  const i=S.owned.findIndex(o=>skKey(o)===skSel);
  if(i>=0){const o=S.owned[i],p=byId[o.id],sh=skShape(o),dr=[...new Set((shapeDrinks(sh)||[]).filter(d=>d!=="vin"))];
    const step=`<div class="guests sk-antal"><button type="button" class="round" data-ocount="${i}~-1" aria-label="En färre">−</button><output>${o.count}</output><button type="button" class="round" data-ocount="${i}~1" aria-label="En till">+</button><span class="note">hemma</span></div>`;
    return `<div class="sk-kort"><span class="mono">${p&&p.series?`Serie ${esc(p.series)}`:p?esc(p.mat):skAnon(o)?"Eget glas":esc(SHNAME[sh])}</span><h3 class="gk-h">${skName(o)}</h3>${step}
      ${p?useCard(p):`${dr.length?`<p><span>Formen passar till:</span> ${drinkList({drinks:dr}).map(d=>`<span>${esc(d)}</span>`).join(", ")}.</p>`:""}<p class="note">Måtten på egna glas känner vi inte till.</p>${(l=>l?`<div class="pdp-actions">${l}</div>`:"")(drLank("form:"+sh,sh))}
      <form class="inline-form" id="ownRen"><input id="ownNamn" value="${skAnon(o)?"":esc(o.name)}" placeholder="Ge glaset ett namn, till exempel Mormors" aria-label="Glasets namn" maxlength="50"><button class="small-btn">Spara namn</button></form>`}
      <div class="pdp-actions sk-slut"><button type="button" class="small-btn" data-broke="${i}">Ett gick sönder</button>${p?`<button type="button" class="small-btn" data-open="${p.id}">Se glaset</button>`:""}</div></div>`}
  return tnOut||(tnDrink?"":skBjud())}
/* Hur många gäster glasen räcker till, per dryck. Bara glas som är gjorda för drycken räknas */
function skBjud(){const L=FQ[0].o.map(([k,l])=>[l,S.owned.reduce((n,o)=>n+(tnFit(skDrinks(o),k)===2?o.count:0),0)]).sort((a,b)=>b[1]-a[1]);
  return `<div class="sk-kort"><span class="mono">Så många kan du bjuda</span><ul class="sk-bjud">${L.map(([l,n])=>`<li${n?"":' class="noll"'}><span>${l}</span><b>${n||"Inga glas än"}</b></li>`).join("")}</ul><p class="note">Räknat på ett glas per gäst, med glas som är gjorda för drycken.</p></div>`}
/* Vad har du hemma? Ett tryck på formen är ett glas */
function skTiles(){
  const n=k=>S.owned.filter(o=>skAnon(o)&&o.shape===k).reduce((a,o)=>a+o.count,0);
  return `<div class="sk-lagg"><div class="sk-former">${SKHYLL.flatMap(h=>h[1]).map(k=>{const a=n(k);return `<div class="sk-form${a?" on":""}"><button type="button" data-skadd="${k}" aria-label="Lägg till ${SHNAME[k].toLowerCase()}">${glasF(k,a?Math.min(.85,.2+a*.11):0,{rott:"#8a2435",vitt:"#d2b362",flojt:"#dcbc6c",coupe:"#dcbc6c",whisky:"#b8722a",cocktail:"#cfcbaa",ol:"#d6943a",kaffe:"#5b3521",dubbel:"#5b3521",te:"#b9672a",dessert:"#b64a56",karaff:"#8a2435"}[k]||"#8fb0bd")}<b>${SHNAME[k]}</b></button>${a?`<span class="sk-n"><button type="button" data-skless="${k}" aria-label="Ta bort ett, ${SHNAME[k].toLowerCase()}">−</button><output>${a}</output></span>`:""}</div>`}).join("")}</div>
    <h3 class="sk-h3">Har du ett glas härifrån?</h3>
    <form class="inline-form" id="ownAdd"><select id="ownSel" aria-label="Välj glas"><option value="">Välj i sortimentet</option>${P.map(p=>`<option value="${p.id}">${esc(p.name)}</option>`).join("")}</select><input id="ownCnt" type="number" min="1" max="48" value="2" aria-label="Antal"><button class="small-btn">Lägg till</button></form></div>`}
/* full: fliken Mina glas, där man också lägger in glas. Annars översikten */
function skapSec(full){
  const n=S.owned.reduce((a,o)=>a+o.count,0),add=full&&(skAdd||!S.owned.length),{out,hits}=tonightOut(),own=S.owned;
  const can=new Set(FQ[0].o.filter(([k])=>own.some(o=>tnFit(skDrinks(o),k)===2)).map(o=>o[0])),all=FQ[0].o.length;
  const info=skInfo(out);
  return `<section class="gk wide sk${add?" sk-add":""}" id="gkTn"><div class="sk-top"><div><span class="mono">Mina glas</span><h2 class="gk-h">${add?"Vad har du hemma?":"Ditt skåp."}</h2><p style="color:var(--ink2)">${add?"Tryck på formen som liknar mest, en gång för varje glas.":"Välj vad ni ska dricka, så fylls rätt glas. Tryck på ett glas för att se hur du använder det."}</p></div>
    <div class="pdp-actions">${add?(own.length?`<button type="button" class="btn btn-ink btn-sm" data-skdone>Klart</button>`:""):`<button type="button" class="small-btn" data-skopen>Lägg till glas</button><button type="button" class="small-btn" data-skpic>Skicka bild av skåpet</button>`}</div></div>
    ${add?skTiles():""}
    ${own.length?`<div class="sk-yta${add?"":" med"}">${add?"":`<div class="sk-val"><p class="tn-cov">${can.size===all?"Du har rätt glas till alla dryckerna.":`Du har rätt glas till ${can.size} av ${all} drycker.`}<span class="tn-bar" aria-hidden="true"><i style="width:${can.size/all*100}%"></i></span></p>
      <div class="chips" role="group" aria-label="Vad ska ni dricka i kväll">${FQ[0].o.map(([k,l])=>`<button type="button" class="chip${can.has(k)?" tn-has":""}" data-tn="${k}" aria-pressed="${tnDrink===k}">${l}</button>`).join("")}</div></div>`}
      <div class="sk-skap${tnDrink&&!add?" val":""}">${skHyllor(add?new Set():hits)}<p class="sk-sum mono"><span>${n} glas</span> · <span>${own.length} ${own.length===1?"sort":"sorter"}</span></p></div>
      ${add?"":`<div class="sk-info tn-out" aria-live="polite">${info}</div>`}</div>`:""}
  </section>`}
const skDrinks=o=>{const p=byId[o.id];return p?(p.cat==="karaff"?[]:p.drinks):shapeDrinks(o.shape)};
$("#gk").addEventListener("click",async e=>{
  const t=e.target,draw=()=>refocus($("#gk"),renderGlasskap);
  const g=t.closest("[data-sk]");if(g){skSel=skSel===g.dataset.sk?"":g.dataset.sk;tnDrink="";draw();
    /* På mobil ligger svaret under skåpet: det kommer fram om det inte syns */
    const i=$("#gk .sk-info");if(skSel&&i&&i.getBoundingClientRect().top>innerHeight*.72)i.scrollIntoView({behavior:reduce?"auto":"smooth",block:"center"});return}
  const a=t.closest("[data-skadd]");if(a){const k=a.dataset.skadd,o=S.owned.find(x=>skAnon(x)&&x.shape===k);skAdd=true;
    if(o)o.count=Math.min(99,o.count+1);else S.owned.push({name:SHNAME[k],shape:k,count:1});if(!o)track("tool_use",{tool:"skapet",shape:k});save();return}
  const l=t.closest("[data-skless]");if(l){const o=S.owned.find(x=>skAnon(x)&&x.shape===l.dataset.skless);if(o){o.count--;if(o.count<=0)S.owned.splice(S.owned.indexOf(o),1);save()}return}
  if(t.closest("[data-skopen]")){skAdd=true;setGkTab("glas");skSel="";tnDrink="";renderGlasskap();const h=$("#gkTn .gk-h");h.tabIndex=-1;h.focus({preventScroll:true});$("#gkTn").scrollIntoView({block:"start"});return}
  if(t.closest("[data-skdone]")){skAdd=false;renderGlasskap();const h=$("#gkTn .gk-h");h.tabIndex=-1;h.focus({preventScroll:true});$("#gkTn").scrollIntoView({block:"start"});nudgeLogin("sparat");return}
  const b=t.closest("[data-skpic]");if(b){b.disabled=true;try{track("tool_complete",{tool:"skapet-bild"});await sendPic(await skapPic(),"mitt-glasskap.jpg",inLang("Mitt glasskåp"),"Bilden är sparad. Skicka den till någon.")}catch(x){console.warn("Bilden",x);toast("Bilden gick inte att göra")}if(b.isConnected)b.disabled=false}
});
$("#gk").addEventListener("submit",e=>{if(e.target.id!=="ownRen")return;e.preventDefault();
  const o=S.owned.find(x=>skKey(x)===skSel),v=$("#ownNamn").value.trim().slice(0,50);if(!o)return;if(!v){toast("Ge glaset ett namn");$("#ownNamn").focus();return}
  /* Finns namnet redan på ett glas med samma form är det samma glas: antalen läggs ihop, annars går de inte att skilja åt */
  const d=S.owned.find(x=>x!==o&&!byId[x.id]&&x.shape===o.shape&&x.name.toLowerCase()===v.toLowerCase());
  if(d){d.count=Math.min(999,d.count+o.count);S.owned.splice(S.owned.indexOf(o),1);skSel=skKey(d);save();toast(qn(d.name)+" fanns redan, så antalen är ihoplagda");return}
  o.name=v;skSel=skKey(o);save();toast("Glasets namn är sparat")});

/* Från Hitta ditt glas: rakt till formerna, även för den som inte har något konto */
document.addEventListener("click",e=>{if(!e.target.closest("[data-skstart]"))return;
  gkGuest=true;try{sessionStorage.setItem("skal-gk-guest","1")}catch(x){}setGkTab("glas");skAdd=!S.owned.length;skSel="";tnDrink="";goto("glasskap");renderGlasskap()});

/* Skåpet som bild i 1080 x 1350: valvet, hyllorna och glasen i skala */
async function skapPic(){
  const W=1080,H=1350,c=document.createElement("canvas");c.width=W;c.height=H;const g=c.getContext("2d"),t=inLang;
  await Promise.all(["72px Fraunces","30px 'Hanken Grotesk'","24px 'IBM Plex Mono'"].map(f=>document.fonts.load(f)));
  g.fillStyle="#141110";g.fillRect(0,0,W,H);
  const n=S.owned.reduce((a,o)=>a+o.count,0);g.textAlign="center";
  g.fillStyle="#eee5d6";g.font="72px Fraunces, serif";g.fillText(t("Mitt glasskåp"),W/2,130);
  g.fillStyle="#c49a5e";g.font="24px 'IBM Plex Mono', monospace";g.fillText((t(`${n} glas`)+" · "+t(`${S.owned.length} ${S.owned.length===1?"sort":"sorter"}`)).toUpperCase(),W/2,182);
  /* Valvet */
  const X=90,Y=230,w=W-180,h=H-Y-130;g.beginPath();g.moveTo(X,Y+h);g.lineTo(X,Y+190);g.bezierCurveTo(X,Y+50,X+w*.24,Y,W/2,Y);g.bezierCurveTo(X+w*.76,Y,X+w,Y+50,X+w,Y+190);g.lineTo(X+w,Y+h);g.closePath();
  const gl=g.createRadialGradient(W/2,Y+120,40,W/2,Y+300,760);gl.addColorStop(0,"#4a3524");gl.addColorStop(1,"#1d1613");g.fillStyle=gl;g.fill();g.strokeStyle="#c49a5e";g.lineWidth=3;g.stroke();
  /* Glasen, en rad per hylla. Får de inte plats ritas de mindre, alla lika mycket */
  const rows=SKHYLL.map(([,sh])=>S.owned.map(o=>({o,s:skShape(o)})).filter(x=>sh.includes(x.s)).sort((a,b)=>sh.indexOf(a.s)-sh.indexOf(b.s)).map(x=>({...x,m:byId[x.o.id]||SKDIM[x.s]||SKDIM.tumbler,n:Math.min(3,x.o.count)}))).filter(r=>r.length).flatMap(r=>{const out=[];for(let i=0;i<r.length;i+=7)out.push(r.slice(i,i+7));return out}).slice(0,5);
  const wide=r=>r.reduce((a,x)=>a+x.m.d*(1+(x.n-1)*.34)+3,0),high=r=>Math.max(...r.map(x=>x.m.h))+3.5;
  const k=Math.min(17,(w-90)/Math.max(...rows.map(wide)),(h-130)/rows.reduce((a,r)=>a+high(r),0));
  let y=Y+h-40-Math.max(0,(h-130-rows.reduce((a,r)=>a+high(r)*k,0))/2);
  [...rows].reverse().forEach(r=>{g.fillStyle="#8d6a3c";g.fillRect(X+34,y,w-68,5);
    let x=W/2-(wide(r)-3)*k/2;
    r.forEach(({o,s,m,n})=>{for(let i=n-1;i>=0;i--){const b=BOX[s],p=byId[o.id],gw=m.d*k,gh=m.h*k;g.save();g.translate(x+i*gw*.34,y-gh-2);g.scale(gw/b.w,gh/b.h);g.translate(-b.x,-b.y);
        if(!i){const pl=p?pours(p)[0]:null,f=pl?Math.min(1,pl[1]/p.vol):.42;g.fillStyle=p?pourC(p,pl[0]):({rott:"#8a2435",vitt:"#d2b362",flojt:"#dcbc6c",coupe:"#dcbc6c",whisky:"#b8722a",cocktail:"#cfcbaa",ol:"#d6943a",kaffe:"#5b3521",dubbel:"#5b3521",te:"#b9672a",dessert:"#b64a56",karaff:"#8a2435"}[s]||"#8fb0bd");g.fill(new Path2D(liquid(s,fillY(s,f))))}
        const pa=new Path2D(SH[s]);g.restore();
        /* Linjen ritas i egen skala, så att den är lika tunn på alla glas */
        const q=new Path2D();q.addPath(pa,new DOMMatrix().translate(x+i*gw*.34,y-gh-2).scale(gw/b.w,gh/b.h).translate(-b.x,-b.y));g.strokeStyle=i?"rgba(238,229,214,.34)":"#eee5d6";g.lineWidth=2.4;g.lineCap=g.lineJoin="round";g.stroke(q)}
      x+=(m.d*(1+(n-1)*.34)+3)*k});
    y-=high(r)*k});
  g.fillStyle="#eee5d6";g.textAlign="left";g.font="36px Fraunces, serif";g.fillText("SKÅL & CO",X,H-56);g.textAlign="right";g.fillStyle="#c49a5e";g.font="28px 'Hanken Grotesk', sans-serif";g.fillText(t("Vad har du i ditt?"),X+w,H-58);
  return c}
