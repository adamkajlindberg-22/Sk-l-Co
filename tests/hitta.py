"""Version 20: Hitta ditt glas, ny meny, Bröllopslistan, guider som egna sidor, pausad Provlåda,
glasskåpets översikt (sönder och komplettera) och att slutbilden inte hämtas i onödan."""
import os
from playwright.sync_api import sync_playwright

B = "http://localhost:8765/"
errs = []


def check(ok, msg):
    if not ok:
        raise AssertionError(msg)


def view(pg):
    return pg.evaluate("document.querySelector('[data-view]:not([hidden])').dataset.view")


with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None)
    c = b.new_context(viewport={"width": 1366, "height": 900}, service_workers="block")
    c.add_init_script("localStorage.setItem('skal-consent','no')")
    pg = c.new_page()
    pg.on("pageerror", lambda e: errs.append(str(e)))
    req = []
    pg.on("request", lambda r: req.append(r.url))

    # Menyraden: Handla, Hitta ditt glas, Färdiga set, Bröllopslistan, Journal
    pg.goto(B, wait_until="networkidle")
    links = pg.eval_on_selector_all(".nav-links > li", "L=>L.map(x=>x.innerText.trim())")
    check(links == ["Handla", "Hitta ditt glas", "Färdiga set", "Bröllopslistan", "Journal"], links)
    check(not any("hero-end" in u for u in req), "slutbilden hämtades fast filmen spelas")
    check(pg.locator("#tools a[href='provladan/']").count() == 0, "Provlådan ligger kvar bland verktygen")

    # Hitta ditt glas: tre vägar och sommelieren
    pg.evaluate("window.__still=1")
    pg.click(".nav-links a[href='hitta/']"); pg.wait_for_timeout(400)
    check(pg.url == B + "hitta/" and view(pg) == "hitta", pg.url)
    check(pg.locator("[data-view=hitta] .path").count() == 3, "tre vägar saknas")
    pg.click(".hitta-card[data-ask]"); pg.wait_for_timeout(400)
    check("open" in pg.get_attribute("#conc", "class"), "sommelieren öppnades inte")
    pg.keyboard.press("Escape"); pg.wait_for_timeout(300)
    pg.click("[data-view=hitta] .path a[href='glasguiden/']"); pg.wait_for_timeout(400)
    check(view(pg) == "glasguiden" and pg.evaluate("window.__still") == 1, "vägen till Glasguiden laddade om sidan")

    # En guide, två vägar: Till mig och Till någon annan
    pg.click("[data-view=glasguiden] .ways a[href='present/']"); pg.wait_for_timeout(400)
    check(view(pg) == "present" and pg.locator("[data-view=present] .ways a[aria-current=page]").inner_text() == "Till någon annan", "vägen till presenter fungerar inte")
    pg.click("[data-view=present] .ways a[href='glasguiden/']"); pg.wait_for_timeout(400)
    check(view(pg) == "glasguiden", "vägen tillbaka till Glasguiden fungerar inte")

    # Megamenyn har hela sortimentet och Färdiga set. Glasväggen ligger nu i Jämför
    pg.focus("#megaBtn"); pg.keyboard.press("Enter"); pg.wait_for_timeout(400)
    check(pg.inner_text("#mega a >> nth=0") == "Hela sortimentet" and pg.locator("#mega a[href='glasvaggen/']").count() == 0 and pg.locator("#mega a[href='set/']").count() == 1, "megamenyn saknar länkar")

    # Provlådan är pausad, och produktsidan har ingen provlådeknapp
    pg.goto(B + "provladan/", wait_until="networkidle")
    check(pg.is_visible("#trialPaused") and not pg.is_visible("#trial"), "Provlådan är inte pausad")
    check(pg.get_attribute("meta[name=robots]", "content") == "noindex", "Provlådan ska inte indexeras")
    pg.goto(B + "glas/bourgogne/", wait_until="networkidle"); pg.wait_for_timeout(500)
    check(pg.locator("#pTrial").count() == 0, "provlådeknappen syns på produktsidan")
    check(pg.locator("#modal [data-cmp='bourgogne']").count() == 1, "Jämför saknas på produktsidan")

    # Guide som egen sida: texten finns i HTML, titeln följer guiden, klick från Journalen laddar inte om
    html = pg.request.get(B + "journal/glas-till-gin-och-tonic/").text()
    check("Ett highballglas är högt och smalt" in html and "<h1>Vilket glas till gin och tonic?</h1>" in html, "guidens text saknas i HTML")
    check('"@type":"Article"' in html, "Article saknas i strukturerad data")
    pg.goto(B + "journal/", wait_until="networkidle")
    pg.evaluate("window.__still=1")
    pg.click("#journalGrid a[href='journal/glas-till-ol/']"); pg.wait_for_timeout(500)
    check(pg.url == B + "journal/glas-till-ol/" and view(pg) == "artikel" and pg.evaluate("window.__still") == 1, pg.url)
    check(pg.title().startswith("Vilket glas till öl?"), pg.title())
    check(pg.get_attribute(".nav-links a[href='journal/']", "aria-current") == "page", "Journal är inte markerad")
    check(pg.locator("#artV .complete a").count() > 0, "inga glas som passar")
    pg.go_back(); pg.wait_for_timeout(400)
    check(view(pg) == "journal", "bakåt gick inte till Journalen")
    sm = pg.request.get(B + "sitemap.xml").text()
    check("journal/glas-till-ol/" in sm and "hitta/" in sm and "provladan/" not in sm, "sitemapen stämmer inte")

    # Bröllopslistan: skapa, lägg till ett set och ett glas, listan finns i glasskåpet
    pg.goto(B + "brollop/", wait_until="networkidle")
    pg.click("#wedNew button"); pg.wait_for_timeout(200)
    check(pg.locator(".wed-head").count() == 0, "listan skapades utan namn")
    pg.fill("#wedNames", "Anna och Kim"); pg.click("#wedNew button"); pg.wait_for_timeout(400)
    check("Bröllop Anna och Kim" in pg.inner_text(".wed-head h2"), pg.inner_text("#wed")[:80])
    pg.click("[data-wedset='0']"); pg.wait_for_timeout(300)
    n = pg.locator("[data-wed][aria-pressed=true]").count()
    check(n >= 3, "setet lades inte till")
    pg.click("[data-wed='coupe']"); pg.wait_for_timeout(300)
    check(pg.locator("[data-wed][aria-pressed=true]").count() == n + 1, "glaset lades inte till")
    check(pg.locator(".wed-head [data-lpub]").count() == 1, "dela-knappen saknas")
    lists = pg.evaluate("JSON.parse(localStorage.getItem('skal-glasskap-v1')).lists")
    check(any(l["type"] == "brollop" and "coupe" in l["items"] for l in lists), lists)

    # Glasskåpets översikt: ett glas gick sönder och komplettera serien
    pg.evaluate("(()=>{const k='skal-glasskap-v1',o=JSON.parse(localStorage.getItem(k));o.owned=[{id:'bourgogne',name:'Kupa Bourgogne',shape:'rott',count:2}];localStorage.setItem(k,JSON.stringify(o));sessionStorage.setItem('skal-gk-guest','1')})()")
    pg.goto(B + "glasskap/", wait_until="networkidle"); pg.wait_for_timeout(400)
    txt = pg.text_content("#gk")
    check("Ditt skåp." in txt and pg.locator(".sk-g.miss[data-sk='saknas:vitvin']").count() == 1, "Kupa Vitvin borde synas som saknat i serien: " + txt[:300])
    pg.click(".sk-g.miss[data-sk='saknas:vitvin']"); pg.wait_for_timeout(300)
    check(pg.locator(".sk-kort [data-add='vitvin']").count() == 1, "det saknade glaset ska gå att köpa från skåpet")
    pg.click("[data-sk='bourgogne']"); pg.wait_for_timeout(300)
    pg.click("#gkPanel [data-broke='0']"); pg.wait_for_timeout(400)
    check("Tråkigt med Kupa Bourgogne" in pg.text_content("#modal"), "ersättningsrutan öppnades inte")
    pg.keyboard.press("Escape")

    # Mobil: menyn har de nya sidorna och verktygen som små knappar
    m = c.new_page()
    m.set_viewport_size({"width": 390, "height": 844})
    m.on("pageerror", lambda e: errs.append(str(e)))
    m.goto(B + "om/", wait_until="networkidle")
    m.click("#menuBtn"); m.wait_for_timeout(700)
    check(m.is_visible(".mmenu a[href='hitta/']") and m.is_visible(".mmenu a[href='brollop/']"), "mobilmenyn saknar sidor")
    check(m.locator(".mmenu a[href='provladan/']").count() == 0, "Provlådan ligger kvar i mobilmenyn")
    m.click(".mmenu .mm-sub a[href='dukning/']"); m.wait_for_timeout(500)
    check(view(m) == "dukning", "verktygsknappen i mobilmenyn fungerar inte")

    # Engelska: guiden och Hitta ditt glas är översatta
    e = b.new_context(viewport={"width": 1280, "height": 900}, service_workers="block")
    e.add_init_script("localStorage.setItem('skal-consent','no');localStorage.setItem('skal-lang','en')")
    ep = e.new_page()
    ep.goto(B + "journal/glas-till-rose/", wait_until="networkidle"); ep.wait_for_timeout(800)
    check("Which glass for rosé?" in ep.inner_text("#artV h1"), ep.inner_text("#artV h1"))
    ep.goto(B + "hitta/", wait_until="networkidle"); ep.wait_for_timeout(800)
    check("Where do you want to start?" in ep.inner_text("main"), "Hitta ditt glas är inte översatt")
    miss = ep.evaluate("[...(window.__i18nMiss||[])].filter(s=>/\\b(och|för|inte|är|du|vi|med|glas)\\b/.test(s))")
    check(not miss, miss)

    b.close()

check(not errs, errs)
print("hitta ok")
