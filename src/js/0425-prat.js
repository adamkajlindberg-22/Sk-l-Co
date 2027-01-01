/* ---------- Glassommelieren och sökningen i en egen fil ----------
   Det som förstår frågor (0515 till 054) är stort och behövs sällan direkt. Bygget lägger det i docs/assets/prat.js,
   så att sidan visas fortare. Filen hämtas när sidan har visats, eller genast när någon öppnar chatten eller sökrutan.
   Kod i de andra filerna får inte använda något därifrån utan att först vänta på prat(), eller fråga harPrat().
   pratK, pratTa och PRATV skrivs av bygget. Utan npm install ligger allt i site.js och pratK är null. */
const VPRAT="assets/prat.js?v=1";
let pratLov=null,pratKlar=!pratK,pratN=0;
const harPrat=()=>pratKlar;
function prat(){
  if(pratKlar)return Promise.resolve();
  /* Ett nytt försök får en ny adress, eftersom webbläsaren minns att den förra inte gick att hämta */
  return pratLov||(pratLov=import(new URL(VPRAT+(pratN++?"&n="+pratN:""),document.baseURI).href).then(m=>{
    /* Sajten kan ha uppdaterats medan sidan var öppen. Två olika versioner får aldrig köras ihop */
    if(m.v!==PRATV)throw Object.assign(new Error("ny version"),{ny:true});
    pratTa(m.default(pratK()));pratKlar=true}).catch(e=>{pratLov=null;throw e}))}
const pratFel=(e,q)=>e&&e.ny?`<p>Sajten har precis uppdaterats. Ladda om sidan, så fungerar allt igen.</p><button type="button" class="small-btn" data-laddaom>Ladda om</button>`:`<p>Svaren gick inte att hämta. Kontrollera nätet och prova igen.</p>${q?`<button type="button" class="small-btn" data-cq="${esc(q)}">Prova igen</button>`:""}`;
/* I lugn och ro när sidan har visats. Den som sparar data hämtar det först när det behövs */
addEventListener("load",()=>{const c=navigator.connection;if(pratKlar||c&&c.saveData)return;
  setTimeout(()=>(window.requestIdleCallback||(f=>setTimeout(f,1)))(()=>prat().catch(()=>{}),{timeout:3000}),800)});
