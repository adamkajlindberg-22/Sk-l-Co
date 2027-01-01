"""Version 41: flera flikar samtidigt, trasig sparad data, köp med bara tangentbord,
mobil på tvären, kraftig zoom och skötselrådet på produktsidan."""
import json
import os
from playwright.sync_api import sync_playwright

B = "http://localhost:8765/"
errs = []


def check(ok, msg):
    if not ok:
        raise AssertionError(msg)


def ctx(b, w=1280, h=900, js="", mobil=False, **k):
    c = b.new_context(service_workers="block", bypass_csp=True, viewport={"width": w, "height": h}, **({"is_mobile": True, "has_touch": True} if mobil else {}), **k)
    c.add_init_script("if(!localStorage.getItem('skal-consent')){localStorage.setItem('skal-consent','no');" + js + "}sessionStorage.setItem('skal-nudge','1')")
    return c


def page(c, url):
    g = c.new_page()
    g.on("pageerror", lambda x: errs.append(str(x)))
    g.goto(B + url, wait_until="load")
    g.wait_for_timeout(500)
    return g


korg = "JSON.parse(localStorage['skal-cart']||'[]').map(l=>l.id+l.q).sort().join()"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None)

    # Två flikar: inget glas och ingen favorit försvinner
    c = ctx(b)
    g1, g2 = page(c, "glas/bourgogne/"), page(c, "glas/vitvin/")
    g1.click("#pAdd"); g2.wait_for_timeout(300)
    check(g2.inner_text("#badge") == "1", "flik 2 ska se varukorgen från flik 1")
    g2.click("#pAdd"); g1.wait_for_timeout(300)
    g1.keyboard.press("Escape"); g1.wait_for_timeout(200); g1.click("#pAdd"); g1.wait_for_timeout(200)
    check(g1.evaluate(korg) == "bourgogne2,vitvin1", "ett glas försvann mellan flikarna: " + g1.evaluate(korg))
    for g, i in ((g1, "bourgogne"), (g2, "vitvin")):
        g.goto(B + "handla/", wait_until="load"); g.wait_for_timeout(300)
    g1.click('#products [data-fav="bourgogne"]'); g2.wait_for_timeout(250)
    g2.click('#products [data-fav="vitvin"]'); g1.wait_for_timeout(250)
    fav = g1.evaluate("JSON.parse(localStorage['skal-glasskap-v1']).favs.sort().join()")
    check(fav == "bourgogne,vitvin", "en favorit försvann mellan flikarna: " + fav)

    # Kassan stängs om varukorgen ändras i en annan flik
    g1.click("#cartBtn"); g1.wait_for_timeout(250); g1.click("#checkout"); g1.wait_for_timeout(300)
    check(g1.query_selector("#coForm"), "kassan öppnades inte")
    g2.click("#cartBtn"); g2.wait_for_timeout(250); g2.click('#lines [data-q$="~1"]'); g1.wait_for_timeout(400)
    check("annan flik" in g1.inner_text(".toast"), "besked saknas när varukorgen ändras i en annan flik")
    check(g1.evaluate("document.querySelector('#drawer').classList.contains('open')"), "varukorgen ska öppnas igen")
    c.close()

    # Trasig eller gammal sparad data tömmer aldrig butiken
    fel = {
        "trasig json": ("'{trasig'", "'[['"),
        "fel typer": ("""'{"favs":5,"lists":"x","owned":null,"orders":{},"finder":[],"profile":3,"rooms":null,"dates":7,"recent":[1,null],"read":2,"points":"x"}'""", """'{"a":1}'"""),
        "tomma delar": ("""'{"lists":[null,{"id":"onske"}],"owned":[null],"orders":[null,{"id":"x"}],"favs":[null,"bourgogne"]}'""", """'[null,{"id":"bourgogne"},{"id":"vitvin","q":-3},{"id":"nora","q":"9999"},{"id":"finnsinte","q":1},{"id":"provlada","q":1}]'"""),
    }
    for namn, (s, k) in fel.items():
        c = ctx(b, js=f"localStorage['skal-glasskap-v1']={s};localStorage['skal-cart']={k};")
        g = page(c, "handla/")
        check(g.locator("#products .card").count() > 5, f"{namn}: butiken är tom")
        if namn == "tomma delar":
            check(g.inner_text("#badge") == "50", f"{namn}: varukorgen ska ha 1 + 1 + 48 varor, har {g.inner_text('#badge')}")
        for u in ("glasskap/", "glasguiden/", "present/", "upptack/", "brollop/", ""):
            g.goto(B + u, wait_until="load"); g.wait_for_timeout(200)
        g.goto(B + "glas/humle/", wait_until="load"); g.wait_for_timeout(400); g.click("#pAdd"); g.wait_for_timeout(200)
        check("Humle" in g.inner_text("#lines"), f"{namn}: det går inte att köpa")
        check(not errs, f"{namn}: {errs[:3]}")
        c.close()

    # Hela köpet med bara tangentbord
    c = ctx(b, reduced_motion="reduce")
    g = page(c, "glas/bourgogne/")

    def tab(sel, n=60):
        for _ in range(n):
            g.keyboard.press("Tab")
            if g.evaluate("s=>!!document.activeElement&&document.activeElement.matches(s)", sel):
                r = g.evaluate("(()=>{const s=getComputedStyle(document.activeElement);return s.outlineStyle!=='none'||s.boxShadow!=='none'})()")
                check(r, f"fokus syns inte på {sel}")
                return
        raise AssertionError(f"tangentbordet når inte {sel}")

    tab("#pAdd"); g.keyboard.press("Enter"); g.wait_for_timeout(400)
    tab("#checkout"); g.keyboard.press("Enter"); g.wait_for_timeout(400)
    tab("#coName"); g.keyboard.type("Maja Lind")
    tab("#coMail"); g.keyboard.type("maja@exempel.se"); g.keyboard.press("Enter"); g.wait_for_timeout(500)
    check("Tack för din beställning" in g.inner_text("#mbody"), "köpet gick inte igenom med tangentbord")
    check(g.evaluate("document.activeElement.id") == "coDone", "fokus ska ligga på kvittot")
    # Skötselrådet säger samma sak som guiderna
    g.goto(B + "glas/bourgogne/", wait_until="load"); g.wait_for_timeout(300)
    t = g.evaluate("document.querySelector('#mbody').textContent")
    check("Håll i kupan, inte i foten" in t and "inte kupan" not in t, "skötselrådet säger emot guiderna")
    c.close()

    # Ångerfunktionen: med en mottagare påslagen sägs ångern vara mottagen först när den har kommit fram
    src = open("tests/out/site.src.js", encoding="utf-8").read().replace('const ANGER_URL="";', 'const ANGER_URL="https://anger.test/ta-emot";', 1)
    check("anger.test" in src, "ANGER_URL har ändrats, uppdatera testet")
    c = ctx(b)
    svar = [500, 0, 200]; fick = []
    c.route("**/assets/site.js*", lambda r: r.fulfill(status=200, content_type="application/javascript", body=src))
    kors = {"access-control-allow-origin": "*", "access-control-allow-headers": "*"}

    def ta_emot(r):
        # Ett svar som inte säger ok (till exempel en felsida) är inte ett kvitto, fast det är 200
        fick.append(json.loads(r.request.post_data)); k = svar.pop(0); r.fulfill(status=k or 200, headers=kors, body='{"ok": true}' if k == 200 else "<html>fel</html>" if not k else '{"ok": true}')
    c.route("https://anger.test/**", ta_emot)
    g = page(c, "om/?angra=%231042"); g.wait_for_timeout(500)
    g.fill("#aName", "Maja Lind"); g.fill("#aMail", "maja@exempel.se")
    g.click("#angerForm button.btn-ink"); g.click("#aYes"); g.wait_for_timeout(500)
    check("mottagen" not in g.inner_text("#mbody") and "kunde inte skickas" in g.inner_text(".toast"), "ångern sägs vara mottagen fast den inte kom fram")
    g.click("#aYes"); g.wait_for_timeout(500); check("mottagen" not in g.inner_text("#mbody"), "en felsida räknas som mottagen")
    g.click("#aYes"); g.wait_for_timeout(500)
    check("Ångern är mottagen" in g.inner_text("#mbody") and "Visningsversion" not in g.inner_text("#mbody"), "kvittot saknas eller är märkt som visning")
    check(fick[2]["order"] == "#1042" and fick[2]["namn"] == "Maja Lind" and fick[2]["epost"] == "maja@exempel.se", str(fick))
    c.close()

    # Direkt till ett glas (sök, annons): butiken ligger under, och startsidans bilder hämtas inte
    c = ctx(b)
    g = c.new_page(); hamtat = []
    g.on("request", lambda r: hamtat.append(r.url))
    g.goto(B + "glas/humle/", wait_until="load"); g.wait_for_timeout(1200)
    check(not [u for u in hamtat if "/hero" in u or "/c-" in u], "startsidans bilder hämtas på produktsidan")
    check("Humle" in g.title(), "produktens titel saknas: " + g.title())
    g.keyboard.press("Escape"); g.wait_for_timeout(400)
    check(g.url.endswith("/handla/") and g.locator("#products .card").count() > 5 and "Humle" not in g.title(), "butiken ska ligga under produkten: " + g.url)
    c.close()

    # Mobil på tvären: startsidans text ligger under menyn, och produkten visar bild, pris och köpknapp
    for w, h in ((844, 390), (667, 375), (932, 430)):
        c = ctx(b, w, h, mobil=True, reduced_motion="reduce")
        g = page(c, "")
        r = g.evaluate("[document.querySelector('.band.settle h2').getBoundingClientRect().top,document.querySelector('header').getBoundingClientRect().bottom,document.querySelector('.band.settle .btn-ink').getBoundingClientRect().bottom]")
        check(r[0] >= r[1] - 4 and r[2] <= h, f"{w}x{h}: startsidans text krockar, {r}")
        g.goto(B + "glas/bourgogne/", wait_until="load"); g.wait_for_timeout(500)
        r = g.evaluate("(()=>{const m=document.querySelector('.mstage').getBoundingClientRect(),a=document.querySelector('#pAdd').getBoundingClientRect();return [m.width,m.height,a.bottom]})()")
        check(r[0] > w * .3 and r[1] > h * .5, f"{w}x{h}: produktbilden är för liten, {r}")
        c.close()

    # Kapitlen på tvären: texten ryms mellan menyn och kapitelknapparna
    for w, h in ((844, 390), (667, 375)):
        c = ctx(b, w, h, mobil=True)
        g = page(c, "")
        for q in (0.3, 1.3, 2.3, 3.3, 4.3, 5.3):
            r = g.evaluate("""async q=>{const s=document.querySelector('#show'),r=s.getBoundingClientRect();scrollTo({top:r.top+scrollY+(r.height-innerHeight)*q/6,behavior:'instant'});await new Promise(r=>setTimeout(r,250));
              const t=s.querySelector('.show-ch.on .show-t'),n=[...t.children].map(e=>e.offsetTop+e.offsetHeight);return [t.offsetTop,document.querySelector('header').getBoundingClientRect().bottom,t.offsetTop+Math.max(...n),(s.querySelector('.show-nav').offsetParent?s.querySelector('.show-nav'):document.querySelector('#dock')).getBoundingClientRect().top]}""", q)
            check(r[0] >= r[1] - 14 and r[2] <= r[3] + 8, f"{w}x{h}: kapitel {q} krockar, {r}")
        c.close()

    # Kraftig zoom (1280 px i 400 procent): rubriken syns, inget sticker ut i sidled
    c = ctx(b, 320, 256)
    g = page(c, "")
    r = g.evaluate("[document.querySelector('.band.settle h2').getBoundingClientRect().top,document.querySelector('header').getBoundingClientRect().bottom]")
    check(r[0] >= r[1] - 4, f"zoom: rubriken ligger under menyn, {r}")
    for u in ("", "handla/", "journal/", "varumarken/", "glas/bourgogne/", "villkor/"):
        g.goto(B + u, wait_until="load"); g.wait_for_timeout(250)
        check(g.evaluate("document.documentElement.scrollWidth<=innerWidth+1"), f"zoom: /{u} går att scrolla i sidled")
    c.close()
    b.close()

check(not errs, "fel i konsolen: " + " | ".join(errs[:5]))
print("flikar ok")
