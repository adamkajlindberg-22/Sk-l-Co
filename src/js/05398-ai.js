/* ---------- Riktig AI bakom glassommelieren ----------
   Påslagen när radgivare i butik.json är ifylld (se radgivare/README.md). Servern har nyckeln, reglerna och sortimentet.
   Webbläsaren skickar frågan, de senaste replikerna, varukorgen och vilka av våra glas kunden har hemma.
   Svarar den inte, eller svarar konstigt, tar talk() över. Kunden får alltid ett svar, och varukorgen ändras bara här. */
let aiSamtal=[],aiVila=0,aiTyst=0,aiHem=false;
const aiText=h=>{const d=document.createElement("div");d.innerHTML=h;d.querySelectorAll("button,.mp").forEach(x=>{const b=x.querySelector&&x.querySelector("b");x.replaceWith(b?" "+b.textContent+" ":" ")});d.querySelectorAll("p,br").forEach(x=>x.append(" "));return d.textContent.replace(/\s+/g," ").trim().slice(0,900)};
/* Samtalet ligger bara i minnet och försvinner när sidan stängs. Det som sades om en olycka läggs aldrig in, annars skulle det följa med i nästa fråga */
function aiMinns(q,svar){if(aiHem)return;aiSamtal=[...aiSamtal,{r:"k",t:String(q).slice(0,500)},{r:"s",t:svar}].filter(x=>x.t).slice(-12)}
const AISIDA={"glasguiden/":"Starta Glasguiden","upptack/":"Öppna Glas-swipe","dukning/":"Öppna Dukningsstudion","drinkar/":"Öppna Drinkboken","set/":"Se färdiga set","present/":"Öppna Presentguiden","brollop/":"Öppna Bröllopslistan","skal/":"Skicka en skål","glasskap/":"Öppna Mitt glasskåp","handla/":"Se alla glas","journal/":"Läs Glasjournalen","varumarken/":"Se varumärkena","villkor/":"Läs villkoren","om/":"Kontakta oss"};
/* Nytt antal förpackningar för de glas kunden nyss bad om. Ligger glaset med gravyr eller inslagning behålls den raden längst */
function aiKorg(L,da){const fore=JSON.stringify(cart);let andrat=false;
  L.forEach(({id,paket})=>{const p=byId[id];if(!p||!Number.isInteger(paket)||paket<0)return;const har=cart.filter(l=>l.id===id).reduce((n,l)=>n+l.q,0),ny=paket?Math.max(0,Math.min(QMAX,har+paket-(da[id]||0))):0;
    if(ny>har){if(inStock(p)&&addCart(id,ny-har,true)!==false)andrat=true}
    else if(ny<har){let bort=har-ny;cart.filter(l=>l.id===id).sort((a,b)=>(a.wrap||a.grav?1:0)-(b.wrap||b.grav?1:0)).forEach(l=>{const n=Math.min(bort,l.q);l.q-=n;bort-=n});cart=cart.filter(l=>l.q>0);track("remove_from_cart",{items:[itemOf(p,har-ny)]});andrat=true}});
  if(!andrat)return "";
  saveCart();renderCart();CH.fore=fore;CH.efter=JSON.stringify(cart);CH.kop=CH.tur;CH.put=null;CH.ask=null;
  return cart.length?korgSvar().replace("Öppna varukorgen</button>","Öppna varukorgen</button> "+angraKn):FP("Varukorgen är tom.")+angraKn}
/* Har sajten ett skrivet svar med 112, 1177 eller Alkoholhjälpen gäller det, och frågan går inte till AI:n */
const aiFara=q=>{const t=svQuery(q).trim();return !!saker(t,q)||/(?:^|\D)(?:112|1177|020-84)(?=\D|$)/.test(aiText(fragaForst(t,q)||""))};
/* Svaret som HTML, eller "" när reglerna ska svara i stället */
/* raw är knappens egen text på svenska. AI:n får det kunden ser, så att svaret kommer på rätt språk */
async function aiSvar(q,raw=q){
  /* Olyckor och oro går aldrig via nätet, och inte heller frågan efter ("är det farligt?"). De svaren är skrivna i förväg och kommer direkt */
  if(raw[0]!=="§"){if(aiFara(raw))aiTyst=2;aiHem=aiTyst>0;if(aiHem)aiTyst--}
  if(!AIURL||Date.now()<aiVila||navigator.onLine===false||raw[0]==="§"||aiHem)return "";
  const korg={};cart.forEach(l=>{if(byId[l.id])korg[l.id]=(korg[l.id]||0)+l.q});
  const ac=new AbortController(),klocka=setTimeout(()=>ac.abort(),16000);let j=null,status=0;
  try{const r=await fetch(AIURL,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},signal:ac.signal,body:JSON.stringify({fraga:q,samtal:aiSamtal,korg,hemma:S.owned.map(o=>o.id).filter(i=>i&&byId[i]),slut:P.filter(p=>!inStock(p)).map(p=>p.id),lev:Object.fromEntries(Object.keys(SUP).map(k=>[k,deliveryDate(SUP[k][1])])),en:lang==="en"})});
    status=r.status;j=await r.json()}catch(e){}finally{clearTimeout(klocka)}
  if(!j||j.ok!==true||typeof j.svar!=="string"||!j.svar.trim()){aiVila=Date.now()+(status===429?20000:60000);track("tool_use",{tool:"glassommelieren_reserv",status});return ""}
  CH.tur=(CH.tur||0)+1;const ids=[...new Set([...j.svar.matchAll(/\[\[([a-z]{2,17})\]\]/g)].map(m=>m[1]))].filter(i=>byId[i]);
  if(ids.length){CH.ids=ids;CH.focus=ids.length===1?ids[0]:null}
  aiMinns(q,j.svar);
  return renderAI(j.svar)+aiKorg(Array.isArray(j.korg)?j.korg.filter(x=>x&&typeof x.id==="string"):[],korg)+(AISIDA[j.sida]?lnk(j.sida,AISIDA[j.sida]):"")}

