
/* ---------- Shopify: priser, lager och kassa ----------
   Används bara när SHOPIFY i 01-core.js är ifyllt. Annars är allt som förut (visningsversion).
   Produkternas handle i Shopify = id i P (till exempel "bourgogne"). Skapa dem med npm run shopify:csv.
   Tillägg säljs som egna produkter: "gravyr" och "presentinslagning". Provlådan heter "provlada".
   Kassan är Shopifys egen. Vi tar aldrig emot kortuppgifter i den här koden. */
const SHOP_ADDON={grav:"gravyr",wrap:"presentinslagning"};
const shopVar={};      // handle -> variant-id
let shopReady=false;

async function sf(query,variables){
  const r=await fetch(`https://${SHOPIFY.domain}/api/${SHOPIFY.version}/graphql.json`,{
    method:"POST",
    signal:window.AbortSignal&&AbortSignal.timeout?AbortSignal.timeout(12000):undefined,
    headers:{"Content-Type":"application/json",...(SHOPIFY.token?{"X-Shopify-Storefront-Access-Token":SHOPIFY.token}:{})},
    body:JSON.stringify({query,variables})
  });
  if(!r.ok)throw new Error("Shopify svarade "+r.status);
  const j=await r.json();
  if(j.errors&&j.errors.length)throw new Error(j.errors.map(e=>e.message).join("; "));
  return j.data;
}

// Hämtar pris, jämförpris och lagerstatus för alla produkter och skriver in dem i P.
// Med still=true (från kassan) ritas sidan bara om när något har ändrats, och produktrutan öppnas inte om
const shopSig=()=>JSON.stringify([P.map(p=>[p.price,p.was,inStock(p)]),ADDP]);
/* Ritar om produktrutan och behåller det kunden redan har valt: gravyr, inslagning och antal */
function omProdukt(id){const v=["oGrav","oWrap"].map(i=>$("#"+i)?.checked),t=$("#oGravTxt")?.value||"",q=+$("#qN")?.textContent||1,f=document.activeElement?.id,y=$(".box",modal).scrollTop;
  openProduct(id,true);
  ["oGrav","oWrap"].forEach((i,n)=>{const e=$("#"+i);if(e&&v[n]){e.checked=true;e.dispatchEvent(new Event("change"))}});if($("#oGravTxt"))$("#oGravTxt").value=t;
  if(inStock(byId[id]))for(let i=1;i<q;i++)$("#qPlus").click();$(".box",modal).scrollTop=y;if(f&&$("#"+f))$("#"+f).focus({preventScroll:true})}
async function syncShop(still){
  const old=shopSig(),found={},add={grav:null,wrap:null};
  let after=null,n=0;
  do{
    const d=await sf(`query($after:String){products(first:100,after:$after){pageInfo{hasNextPage endCursor}nodes{handle availableForSale variants(first:1){nodes{id availableForSale price{amount currencyCode}compareAtPrice{amount}}}}}}`,{after});
    for(const node of d.products.nodes){
      const v=node.variants.nodes[0];if(!v)continue;
      if(v.price.currencyCode!=="SEK")continue;
      found[node.handle]=v.id;
      for(const k in SHOP_ADDON)if(SHOP_ADDON[k]===node.handle)add[k]=Math.round(+v.price.amount);
      const p=byId[node.handle];if(!p)continue;
      p.price=Math.round(+v.price.amount);
      p.was=v.compareAtPrice&&+v.compareAtPrice.amount>+v.price.amount?Math.round(+v.compareAtPrice.amount):undefined;
      p.avail=!!(node.availableForSale&&v.availableForSale);n++;
    }
    after=d.products.pageInfo.hasNextPage?d.products.pageInfo.endCursor:null;
  }while(after);
  Object.keys(shopVar).forEach(k=>delete shopVar[k]);Object.assign(shopVar,found);Object.assign(ADDP,add);
  // Glas som inte finns i Shopify går inte att köpa
  P.forEach(p=>{if(!shopVar[p.id])p.avail=false});
  if(!shopReady)lagerVal();
  shopReady=true;
  if(shopSig()===old)return n;
  renderCart();if(viewHooks[curView])viewHooks[curView]();
  const k=keyOf(location.href)||"";
  if(!still&&k.startsWith("p-")&&modal.classList.contains("open")&&modal.dataset.kind==="product")omProdukt(k.slice(2));
  return n;
}

// Skapar en Shopify-varukorg och skickar kunden till Shopifys kassa
async function shopCheckout(){
  // Priser och lager kan ha ändrats sedan sidan öppnades. Kunden ska aldrig mötas av en annan summa i kassan
  const before=cartTotal();
  await syncShop(true);
  if(cart.some(l=>byId[l.id]&&!inStock(byId[l.id]))){toast("Något i varukorgen har tagit slut. Ta bort det för att gå vidare.");return}
  if(cartTotal()!==before){toast("Priserna har uppdaterats. Se över summan och gå sedan till kassan.");return}
  const lines=[],missing=[],snap=JSON.stringify(cart);
  const add=(handle,quantity,attributes)=>{const id=shopVar[handle];if(!id){missing.push(handle);return}lines.push({merchandiseId:id,quantity,...(attributes?{attributes}:{})})};
  for(const l of cart){
    if(l.id==="provlada"){add("provlada",l.q,[{key:"Glas",value:(l.items||[]).map(i=>byId[i]?.name).filter(Boolean).join(", ")}]);continue}
    add(l.id,l.q,l.grav?[{key:"Gravyr",value:l.grav}]:null);
    if(l.grav)add(SHOP_ADDON.grav,l.q,[{key:"Till",value:byId[l.id].name}]);
    if(l.wrap)add(SHOP_ADDON.wrap,l.q,[{key:"Till",value:byId[l.id].name}]);
  }
  if(missing.length){toast("Det här går inte att beställa just nu: "+[...new Set(missing)].map(h=>byId[h]?.name||h).join(", ")+". Ta bort det ur varukorgen.");return}
  const d=await sf(`mutation($input:CartInput!){cartCreate(input:$input){cart{id checkoutUrl lines(first:250){nodes{quantity merchandise{...on ProductVariant{id}}}}}userErrors{message}}}`,{input:{lines,buyerIdentity:{countryCode:"SE"}}});
  /* Har varukorgen ändrats medan vi väntade (en annan flik) gäller inte svaret */
  if(JSON.stringify(cart)!==snap){toast("Varukorgen ändrades. Se över den och gå till kassan igen.");return}
  const res=d.cartCreate;
  if(res.userErrors&&res.userErrors.length)throw new Error(res.userErrors.map(e=>e.message).join("; "));
  // Räcker inte lagret sänker Shopify antalet och säger det bara i en varning. Säg det här, före kassan
  const got={};res.cart.lines.nodes.forEach(x=>{got[x.merchandise.id]=(got[x.merchandise.id]||0)+x.quantity});
  const few=[];
  new Set(cart.filter(l=>byId[l.id]).map(l=>l.id)).forEach(id=>{
    const mine=cart.filter(l=>l.id===id),have=got[shopVar[id]]||0;let over=mine.reduce((a,l)=>a+l.q,0)-have;
    if(over<=0)return;
    few.push([byId[id].name,have]);
    if(!have){byId[id].avail=false;return}
    for(const l of mine.reverse()){const m=Math.min(over,l.q);l.q-=m;over-=m}
  });
  if(few.length){
    cart=cart.filter(l=>l.q>0);saveCart();renderCart();
    const [name,have]=few[0];
    toast(have?`Det finns bara ${have} förpackningar kvar av ${name}. Varukorgen är ändrad.`.replace("bara 1 förpackningar","bara 1 förpackning"):name+" är slut just nu.");return;
  }
  try{localStorage.setItem(SHOPWAIT,JSON.stringify({id:res.cart.id,ts:Date.now(),total:cartTotal(),lines:cart}))}catch(e){}
  track("begin_checkout",{value:cartTotal(),currency:"SEK"});
  location.href=res.cart.checkoutUrl;
}

/* Efter köpet: Shopify svarar med en tom varukorg (null) när den är betald. Då tömmer vi vår egen
   och lägger glasen i Mitt glasskåp. Gamla väntande köp räknas inte, för då kan varukorgen ha gått ut. */
const SHOPWAIT="skal-shop-kop";
let shopChecking=false;
async function shopDone(){
  if(shopChecking)return;
  let w=null;try{w=JSON.parse(localStorage.getItem(SHOPWAIT)||"null")}catch(e){}
  if(!isObj(w)||!w.id)return;
  const drop=()=>{try{localStorage.removeItem(SHOPWAIT)}catch(e){}};
  if(!(Date.now()-w.ts<3*864e5)){drop();return}
  shopChecking=true;
  try{
    const d=await sf(`query($id:ID!){cart(id:$id){id}}`,{id:w.id});
    if(d.cart)return;
    if(localStorage.getItem(SHOPWAIT)===null)return; // en annan flik hann före
    drop();pullTabs();
    const lines=readCart(JSON.stringify(w.lines));
    lines.forEach(l=>{const c=cart.find(x=>x.key===l.key);if(c)c.q-=l.q});
    cart=cart.filter(l=>l.q>0);saveCart();renderCart();
    addOwned(lines);
    S.orders.unshift({id:"Köp "+new Date(w.ts).toLocaleString("sv-SE",{dateStyle:"short",timeStyle:"short"}),ts:w.ts,total:+w.total||lines.reduce((a,l)=>a+unit(l)*l.q,0),shop:true,lines:orderLines(lines)});
    save();
    track("purchase",{transaction_id:"kop-"+w.ts,value:+w.total||0,currency:"SEK",items:lines.filter(l=>byId[l.id]).map(l=>itemOf(byId[l.id],l.q))});
    const gava=giftBought(lines);
    if(gava)goto("lista-"+gava.id);
    toast("Tack för köpet! Glasen ligger i Mitt glasskåp.");
  }catch(e){console.warn("Shopify",e)}finally{shopChecking=false}
}

if(shopTest){const b=document.createElement("a");b.className="shoptest";b.href="?testbutik=av";b.textContent="Testbutik. Stäng av";document.body.append(b);b.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();location.href=location.pathname+"?testbutik=av"})}
if(shopOn()){
  shopDone();
  addEventListener("pageshow",e=>{if(e.persisted)shopDone()});
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)shopDone()});
  // Kassan går till Shopify i stället för visningskassan
  $("#checkout").addEventListener("click",e=>{
    e.stopImmediatePropagation();
    if(!cart.length)return;
    /* Medan Shopify svarar går varukorgen inte att ändra, annars kommer kunden till en kassa med en annan summa */
    const b=e.currentTarget,las=on=>{["#lines","#ship"].forEach(s=>{$(s).inert=on});b.disabled=on;b.textContent=on?"Öppnar kassan":"Till kassan"};las(true);
    shopCheckout().catch(err=>{console.warn(err);toast("Kassan svarar inte just nu. Din varukorg finns kvar.")}).finally(()=>{las(false);b.disabled=!cart.length||cart.some(l=>byId[l.id]&&!inStock(byId[l.id]))});
  },true);
  syncShop().catch(err=>{console.warn("Shopify",err);toast("Priserna kunde inte hämtas. Det som visas kan vara inaktuellt.")});
}
