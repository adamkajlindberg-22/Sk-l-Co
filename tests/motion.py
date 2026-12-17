"""Rörelsen på startsidan: kapitlen från dryck till glas, löftena och namnet i sidfoten.
Kör på dator, mobil och med reducerad rörelse."""
import os, sys
from playwright.sync_api import sync_playwright

B = "http://localhost:8765/"
fails = []
def ok(c, msg):
    if not c: fails.append(msg)

def run(p, name, opts, reduce=False):
    # BROWSER=webkit kör testet i Safaris motor (kräver python -m playwright install webkit)
    kind = os.environ.get("BROWSER", "chromium")
    b = getattr(p, kind).launch(executable_path=(os.environ.get("CHROME") or None) if kind == "chromium" else None)
    ctx = b.new_context(**opts, reduced_motion="reduce" if reduce else "no-preference")
    ctx.add_init_script("localStorage.setItem('skal-consent','no')")
    pg = ctx.new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.route("**/*", lambda r: r.abort() if any(h in r.request.url for h in ("jsdelivr", "gstatic", "googletagmanager")) else r.continue_())
    js = pg.evaluate; wait = pg.wait_for_timeout
    pg.goto(B, wait_until="networkidle"); wait(600)
    def at(sel, f):
        js("([s,f])=>{const e=document.querySelector(s),r=e.getBoundingClientRect();scrollTo(0,r.top+scrollY+(r.height-innerHeight)*f)}", [sel, f]); wait(900)
    on = "(()=>{const c=document.querySelector('#show .show-ch.on');return c?+c.dataset.ch:-1})()"
    # Filmen spelas i slinga på dator och mobil, och texterna följer scrollen. Med reducerad rörelse är startbilden en skärm hög
    loop = js("document.documentElement.classList.contains('hero-loop')")
    ok(loop == reduce, f"{name}: filmen ska följa scrollen utom med reducerad rörelse")
    if not reduce:
        ok(js("document.querySelector('#hero').offsetHeight") > js("innerHeight") * 2.5, f"{name}: filmen ska ha en sträcka att scrolla")
        try: pg.wait_for_selector("#heroVideo.ready", timeout=15000)
        except Exception: ok(False, f"{name}: filmen laddades inte")
        if name == "mobil":
            ok(js("document.querySelector('#dock').classList.contains('away')"), f"{name}: snabbmenyn ska vänta tills filmens sista text")
        ok(js("document.querySelector('#heroVideo').loop"), f"{name}: filmen ska spelas i slinga")
        at("#hero", .5)
        wait(1200)
        ok(not js("document.querySelector('#heroVideo').paused"), f"{name}: filmen ska spela medan texterna följer scrollen")
        ok(js("document.querySelector('#heroVideo').currentTime") > 0.5, f"{name}: filmen ska ha spelat en bit")
        ok("scale(1.0" in js("document.querySelector('.hero-media').style.transform"), f"{name}: bilden ska zooma in lite med scrollen")
        at("#hero", 1); wait(600)
        ok(js("+document.querySelector('.band.settle').style.opacity") == 1, f"{name}: sista texten med knapparna ska synas i slutet av filmen")
        if name == "mobil":
            ok(not js("document.querySelector('#dock').classList.contains('away')"), f"{name}: snabbmenyn ska komma med filmens sista text")
            box = js("(()=>{const a=document.querySelector('.band.settle .ctas').getBoundingClientRect(),d=document.querySelector('#dock').getBoundingClientRect();return [a.bottom,d.top]})()")
            ok(box[0] <= box[1], f"{name}: knapparna ska ligga ovanför snabbmenyn, {box}")
        at("#show", .5); wait(600)
        ok(js("document.querySelector('#heroVideo').paused"), f"{name}: filmen ska pausa när den inte syns")
        js("scrollTo(0,0)"); wait(500)
    if reduce:
        ok(not js("document.documentElement.classList.contains('show-on')"), f"{name}: kapitlen ska vara stilla med reducerad rörelse")
        ok(js("[...document.querySelectorAll('#show .show-ch h3')].every(h=>getComputedStyle(h.firstElementChild).opacity==='1')"), f"{name}: alla kapitel ska synas")
        ok(js("document.querySelectorAll('.vows li').length") == 3, f"{name}: de tre löftena saknas")
    else:
        ok(js("document.documentElement.classList.contains('show-on')"), f"{name}: kapitlen slogs inte på")
        at("#show", .05); ok(js(on) == 0, f"{name}: första kapitlet ska visas")
        at("#show", .55); ok(js(on) == 3, f"{name}: fjärde kapitlet vid 55 procent, fick {js(on)}")
        ok(js("(()=>{const r=document.querySelector('#show .show-ch.on .btn').getBoundingClientRect();return r.top>60&&r.bottom<innerHeight})()"), f"{name}: kapitlets knapp ska synas på skärmen")
        js("document.querySelector('[data-showgo=\"1\"]').click()"); wait(1500)
        ok(js(on) == 1, f"{name}: knappen 02 ska visa bubbel, fick {js(on)}")
        ok(js("document.querySelector('[data-showgo=\"1\"]').getAttribute('aria-current')") == "true", f"{name}: aktiv knapp ska märkas")
        js("document.querySelector('#show .show-ch.on .btn').click()"); wait(900)
        ok("glas/perla" in pg.url, f"{name}: länken ska öppna glaset, fick {pg.url}")
        pg.keyboard.press("Escape"); wait(500)
        at("#show", .5); wait(900)
        if name == "mobil":
            ok(js("getComputedStyle(document.querySelector('.conc-btn')).visibility") == "hidden", f"{name}: sommelierknappen ska glida undan i scenen")
        js("document.querySelector('.vows').scrollIntoView({block:'center'})"); wait(2600)
        ok(js("[...document.querySelectorAll('.vows li b')].every(b=>b.getBoundingClientRect().height>10)") and js("getComputedStyle(document.querySelector('.vows')).opacity") == "1", f"{name}: löftena ska synas")
        ok(js("document.querySelector('.sbar').style.transform") not in ("", "scaleX(0)"), f"{name}: linjen högst upp ska följa scrollen")
    js("scrollTo(0,document.documentElement.scrollHeight)"); wait(700)
    ok(js("getComputedStyle(document.querySelector('.conc-btn')).visibility") == "visible", f"{name}: sommelierknappen ska vara tillbaka efter scenerna")
    ok(js("document.querySelector('.wordmark').getBoundingClientRect().height") > 40, f"{name}: namnet i sidfoten saknas")
    ok(js("document.documentElement.scrollWidth<=innerWidth+1"), f"{name}: sidan ska inte gå att scrolla i sidled")
    ok(not errs, f"{name}: skriptfel {errs[:2]}")
    pg.screenshot(path=f"tests/out/motion-{name}.png")
    ctx.close(); b.close()

os.makedirs("tests/out", exist_ok=True)
with sync_playwright() as p:
    run(p, "dator", {"viewport": {"width": 1366, "height": 800}})
    run(p, "mobil", {**p.devices["iPhone 13"]})
    run(p, "stilla", {"viewport": {"width": 1366, "height": 800}}, reduce=True)
for f in fails: print("FEL", f)
print("motion.py:", "OK" if not fails else f"{len(fails)} fel")
sys.exit(1 if fails else 0)
