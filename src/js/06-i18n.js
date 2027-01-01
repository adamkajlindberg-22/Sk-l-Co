
/* ---------- Språk: svenska och engelska ----------
   Svenska är grundspråket i all kod. Väljer besökaren engelska hämtas ordlistan
   (docs/assets/i18n-en.json, byggd av scripts/i18n-merge.py) och varje text som visas byts ut,
   även text som funktionerna skapar senare. Originalet sparas, så att det går att byta tillbaka.
   Siffror, glasnamn, veckodagar och månader blir platshållare ({n0}, {p0}, {d0}, {m0}),
   samma regler som i scripts/i18n-keys.py. Egna namn (listor, varumärken, serier) märks med qn()
   i 01-core.js och blir {q0}. Saknas en hel mening delas den vid " · ", ". " och ": ", listor vid ", "
   och " och ". Saknas en text visas den på svenska. */
const LANG_KEY="skal-lang";
let lang="sv";try{lang=localStorage.getItem(LANG_KEY)==="en"?"en":"sv"}catch(e){}
let I18N=null,i18nLoading=null;
const I18N_ATTR=["placeholder","aria-label","title","alt"];
const tOrig=new WeakMap(),tDone=new WeakMap(),aOrig=new WeakMap();
const NAMES_RE=new RegExp(P.map(p=>p.name).sort((a,b)=>b.length-a.length).map(n=>n.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).join("|"),"g");
const NUM_RE=/\d+(?:[  ]\d{3})*(?:,\d+)?/g;
const QNUM_RE=new RegExp("\\{[pq]\\d+\\}|"+NUM_RE.source,"g");
// Seriens namn efter ordet serie, så att en ny serie inte behöver egna rader i ordlistan
const SER=[...new Set(P.map(p=>p.series).filter(Boolean))].sort((a,b)=>b.length-a.length).map(n=>n.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"));
const SER_RE=SER.length?new RegExp("(serien?) ("+SER.join("|")+")(?![A-Za-zÅÄÖåäö0-9])","gi"):null;
const DAYS={måndag:"Monday",tisdag:"Tuesday",onsdag:"Wednesday",torsdag:"Thursday",fredag:"Friday",lördag:"Saturday",söndag:"Sunday"};
const MONTHS={januari:"January",februari:"February",mars:"March",april:"April",maj:"May",juni:"June",juli:"July",augusti:"August",september:"September",oktober:"October",november:"November",december:"December"};
const DAY_RE=new RegExp("\\b("+Object.keys(DAYS).join("|")+")\\b"),MONTH_RE=new RegExp("\\b("+Object.keys(MONTHS).join("|")+")\\b");
// 1 398 blir 1,398 och 4,9 blir 4.9
// Ett telefonnummer (börjar på 0) får vara som det är
const enNum=x=>/^0\d/.test(x)?x:x.replace(/[  ](?=\d{3}\b)/g,",").replace(/,(\d{1,2})$/,".$1");
function tKey(s){
  const v={n:[],p:[],q:[],d:null,m:null};
  // Egna namn först, så att siffror och glasnamn i dem får vara som de är
  let k=s.replace(/\u2060([^\u2060]*)\u2060/g,(_,x)=>"{q"+(v.q.push(x)-1)+"}");
  // Glasnamn före siffror: "Riedel Vinova 11" är ett namn, inte ett antal
  k=k.replace(NAMES_RE,x=>"{p"+(v.p.push(x)-1)+"}");
  k=k.replace(QNUM_RE,x=>x[0]==="{"?x:"{n"+(v.n.push(x)-1)+"}");
  k=k.replace(DAY_RE,x=>{v.d=x;return "{d0}"}).replace(MONTH_RE,x=>{v.m=x;return "{m0}"});
  return [k,v];
}
const tFill=(t,v)=>t.replace(/\{([npqdm])(\d+)\}/g,(_,c,i)=>c==="n"?enNum(v.n[+i]||""):c==="p"?(v.p[+i]||""):c==="q"?(v.q[+i]||""):c==="d"?(DAYS[v.d]||v.d||""):(MONTHS[v.m]||v.m||"")).replace(/(^|\s)1 (pc|guest|drink|bottle|card)s\b/g,"$11 $2").replace(/(^|\s)1 dashes\b/g,"$11 dash").replace(/(^|\s)1 glasses\b/g,"$11 glass");
function tOne(s){
  let [k,v]=tKey(s),hit=I18N.full[k]||I18N.parts[k];
  // Serien märks före siffrorna: "Vinova 11" är ett namn, inte ett antal
  if(!hit&&SER_RE&&/serie/i.test(k)){const [k2,v2]=tKey(s.replace(SER_RE,"$1 \u2060$2\u2060"));hit=I18N.full[k2]||I18N.parts[k2];if(hit)v=v2}
  if(hit)return tFill(hit,v);
  if(!/[A-Za-zÅÄÖåäö]/.test(k.replace(/\{[npqdm]\d+\}|\b(kr|cl|cm|ml|min|pack|D)\b/g,"")))return tFill(k,v);
  if(/\.$/.test(k)){const h=I18N.full[k.slice(0,-1)]||I18N.parts[k.slice(0,-1)];if(h)return tFill(h,v)+"."}
  return null;
}
// Uppräkningar: "a, b och c" översätts del för del, och bara om alla delar finns
function tAnd(s){
  const t=tOne(s);if(t!=null)return t;
  if(s.includes(" och ")){const a=s.split(" och ").map(tOne);if(a.every(x=>x!=null))return a.join(" and ")}
  return null;
}
function tList(s){
  const t=tAnd(s);if(t!=null)return t;
  if(s.includes(", ")){const a=s.split(", ").map(tAnd);if(a.every(x=>x!=null))return a.join(", ")}
  return null;
}
// Hela texten först, annars delarna: först vid " · " (sidans titel), sedan vid meningsslut och kolon
function translate(s){
  const t=tList(s);if(t!=null)return t;
  let any=false;
  if(s.includes(" · ")){const o=s.split(" · ").map(x=>{const y=x.trim()?translate(x):null;if(y==null)return x;any=true;return y});return any?o.join(" · "):null}
  // Ingen lookbehind i regexen: den saknas i Safari före 16.4
  const seg=s.split(/([.!?] |: )/);if(seg.length<2)return null;
  let out="";
  for(let i=0;i<seg.length;i+=2){
    const x=seg[i],sep=seg[i+1]||"",last=!sep&&/[.!?:]$/.test(x)?x.slice(-1):"",core=last?x.slice(0,-1):x,mark=last||sep.trim();
    let y=null;
    if(core.trim()){y=tList(core+mark);if(y!=null&&mark&&y.endsWith(mark))y=y.slice(0,-1);else if(y==null)y=tList(core)}
    if(y!=null)any=true;else if(/[a-zåäö]{3}/.test(core))(window.__i18nDel=window.__i18nDel||new Set).add(core+mark);
    out+=(y!=null?y+(/[.!?:]$/.test(y)&&mark?"":mark):core+mark)+(sep?" ":"");
  }
  return any?out:null;
}
function tText(n){
  const cur=n.nodeValue;
  if(tDone.get(n)===cur)return;               // vår egen översättning
  const src=cur;if(!src.trim()||!/[A-Za-zÅÄÖåäö\d]/.test(src)){return}
  tOrig.set(n,src);
  if(lang!=="en"||!I18N)return;
  const m=src.match(/^(\s*)([\s\S]*?)(\s*)$/),t=translate(m[2].replace(/\s+/g," "));
  if(t!=null&&t!==m[2]){const out=m[1]+t+m[3];tDone.set(n,out);n.nodeValue=out}
  else if(t==null)(window.__i18nMiss=window.__i18nMiss||new Set).add(m[2].replace(/\s+/g," "));
}
function tAttr(el,a){
  const v=el.getAttribute(a);if(!v)return;
  let o=aOrig.get(el);if(!o){o={};aOrig.set(el,o)}
  if(o[a]&&o[a].en===v)return;
  o[a]={sv:v};
  if(lang!=="en"||!I18N)return;
  const t=translate(v.replace(/\s+/g," ").trim());
  if(t!=null&&t!==v){o[a].en=t;el.setAttribute(a,t)}
}
function tWalk(n){
  if(n.nodeType===3){const p=n.parentElement;if(p&&!/^(SCRIPT|STYLE|TEXTAREA)$/i.test(p.tagName)&&!p.closest("[data-notr]"))tText(n);return}
  if(n.nodeType!==1||n.hasAttribute("data-notr"))return;
  for(const a of I18N_ATTR)if(n.hasAttribute(a))tAttr(n,a);
  n.childNodes.forEach(tWalk);
}
// Tillbaka till svenska: originalen läggs tillbaka
function tRestore(n){
  if(n.nodeType===3){const o=tOrig.get(n);if(o!=null&&tDone.get(n)===n.nodeValue){n.nodeValue=o;tDone.delete(n)}return}
  if(n.nodeType!==1)return;
  const o=aOrig.get(n);if(o)for(const a in o)if(o[a].en&&n.getAttribute(a)===o[a].en){n.setAttribute(a,o[a].sv);delete o[a].en}
  n.childNodes.forEach(tRestore);
}
let tTitleSv=document.title;
function tTitle(){
  const cur=document.title;
  if(lang==="en"&&I18N){if(cur===tTitleEn)return;tTitleSv=cur;const t=translate(cur);if(t){tTitleEn=t;document.title=t}}
  else tTitleSv=cur;
}
let tTitleEn="";
new MutationObserver(ms=>{for(const m of ms){
  if(m.type==="characterData")tText(m.target);
  else if(m.type==="attributes")tAttr(m.target,m.attributeName);
  else m.addedNodes.forEach(tWalk);
}}).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:I18N_ATTR});
const titleEl=$("title");if(titleEl)new MutationObserver(tTitle).observe(titleEl,{childList:true,characterData:true,subtree:true});
function loadI18n(){
  if(I18N)return Promise.resolve();
  // Svajigt nät: två nya försök. Går det inte då heller börjar nästa tryck på EN om från början
  const get=n=>fetch("assets/i18n-en.json?v=1").then(r=>{if(!r.ok)throw new Error("i18n "+r.status);return r.json()}).catch(e=>{if(!n)throw e;return new Promise(ok=>setTimeout(ok,n===2?400:1200)).then(()=>get(n-1))});
  if(!i18nLoading)i18nLoading=get(2).then(j=>{I18N=j}).catch(e=>{i18nLoading=null;throw e});
  return i18nLoading;
}
async function setLang(l,quiet){
  lang=l==="en"?"en":"sv";try{localStorage.setItem(LANG_KEY,lang)}catch(e){}
  root.lang=lang;
  // Knappen visar alltid språket man byter till, på det språket
  $$("[data-lang]").forEach(b=>{b.textContent=b.hasAttribute("data-long")?(lang==="en"?"På svenska":"In English"):(lang==="en"?"SV":"EN");b.setAttribute("aria-label",b.hasAttribute("data-long")?(lang==="en"?"På svenska":"In English"):(lang==="en"?"SV, på svenska":"EN, in English"));b.setAttribute("lang",lang==="en"?"sv":"en")});
  if(lang==="en"){
    try{await loadI18n()}catch(e){lang="sv";root.lang="sv";root.classList.remove("lang-wait");if(!quiet)toast("Översättningen kunde inte laddas.");return}
    tWalk(document.body);tTitle();
  }else{tRestore(document.body);if(tTitleEn&&document.title===tTitleEn)document.title=tTitleSv}
  hsSprak(); /* förslaget till hälsning i Skicka en skål */
  root.classList.remove("lang-wait");
  if(!quiet)track("language",{language:lang});
}
document.addEventListener("click",e=>{const b=e.target.closest("[data-lang]");if(!b)return;e.preventDefault();closeMenu();setLang(lang==="en"?"sv":"en")});
setLang(lang,true);
setTimeout(()=>root.classList.remove("lang-wait"),2500);
})();
