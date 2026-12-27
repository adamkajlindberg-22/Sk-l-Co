"""Direkt till ett glas från Google eller en delad länk (version 58): bild, namn och pris ligger redan i sidan,
inget blinkar när skriptet tar över, rätt bild i ljust läge, engelska, stäng och bakåt. Och sökrutan när ett glas har utgått."""
import os
from playwright.sync_api import sync_playwright

B = os.environ.get("BASE", "http://localhost:8765/")
RUTA = "(()=>{const r=document.querySelector('#mstage>img').getBoundingClientRect();return[r.left,r.top,r.width,r.height].map(Math.round)})()"


def check(ok, msg):
    if not ok:
        raise AssertionError(msg)


with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None)

    def sida(w=1280, h=800, lang="sv", skin="dark", rorelse="reduce", stopp=False):
        c = b.new_context(viewport={"width": w, "height": h}, service_workers="block", reduced_motion=rorelse, is_mobile=w < 700, has_touch=w < 700)
        c.add_init_script(f"localStorage.setItem('skal-consent','no');localStorage.setItem('skal-lang','{lang}');localStorage.setItem('skal-skin','{skin}');sessionStorage.setItem('skal-nudge','1')")
        pg = c.new_page()
        pg.fel = []
        pg.bilder = []
        pg.on("pageerror", lambda e: pg.fel.append(str(e)))
        pg.on("request", lambda r: pg.bilder.append(r.url.split("/")[-1]))
        pg.route("**/*gstatic*", lambda r: r.abort())
        if stopp:
            pg.route("**/assets/site.js*", lambda r: r.abort())
        return c, pg

    # Ett glas man tittat på har utgått: sökrutan öppnas och visar bara glas som finns
    c, pg = sida()
    pg.add_init_script("localStorage.setItem('skal-glasskap-v1',JSON.stringify({ts:1,recent:['utgatt','coupe']}))")
    pg.goto(B + "handla/")
    pg.wait_for_timeout(500)
    pg.click("#searchBtn")
    pg.wait_for_timeout(300)
    check(not pg.fel, "sökrutan kraschar: " + str(pg.fel))
    check("Sval Coupe" in pg.inner_text("#search"), "senast visade ska visa glaset som finns")
    c.close()

    # Utan skriptet: glaset syns ändå, på samma plats och med samma text som skriptet skriver
    for w, h in ((390, 844), (820, 1180), (1366, 650)):
        c, pg = sida(w, h, stopp=True)
        pg.goto(B + "glas/bourgogne/")
        pg.wait_for_timeout(500)
        check(pg.locator("#mstage>img").count() == 1, f"{w}: glaset ligger inte i sidan")
        forst, box = pg.inner_text(".pdp .body").strip(), pg.evaluate(RUTA)
        check("Kupa Bourgogne" in forst and "699" in forst and "62 cl" in forst, f"{w}: glaset saknas i sidan: {forst[:120]}")
        check(pg.evaluate("document.querySelector('#mstage>img').naturalWidth") > 0, f"{w}: bilden visas inte")
        c.close()
        c, pg = sida(w, h)
        pg.goto(B + "glas/bourgogne/")
        pg.wait_for_selector("#pAdd", state="attached")
        pg.wait_for_timeout(400)
        sen, box2 = pg.inner_text(".pdp .body").strip(), pg.evaluate(RUTA)
        check(sen.startswith(forst[:60]), f"{w}: texten ändras när skriptet tar över")
        check(all(abs(x - y) <= 2 for x, y in zip(box, box2)), f"{w}: bilden hoppar: {box} {box2}")
        check(pg.locator("#mstage>img").count() == 1 and not pg.fel, str(pg.fel))
        c.close()

    # Med rörelse: samma bild ligger kvar. Stäng leder till butiken, nästa glas öppnas som vanligt och bakåt stänger det
    c, pg = sida(rorelse="no-preference")
    pg.add_init_script("document.addEventListener('DOMContentLoaded',()=>{const i=document.querySelector('#mstage>img');if(i)i.dataset.forst='1'})")
    pg.goto(B + "glas/perla/")
    pg.wait_for_selector("#pAdd", state="attached")
    pg.wait_for_timeout(1300)
    check(pg.locator("#mstage>img.ok").count() == 1 and pg.evaluate("getComputedStyle(document.querySelector('#mstage>img')).opacity") == "1", "bilden ska synas")
    check(pg.locator("#modal.forst").count() == 0, "klassen forst ska försvinna")
    pg.click("#modal .x")
    pg.wait_for_timeout(700)
    check(pg.url.endswith("/handla/") and pg.locator("#products .card").count() > 5 and pg.locator("#modal.open").count() == 0, "stäng ska visa butiken: " + pg.url)
    check(pg.evaluate("!document.body.classList.contains('ov')&&!document.body.classList.contains('ov-ruta')"), "sidan ska gå att använda när rutan är stängd")
    pg.click("#products .card h3 a >> nth=1")
    pg.wait_for_timeout(900)
    check("/glas/" in pg.url and pg.locator("#modal.open").count() == 1, pg.url)
    pg.go_back()
    pg.wait_for_timeout(700)
    check(pg.locator("#modal.open").count() == 0, "bakåt ska stänga glaset")
    check(not pg.fel, str(pg.fel))
    c.close()

    # Ljust läge hämtar bara dagsljusbilden
    c, pg = sida(skin="light")
    pg.goto(B + "glas/bourgogne/")
    pg.wait_for_timeout(900)
    check(pg.get_attribute("#mstage>img", "src").endswith("d-bourgogne-1200.webp"), "ljust läge ska ha dagsljusbilden")
    check("p-bourgogne-1200.webp" not in pg.bilder, "fel bild hämtades i onödan")
    c.close()

    # Engelska: allt i rutan är översatt
    c, pg = sida(lang="en")
    pg.goto(B + "glas/bourgogne/")
    pg.wait_for_timeout(1500)
    t = pg.inner_text(".pdp")
    check("dishwasher safe" in t and "förpackningen" not in t and "Form och storlek" not in t, "engelska saknas: " + t[:200])
    check(not pg.fel, str(pg.fel))
    c.close()
    b.close()
print("direkt: ok")
