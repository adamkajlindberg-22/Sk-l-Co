/* ===== Appen: service worker, Hämta appen och besked utan nät ===== */
const appMode=()=>matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
const isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
let installEv=null;
if(appMode())document.documentElement.classList.add("app");
/* Startbilden: visas första gången per besök, i appen och på sajten (dator och mobil), och med ?splash.
   Sökmotorer, mätverktyg och automatiska tester får ingen. På sajten går den snabbare (splash-quick).
   Den ligger kvar tills loggan hunnit ritas och sidan har laddat, dock högst 4 sekunder (3 på sajten). */
(()=>{
  const h=document.documentElement,sp=$("#splash");
  if(!sp)return;
  if(!h.classList.contains("splash-on")){sp.remove();return}
  const calm=matchMedia("(prefers-reduced-motion: reduce)").matches,quick=h.classList.contains("splash-quick");
  let gone=false,drawn=calm,loaded=document.readyState==="complete";
  const done=()=>{if(gone)return;gone=true;h.classList.add("splash-out");
    setTimeout(()=>{h.classList.remove("splash-on","splash-out","splash-quick");sp.remove()},quick?550:700)};
  /* Stäng när drycken är fylld (animationen räknas från när stilen ritats) och sidan har laddat */
  const check=()=>{if(drawn&&loaded)setTimeout(done,calm?(quick?300:500):(quick?220:350))};
  $(".sp-drink",sp)?.addEventListener("animationend",()=>{drawn=true;check()},{once:true});
  if(!loaded)addEventListener("load",()=>{loaded=true;check()},{once:true});
  check();
  setTimeout(done,quick?3000:4000);
})();
/* Knappen syns där appen går att lägga till: Chrome och Edge (beforeinstallprompt) och iPhone (instruktion). */
function installUI(){
  const show=!appMode()&&(!!installEv||isIOS);
  $$("[data-install]").forEach(b=>b.hidden=!show);
}
if("serviceWorker" in navigator&&/^https?:$/.test(location.protocol)&&!window.claude){
  addEventListener("load",()=>navigator.serviceWorker.register(new URL("sw.js",document.baseURI)).catch(()=>{}));
}
addEventListener("beforeinstallprompt",e=>{e.preventDefault();installEv=e;installUI()});
addEventListener("appinstalled",()=>{installEv=null;installUI();toast("SKÅL & CO ligger nu bland dina appar.")});
document.addEventListener("click",async e=>{
  const b=e.target.closest("[data-install]");
  if(b){
    if(installEv){const ev=installEv;installEv=null;ev.prompt();try{await ev.userChoice}catch(x){}installUI()}
    else{const d=$("#appHelp");if(d&&d.showModal){const inMenu=!!b.closest("#mmenu");if(inMenu)closeMenu();lastFocus=inMenu?$("#menuBtn"):b;d.showModal()}}
    return}
  if(e.target.closest("[data-app-close]"))$("#appHelp").close();
});
$("#appHelp")?.addEventListener("close",()=>{if(lastFocus&&lastFocus.isConnected)lastFocus.focus()});
$("#appHelp")?.addEventListener("click",e=>{if(e.target.id==="appHelp")e.target.close()});
addEventListener("offline",()=>toast("Du är utan nät. Det du redan har öppnat fungerar ändå."));
addEventListener("online",()=>toast("Nätet är tillbaka."));
installUI();
