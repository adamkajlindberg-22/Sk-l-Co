"""Version 67: allt på produktsidan för hand. Antal, gravyr, par, hela serien, omdömen efter köp,
bildvisningens zoom, bevakningar med sänkt pris, ny lista och förslaget om fri frakt. Dator på svenska, mobil på engelska.
python3 tests/produkt.py [dator|mobil]"""
import json, os, re, sys, time
from playwright.sync_api import sync_playwright

B = os.environ.get("BAS", "http://localhost:8765/")
VAL = sys.argv[1:] or ["dator", "mobil"]


def check(ok, msg):
    if not ok:
        raise AssertionError(msg)


def tal(t):
    """Första beloppet i en text: '1 078 kr' eller '1,078 kr'"""
    m = re.search(r"(\d[\d\s\u00a0,]*)\s?kr", t)
    check(m, f"inget belopp i: {t}")
    return int(re.sub(r"\D", "", m.group(1)))


def korg(pg):
    return pg.evaluate("JSON.parse(localStorage.getItem('skal-cart')||'[]')")


with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None)
    for namn in VAL:
        mobil = namn == "mobil"; lang = "en" if mobil else "sv"; sv = not mobil; fel = []
        c = b.new_context(service_workers="block", **({"viewport": {"width": 390, "height": 844}, "is_mobile": True, "has_touch": True} if mobil else {"viewport": {"width": 1366, "height": 768}}))
        order = {"id": "SK1042", "ts": int(time.time() * 1000) - 5 * 864 * 10 ** 5, "total": 699, "ship": 0, "del": "ombud", "pay": "kort", "lines": [{"id": "bourgogne", "q": 1, "n": "Kupa Bourgogne", "kr": 699, "pk": 2}]}
        stat = {"orders": [order], "watches": [{"series": "Kupa", "snap": {"bourgogne": 799, "vitvin": 649}, "ts": 1}]}
        c.add_init_script(f"""try{{localStorage.setItem('skal-lang','{lang}');sessionStorage.setItem('skal-nudge','1');
          if(!localStorage.getItem('skal-glasskap-v1'))localStorage.setItem('skal-glasskap-v1',{json.dumps(json.dumps(stat))})}}catch(e){{}}""")
        c.route("**/*", lambda r: r.continue_() if r.request.url.startswith((B, "data:", "blob:")) else r.abort())
        pg = c.new_page(); pg.set_default_timeout(6000); pg.on("pageerror", lambda e: fel.append(str(e)))
        S = lambda: pg.evaluate("JSON.parse(localStorage.getItem('skal-glasskap-v1'))")
        glas = lambda i: (pg.goto(B + f"glas/{i}/"), pg.wait_for_selector("#pAdd"), pg.wait_for_selector(".pdp:not(.ny)"), pg.wait_for_timeout(100))
        tom = lambda: pg.evaluate("localStorage.setItem('skal-cart','[]')")

        # Antal: minus stannar på ett, summan följer med
        glas("bourgogne")
        pg.click("#qMinus"); check(pg.inner_text("#qN") == "1", "antalet får inte gå under ett")
        pg.click("#qPlus"); pg.click("#qPlus"); pg.click("#qMinus")
        check(pg.inner_text("#qN") == "2" and tal(pg.inner_text("#qSum b")) == 1398, pg.inner_text("#qSum"))
        # Gravyr utan text stoppas vid fältet
        pg.check("#oGrav"); pg.click("#pAdd"); pg.wait_for_timeout(200)
        check(not korg(pg) and pg.locator("#oGravTxt[aria-invalid=true]").count() == 1, "gravyr utan text ska stoppas vid fältet")
        pg.uncheck("#oGrav")
        # Passar ihop med: knappen visar summan, och urkryssat följer inte med
        t = pg.inner_text("#pPairs"); par = pg.eval_on_selector_all("[data-pair]", "L=>L.map(x=>x.dataset.pair)")
        full = tal(t.split(",", 1)[1])
        pg.locator("[data-pair]").first.uncheck(); check(tal(pg.inner_text("#pPairs").split(",", 1)[1]) == full - tal(pg.locator(".pairs small").first.inner_text()), "summan ska sjunka när ett glas kryssas ur")
        pg.locator("[data-pair]").first.check(); pg.click("#pPairs"); pg.wait_for_timeout(500)
        K = korg(pg); check({l["id"]: l["q"] for l in K} == {"bourgogne": 2, **{x: 1 for x in par}}, K)
        check(tal(pg.inner_text("#total")) == full, "varukorgens summa ska täcka knappens")
        # Hela serien
        tom(); glas("bourgogne"); t = pg.inner_text("#pSeries"); pg.click("#pSeries"); pg.wait_for_timeout(500)
        K = korg(pg); check(len(K) >= 2 and all(l["q"] == 1 for l in K), K)
        check(tal(pg.inner_text("#total")) == tal(re.sub(r"^[^,]*,", "", t)), t + " mot " + pg.inner_text("#total"))

        # Omdöme: bara efter köp, med tangentbord, ändras och ligger kvar
        tom(); glas("bourgogne")
        pg.focus("[data-star='1']"); [pg.keyboard.press("ArrowRight") for _ in range(4)]
        check(pg.get_attribute("[data-star='4']", "aria-checked") == "true" or pg.get_attribute("[data-star='5']", "aria-checked") == "true", "piltangenterna ska välja stjärna")
        pg.click("[data-star='4']"); pg.click("#revForm .btn"); pg.wait_for_timeout(150)
        check(not S().get("reviews"), "ett omdöme utan text ska inte sparas")
        pg.fill("#revTxt", "<b>Tunt</b> och fint i handen"); pg.click("#revForm .btn"); pg.wait_for_timeout(500)
        r = S()["reviews"]; check(len(r) == 1 and r[0]["stars"] == 4, r); check(pg.evaluate("(()=>{const r=document.querySelector(\"#revForm\").getBoundingClientRect();return r.top>-50&&r.top<innerHeight})()"), "sidan ska stå still när omdömet sparas")
        check("<b>Tunt</b> och fint" in pg.inner_text("#pRevs"), "omdömet ska visas som text: " + pg.inner_text("#pRevs"))
        glas("coupe"); check(pg.locator("#revForm").count() == 0, "glas man inte har köpt ska inte ha formulär")

        # Bildvisningen: zoom med knapp, hjul och tangent, dra, byta bild och stänga
        skala = lambda: pg.evaluate("+(document.querySelector('.lb-img').style.transform.match(/scale\\(([\\d.]+)/)||[0,0])[1]")
        glas("bourgogne"); pg.click("#mstage>img"); pg.wait_for_selector(".lb.open .lb-img.ok"); pg.wait_for_timeout(250)
        check(abs(skala() - 1) < .01, f"bilden ska börja i ett: {skala()}")
        # Mobilen har inga zoomknappar, där dubbeltrycker eller nyper man
        if mobil: pg.touchscreen.tap(195, 420); pg.wait_for_timeout(90); pg.touchscreen.tap(195, 420)
        else: pg.click("[data-lz='1']")
        pg.wait_for_timeout(150); z1 = skala(); check(z1 > 1.5, z1)
        if not mobil:
            pg.mouse.move(683, 384); pg.mouse.wheel(0, -300); pg.wait_for_timeout(100); check(skala() > z1, "hjulet ska zooma in")
            f = pg.evaluate("document.querySelector('.lb-img').style.transform"); pg.mouse.down(); pg.mouse.move(560, 300, steps=4); pg.mouse.up()
            check(pg.evaluate("document.querySelector('.lb-img').style.transform") != f, "en förstorad bild ska gå att dra")
        [pg.keyboard.press("+") for _ in range(12)]; pg.wait_for_timeout(100); check(skala() <= 4.01, f"zoomen ska stanna: {skala()}")
        pg.keyboard.press("0"); pg.wait_for_timeout(100); check(abs(skala() - 1) < .01, "0 ska visa hela bilden")
        pg.keyboard.press("ArrowRight"); pg.wait_for_timeout(300); check(pg.inner_text(".lb-count").startswith("2"), pg.inner_text(".lb-count"))
        pg.keyboard.press("Escape"); pg.wait_for_timeout(300)
        check(pg.locator(".lb.open").count() == 0 and pg.locator("#modal.open").count() == 1, "Escape ska bara stänga bildvisningen")

        # Fråga om glaset: glassommelieren öppnas med början på frågan
        pg.click("#pQ"); pg.wait_for_timeout(400); q = pg.input_value("#concIn")
        check("Kupa Bourgogne" in q and (sv or "question" in q), q)

        # Ny lista från produktsidan
        glas("bourgogne"); pg.click(".pdp-more summary"); pg.select_option("#pList", "__ny"); pg.click("#pListGo"); pg.wait_for_timeout(150)
        check(pg.evaluate("document.activeElement.id") == "pListNew", "utan namn ska markören stå i fältet")
        pg.fill("#pListNew", "Midsommar"); pg.click("#pListGo"); pg.wait_for_timeout(200)
        L = [l for l in S()["lists"] if l["name"] == "Midsommar"]; check(len(L) == 1 and L[0]["items"] == ["bourgogne"], S()["lists"])

        # Bevakning: sänkt pris syns, och Markera som sett tar bort det
        pg.goto(B + "glasskap/"); pg.wait_for_timeout(600)
        check(pg.locator(".wat-ny").count() >= 1, "översikten ska säga att något har hänt med en bevakning")
        pg.click(".gkd-tabs [data-gtab=sparat]"); pg.wait_for_timeout(300)
        t = pg.inner_text("[data-view=glasskap]"); check(("Sänkt pris" if sv else "Lower price").lower() in t.lower(), t[:900])
        pg.locator("[data-wsett]").first.click(); pg.wait_for_timeout(300)
        t = pg.inner_text("[data-view=glasskap]"); check(("Sänkt pris" if sv else "Lower price").lower() not in t.lower() and pg.locator("[data-wsett]").count() == 0, "det nya ska försvinna när det är sett")
        check(S()["watches"][0]["snap"]["bourgogne"] == 699, S()["watches"])

        # Fri frakt: förslaget läggs i varukorgen och ger fri frakt
        pg.evaluate("localStorage.setItem('skal-cart',JSON.stringify([{id:'bourgogne',q:1}]))"); pg.goto(B + "handla/"); pg.wait_for_timeout(400)
        pg.click("#cartBtn"); pg.wait_for_timeout(400); check(pg.locator("[data-shipadd]").count() == 1, pg.inner_text("#ship"))
        pg.click("[data-shipadd]"); pg.wait_for_timeout(400)
        check(("fri frakt till ombud" if sv else "free") in pg.inner_text("#ship").lower() and len(korg(pg)) == 2, pg.inner_text("#ship"))
        # Gravyr och inslagning i varukorgen och ångern, på sidans språk
        pg.evaluate("localStorage.setItem('skal-cart',JSON.stringify([{id:'coupe',q:1,grav:'Till Eva',wrap:true}]))"); pg.goto(B + "om/"); pg.wait_for_timeout(400); pg.click("#cartBtn"); pg.wait_for_timeout(300)
        t = pg.inner_text("#lines"); check(("gravyr" in t and "presentinslagning" in t) if sv else ("engraving" in t and "gift wrapping" in t and "gravyr" not in t), t)
        pg.goto(B + "glasskap/"); pg.wait_for_timeout(400); pg.click(".gkd-tabs [data-gtab=kop]"); pg.wait_for_timeout(200); pg.click(".ord [data-anger]"); pg.wait_for_timeout(300)
        t = pg.evaluate("document.querySelector('#aOrder').selectedOptions[0].textContent"); check("SK1042" in t and "699" in t, t)
        t = pg.evaluate("[...document.querySelector('#aOrder').options].pop().textContent"); check(t == ("Annat ordernummer" if sv else "Another order number"), t)
        miss = pg.evaluate("[...(window.__i18nMiss||[])].filter(x=>/[åäö]| (?:och|du|att|en|med|glas) /i.test(x.replace(/SKÅL/g,'')))") if mobil else []
        check(not miss, f"saknar engelska: {miss}")
        check(not fel, fel); c.close(); print(namn, "ok")
    b.close()
print("KLART")
