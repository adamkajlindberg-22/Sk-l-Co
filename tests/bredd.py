"""Sidan på nio bredder, från 320 till 1920 punkter: inget går att dra i sidled, ingen text klipps av, inga knappar ligger på varandra,
inga ord delas i rubriker och knappar, och tryckytorna är stora nog. Tre webbläsare samtidigt. python3 tests/bredd.py [mobil|platta|dator]"""
import json, os, sys, threading
from playwright.sync_api import sync_playwright
B = "http://localhost:8765/"
ST={"ts":1,"favs":["nora","coupe"],"lists":[{"id":"onske","name":"Önskelista","type":"onske","items":["nora"]},{"id":"l1","name":"Bröllopet Eva och Johannes 2027","type":"brollop","date":"2027-06-12","items":["coupe","perla"]}],"owned":[{"id":"coupe","name":"Sval Coupe","shape":"coupe","count":4},{"name":"Farmors gamla vinglas","shape":"rott","count":6}],"saved":[{"type":"guide","title":"Glas till rött vin","data":{"ids":["bourgogne"],"count":6},"ts":1700000000000}],"watches":[{"series":"Nora","snap":{"nora":999},"ts":1}],"dates":[{"name":"Mamma","date":"1960-05-04","occ":"fodelsedag","who":"vin","budget":"500"}],"orders":[{"id":"SK1001","ts":1798000000000,"lines":[{"id":"nora","q":1,"n":"Nora Cocktailglas","kr":459,"pk":2}],"total":508,"ship":49,"del":"ombud","pay":"kort"}],"recent":["nora","perla"],"read":[1],"bar":["gin"]}
SID=["","handla/","handla/vinglas/","hitta/","glasguiden/","glasguiden/?drycker=rott,champagne,whisky&antal=6","upptack/","dukning/","set/","brollop/","present/","drinkar/","drinkar/negroni/","skal/","journal/","journal/vinglas-till-vilka-viner/","varumarken/","om/","villkor/","glasskap/","glasskap/#glas","glasskap/#sparat","glasskap/#kop","glas/nora/","glas/bourgogne/#korg","glas/coupe/#kassa"]
JS=r"""()=>{const ut=[],C=document.documentElement.clientWidth,vis=e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return r.width>1&&r.height>1&&c.visibility!=='hidden'&&+c.opacity>.05&&!(e.closest('details:not([open])')&&!(e.tagName==='SUMMARY'||e.closest('summary')))&&!e.closest('[inert],[hidden],.sr-only,.skip,.splash,#motes,svg')};
 const nm=e=>(e.id?'#'+e.id:e.tagName.toLowerCase()+'.'+[...e.classList].slice(0,2).join('.'))+' "'+(e.textContent||'').trim().replace(/\s+/g,' ').slice(0,34)+'"';
 const rot=document.querySelector('#drawer.open')||document.querySelector('#modal.open')||document.body;
 if(document.documentElement.scrollWidth>C+1)ut.push(['SIDLED',document.documentElement.scrollWidth,[...document.querySelectorAll('body *')].filter(e=>vis(e)&&e.getBoundingClientRect().right>C+2&&!['fixed'].includes(getComputedStyle(e).position)&&!e.closest('.nav')&&!e.closest('.row-scroll,.chips,.journal-t')).slice(0,3).map(nm).join(' | ')]);
 const el=[...rot.querySelectorAll('h1,h2,h3,h4,p,span,b,small,button,a,label,summary,li,output,input')].filter(vis);
 for(const e of el){const c=getComputedStyle(e);
  if((c.overflowX==='hidden'||c.overflowY==='hidden')&&c.textOverflow!=='ellipsis'&&e.childElementCount<3&&e.textContent.trim()&&(e.scrollWidth>e.clientWidth+2||e.scrollHeight>e.clientHeight+3)&&!e.closest('[data-plx],.mega,.head.rv,.rv')&&c.webkitLineClamp==='none')ut.push(['KLIPPT',nm(e),e.scrollWidth+'>'+e.clientWidth+' '+e.scrollHeight+'>'+e.clientHeight]);
  if(/^(BUTTON|A)$/.test(e.tagName)&&e.childElementCount===0&&e.scrollWidth>e.clientWidth+2&&c.display!=='inline')ut.push(['TEXT UTANFÖR',nm(e)]);
 }
 /* delade ord i rubriker och knappar */
 for(const e of rot.querySelectorAll('h1,h2,h3,button,.btn,.small-btn,.chip')){if(!vis(e))continue;const w=document.createTreeWalker(e,4);let n;while(n=w.nextNode()){for(const m of n.data.matchAll(/[A-Za-zÅÄÖåäö]{4,}/g)){const r=document.createRange();r.setStart(n,m.index);r.setEnd(n,m.index+m[0].length);const q=[...r.getClientRects()].filter(x=>x.width>1);if(q.length>1&&q[1].top-q[0].top>6)ut.push(['DELAT ORD',m[0],nm(e)])}}}
 /* knappar ovanpå varandra */
 const K=[...rot.querySelectorAll('button,a.btn,a.small-btn,select,input:not([type=radio]):not([type=checkbox])')].filter(e=>vis(e)&&getComputedStyle(e).position!=='fixed'&&!e.closest('.dock,.nav,.conc-btn,.buybar,.scard,.hs-rum'));const R=K.map(e=>[e,e.getBoundingClientRect()]).sort((a,b)=>a[1].top-b[1].top);
 for(let i=0;i<R.length;i++)for(let j=i+1;j<R.length&&R[j][1].top<R[i][1].bottom;j++){const a=R[i][1],b=R[j][1],x=Math.min(a.right,b.right)-Math.max(a.left,b.left),y=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);if(x>6&&y>6&&!R[i][0].contains(R[j][0])&&!R[j][0].contains(R[i][0])){const A=x*y/Math.min(a.width*a.height,b.width*b.height);if(A>.12&&A<.98)ut.push(['PÅ VARANDRA',nm(R[i][0]),nm(R[j][0]),A.toFixed(2)])}}
 if(matchMedia('(pointer:coarse)').matches)for(const e of rot.querySelectorAll('button,.btn,.small-btn,summary,select')){if(!vis(e))continue;const r=e.getBoundingClientRect();const af=getComputedStyle(e,'::after');const ah=af.content!=='none'&&af.position==='absolute'?parseFloat(af.height)||0:0;if(Math.max(r.height,ah)<32&&!e.closest('p,.note'))ut.push(['LITEN YTA',nm(e),Math.round(r.width)+'x'+Math.round(r.height)])}
 return ut}"""
FEL = []
def kor(typ, BR, lang, skin):
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None); mob = typ != "dator"
        c = b.new_context(viewport={"width": BR[0], "height": 820}, reduced_motion="reduce", has_touch=mob, is_mobile=mob, service_workers="block")
        c.add_init_script("localStorage.setItem('skal-lang','%s');localStorage.setItem('skal-skin','%s');localStorage.setItem('skal-glasskap-v1',%s);localStorage.setItem('skal-cart','[{\"id\":\"nora\",\"q\":2},{\"id\":\"coupe\",\"q\":1,\"grav\":\"Till Eva\",\"wrap\":true}]');sessionStorage.setItem('skal-gk-guest','1');sessionStorage.setItem('skal-nudge','1')" % (lang, skin, json.dumps(json.dumps(ST))))
        c.route("**/*", lambda r: r.continue_() if "localhost" in r.request.url or r.request.url.startswith(("data:", "blob:")) else r.abort())
        g = c.new_page(); g.on("pageerror", lambda e: FEL.append((typ, "skriptfel", str(e)[:200])))
        for u in SID:
            s, _, f = u.partition("#")
            g.set_viewport_size({"width": BR[0], "height": 820}); g.goto(B + s, wait_until="load"); g.wait_for_timeout(300)
            if s == "glasskap/" and f: g.click(f".gkd-tabs [data-gtab={f}]"); g.wait_for_timeout(120)
            if f in ("korg", "kassa"): g.evaluate("document.querySelector('#cartBtn').click()"); g.wait_for_timeout(250)
            if f == "kassa": g.click("#checkout"); g.wait_for_timeout(350)
            for w in BR:
                g.set_viewport_size({"width": w, "height": 820 if mob else 768}); g.wait_for_timeout(110)
                for x in g.evaluate(JS):
                    if x[0] == "TEXT UTANFÖR" and "×" in x[1]: continue
                    FEL.append((typ, lang, f"{u or 'start'}@{w}", *x))
        b.close()
K = {"mobil": ("mobil", [320, 375, 430], "sv", "dark"), "platta": ("platta", [600, 768, 1024], "en", "light"), "dator": ("dator", [1100, 1366, 1920], "sv", "light")}
T = [threading.Thread(target=kor, args=K[k]) for k in (sys.argv[1:] or K)]
[t.start() for t in T]; [t.join() for t in T]
for f in FEL[:30]: print("FEL ", *f)
print("KLART" if not FEL else f"{len(FEL)} FEL"); sys.exit(bool(FEL))
