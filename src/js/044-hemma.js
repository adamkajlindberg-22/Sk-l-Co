/* ---------- Se glaset hemma: glaset i verklig storlek på det egna bordet, genom mobilens kamera ----------
   Filerna görs av bygget (scripts/ar.mjs) ur formen, höjden och diametern i P: assets/ar/{id}.usdz till iPhone och iPad, .glb till Android.
   Telefonens egen visare gör resten, så ingen kamera öppnas av sajten och ingen bild sparas.
   På datorn visas en QR-kod som öppnar samma glas i mobilen (glas/{id}/?hemma). Storleken är låst: glaset går inte att dra ut. */
const HEMMA=(()=>{
  const ua=navigator.userAgent,a=document.createElement("a");
  /* Safari på iPhone och iPad. I andra appar fungerar bara de webbläsare som Apple släpper in */
  if(a.relList&&a.relList.supports&&a.relList.supports("ar")&&(!(window.webkit&&window.webkit.messageHandlers)||/CriOS\/|EdgiOS\/|FxiOS\/|GSA\/|DuckDuckGo\//.test(ua))&&!INAPPRE.test(ua))return "ios";
  if(/Android/i.test(ua)&&!/Firefox|OculusBrowser/i.test(ua)&&!INAPPRE.test(ua))return "android";
  return /iPhone|iPad|iPod|Android|Mobile/i.test(ua)?"":"dator"})();
const hemmaOk=p=>p.h>0&&p.d>0;
const hemmaFil=(p,x)=>new URL(`assets/ar/${p.id}.${x}`,document.baseURI).href;
/* Knappen ligger uppe till höger på bilden. Visas bara där den gör något */
const hemmaKnapp=p=>HEMMA&&hemmaOk(p)?`<button type="button" class="hemma-k" data-hemma="${p.id}" aria-label="Se hemma, ${esc(p.name)} i verklig storlek"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16"/><path d="M9 8h6l-.6 4.2a2.4 2.4 0 0 1-4.8 0zM12 14.6V17M10 17h4"/></svg><span>Se hemma</span></button>`:"";
/* iPhone: Apples visare. Knappen i den lägger glaset i varukorgen */
function hemmaIos(p){
  const a=document.createElement("a"),kop=inStock(p),q=[["allowsContentScaling","0"],["canonicalWebPageURL",urlFor("p-"+p.id)],...(kop?[["callToAction",inLang("Lägg i varukorg")],["checkoutTitle",p.name],["checkoutSubtitle",inLang(packTxt(p))],["price",kr(p.price).replace(/\s/g," ")]]:[])];
  a.rel="ar";a.href=hemmaFil(p,"usdz")+"#"+q.map(([k,v])=>k+"="+encodeURIComponent(v)).join("&");a.style.display="none";a.append(document.createElement("img"));
  a.addEventListener("message",e=>{if(e.data==="_apple_ar_quicklook_button_tapped"){a.remove();if(addCart(p.id,1,true)!==false)openCart(true)}});
  document.body.append(a);a.click();setTimeout(()=>a.remove(),6e5)}
/* Android: Googles visare. Saknas den kommer man tillbaka till glaset med ett besked */
function hemmaAndroid(p){
  const u=urlFor("p-"+p.id),q=[["file",hemmaFil(p,"glb")],["mode","ar_preferred"],["resizable","false"],["title",p.name],["link",u]].map(([k,v])=>k+"="+encodeURIComponent(v)).join("&");
  const a=document.createElement("a");a.href=`intent://arvr.google.com/scene-viewer/1.0?${q}#Intent;scheme=https;package=com.google.android.googlequicksearchbox;action=android.intent.action.VIEW;S.browser_fallback_url=${encodeURIComponent(u+"?hemma=nej")};end;`;
  document.body.append(a);a.click();a.remove()}
function hemmaSe(p){track("tool_use",{tool:"se-hemma",item_id:p.id,device:HEMMA||"okand"});if(HEMMA==="ios")hemmaIos(p);else if(HEMMA==="android")hemmaAndroid(p);else{pState.tab="hemma";renderStage();$$("#modal [data-mt]").forEach(x=>x.setAttribute("aria-selected","false"))}}
/* Rutan där bilden annars ligger: QR-koden på datorn, eller den stora knappen när man har följt koden till mobilen */
function hemmaRuta(p){
  const mobil=HEMMA==="ios"||HEMMA==="android",storlek=`${cm(p.h)} hög`;
  return `<div class="hemma"><div class="hemma-i">${HEMMA==="dator"?`<div class="hemma-qr">${qrSvg(urlFor("p-"+p.id)+"?hemma")}</div>`:glasP(p,{cls:"gf-in"})}
    <h3 tabindex="-1">Ställ glaset på ditt eget bord.</h3>
    <p>${HEMMA==="dator"?"Rikta mobilens kamera mot rutan. Glaset ställer sig på bordet i verklig storlek.":mobil?"Kameran öppnas. Rikta den mot bordet, så ställer sig glaset där i verklig storlek.":"Den här webbläsaren kan inte visa glaset hemma. Öppna länken i Safari på iPhone eller Chrome på Android."}</p>
    ${mobil?`<button type="button" class="btn btn-ink" data-hemma="${p.id}">Öppna kameran</button>`:""}
    <p class="hemma-m"><span>${storlek}</span><span>Ø ${cm(p.d)}</span></p>
    <p class="note">Glaset är ritat efter måtten. Fotot visar hur det ser ut.</p></div></div>`}
/* Länken i QR-koden öppnar glaset med rutan framme. ?hemma=nej kommer från Android när visaren saknas */
function hemmaLank(p){
  const q=new URLSearchParams(location.search);if(!q.has("hemma"))return;const nej=q.get("hemma")==="nej";q.delete("hemma");const s=q.toString();
  history.replaceState(history.state,"",location.pathname+(s?"?"+s:"")+location.hash);if(!hemmaOk(p))return;
  if(nej){toast("Din telefon kan inte visa glaset i rummet. Form och storlek visar det bredvid en hand.");pState.tab="form"}else pState.tab="hemma";
  renderStage();$$("#modal [data-mt]").forEach(x=>x.setAttribute("aria-selected",String(x.dataset.mt===pState.tab)))}
document.addEventListener("click",e=>{const b=e.target.closest("[data-hemma]");if(!b)return;e.stopPropagation();const p=byId[b.dataset.hemma];if(p)hemmaSe(p)});

/* ---------- QR-kod ----------
   Egen, liten kodare (byte, nivå M, version 1 till 10, alltså upp till 213 tecken), så att ingen adress skickas till någon annan för att bli en bild */
const QREC=[10,16,26,18,24,16,18,22,22,26],QRBL=[1,1,1,2,2,4,4,4,5,5];
const qrRaw=v=>{let r=(16*v+128)*v+64;if(v>1){const n=Math.floor(v/7)+2;r-=(25*n-10)*n-55;if(v>6)r-=36}return r>>3};
const qrData=v=>qrRaw(v)-QREC[v-1]*QRBL[v-1];
function qrKod(txt){
  const by=[...new TextEncoder().encode(txt)];let v=1;while(v<=10&&qrData(v)*8<4+(v<10?8:16)+by.length*8)v++;if(v>10)return null;
  /* Texten som bitar, utfylld till versionens längd */
  const cap=qrData(v)*8,bit=[],add=(x,n)=>{for(let i=n-1;i>=0;i--)bit.push(x>>i&1)};
  add(4,4);add(by.length,v<10?8:16);by.forEach(b=>add(b,8));add(0,Math.min(4,cap-bit.length));while(bit.length%8)bit.push(0);
  const D=[];for(let i=0;i<bit.length;i+=8)D.push(parseInt(bit.slice(i,i+8).join(""),2));for(let i=0;D.length<cap/8;i++)D.push(i%2?17:236);
  /* Felrättning: Reed-Solomon i block */
  const mul=(x,y)=>{let z=0;for(let i=7;i>=0;i--){z=z<<1^(z>>>7)*285;z^=(y>>>i&1)*x}return z&255};
  const nec=QREC[v-1],nb=QRBL[v-1],gen=Array(nec).fill(0);gen[nec-1]=1;for(let i=0,r=1;i<nec;i++){for(let j=0;j<nec;j++){gen[j]=mul(gen[j],r);if(j+1<nec)gen[j]^=gen[j+1]}r=mul(r,2)}
  const rem=d=>{const o=Array(nec).fill(0);d.forEach(b=>{const f=b^o.shift();o.push(0);gen.forEach((g,i)=>o[i]^=mul(g,f))});return o};
  const kort=nb-qrRaw(v)%nb,len=Math.floor(qrRaw(v)/nb)-nec,B=[];for(let i=0,k=0;i<nb;i++){const n=len+(i<kort?0:1),d=D.slice(k,k+n);k+=n;B.push([d,rem(d)])}
  const ut=[];for(let i=0;i<=len;i++)B.forEach(([d])=>{if(i<d.length)ut.push(d[i])});for(let i=0;i<nec;i++)B.forEach(([,e])=>ut.push(e[i]));
  /* Rutnätet */
  const N=17+4*v,M=Array.from({length:N},()=>Array(N).fill(0)),F=Array.from({length:N},()=>Array(N).fill(false)),set=(x,y,b)=>{M[y][x]=b?1:0;F[y][x]=true};
  for(let i=0;i<N;i++){set(6,i,i%2===0);set(i,6,i%2===0)}
  [[3,3],[N-4,3],[3,N-4]].forEach(([cx,cy])=>{for(let y=-4;y<=4;y++)for(let x=-4;x<=4;x++){const d=Math.max(Math.abs(x),Math.abs(y)),a=cx+x,b=cy+y;if(a>=0&&a<N&&b>=0&&b<N)set(a,b,d!==2&&d!==4)}});
  if(v>1){const n=Math.floor(v/7)+2,st=Math.ceil((N-13)/(2*n-2))*2,pos=[6];for(let p=N-7;pos.length<n;p-=st)pos.splice(1,0,p);
    pos.forEach((x,i)=>pos.forEach((y,j)=>{if(i===0&&j===0||i===0&&j===n-1||i===n-1&&j===0)return;for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)set(x+a,y+b,Math.max(Math.abs(a),Math.abs(b))!==1)}))}
  const form=m=>{let r=m;for(let i=0;i<10;i++)r=r<<1^(r>>>9)*1335;const q=(m<<10|r)^21522,g=i=>q>>>i&1;
    for(let i=0;i<=5;i++)set(8,i,g(i));set(8,7,g(6));set(8,8,g(7));set(7,8,g(8));for(let i=9;i<15;i++)set(14-i,8,g(i));
    for(let i=0;i<8;i++)set(N-1-i,8,g(i));for(let i=8;i<15;i++)set(8,N-15+i,g(i));set(8,N-8,1)};
  form(0);
  if(v>=7){let r=v;for(let i=0;i<12;i++)r=r<<1^(r>>>11)*7973;const q=v<<12|r;for(let i=0;i<18;i++){const b=q>>>i&1,x=N-11+i%3,y=Math.floor(i/3);set(x,y,b);set(y,x,b)}}
  let k=0;for(let R=N-1;R>=1;R-=2){if(R===6)R=5;for(let s=0;s<N;s++)for(let j=0;j<2;j++){const x=R-j,up=(R+1&2)===0,y=up?N-1-s:s;if(!F[y][x]&&k<ut.length*8){M[y][x]=ut[k>>3]>>>(7-(k&7))&1;k++}}}
  /* Mönstret som ger lugnast bild */
  const MASK=[(x,y)=>(x+y)%2,(x,y)=>y%2,x=>x%3,(x,y)=>(x+y)%3,(x,y)=>(Math.floor(x/3)+Math.floor(y/2))%2,(x,y)=>x*y%2+x*y%3,(x,y)=>(x*y%2+x*y%3)%2,(x,y)=>((x+y)%2+x*y%3)%2];
  const vand=m=>{for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(!F[y][x]&&MASK[m](x,y)===0)M[y][x]^=1};
  const straff=()=>{let p=0,sum=0;const rad=g=>{for(let a=0;a<N;a++){let n=1;for(let b=1;b<=N;b++){if(b<N&&g(a,b)===g(a,b-1))n++;else{if(n>=5)p+=n-2;n=1}}}};rad((a,b)=>M[a][b]);rad((a,b)=>M[b][a]);
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){sum+=M[y][x];if(x&&y&&M[y][x]===M[y-1][x]&&M[y][x]===M[y][x-1]&&M[y][x]===M[y-1][x-1])p+=3}return p+Math.floor(Math.abs(sum/N/N-.5)*20)*10};
  let best=0,low=1e9;for(let m=0;m<8;m++){vand(m);form(m);const p=straff();if(p<low){low=p;best=m}vand(m)}
  vand(best);form(best);return M}
/* Som SVG med den tysta kanten runt om. Alltid mörkt på ljust, annars läser inte alla kameror den */
function qrSvg(txt){const M=qrKod(txt);if(!M)return"";const n=M.length+8;return `<svg class="qr" viewBox="0 0 ${n} ${n}" role="img" aria-label="QR-kod" shape-rendering="crispEdges"><path d="M0 0h${n}v${n}H0z" fill="#f7f2e9"/><path d="${M.map((r,y)=>r.map((b,x)=>b?`M${x+4} ${y+4}h1v1h-1z`:"").join("")).join("")}" fill="#1a1512"/></svg>`}
