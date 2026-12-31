
/* ---------- Inloggning till Mitt glasskåp (Firebase: Google och e-post) ----------
   Fyll i FIREBASE_CONFIG från Firebase-konsolen (Projektinställningar, Dina appar).
   Nycklarna är offentliga. Firestore-reglerna gör att varje kund bara når sitt eget dokument: glasskap/{uid}.
   Inne i Claude används i stället claude.use("db") (se connectCloud i 01-core.js). */
const FIREBASE_CONFIG={apiKey:"AIzaSyAZHd10YjyhuzHkjAfHWhEoL1AOw4N3TwQ",authDomain:"skal-co.firebaseapp.com",databaseURL:"https://skal-co-default-rtdb.europe-west1.firebasedatabase.app",projectId:"skal-co",storageBucket:"skal-co.firebasestorage.app",messagingSenderId:"6206948818",appId:"1:6206948818:web:9884bc2ba941fbece7740b"};
const FIREBASE_DB="rtdb"; /* "firestore" eller "rtdb" */
const FB_VER="13.4.0";
const AUTH={user:null,ready:false,api:null,busy:false};
const authOn=()=>!!FIREBASE_CONFIG&&!(window.claude&&typeof window.claude.use==="function");
/* Googles inloggning (cirka 120 kB) hämtas först när den behövs: när någon har loggat in här förut, öppnar Mitt glasskåp,
   en delad länk eller en grupp, eller trycker på Logga in. Alla andra besök går utan ett enda anrop till Google.
   Anropa needAuth() före allt som läser AUTH.api eller AUTH.rt. Den ger true när inloggningen är hämtad */
let authP=null;
const needAuth=()=>{if(AUTH.api&&AUTH.ready)return Promise.resolve(true);if(!authOn())return Promise.resolve(false);
  AUTH.failed=false;return authP=authP||initAuth().then(()=>{if(!AUTH.api)authP=null;return !!AUTH.api})};
/* Vid start: bara för den som kan vara inloggad. Delade länkar och grupper ber om den själva */
const startAuth=()=>{if(!authOn())return void initAuth();if(knownHere()||accGet())needAuth();else renderUserBtn()};
async function initAuth(){
  if(!authOn()){AUTH.ready=true;renderUserBtn();return}
  try{
    const base=`https://www.gstatic.com/firebasejs/${FB_VER}/`;
    /* Firestore som standard. Har projektet Realtime Database (databaseURL i konfigurationen och FIREBASE_DB="rtdb") används den. */
    const rt=FIREBASE_DB==="rtdb";
    const [app,auth,dbm]=await Promise.all([import(base+"firebase-app.js"),import(base+"firebase-auth.js"),import(base+(rt?"firebase-database.js":"firebase-firestore.js"))]);
    const a=app.initializeApp(FIREBASE_CONFIG),au=auth.getAuth(a);
    let store;
    if(rt){const db=dbm.getDatabase(a);const r=uid=>dbm.ref(db,"glasskap/"+uid);
      store={get:async uid=>{const s=await dbm.get(r(uid));return s.exists()?s.val():null},set:(uid,v)=>dbm.set(r(uid),v),del:uid=>dbm.remove(r(uid))};
      AUTH.rt={ref:path=>dbm.ref(db,path),get:dbm.get,set:dbm.set,update:dbm.update,remove:dbm.remove,onValue:dbm.onValue};}
    else{const db=dbm.getFirestore(a);const r=uid=>dbm.doc(db,"glasskap",uid);
      store={get:async uid=>{const s=await dbm.getDoc(r(uid));return s.exists()?s.data():null},set:(uid,v)=>dbm.setDoc(r(uid),v),del:uid=>dbm.deleteDoc(r(uid))};}
    AUTH.api={auth,au,store};
    /* Klart först när vi vet om någon är inloggad. Annars får den som redan har ett konto frågan om att logga in */
    await new Promise(r=>auth.onAuthStateChanged(au,u=>{onUser(u);r()}));
  }catch(e){console.warn("Inloggningen kunde inte laddas",e);AUTH.ready=true;AUTH.failed=true;renderUserBtn();tell()}
}
async function onUser(u){
  const was=AUTH.user&&AUTH.user.uid,nyss=AUTH.nyss; // en inloggning räknas när någon loggar in, inte varje gång sidan öppnas
  AUTH.user=u;AUTH.ready=true;
  if(typeof gReset==="function"&&was!==(u&&u.uid))gReset();
  if(was!==(u&&u.uid))undoFn=null; // Ångra får inte lägga tillbaka något från ett annat konto
  cloud.on=false;cloud.doc=null;cloud.name="";cloud.uid="";clearTimeout(cloud.t);cloud.dirty=false;
  if(u){
    try{localStorage.setItem("skal-har-konto","1")}catch(e){}
    const {store}=AUTH.api,uid=u.uid;
    try{
      const ready=await cloudStart({get:async()=>{const d=await store.get(uid);return d&&d.json?JSON.parse(d.json):null},set:obj=>store.set(uid,{json:JSON.stringify(obj),ts:Date.now()})},uid);
      if(!AUTH.user||AUTH.user.uid!==uid)return;
      ready();cloud.name=u.displayName||(u.email||"").split("@")[0];cloud.provider="firebase";
      if(nyss)track("login",{method:u.providerData[0]?.providerId==="google.com"?"google":"e-post"});
    }catch(e){if(!AUTH.user||AUTH.user.uid!==uid)return;cloud.name=u.displayName||(u.email||"").split("@")[0];console.warn("Kunde inte läsa glasskåpet",e);toast("Inloggad, men glasskåpet kunde inte hämtas just nu.");AUTH.retry=true}
  }
  tell();
  renderUserBtn();
}
/* Nådde vi inte kontot vid inloggningen provar vi igen när nätet kommer tillbaka eller fliken visas */
const authRetry=()=>{if(AUTH.retry&&AUTH.user&&!cloud.on&&!document.hidden){AUTH.retry=false;onUser(AUTH.user)}else if(cloud.on&&cloud.dirty)flush()};
addEventListener("online",authRetry);document.addEventListener("visibilitychange",authRetry);
function renderUserBtn(){
  const b=$("#userBtn");if(!b)return;
  const u=AUTH.user;
  const nf=favP().length,fv=nf?`, ${nf} ${nf===1?"favorit":"favoriter"}`:"";
  $("#userSr").textContent=(u?`, inloggad som ${qn(u.displayName||u.email)}`:", logga in")+fv;
  b.classList.toggle("signed",!!u);
  $(".u-init",b).textContent=u?((u.displayName||u.email||"?").trim()[0]||"?").toUpperCase():"";
}
const AUTHERR={"auth/invalid-credential":"Fel e-post eller lösenord.","auth/wrong-password":"Fel e-post eller lösenord.","auth/user-not-found":"Det finns inget konto med den e-posten.","auth/email-already-in-use":"Det finns redan ett konto med den e-posten. Logga in i stället.","auth/weak-password":"Lösenordet behöver minst 6 tecken.","auth/invalid-email":"E-postadressen ser inte rätt ut.","auth/popup-blocked":"Webbläsaren stoppade Googles ruta. Tillåt popup-fönster för sidan, eller använd e-post.","auth/popup-closed-by-user":"Inloggningen avbröts.","auth/too-many-requests":"För många försök. Vänta en stund och prova igen.","auth/network-request-failed":"Ingen kontakt. Kontrollera uppkopplingen.","auth/account-exists-with-different-credential":"Det finns redan ett konto med den e-posten. Logga in med e-post och lösenord.","auth/user-disabled":"Kontot är avstängt. Kontakta oss, så hjälper vi dig.","auth/operation-not-allowed":"Det här sättet att logga in är inte påslaget än. Prova det andra.","auth/unauthorized-domain":"Google går inte att använda på den här adressen. Logga in med e-post i stället.","auth/internal-error":"Något gick fel hos inloggningen. Prova igen om en stund.","auth/requires-recent-login":"Logga in igen först, sedan kan du radera kontot."};
/* Mejlen från Firebase (bekräfta e-post, nytt lösenord) kommer på det språk sidan visas på */
const mailLang=()=>{AUTH.api.au.languageCode=typeof lang!=="undefined"&&lang==="en"?"en":"sv"};
/* Länkar öppnas ofta inne i en annan app. Där släpper Google inte in någon, så bara e-post erbjuds */
const INAPP=INAPPRE.test(navigator.userAgent);
/* Har någon loggat in här förut börjar rutan på Logga in, annars på Skapa konto */
const knownHere=()=>{try{return localStorage.getItem("skal-har-konto")==="1"}catch(e){return false}};
const authMsg=e=>AUTHERR[e&&e.code]||"Något gick fel. Prova igen.";
let loginN=0;
function openLogin(mode,ctx){
  if(!mode)mode=knownHere()?"in":"up";
  if(!authOn()){toast(window.claude?"Här i Claude sparas glasskåpet på ditt Claude-konto.":"Inloggningen kopplas på snart. Ditt glasskåp sparas i webbläsaren så länge.");return}
  if(!AUTH.api){
    /* Tar det mer än ett ögonblick säger vi det. Rutan öppnas av sig själv när inloggningen är hämtad, om man är kvar på samma sida */
    const t=setTimeout(()=>toast("Ett ögonblick, inloggningen laddas."),500),v=curView,n=++loginN,m=modal.classList.contains("open");
    needAuth().then(ok=>{clearTimeout(t);if(!ok)toast("Inloggningen kunde inte laddas. Kontrollera nätet och prova igen.");else if(n===loginN&&v===curView&&!AUTH.user&&modal.classList.contains("open")===m)openLogin(mode,ctx)});
    return}
  const g=`<svg viewBox="0 0 48 48" width="18" height="18" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>`;
  $("#toast").classList.remove("on"); // beskedet om det man sparade täcker annars knapparna
  openModal(`<div class="co login"><span class="mono">Mitt glasskåp</span><h2 style="margin:8px 0 8px">${ctx?esc(ctx.h):mode==="up"?"Skapa ditt glasskåp.":"Logga in."}</h2><p class="lead" style="font-size:17px">${ctx?esc(ctx.p):"Din stil, dina favoriter, listor, glas och köp följer med på alla dina enheter."}</p>
  ${INAPP?`<p class="note login-app">Google går inte att använda inne i en annan app. Använd e-post, eller öppna sidan i Safari eller Chrome.</p>`:`<button class="btn btn-google" id="gLogin">${g} Fortsätt med Google</button>
  <div class="or"><span>eller med e-post</span></div>`}
  <div class="vtoggle" role="group" aria-label="Logga in eller skapa konto" style="margin-bottom:14px"><button type="button" data-lm="in" aria-pressed="${mode!=="up"}">Logga in</button><button type="button" data-lm="up" aria-pressed="${mode==="up"}">Skapa konto</button></div>
  <form id="loginForm" style="display:grid;gap:10px" novalidate>
    ${mode==="up"?`<label class="note" for="lName" style="margin:0">Ditt förnamn</label><input class="field" id="lName" autocomplete="given-name">`:""}
    <label class="note" for="lMail" style="margin:0">E-post</label><input class="field" id="lMail" type="email" autocomplete="email" required>
    <label class="note" for="lPass" style="margin:0">Lösenord${mode==="up"?", minst 6 tecken":""}</label><div class="pw"><input class="field" id="lPass" type="password" autocomplete="${mode==="up"?"new-password":"current-password"}" required minlength="6"><button type="button" id="lShow" aria-pressed="false">Visa</button></div>
    <p class="login-err" id="lErr" role="alert"></p>
    <button class="btn btn-ink">${mode==="up"?"Skapa konto":"Logga in"}</button>
    ${mode==="up"?"":`<button type="button" class="small-btn" id="lReset" style="justify-self:start">Glömt lösenordet?</button>`}
  </form>
  ${ctx?`<button type="button" class="linkbtn" data-mclose style="margin-top:14px">Inte nu, fortsätt utan konto</button>`:""}
  <p class="note" style="margin-top:14px">Genom att skapa ett konto godkänner du att vi sparar ditt glasskåp enligt <a href="villkor/" data-lj="l-integritet" data-mclose>integritetspolicyn</a>.</p></div>`,"Logga in","login");
  const mb=$("#mbody"),err=m=>{$("#lErr",mb).textContent=m||""};
  /* Fel som hör till ett fält står vid fältet, resten ovanför knappen */
  const FELT={"auth/invalid-email":"lMail","auth/email-already-in-use":"lMail","auth/user-not-found":"lMail","auth/weak-password":"lPass","auth/wrong-password":"lPass","auth/invalid-credential":"lPass"};
  const fail=x=>{const f=FELT[x&&x.code];if(f)fieldErrs([[f,false,authMsg(x)]]);else err(authMsg(x))};
  $("#lShow",mb).addEventListener("click",e=>{const i=$("#lPass",mb),on=i.type==="password";i.type=on?"text":"password";e.target.textContent=on?"Dölj":"Visa";e.target.setAttribute("aria-pressed",String(on))});
  $$("[data-lm]",mb).forEach(b=>b.addEventListener("click",()=>{const m=$("#lMail",mb).value;openLogin(b.dataset.lm,ctx);$("#lMail",mb).value=m;$(`[data-lm="${b.dataset.lm}"]`,mb).focus()}));
  $("#gLogin",mb)?.addEventListener("click",()=>googleLogin(err));
  $("#loginForm",mb).addEventListener("submit",async e=>{e.preventDefault();
    const mail=$("#lMail",mb).value.trim(),pass=$("#lPass",mb).value,{auth,au}=AUTH.api;
    err("");if(!fieldErrs([["lMail",mailOk(mail),mail?"E-postadressen ser inte rätt ut.":"Skriv din e-post."],["lPass",pass.length>5,"Lösenordet behöver minst 6 tecken."]]))return;
    const btn=$("#loginForm .btn-ink",mb);btn.disabled=true;AUTH.nyss=true;
    try{
      mailLang();
      if(mode==="up"){const c=await auth.createUserWithEmailAndPassword(au,mail,pass);const n=($("#lName",mb).value||"").trim();if(n)await auth.updateProfile(c.user,{displayName:n.slice(0,40)});try{await auth.sendEmailVerification(c.user)}catch(x){}renderUserBtn();cloud.name=n||cloud.name;toast("Kontot är skapat. Vi skickade en länk för att bekräfta e-posten.")}
      else{await auth.signInWithEmailAndPassword(au,mail,pass);toast("Välkommen tillbaka!")}
      if(modal.dataset.kind==="login")closeModal();if(curView==="glasskap")renderGlasskap();
    }catch(x){btn.disabled=false;fail(x)}finally{AUTH.nyss=false;tell()}
  });
  $("#lReset",mb)?.addEventListener("click",async()=>{const mail=$("#lMail",mb).value.trim();if(!fieldErrs([["lMail",mailOk(mail),"Skriv din e-post först."]]))return;
    try{mailLang();await AUTH.api.auth.sendPasswordResetEmail(AUTH.api.au,mail);err("");toast("Vi har skickat en länk för att välja nytt lösenord.")}catch(x){fail(x)}});
}
async function googleLogin(err){
  if(!authOn()||!AUTH.api||INAPP){openLogin();return}
  const {auth,au}=AUTH.api,p=new auth.GoogleAuthProvider();
  AUTH.nyss=true;
  try{await auth.signInWithPopup(au,p);if(modal.classList.contains("open")&&modal.dataset.kind==="login")closeModal();toast("Välkommen! Ditt glasskåp sparas nu på kontot.")}
  catch(e){(err||toast)(authMsg(e))}finally{AUTH.nyss=false;tell()}
}
/* Det som ligger utanför glasskåpet: gästernas namn, en påbörjad runda, svar och resultat. allt: också det som hör till webbläsaren, som spelets bästa */
function glomResten(allt){[[sessionStorage,["skal-svep",KOKEY,"skal-guide","skal-filter",VALK]],[localStorage,allt?[LISTK,GAME_KEY]:[LISTK]]].forEach(([l,K])=>K.forEach(k=>{try{l.removeItem(k)}catch(e){}}));VAL={};koLadda({});koRita()}
function wipeLocal(){cloud.on=false;cloud.doc=null;cloud.dirty=false;clearTimeout(cloud.t);S=DEF();accSet(null);writeLocal();glomResten()}
async function logout(force){
  if(!AUTH.api||!AUTH.user)return;
  clearTimeout(cloud.t);
  if(!force&&!(cloud.on&&await flush())){
    openModal(`<div class="co"><span class="mono">Logga ut</span><h2 style="margin:8px 0 12px">Det senaste är inte sparat än.</h2><p class="lead" style="font-size:17px">Vi når inte ditt konto just nu. Loggar du ut nu försvinner det du ändrat sedan sist. Vänta gärna tills du har nät.</p><div class="pdp-actions" style="margin-top:18px"><button class="btn btn-ink" data-mclose>Vänta</button><button class="btn btn-ghost" id="loForce">Logga ut ändå</button></div></div>`,"Logga ut","logout");
    $("#loForce").addEventListener("click",()=>{closeModal();logout(true)});return}
  try{await AUTH.api.auth.signOut(AUTH.api.au)}catch(e){toast(authMsg(e));return}
  wipeLocal();tell();toast("Du är utloggad. Ditt glasskåp finns kvar på kontot.");
}
/* Tar bort det man delat: listor, dukningar man vill ha röster på och den egna raden i grupper. Reglerna låter ägaren tömma dem */
async function unshareList(pub){const rt=AUTH.rt;if(!rt||!AUTH.user||!pub)return;
  const k=await rt.get(rt.ref("listor/"+pub+"/kopt"));for(const id of Object.keys(k.val()||{}))await rt.remove(rt.ref("listor/"+pub+"/kopt/"+id));
  await rt.set(rt.ref("listor/"+pub+"/meta"),{owner:AUTH.user.uid,borta:true,ts:Date.now()})}
const unshareBord=id=>AUTH.rt&&AUTH.user?AUTH.rt.set(AUTH.rt.ref("bord/"+id+"/meta"),{owner:AUTH.user.uid,borta:true,ts:Date.now()}):Promise.resolve();
/* Svarar hur många som inte gick att ta bort. Har reglerna sagt nej finns det inget kvar för oss att ta bort. Listorna läses av direkt, eftersom S kan tömmas medan vi väntar */
async function unshareAll(){const uid=AUTH.user.uid,rt=AUTH.rt,{lists,saved,rooms}=S;let miss=0;
  const gor=async fn=>{try{await Promise.race([fn(),new Promise((_,no)=>setTimeout(()=>no(new Error("timeout")),10000))])}catch(e){if(!/permission/i.test(String(e&&(e.code||e.message))))miss++;console.warn("Något delat kunde inte tas bort",e)}};
  await Promise.all([...lists.filter(l=>l.pub).map(l=>gor(()=>unshareList(l.pub))),...saved.filter(s=>s.bord).map(s=>gor(()=>unshareBord(s.bord))),
    ...rooms.map(r=>gor(async()=>{await rt.remove(rt.ref("rum/"+r.code+"/folk/"+uid));
      const m=(await rt.get(rt.ref("rum/"+r.code+"/meta"))).val();if(m&&m.host===uid)await rt.update(rt.ref("rum/"+r.code+"/meta"),{hostName:"Någon"})}))]);
  return miss}
const UNSHERR="Det du har delat kunde inte tas bort. Kontrollera nätet och prova igen.";
/* Byta namn: hälsningen, bokstaven i menyn och det gäster ser när en lista delas nästa gång */
/* next: det man höll på att dela när namnet saknades. Vi visar aldrig en del av e-postadressen i stället */
function needName(next){if(!AUTH.user||AUTH.user.displayName)return false;changeName(next);return true}
function changeName(next){const u=AUTH.user;if(!u)return;
  openModal(`<div class="co"><span class="mono">${next?"Innan du delar":"Ditt konto"}</span><h2 style="margin:8px 0 12px">Vad heter du?</h2><p class="lead" style="font-size:17px">Namnet syns för den du delar en lista eller en dukning med.</p>
  <form id="nForm" novalidate style="display:grid;gap:10px;margin-top:16px"><label class="note" for="nName" style="margin:0">Ditt namn</label><input class="field" id="nName" maxlength="40" autocomplete="name"><p class="login-err" id="nErr" role="alert"></p><div class="pdp-actions"><button class="btn btn-ink">Spara namnet</button><button type="button" class="btn btn-ghost" data-mclose>Avbryt</button></div></form></div>`,"Ändra namn","namn");
  $("#nName").value=u.displayName||"";$("#nName").focus();
  $("#nForm").addEventListener("submit",async e=>{e.preventDefault();const n=$("#nName").value.trim().slice(0,40);
    if(!fieldErrs([["nName",!!n,"Skriv ditt namn."]]))return;
    try{await AUTH.api.auth.updateProfile(u,{displayName:n});cloud.name=n;closeModal();renderUserBtn();if(curView==="glasskap")renderGlasskap();if(next)next();else toast("Namnet är sparat")}catch(x){const d=$("#nErr");if(d)d.textContent=authMsg(x)}})}
async function deleteAccount(){
  const u=AUTH.user;if(!u)return;const pw=u.providerData[0]?.providerId==="password";
  openModal(`<div class="co"><span class="mono">Radera konto</span><h2 style="margin:8px 0 12px">Radera kontot och glasskåpet?</h2><p class="lead" style="font-size:17px">Kontot, favoriter, listor, glas och sparade val${POINTS_ON?" och poäng":""} tas bort för gott, och länkar du har delat slutar fungera. Kvitton för köp sparar vi ändå i sju år, eftersom bokföringslagen kräver det.</p>
  <form id="dForm" novalidate>${pw?`<label class="note" for="dPass" style="display:block;margin:16px 0 6px">Ditt lösenord</label><input class="field" id="dPass" type="password" autocomplete="current-password">`:`<p class="note" style="margin-top:14px">Google kan be dig att välja ditt konto igen.</p>`}<p class="login-err" id="dErr" role="alert"></p><div class="pdp-actions" style="margin-top:18px"><button class="btn btn-ink" id="dYes">Ja, radera kontot</button><button type="button" class="btn btn-ghost" data-mclose>Avbryt</button></div></form></div>`,"Radera konto","delacc");
  $("#dForm").addEventListener("submit",async e=>{e.preventDefault();
    const {store,auth,au}=AUTH.api,b=$("#dYes"),err=m=>{const d=$("#dErr");if(d)d.textContent=m};
    if(pw&&!$("#dPass").value){err("Skriv ditt lösenord först.");$("#dPass").focus();return}
    b.disabled=true;err("");
    /* Först bekräftas att det är rätt person. Annars kunde glasskåpet raderas men kontot bli kvar */
    try{
      if(pw)await auth.reauthenticateWithCredential(u,auth.EmailAuthProvider.credential(u.email,$("#dPass").value));
      else await auth.reauthenticateWithPopup(u,new auth.GoogleAuthProvider());
      if(await unshareAll()){b.disabled=false;err(UNSHERR);return}
      clearTimeout(cloud.t);cloud.on=false;cloud.doc=null;
      await store.del(u.uid);await auth.deleteUser(u);wipeLocal();try{localStorage.removeItem("skal-har-konto")}catch(x){}tell();closeModal();toast("Kontot är raderat.")
    }catch(x){b.disabled=false;err(authMsg(x))}
  });
}
document.addEventListener("click",e=>{
  const lg=e.target.closest("[data-login]");if(lg){e.preventDefault();if(lg.dataset.login==="google")googleLogin();else openLogin(lg.dataset.login)}
  if(e.target.closest("[data-logout]")){e.preventDefault();logout()}
  if(e.target.closest("[data-accname]"))changeName();
  /* Byta lösenord och bekräfta e-post går genom en länk i mejlen, som när man har glömt lösenordet */
  const am=e.target.closest("[data-accmail]");if(am&&AUTH.user){const {auth,au}=AUTH.api,ny=am.dataset.accmail==="pass";am.disabled=true;mailLang();
    (ny?auth.sendPasswordResetEmail(au,AUTH.user.email):auth.sendEmailVerification(AUTH.user)).then(()=>toast(ny?"Vi har skickat en länk för att välja nytt lösenord.":"Vi har skickat länken igen."),x=>toast(authMsg(x))).finally(()=>{am.disabled=false})}
  if(e.target.closest("[data-delacc]")){e.preventDefault();deleteAccount()}
});
