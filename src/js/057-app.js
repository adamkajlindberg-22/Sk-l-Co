/* ===== Appen: service worker, Hämta appen och besked utan nät ===== */
const appMode=()=>matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
const isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
let installEv=null;
if(appMode())document.documentElement.classList.add("app");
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
