/* SKÅL & CO som app: lagring så att sajten startar snabbt och fungerar utan nät.
   Byggs av scripts/build.mjs till docs/sw.js, som fyller i VERSION och FÖRLISTA. */
const V="67c08118f4", PRE=["./","site.webmanifest","assets/site.css?v=e4f4bb12","assets/site.js?v=802727da","assets/favicon.svg?v=2","assets/icon-192.png","assets/p-bourgogne-480.webp","assets/p-coupe-480.webp","assets/p-dessert-480.webp","assets/p-dubbel-480.webp","assets/p-flojt-480.webp","assets/p-gron-480.webp","assets/p-high-480.webp","assets/p-kaffe-480.webp","assets/p-karaff-480.webp","assets/p-nicknora-480.webp","assets/p-ol-480.webp","assets/p-te-480.webp","assets/p-vitvin-480.webp","assets/p-whisky-480.webp"];
const CORE="skal-core-"+V, IMG="skal-img", FONT="skal-font", MAXIMG=220;
const HOME=new URL("./",self.registration.scope).href;

self.addEventListener("install",e=>{
  e.waitUntil(caches.open(CORE).then(c=>c.addAll(PRE.map(u=>new Request(new URL(u,self.registration.scope).href,{cache:"reload"})))).then(()=>self.skipWaiting()));
});
self.addEventListener("activate",e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith("skal-")&&![CORE,IMG,FONT].includes(k)).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});

async function trim(name,max){const c=await caches.open(name),ks=await c.keys();for(let i=0;i<ks.length-max;i++)await c.delete(ks[i])}
/* Nät först, lagrad kopia om nätet saknas. Används för sidorna.
   Är nätet segt väntar vi högst tre sekunder när sidan redan finns sparad. Den nya hämtas klart i bakgrunden till nästa gång. */
async function netFirst(req,fallback){
  const c=await caches.open(CORE);
  const net=fetch(req).then(r=>{if(r.ok)c.put(req,r.clone());return r});
  try{
    const old=await c.match(req);if(!old)return await net;
    net.catch(()=>{});
    return await Promise.race([net,new Promise(ok=>setTimeout(()=>ok(old),3000))]);
  }
  catch(err){
    const hit=(await c.match(req))||(await c.match(req,{ignoreSearch:true}));if(hit)return hit;
    const home=fallback&&await c.match(fallback);if(!home)return Response.error();
    /* En sida som aldrig öppnats får startsidans mall. Mallen pekar på filerna från roten, och sidan ritas efter adressen. */
    const html=(await home.text()).replace('<base href="./">','<base href="'+HOME+'">');
    return new Response(html,{headers:{"Content-Type":"text/html; charset=utf-8"}});
  }
}
/* Lagring först för bilder och typsnitt: de byter namn eller ?v= när de ändras. */
async function cacheFirst(req,name){
  const c=await caches.open(name),hit=await c.match(req);if(hit)return hit;
  const r=await fetch(req);if(r.ok||r.type==="opaque"){c.put(req,r.clone());if(name===IMG)trim(IMG,MAXIMG)}return r;
}

self.addEventListener("fetch",e=>{
  const req=e.request;if(req.method!=="GET")return;
  const u=new URL(req.url);
  if(u.hostname==="fonts.googleapis.com"){e.respondWith(netFirstFont(req));return}
  if(u.hostname==="fonts.gstatic.com"){e.respondWith(cacheFirst(req,FONT));return}
  if(u.origin!==location.origin)return;                 /* Firebase, Shopify och annat går direkt */
  if(/\.woff2$/i.test(u.pathname)){e.respondWith(cacheFirst(req,FONT));return}   /* våra egna typsnitt, namnen byts när filerna byts */
  if(/\.mp4$/i.test(u.pathname)||req.headers.has("range"))return; /* filmen hämtas alltid från nätet */
  if(req.mode==="navigate"){e.respondWith(netFirst(req,HOME));return}
  if(/\.(webp|png|jpe?g|svg|gif|ico)$/i.test(u.pathname)){e.respondWith(cacheFirst(req,IMG));return}
  /* Skript, stil, ordlista och 3D-bordet har en adress som följer innehållet (?v=), så en sparad kopia är alltid rätt */
  if(/[?&]v=/.test(u.search)&&/\.(js|css|json)$/i.test(u.pathname)){e.respondWith(cacheFirst(req,CORE).catch(()=>netFirst(req)));return}
  e.respondWith(netFirst(req));
});
async function netFirstFont(req){
  const c=await caches.open(FONT);
  try{const r=await fetch(req);if(r.ok)c.put(req,r.clone());return r}catch(err){return (await c.match(req))||Response.error()}
}
