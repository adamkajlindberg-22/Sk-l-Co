/* ---------- 3D: bordet i Dukningsstudion och glaset i Glasguiden ----------
   Själva 3D-delen ligger i src/3d/bord.js och byggs med npm run 3d till docs/assets/bord3d.js. Den hämtas
   först när vyn öppnas. Klarar inte webbläsaren 3D, eller sparar besökaren data, ligger teckningen kvar.
   Glasen ritas ur PROF, höjd och diameter, så riktiga glas fungerar utan nya filer. ?3d tvingar fram 3D (för testerna). */
const V3D="assets/bord3d.js?v=1";
const can3d=(()=>{let r;return()=>{if(r!==undefined)return r;
  try{if(new URLSearchParams(location.search).has("3d"))return r=true;
    /* Sökmotorer och automatiska tester får teckningen, som laddas direkt */
    if(navigator.webdriver||navigator.connection&&navigator.connection.saveData)return r=false;
    const g=document.createElement("canvas").getContext("webgl2",{failIfMajorPerformanceCaveat:true});r=!!g;if(g){const x=g.getExtension("WEBGL_lose_context");if(x)x.loseContext()}
  }catch(e){r=false}return r}})();
let mod3d=null;const load3d=()=>mod3d||(mod3d=import(new URL(V3D,document.baseURI).href));
const still3d=()=>matchMedia("(prefers-reduced-motion:reduce)").matches;

/* Dryck och nivå i glaset. Hällningen är den man serverar, inte fullt glas */
const KIND3={vatten:"vatten",bubbel:"bubbel",drink:"drink",ol:"ol",avec:"whisky",dessert:"dessert",karaff:"rott"};
const CL3={vatten:20,rott:15,vitt:12,bubbel:12,drink:14,whisky:4,ol:32,te:18,kaffe:15};
/* Karaffen har samma vin som glasen */
const vitBord=()=>{const v=byId[T.pick.vin];return !!v&&T.on.has("vin")&&v.drinks.includes("vitt")&&!v.drinks.includes("rott")};
function spec3(p,role,need,as){
  const kind=as||(role==="vin"?(p.drinks.includes("rott")||!p.drinks.includes("vitt")?"rott":"vitt"):role==="kaffe"?(p.shape==="te"?"te":"kaffe"):KIND3[role]||role);
  const cl=role==="karaff"?75:kind==="dessert"?p.vol*.6:kind==="kaffe"&&p.vol<12?p.vol*.6:Math.min(CL3[kind]||p.vol/2,p.vol*.82);
  return {role,id:p.id,shape:PROF[p.shape]?p.shape:"tumbler",h:+p.h||12,d:+p.d||8,ribs:/räffl/i.test((p.why||"")+(p.story||"")),tint:p.props.includes("fargat")?(p.colors||["#6f8f5c"])[0]:null,ceramic:/stengods|porslin|keramik/i.test(p.mat||""),kind,fill:fillY(p.shape,Math.min(.9,cl/(+p.vol||20))),need};
}
/* Porslin, servett, bestick och ljus per stil. Sist: bordsskivans material och färg när Stilens bord är valt */
const PAL3={
  skandinavisk:["#d9cfbf","#f2ece1","#aeb8aa","#efe6d6",0,"tra","#a9825a"],lyx:["#1e1916","#e4dac9","#4a1822","#f0e2c8",1,"tra","#3d2719"],
  naturlig:["#8f7f62","#e9e0cf","#6d7156","#e9dcc0",0,"tra","#84613f"],klassisk:["#e7dfd2","#faf6ee","#e2d8c6","#f6efe2",0,"linne","#ece4d6"],
  minimal:["#7f7c77","#e6e3de","#55524e","#e8e4dc",0,"marmor","#a5a29c"],fargstark:["#2f5a3c","#f1e7d6","#b9552f","#e9b44c",0,"tra","#b48650"],vintage:["#5a2a26","#ecdfc6","#7c1e2c","#ead9b8",1,"tra","#4d2f1d"]};
const TOP3={ek:["tra","#8a6340"],marmor:["marmor","#e6e1d8"],linne:["linne","#d8d0bf"],kol:["tra","#211a16"]};
const GREEN3={julbord:{leaf:"#2c4a2c",dots:["#9a1b22","#7c1420"],size:.72},midsommar:{leaf:"#5d8a3a",dots:["#f4efe2","#e8c04a","#6f86c4"],size:1},krafta:{leaf:"#74923a",dots:["#c23a1e"],size:.7},brollop:{leaf:"#7f9270",dots:["#f6f0e4","#eadfce"],size:1.05}};
function state3(){const q=PAL3[T.style],top=TOP3[T.table]||[q[5],q[6]];
  return {guests:Math.min(GBORD,T.guests),names:koNamn().slice(0,GBORD),items:tableOrder().map(x=>spec3(x.p,x.role[0],Math.min(x.need,x.role[0]==="karaff"?2:GBORD),x.role[0]==="karaff"&&vitBord()||x.role[0]==="bubbel"&&T.vitt?"vitt":"")),light:light()?"dag":"kvall",top:top[0],topColor:top[1],
    palette:{under:q[0],plate:q[1],napkin:q[2],candle:T.season==="julbord"?"#8c1c24":q[3],gold:!!q[4]},green:GREEN3[T.season]||(T.style==="naturlig"?{leaf:"#6d7d52",dots:["#f0e8d6"],size:.8}:null)}}

let T3=null,t3Wait=false,t3Role=null;
function table3d(){
  if(T3){const s=state3();T3.set(s);if(t3Role&&!T.on.has(t3Role))t3Role=null;card3();sync3();return true}
  if(!can3d()||t3Wait)return false;
  t3Wait=true;$("#scene").classList.add("t3-wait");
  load3d().then(m=>{
    if($('[data-view="dukning"]').hidden){t3Wait=false;$("#scene").classList.remove("t3-wait");return}
    const box=$("#t3");box.hidden=false;
    T3=m.createTable(box,{reduced:still3d(),prof:profOf,onPick:r=>{t3Role=r;card3()},onLost:()=>drop3(true)});
    t3Wait=false;$("#scene").classList.remove("t3-wait");$("#scene").classList.add("t3-on");$$("[data-3d]").forEach(b=>b.hidden=false);
    $('[data-tv="side"]').textContent="Runt bordet";renderTable();if(T.view!=="side")T3.view(T.view);
    if(window.__t3test!==undefined)window.__t3test=T3;
    track("tool_use",{tool:"dukning-3d"});
  }).catch(e=>{console.warn("3D",e);drop3(false)});
  return false;
}
/* Tillbaka till teckningen om grafiken försvinner eller filen inte går att hämta */
function drop3(){const t=T3;T3=null;t3Role=null;try{t&&t.dispose()}catch(e){}t3Wait=true;$("#t3").hidden=true;$("#scene").classList.remove("t3-on","t3-wait");$$("[data-3d]").forEach(b=>b.hidden=true);$('[data-tv="side"]').textContent="Från sidan";if(T.view==="seat")T.view="side";card3();renderTable()}
function sync3(){
  $("#t3").setAttribute("aria-label",`Bordet i 3D med ${Math.min(GBORD,T.guests)} kuvert. Vrid med piltangenterna.`)}
function card3(){const c=$("#t3Card"),r=t3Role&&ROLES.find(x=>x[0]===t3Role),p=r&&byId[T.pick[r[0]]];
  $("#t3Hint").hidden=!!p||!T3;c.hidden=!p||!T3;if(!p||!T3){c.innerHTML="";return}
  refocus(c,()=>{c.innerHTML=`<div><b>${esc(p.name)}</b><span>${p.cat==="karaff"?kr(p.price):kr(per(p))+" per glas"}${inStock(p)?"":" · slut just nu"}</span></div><div class="t3-acts">${r[2].length>1?`<button class="small-btn" type="button" id="t3Swap">Byt glas</button>`:""}<a class="small-btn" href="glas/${p.id}/" data-open="${p.id}">Se glaset</a></div>`})}
$("#t3Card").addEventListener("click",e=>{if(!e.target.closest("#t3Swap"))return;const r=ROLES.find(x=>x[0]===t3Role),L=r[2].filter(id=>id===T.pick[t3Role]||inStock(byId[id]));T.pick[t3Role]=L[(L.indexOf(T.pick[t3Role])+1)%L.length];if(t3Role==="bubbel")T.vitt=false;tNytt();renderTable();T3&&T3.mark(t3Role)});
$("#scene").addEventListener("click",e=>{const v=e.target.closest("[data-turn]");if(v&&T3)T3.turn(+v.dataset.turn*.6)});
$("#t3").addEventListener("keydown",e=>{const k={ArrowLeft:[-.14,0],ArrowRight:[.14,0],ArrowUp:[0,-.1],ArrowDown:[0,.1],"+":[0,0,.9],"-":[0,0,1.1]}[e.key];if(!k||!T3)return;e.preventDefault();T3.key(...k)});
new MutationObserver(()=>{T.light=null;if(T3)renderTable();if(G3&&G3.last)G3.show(G3.last)}).observe(root,{attributes:true,attributeFilter:["data-skin"]});

/* En bild av bordet att spara eller skicka som inbjudan */
$("#tPhoto").addEventListener("click",async e=>{
  if(!T3)return;const b=e.currentTarget;b.disabled=true;
  try{
    const W=1600,H=1200,B=230,ph=await T3.photo(W,H-B),c=document.createElement("canvas");c.width=W;c.height=H;const g=c.getContext("2d"),en=root.lang==="en";
    g.fillStyle="#141110";g.fillRect(0,0,W,H);g.drawImage(ph,0,0);
    await Promise.all(["72px Fraunces","30px 'Hanken Grotesk'"].map(f=>document.fonts.load(f)));
    const head=KO.t.trim()||(en?`${tr3(SEASONS[T.season][0])} for ${T.guests}`:`${SEASONS[T.season][0]} för ${T.guests}`);
    /* En lång rubrik blir mindre, så att den aldrig går över namnet till höger */
    let px=72,rub=head;const ryms=()=>{g.font=px+"px Fraunces, serif";return g.measureText(rub).width<=W-144-280};while(px>40&&!ryms())px-=2;while(!ryms()&&rub.length>9)rub=rub.replace(/…$/,"").slice(0,-1).trimEnd()+"…";
    g.fillStyle="#eee5d6";g.fillText(rub,72,H-B+112);g.fillStyle="#c49a5e";g.font="30px 'Hanken Grotesk', sans-serif";g.fillText(en?"The table is set. Welcome.":"Bordet är dukat. Välkommen.",74,H-B+168);
    g.textAlign="right";g.fillStyle="#eee5d6";g.font="40px Fraunces, serif";g.fillText("SKÅL & CO",W-72,H-B+112);
    track("share",{method:"bordsbild"});await sendPic(c,"dukning-skal-co.jpg",head,"Bilden av bordet är sparad.");
  }catch(x){console.warn(x);toast("Bilden gick inte att göra. Försök igen.")}finally{b.disabled=false}
});
const tr3=t=>translate(t)||t;

/* Glaset i Glasguiden: står på sin sten, byter form och fylls när man väljer dryck */
let G3=null,g3Wait=false;
/* Vanliga mått per form, när inget glas i sortimentet har formen */
const FORM3={rott:{h:23.5,d:11,vol:62},vitt:{h:22,d:8.5,vol:42},flojt:{h:23,d:7,vol:21},whisky:{h:11.5,d:6.6,vol:19},cocktail:{h:16,d:8,vol:15},tumbler:{h:9,d:8.5,vol:30},dubbel:{h:7,d:7,vol:8},te:{h:8,d:9,vol:25},ol:{h:18,d:8.5,vol:40},dessert:{h:11,d:10,vol:25}};
function glass3d(d){
  const dr={rott:"rott",vin:"rott",vitt:"vitt",champagne:"bubbel",whisky:"whisky",cocktail:"drink",ol:"ol",vatten:"vatten",kaffe:"kaffe",te:"te",dessert:"dessert"}[d]||"rott",key=(DRINKSHAPE[d]||DRINKSHAPE.rott)[0];
  const role={rott:"vin",vitt:"vin",bubbel:"bubbel",whisky:"avec",drink:"drink",ol:"ol",vatten:"vatten",kaffe:"kaffe",te:"kaffe",dessert:"dessert"}[dr],p=P.find(x=>x.shape===key)||{id:key,shape:key,...FORM3[key],drinks:[],props:[]};
  const g=spec3(p,role,1,dr);
  if(G3){G3.last=g;G3.show(g);return}
  g3Next=g;if(!can3d()||g3Wait)return;g3Wait=true;
  load3d().then(m=>{const el=$("#g3"),st=el.parentElement;el.hidden=false;if(!el.clientWidth){el.hidden=true;g3Wait=false;return}
    const G=m.createGlass(el,{reduced:still3d(),prof:profOf,onLost:()=>{G3=null;st.classList.remove("g3-on");el.hidden=true}});
    G3={last:g3Next,show:x=>G.show(x,light()?"dag":"kvall"),info:G.info};st.classList.add("g3-on");G3.show(G3.last);if(window.__t3test!==undefined)window.__g3test=G3}).catch(e=>console.warn("3D",e));
}
let g3Next=null;
