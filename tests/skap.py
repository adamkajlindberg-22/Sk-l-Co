"""Version 24: I kväll och glaskorten i Mitt glasskåp, samma kort på kvittot, glasen i skala i Jämför
(förr Glasväggen), Hemmabaren bland Färdiga set (förr Barstudion) och ärliga besked om bevakningar."""
import json
import os
from playwright.sync_api import sync_playwright

B = "http://localhost:8765/"
errs = []
OWN = [{"id": "bourgogne", "name": "Kupa Bourgogne", "shape": "rott", "count": 4},
       {"id": "vitvin", "name": "Kupa Vitvin", "shape": "vitt", "count": 2},
       {"id": "karaff", "name": "Kupa Karaff", "shape": "karaff", "count": 1},
       {"name": "Mormors glas", "shape": "whisky", "count": 6}]
STATE = {"ts": 1, "favs": [], "lists": [{"id": "onske", "name": "Önskelista", "type": "onske", "items": []}], "owned": OWN,
         "saved": [{"type": "kit", "title": "Barstudion: Whiskyentusiasten", "data": {"kit": "whisky"}, "ts": 1}],
         "watches": [], "dates": [], "reviews": [], "orders": []}
INIT = ("localStorage.setItem('skal-consent','no');try{sessionStorage.setItem('skal-nudge','1');sessionStorage.setItem('skal-gk-guest','1')}catch(e){}"
        "if(!sessionStorage.getItem('t')){sessionStorage.setItem('t','1');localStorage.removeItem('skal-cart');localStorage.setItem('skal-glasskap-v1',%s)}" % json.dumps(json.dumps(STATE, ensure_ascii=False), ensure_ascii=False))


def check(ok, msg):
    if not ok:
        raise AssertionError(msg)


with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None)
    for name, opts in [("dator", {"viewport": {"width": 1366, "height": 900}}),
                       ("mobil", {"viewport": {"width": 390, "height": 844}, "is_mobile": True, "has_touch": True})]:
        c = b.new_context(service_workers="block", **opts)
        c.add_init_script(INIT)
        pg = c.new_page()
        pg.on("pageerror", lambda e, n=name: errs.append(n + ": " + str(e)))
        view = lambda: pg.evaluate("(document.querySelector('[data-view]:not([hidden])')||{dataset:{}}).dataset.view")
        tn = lambda: pg.inner_text("#gkTn .tn-out")

        # I kväll på översikten: rött vin ger det egna rödvinsglaset, hällningen och karaffen
        pg.goto(B + "glasskap/", wait_until="networkidle"); pg.wait_for_timeout(600)
        check(pg.locator("#gkTn").count() == 1, name + ": I kväll saknas på översikten")
        check("SÅ MÅNGA KAN DU BJUDA" in tn().upper() and "TA FRAM" not in tn().upper(), name + ": innan man valt dryck ska antalet gäster stå")
        pg.click("[data-tn='rott']"); pg.wait_for_timeout(300)
        t = tn()
        check("Kupa Bourgogne" in t and "fyller ungefär 24 % av glaset" in t and "Du har 4 st hemma" in t, name + ": rött vin gav " + t)
        check("karaffen" in t and "Kupa Vitvin" in t, name + ": karaffen eller andra glaset saknas: " + t)
        check(pg.evaluate("document.activeElement.dataset.tn") == "rott" and pg.get_attribute("[data-tn='rott']", "aria-pressed") == "true", name + ": fokus eller markering tappades")
        check(pg.locator("#gkTn .use-sil line").count() == 1, name + ": strecket för hällningen saknas")
        check(pg.locator("#gkTn a[href='journal/glas-till-rott-vin/']").count() == 1, name + ": guiden saknas")
        # Bubbel: vitvinsglaset är gjort för det också. Whisky: det egna glaset, utan mått
        pg.click("[data-tn='champagne']"); pg.wait_for_timeout(300)
        check("Kupa Vitvin" in tn() and "Bubbel, 12 cl" in tn(), name + ": bubbel gav " + tn())
        pg.click("[data-tn='whisky']"); pg.wait_for_timeout(300)
        check("Mormors glas" in tn() and "fyller ungefär" not in tn(), name + ": eget glas ska visas utan mått: " + tn())
        # Öl: inget eget glas passar, då visas ett ur butiken och inget påstås om de egna
        pg.click("[data-tn='ol']"); pg.wait_for_timeout(300)
        check("Inget av dina glas är gjort för det." in tn() and "Humle Ölglas" in tn(), name + ": öl gav " + tn())
        pg.click("#gkTn [data-open='humle']"); pg.wait_for_timeout(700)
        check("/glas/humle/" in pg.url, name + ": förslaget öppnade inte glaset")
        pg.keyboard.press("Escape"); pg.wait_for_timeout(500)
        # Samma val igen stänger svaret
        pg.click("[data-tn='ol']"); pg.wait_for_timeout(300)
        check("SÅ MÅNGA KAN DU BJUDA" in tn().upper() and "Humle" not in tn(), name + ": valet gick inte att ta bort")

        # Mina glas: glasen står på hyllorna, och ett tryck visar hur glaset används
        pg.click(".gkd-tabs [data-gtab='glas']"); pg.wait_for_timeout(400)
        check(pg.locator("#gkTn").count() == 1 and pg.locator(".sk-g:not(.miss)").count() == 4, name + ": Mina glas saknar skåpet eller glas")
        pg.click("[data-sk='bourgogne']"); pg.wait_for_timeout(300)
        card = pg.inner_text(".sk-kort")
        for word in ["PASSAR TILL", "Rött vin", "HÄLL UPP", "Vin, 15 cl fyller ungefär 24 % av glaset", "Ja, enligt tillverkaren", "En bred kupa ger vinet luft"]:
            check(word.lower() in card.lower(), name + ": kortet saknar " + word + ": " + card)
        pg.click("[data-sk='karaff']"); pg.wait_for_timeout(300)
        check("handdisk" in pg.inner_text(".sk-kort").lower(), name + ": karaffen ska diskas för hand")
        # Ett eget glas har inget påhittat kort
        pg.click("[data-sk^='eget:Mormors']"); pg.wait_for_timeout(300)
        t = pg.inner_text(".sk-kort")
        check("Måtten på egna glas känner vi inte till." in t and "Häll upp".upper() not in t.upper() and "%" not in t, name + ": eget glas: " + t)
        check(not pg.evaluate("document.documentElement.scrollWidth>innerWidth+1"), name + ": Mitt glasskåp rullar i sidled")

        # Sparat barkit öppnar setet som motsvarar det
        pg.click(".gkd-tabs [data-gtab='sparat']"); pg.wait_for_timeout(400)
        check("Notiser skickas inte i visningsversionen" in pg.inner_text("#gkPanel"), name + ": beskedet om notiser saknas")
        pg.click("#gkPanel [data-sopen] >> nth=0") if pg.locator("#gkPanel [data-sopen]").count() else pg.evaluate("document.querySelector('#gkPanel .gk-item .small-btn,#gkPanel .gk-item').click()")
        pg.wait_for_timeout(700)
        check(view() == "set", name + ": sparat barkit ledde till " + str(view()))

        # Färdiga set: Hemmabaren finns, Barstudion är borta och den gamla adressen leder hit
        check(pg.locator("#setList [data-set='hemmabaren']").count() == 1, name + ": Hemmabaren saknas")
        check(pg.locator("[data-view='barstudion'],[data-view='glasvaggen']").count() == 0, name + ": de gamla sidorna ligger kvar")
        check(pg.locator("a[href='barstudion/'],a[href='glasvaggen/']").count() == 0, name + ": länkar till de gamla sidorna ligger kvar")
        pg.evaluate("location.hash='barstudion'"); pg.wait_for_timeout(500)
        check(pg.url == B + "set/" and view() == "set", name + ": #barstudion gav " + pg.url)
        pg.evaluate("location.hash='glasvaggen'"); pg.wait_for_timeout(500)
        check(pg.url == B + "handla/" and view() == "handla", name + ": #glasvaggen gav " + pg.url)

        # Jämför: glasen i skala, mot hand, flaska och hylla
        for i in ["bourgogne", "perla", "whisky", "karaff"]:
            pg.evaluate("id=>{const c=document.querySelector(`[data-view=handla] [data-cmp='${id}']`);c.checked=true;c.dispatchEvent(new Event('change',{bubbles:true}))}", i)
        pg.click("#cmpGo"); pg.wait_for_timeout(500)
        w = pg.evaluate("""(()=>{const w=document.querySelector('#cmpWall'),t=[...w.querySelectorAll('text')].find(x=>x.textContent.includes('Kupa'));
          return {fs:t.querySelector('tspan').getBoundingClientRect().height,more:w.scrollWidth>w.clientWidth+4,hint:!document.querySelector('#cmpMore').hidden,cls:w.className,txt:w.textContent}})()""")
        check(w["fs"] >= 10, name + ": namnen i skalan är för små: %s" % w["fs"])
        check(w["more"] == w["hint"] and ("more-r" in w["cls"]) == w["more"], name + ": skalan säger inte till när den rullar: %s" % w)
        check("HAND 19 CM" in w["txt"] and "FÖR HÖG" in w["txt"], name + ": hand eller hylla saknas: " + w["txt"])
        pg.evaluate("()=>{const s=document.querySelector('#cmpShelf');s.value=40;s.dispatchEvent(new Event('input',{bubbles:true}))}"); pg.wait_for_timeout(200)
        check("FÖR HÖG" not in pg.inner_text("#cmpWall") and pg.inner_text("#cmpShelfOut") == "40 cm", name + ": hyllan på 40 cm ska rymma allt")
        pg.click("#cmpRef [data-cr='flaska']"); pg.wait_for_timeout(200)
        check("VINFLASKA 30 CM" in pg.inner_text("#cmpWall") and pg.get_attribute("#cmpRef [data-cr='flaska']", "aria-pressed") == "true", name + ": flaskan saknas")
        pg.keyboard.press("Escape"); pg.wait_for_timeout(400)

        # Bevakning: beskedet lovar ingen notis
        pg.goto(B + "varumarken/", wait_until="networkidle"); pg.wait_for_timeout(400)
        check("hör vi av oss" not in pg.inner_text("[data-view='varumarken'] .lead"), name + ": löftet står kvar på Varumärken")
        pg.click("[data-bwatch] >> nth=0"); pg.wait_for_timeout(300)
        check("Du bevakar nu" in pg.inner_text(".toast"), name + ": beskedet om bevakning är fel: " + pg.inner_text(".toast"))

        # Kvittot: kortet för glaset man köpt
        pg.goto(B + "glas/perla/", wait_until="networkidle"); pg.wait_for_timeout(600)
        pg.click("#pAdd"); pg.wait_for_timeout(500)
        pg.click("#checkout"); pg.wait_for_timeout(600)
        pg.fill("#coName", "Test Person"); pg.fill("#coMail", "test@example.com"); pg.click("#coForm .btn-primary"); pg.wait_for_timeout(700)
        check(pg.locator("#coDone").count() == 1 and pg.locator(".rc-use .use-d[open]").count() == 1, name + ": kvittot saknar glaskortet")
        rc = pg.inner_text(".rc-use")
        check("Pärla Champagneflöjt" in rc and "Bubbel, 12 cl fyller ungefär 57 % av glaset" in rc, name + ": kvittots kort gav " + rc)
        c.close()
    b.close()
if errs:
    raise AssertionError(errs)
print("skap ok")
