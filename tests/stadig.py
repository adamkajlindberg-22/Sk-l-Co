"""Version 55: sidorna hoppar inte när de laddas, skriptet startar snabbt, bilden glider in utan mörk glimt,
menyer och val ser likadana ut överallt, och en liten kategori visar glas som passar ihop. Kräver servern på 8765."""
import io
import time

from PIL import Image, ImageStat
from playwright.sync_api import sync_playwright

B = "http://localhost:8765/"
HOPP = """window.__cls=0;new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)__cls+=e.value}).observe({type:'layout-shift',buffered:true})"""


def check(v, msg):
    if not v:
        raise AssertionError(msg)


def sida(b, w, h, skin="dark", lang="sv", rm="reduce", init=None):
    c = b.new_context(viewport={"width": w, "height": h}, reduced_motion=rm, service_workers="block")
    c.add_init_script(f"localStorage.setItem('skal-lang','{lang}');localStorage.setItem('skal-skin','{skin}')")
    if init:
        c.add_init_script(init)
    pg = c.new_page(); pg.route("**/*gstatic*", lambda r: r.abort()); fel = []; pg.on("pageerror", lambda e: fel.append(str(e)))
    return c, pg, fel


with sync_playwright() as p:
    b = p.chromium.launch()
    # Sidan ligger still även när skriptet kommer sent. Under 0,1 räknas som bra
    for w, h in ((390, 844), (1366, 768)):
        for u in ("", "handla/", "handla/karaffer/", "journal/", "set/", "varumarken/", "glasskap/", "brollop/", "present/", "glasguiden/", "dukning/", "skal/", "drinkar/", "drinkar/negroni/"):
            c, pg, fel = sida(b, w, h, init=HOPP)
            pg.route("**/site.js*", lambda r: (time.sleep(.4), r.continue_()))
            pg.goto(B + u); pg.wait_for_timeout(700)
            v = pg.evaluate("__cls"); check(v < .1, f"{u or 'start'} hoppar {v:.3f} vid {w} px"); check(not fel, fel); c.close()
    print("inga hopp")
    # Journalens glas ritas först när Journalen öppnas
    c, pg, fel = sida(b, 1366, 768); pg.goto(B + "handla/"); pg.wait_for_timeout(400)
    check(pg.locator("#journalGrid .art").count() == 0, "Journalen ska inte ritas på andra sidor")
    pg.goto(B + "journal/"); pg.wait_for_timeout(400); check(pg.locator("#journalGrid .art").count() > 20, "Journalen ska ritas när den öppnas")
    pg.goto(B); pg.wait_for_timeout(500); check(pg.locator("#journalHome .art").count() == 3, "startsidan ska ha tre guider"); check(not fel, fel); c.close()
    # Bilden glider från kortet in i produktsidan utan mörk glimt, även när den stora bilden är sen
    for sen in (0, 1.4):
        c, pg, fel = sida(b, 1366, 768, "light", rm="no-preference"); vantar = []
        if sen:
            pg.route("**/d-bourgogne-1200.webp", lambda r: vantar.append(r))  # släpps längre ner, så att mätningen går medan bilden dröjer
        pg.goto(B + "handla/vinglas/"); pg.wait_for_timeout(1200); pg.click("#products .card [data-open]", no_wait_after=True); t = time.time(); L = []
        while time.time() - t < sen + 2.4:
            im = Image.open(io.BytesIO(pg.screenshot(clip={"x": 200, "y": 200, "width": 240, "height": 280}))).convert("L")
            if time.time() - t > .75:
                L.append(round(ImageStat.Stat(im).mean[0]))
            while vantar and time.time() - t > sen:
                vantar.pop().continue_()
        check(min(L) > L[-1] - 14, f"bilden blinkar till (väntan {sen}): {L}")
        check(pg.locator("#mstage .was").count() == 0, "bilden under ska vara borta när den nya har tonat in"); check(not fel, fel); c.close()
    print("ingen glimt")
    # Egna menyer och val i båda lägena
    for sk in ("dark", "light"):
        c, pg, fel = sida(b, 1366, 768, sk); pg.goto(B + "present/"); pg.wait_for_timeout(300)
        r = pg.evaluate("[...document.querySelectorAll('select')].filter(e=>e.offsetParent).map(e=>{const s=getComputedStyle(e);return [s.appearance,s.backgroundImage.startsWith('url'),parseFloat(s.paddingRight)>=30]})")
        check(r and all(x == ["none", True, True] for x in r), f"menyerna: {r}")
        pg.goto(B + "handla/"); pg.wait_for_timeout(400); k = pg.locator(".cmp input").first; bild = "e=>{const s=getComputedStyle(e),b=getComputedStyle(e,'::before');return [s.appearance,s.backgroundColor,s.borderColor,b.content,b.transform,b.opacity]}"
        fore = k.evaluate(bild); k.check(force=True); pg.wait_for_timeout(300); efter = k.evaluate(bild)
        check(fore[0] == "none" and fore != efter, f"rutan ska ha vår form och synas som vald: {fore} {efter}"); check(not fel, fel); c.close()
    # En liten kategori: glas som hör ihop, aldrig samma glas igen. En stor kategori och hela butiken har inget extra
    for lang, rub in (("sv", "Passar ihop med det här"), ("en", "Goes well with this")):
        c, pg, fel = sida(b, 1366, 768, lang=lang); pg.goto(B + "handla/karaffer/"); pg.wait_for_timeout(600)
        check(pg.inner_text("#meraH") == rub, pg.inner_text("#meraH"))
        n = pg.locator("#meraP .card h3").all_inner_texts(); check("Kupa Bourgogne" in n and "Kupa Karaff" not in n and "Svävar Espressoglas" not in n, f"karaffer: {n}")
        pg.goto(B + "handla/"); pg.wait_for_timeout(500); check(not pg.locator("#mera").is_visible(), "hela butiken ska inte ha något extra"); check(not fel, fel); c.close()
    b.close()
print("stadig: ok")
