"""Version 56: sidan flyter jämnt. Räknar arbete i webbläsaren (inte sekunder, så att testet ger samma svar på en långsam dator):
en stilla sida vilar (354 uppritningar på en och en halv sekund i version 55, 4 nu), rutor och varukorg räknar inte om hela sidan (418 element förr, högst 305 nu), inget dyrt ligger på korten, tillbaka hamnar rätt,
läget tonar över och 3D-bordet glider när man släpper. Kräver servern på 8765 (BASE byter adress)."""
import os
import re
import sys

from playwright.sync_api import sync_playwright

B = os.environ.get("BASE", "http://localhost:8765/")
DEL = sys.argv[1:]  # vila lager css ord tillbaka lage bord


def check(v, msg):
    if not v:
        raise AssertionError(msg)


def sida(b, w=390, h=844, rm="no-preference", init=None, **k):
    c = b.new_context(viewport={"width": w, "height": h}, reduced_motion=rm, service_workers="block", **k)
    c.add_init_script("if(!localStorage.getItem('skal-lang')){localStorage.setItem('skal-lang','sv');localStorage.setItem('skal-skin','dark')}")
    if init:
        c.add_init_script(init)
    pg = c.new_page(); pg.route("**/*gstatic*", lambda r: r.abort()); pg.fel = []; pg.on("pageerror", lambda e: pg.fel.append(str(e)))
    return c, pg


def spar(c, pg, gor, vant):
    """Webbläsarens egen logg över arbetet medan gor() körs"""
    cdp = c.new_cdp_session(pg); ev = []; klar = []
    cdp.on("Tracing.dataCollected", lambda e: ev.extend(e["value"])); cdp.on("Tracing.tracingComplete", lambda e: klar.append(1))
    cdp.send("Tracing.start", {"transferMode": "ReportEvents", "traceConfig": {"includedCategories": ["devtools.timeline", "disabled-by-default-devtools.timeline", "disabled-by-default-devtools.timeline.frame"]}})
    if gor:
        gor()
    pg.wait_for_timeout(vant); cdp.send("Tracing.end")
    for _ in range(100):
        if klar:
            break
        pg.wait_for_timeout(50)
    check(klar, "loggen kom aldrig"); return ev


def stil(ev):
    return sum(e.get("args", {}).get("elementCount") or 0 for e in ev if e.get("name") == "UpdateLayoutTree")


def vill(d):
    return not DEL or d in DEL


with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    if vill("vila"):
        for u in ("om/", "handla/", "journal/"):
            c, pg = sida(b); pg.goto(B + u); pg.wait_for_timeout(1800)
            # En belastad dator kan fortfarande ladda sidan: en sida som arbetar jämt faller alla tre gångerna
            for _ in range(3):
                arb = [e["name"] for e in spar(c, pg, None, 1500) if e.get("name") in ("Commit", "Paint", "AnimationFrame", "UpdateLayoutTree")]; n = len(arb)
                if n <= 30:
                    break
            check(n <= 30, f"{u} arbetar fast den står still: {n} steg på en och en halv sekund. { {x: arb.count(x) for x in set(arb)} } Rör sig: {pg.evaluate("[...new Set(document.getAnimations().filter(a=>a.playState==='running').map(a=>(a.animationName||a.transitionProperty)+' '+(a.effect.target?.id||a.effect.target?.className||a.effect.target?.tagName)))].slice(0,8)")}"); check(not pg.fel, pg.fel); c.close()
        print("vila ok", flush=True)
    if vill("lager"):
        c, pg = sida(b); pg.goto(B + "handla/"); pg.wait_for_timeout(1500); T = lambda s: pg.evaluate("s=>document.querySelector(s).click()", s)
        kl = lambda: set(pg.evaluate("[...document.body.classList]")) - {"dock-on"}
        n = stil(spar(c, pg, lambda: T("#cartBtn"), 900)); check(kl() == {"ov", "ov-korg"}, kl()); check(n < 360, f"varukorgen räknar om {n} element")
        n = stil(spar(c, pg, lambda: T(".drawer [data-close].icon-btn"), 900)); check(kl() == set(), kl()); check(n < 360, f"att stänga varukorgen räknar om {n} element")
        T("#menuBtn"); pg.wait_for_timeout(300); check(kl() == {"ov"}, kl()); T("[data-mm=search]"); pg.wait_for_timeout(300); check("ov" in kl(), kl()); pg.keyboard.press("Escape"); pg.wait_for_timeout(300); check(kl() == set(), kl())
        T("#products .card [data-open]"); pg.wait_for_timeout(1100); check(kl() == {"ov", "ov-ruta", "ov-buy"}, kl())
        check(pg.evaluate("document.querySelector('#modal').contains(document.activeElement)"), "markören ska flytta in i rutan")
        check(pg.locator(".pdp.ny,.modal.morph").count() == 0, "allt i rutan ska vara ritat efter öppningen")
        T("#pAdd"); pg.wait_for_timeout(500); check(kl() == {"ov", "ov-ruta", "ov-buy", "ov-korg"}, kl()); check(not pg.fel, pg.fel); c.close()
        # Direkt till ett glas från en delad länk, med rörelse på
        c, pg = sida(b); pg.goto(B + "glas/bourgogne/"); pg.wait_for_timeout(1200); check(not pg.fel, pg.fel)
        check(pg.evaluate("getComputedStyle(document.querySelector('.modal .box')).opacity") == "1" and pg.is_visible("#pAdd"), "glaset ska synas direkt från en länk"); c.close()
        print("lager ok", flush=True)
    if vill("css"):
        c, pg = sida(b); css = pg.request.get(B + "assets/site.css").text(); c.close()
        css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
        check("body:has(" not in css and "html:has(" not in css, "body:has() får hela sidan att räknas om. Lägg en klass på body i stället (ovSync i 055-lux.js)")
        check("mix-blend-mode" not in css, "blandningslägen över hela skärmen kostar i varje bildruta")
        for r in re.findall(r"([^{}]*)\{([^{}]*backdrop-filter[^{}]*)\}", css):
            check(not re.search(r"\.card|\.tag|\.heart|\.cat\b|\.setc", r[0]), "suddig bakgrund på varje kort hackar på mobil: " + r[0].strip()[:80])
        print("css ok", flush=True)
    if vill("ord"):
        for w in (320, 360, 390, 430):
            c, pg = sida(b, w, 780, "reduce"); pg.goto(B + "handla/"); pg.wait_for_timeout(700); check(pg.evaluate("document.querySelector('#count').getBoundingClientRect().height") < 30, f"antalet glas ska stå på en rad ({w})")
            pg.evaluate("document.querySelector('#menuBtn').click()"); pg.wait_for_timeout(300)
            h = pg.evaluate("[...document.querySelectorAll('.mm-sub a,.mm-sub button')].map(e=>[e.textContent,Math.round(e.getBoundingClientRect().height),e.scrollWidth-e.clientWidth])")
            check(h and max(x[1] for x in h) - min(x[1] for x in h) < 3 and all(x[2] <= 1 for x in h), f"ett ord i menyn bryts eller sticker ut ({w}): {h}"); c.close()
        c, pg = sida(b, 1366, 700, "reduce")
        for u in ("om/", "journal/"):
            pg.goto(B + u); pg.wait_for_timeout(600); x = pg.evaluate("(()=>{const v=[...document.querySelectorAll('.view')].find(e=>e.offsetParent&&e.querySelector('.hp'));const r=document.createRange();r.selectNodeContents(v.querySelector('.hp .lead'));return Math.max(...[...r.getClientRects()].map(q=>q.right))})()")
            check(x < 690, f"ingressen på {u} går in över bilden: {x}")
        c.close(); print("ord ok", flush=True)
    if vill("tillbaka"):
        for w, h in ((390, 844), (1366, 768)):
            c, pg = sida(b, w, h); pg.goto(B); pg.wait_for_timeout(900)
            pg.evaluate("document.querySelector('#hemHitta').scrollIntoView({block:'start',behavior:'instant'})"); pg.wait_for_timeout(500); y = pg.evaluate("scrollY"); t = pg.evaluate("document.querySelector('#hemHitta').getBoundingClientRect().top")
            pg.evaluate("document.querySelector('#hemHitta a[href]').click()"); pg.wait_for_timeout(1100); check(pg.evaluate("scrollY") == 0, "en ny sida börjar överst")
            check(pg.locator(".view.ny").count() == 0, "hela sidan ska vara ritat efter bytet"); pg.go_back(); pg.wait_for_timeout(500)
            check(abs(pg.evaluate("scrollY") - y) < 3 and abs(pg.evaluate("document.querySelector('#hemHitta').getBoundingClientRect().top") - t) < 3, f"tillbaka ska hamna på samma plats ({w}): {pg.evaluate('scrollY')} mot {y}")
            check(not pg.fel, pg.fel); c.close()
        print("tillbaka ok", flush=True)
    if vill("lage"):
        for rm in ("no-preference", "reduce"):
            c, pg = sida(b, 1366, 768, rm); pg.goto(B + "om/"); pg.wait_for_timeout(700); pg.click("#skinBtn"); pg.wait_for_timeout(900)
            check(pg.evaluate("[document.documentElement.dataset.skin,getComputedStyle(document.body).backgroundColor,localStorage.getItem('skal-skin')]") == ["light", "rgb(243, 238, 230)", "light"], "ljust läge")
            check(pg.locator("#motes i").count() == (0 if rm == "reduce" else 24), "kornen"); check(not pg.fel, pg.fel); c.close()
        print("läge ok", flush=True)
    if vill("bord"):
        # Själva ritandet är avstängt, så att det går i samma takt som på en snabb telefon
        c, pg = sida(b, 360, 520, init="""window.__f=[];{const g=WebGL2RenderingContext.prototype;g.clear=function(){const t=performance.now();__f.push(Math.round(t));while(window.__trog&&performance.now()-t<__trog);};
          for(const k of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'])g[k]=function(){}}""", device_scale_factor=2)
        pg.goto(B + "dukning/?3d"); pg.wait_for_selector(".t3-c", timeout=20000); pg.wait_for_timeout(11000)
        pg.evaluate("""()=>{const v=ms=>new Promise(r=>setTimeout(r,ms));window.dra=async(vanta,takt)=>{const c=document.querySelector('.t3-c'),r=c.getBoundingClientRect(),q=()=>c.width/c.clientWidth,e=(t,x)=>c.dispatchEvent(new PointerEvent(t,{pointerId:7,clientX:r.left+x,clientY:r.top+80,bubbles:true}));
          const T=[];let kor=1;const f=t=>{T.push(t);kor&&requestAnimationFrame(f)};requestAnimationFrame(f);e('pointerdown',200);let lag=9;for(let i=0;i<(takt>20?26:10);i++){e('pointermove',200-i*6);await v(takt);lag=Math.min(lag,q())}if(vanta)await v(vanta);const t=performance.now();e('pointerup',120);kor=0;const sena=T.filter((x,i)=>i&&x-T[i-1]>21).length;await v(1700);const L=[...new Set(__f.filter(x=>x>t))];return{sena,bilder:L.length,sist:L.length?L[L.length-1]-t:0,lag,nu:q()}}}""")
        # Är datorn själv upptagen går det inte att skilja från en långsam telefon
        pigg = pg.evaluate("new Promise(k=>{const T=[];const f=t=>{T.push(t);T.length<60?requestAnimationFrame(f):k(T.slice(1).filter((x,i)=>x-T[i]>21).length)};requestAnimationFrame(f)})") < 4
        skarp = pigg and pg.evaluate("(c=>c.width/c.clientWidth)(document.querySelector('.t3-c'))") == 2
        if not pigg: print("datorn är upptagen, full skärpa under rörelse provas inte", flush=True)
        r = pg.evaluate("dra(0,16)"); check(r["bilder"] > 12 and r["sist"] < 1600, f"bordet ska glida vidare och sedan stanna: {r}"); check((r["lag"] == 2 or not skarp or r["sena"] > 3) and r["nu"] == 2, f"full skärpa när det går jämnt: {r}"); skarp = skarp and r["lag"] == 2
        r = pg.evaluate("dra(400,16)"); check(r["bilder"] <= 3, f"håller man kvar ska bordet stå still: {r}")
        r = pg.evaluate("dra(0,60)"); check(r["lag"] == 2 or not skarp or r["sena"] > 3, f"ett långsamt finger är inte en långsam telefon: {r}")
        pg.evaluate("window.__trog=45"); r = pg.evaluate("dra(0,45)"); pg.evaluate("window.__trog=0"); pg.wait_for_timeout(500); r["nu"] = pg.evaluate("document.querySelector('.t3-c').width/document.querySelector('.t3-c').clientWidth"); check(r["lag"] < 2 and r["nu"] == 2, f"en långsam telefon får lägre skärpa bara medan bordet rör sig: {r}")
        check(not pg.fel, pg.fel); c.close(); print("bord ok", flush=True)
    b.close()
print("jamn: ok")
