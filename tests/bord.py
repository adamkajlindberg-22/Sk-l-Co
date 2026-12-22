"""3D-bordet i Dukningsstudion och 3D-glaset i Glasguiden: hämtas bara där, visar rätt glas och antal, går att vrida,
tryck byter glas, dagsljus, bilden att skicka, och teckningen ligger kvar när 3D inte går att visa."""
import os
import sys
from playwright.sync_api import sync_playwright

B = "http://localhost:8765/"
GL = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"]
errs = []


def check(ok, msg):
    if not ok:
        raise AssertionError(msg)


TRYCK = """()=>{const c=document.querySelector('#t3 canvas'),r=c.getBoundingClientRect();
  for(let y=.3;y<.75;y+=.05)for(let x=.2;x<.9;x+=.03){for(const k of ['pointerdown','pointerup'])c.dispatchEvent(new PointerEvent(k,{clientX:r.x+r.width*x,clientY:r.y+r.height*y,pointerId:1,bubbles:true}));
    if(document.querySelector('#t3Swap'))return true}return false}"""


def page(b, w=1280, h=860, **k):
    c = b.new_context(viewport={"width": w, "height": h}, service_workers="block", accept_downloads=True, **k)
    c.add_init_script("localStorage.setItem('skal-consent','no');window.__t3test=null")
    pg = c.new_page()
    pg.on("pageerror", lambda e: errs.append(str(e)))
    req = []
    pg.on("request", lambda r: req.append(r.url))
    return c, pg, req


with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None, args=GL)
    # Bordet, utan rörelse så att testet blir stabilt
    c, pg, req = page(b, reduced_motion="reduce")
    pg.goto(B + "handla/?3d", wait_until="load"); pg.wait_for_timeout(500)
    check(not any("bord3d" in u for u in req), "3D hämtas fast ingen har öppnat studion")
    pg.goto(B + "dukning/?3d", wait_until="load")
    pg.wait_for_function("window.__t3test", timeout=40000); pg.wait_for_timeout(400)
    info = lambda: pg.evaluate("__t3test.info()")
    val = pg.evaluate("[...document.querySelectorAll('[data-view=dukning] .ctrl input[type=checkbox]')].filter(x=>x.checked).length")
    i = info()
    check(len(i["items"]) == val and all(n == 6 for r, _, n in i["items"] if r != "karaff"), i)
    check(pg.is_visible("#t3 canvas") and not pg.is_visible("#tableSvg"), "3D-bordet syns inte")
    check("exakt" not in pg.inner_text(".t3-note") and "Fotot på produktsidan" in pg.inner_text(".t3-note"), "det ska stå att glasen är ritade")
    pg.click("#gPlus"); pg.wait_for_timeout(300)
    check(all(n == pg.evaluate("+document.querySelector('#gNum,#gN').textContent") for r, _, n in info()["items"] if r != "karaff"), info())
    az = i["az"]
    pg.click("[data-turn='1']"); pg.wait_for_timeout(200)
    check(abs(info()["az"] - az) > .3, "bordet går inte att vrida")
    pg.focus("#t3"); az = info()["az"]; pg.keyboard.press("ArrowLeft"); pg.wait_for_timeout(100)
    check(info()["az"] != az, "piltangenterna vrider inte bordet")
    for v in ("seat", "top", "side"):
        pg.click(f"[data-tv='{v}']"); pg.wait_for_timeout(200)
        check(info()["mode"] == v and pg.get_attribute(f"[data-tv='{v}']", "aria-pressed") == "true", v)
    pg.click("[data-tv='seat']"); pg.wait_for_timeout(300)
    check(pg.evaluate(TRYCK), "inget glas gick att trycka på")
    namn = pg.inner_text("#t3Card b"); summa = pg.inner_text("#tTotal")
    pg.click("#t3Swap"); pg.wait_for_timeout(300)
    check(pg.inner_text("#t3Card b") != namn and pg.inner_text("#tTotal") != summa, "Byt glas ändrade inget")
    pg.click("[data-tl='dag']"); pg.wait_for_timeout(300)
    check(pg.get_attribute("[data-tl='dag']", "aria-pressed") == "true", "dagsljus")
    with pg.expect_download(timeout=30000) as d:
        pg.click("#tPhoto")
    check(d.value.suggested_filename == "dukning-skal-co.jpg" and os.path.getsize(d.value.path()) > 60000, "bilden av bordet blev tom")
    c.close()

    # Glasguiden: ett klick på en dryck byter glaset
    c, pg, req = page(b, reduced_motion="reduce")
    pg.goto(B + "glasguiden/?3d", wait_until="load")
    pg.wait_for_function("window.__g3test", timeout=40000)
    check(pg.is_visible("#g3 canvas") and not pg.is_visible("#gLine"), "3D-glaset syns inte")
    pg.click("[data-fa='champagne']"); pg.wait_for_timeout(200)
    check(pg.evaluate("__g3test.last.shape") == "flojt" and pg.evaluate("__g3test.last.kind") == "bubbel", "flöjten visas inte för bubbel")
    c.close()

    # Mobil med rörelse: bordet ryms, sidan går att scrolla
    c, pg, req = page(b, 390, 844, has_touch=True, is_mobile=True)
    pg.goto(B + "dukning/?3d", wait_until="load")
    pg.wait_for_function("window.__t3test", timeout=40000)
    check(pg.evaluate("getComputedStyle(document.querySelector('#t3')).touchAction") == "pan-y", "sidan går inte att scrolla från bordet")
    check(pg.evaluate("document.documentElement.scrollWidth<=innerWidth+1"), "sidan är bredare än skärmen")
    c.close()

    # Går filen inte att hämta ligger teckningen kvar, och allt går att köpa
    c, pg, req = page(b)
    pg.route("**/bord3d.js*", lambda r: r.abort())
    pg.goto(B + "dukning/?3d", wait_until="load"); pg.wait_for_timeout(1200)
    check(pg.is_visible("#tableSvg") and pg.locator("#tableSvg > *").count() > 5 and not pg.is_visible("#t3") and not pg.is_visible("#tPhoto"), "teckningen saknas när 3D inte går att hämta")
    pg.click("#tAdd"); pg.wait_for_timeout(400)
    check(int(pg.inner_text("#badge")) > 0, "dukningen gick inte att köpa")
    c.close()
    b.close()
print("3D-bordet ok")
if errs:
    print(errs); sys.exit(1)
