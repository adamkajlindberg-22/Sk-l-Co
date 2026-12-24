"""Version 50: fel vid fältet i kassan och ångern, köp som kvitton, Mitt glasskåp direkt för den som har sparat något,
Ta bort i varukorgen och det viktiga synligt på en laptop (1366x650) utan att scrolla. Svenska och engelska."""
import json
from playwright.sync_api import sync_playwright

B = "http://localhost:8765/"
DAG = 1798000000000
KOP = {"ts": 1, "favs": ["utgatt", "coupe"], "lists": [], "owned": [], "saved": [], "watches": [], "dates": [], "reviews": [], "orders": [
    {"id": "SK000002", "ts": DAG, "total": 1047, "ship": 49, "del": "ombud", "pay": "kort", "lines": [{"id": "utgatt", "q": 2, "n": "Gammalt glas", "kr": 499, "pk": 2}]},
    {"id": "SK000001", "ts": DAG, "total": 500, "ship": 0, "del": "ombud", "pay": "kort", "lines": [{"id": "utgatt", "q": 1}]}]}


def check(ok, msg):
    if not ok:
        raise AssertionError(msg)


def sida(b, lang="sv", vp=(1366, 650), state=None):
    c = b.new_context(viewport={"width": vp[0], "height": vp[1]}, reduced_motion="reduce", service_workers="block")
    c.add_init_script(f"localStorage.setItem('skal-lang','{lang}');sessionStorage.setItem('skal-nudge','1')")
    if state: c.add_init_script(f"if(!localStorage.getItem('skal-glasskap-v1'))localStorage.setItem('skal-glasskap-v1',{json.dumps(json.dumps(state))})")
    pg = c.new_page(); pg.route("**/*gstatic*", lambda r: r.abort()); fel = []; pg.on("pageerror", lambda e: fel.append(str(e)))
    return pg, fel


T = {"sv": dict(namn="Skriv ditt namn", mejl="giltig e-postadress", zip="fem siffror", order="Skriv ordernumret", bort="Ta bort", utg="Ett glas som har utgått", ombud="Hämta hos ombud"),
     "en": dict(namn="Enter your name", mejl="valid email", zip="five digits", order="Enter the order number", bort="Remove", utg="A glass no longer in the range", ombud="pickup")}

with sync_playwright() as p:
    b = p.chromium.launch()
    for lang in ("sv", "en"):
        t = T[lang]; pg, fel = sida(b, lang)
        till = lambda s: pg.evaluate("s=>document.querySelector(s).click()", s)
        # Den som är ny ser inloggningssidan
        pg.goto(B + "glasskap/"); pg.wait_for_selector(".gkl")
        # Varukorgen: Ta bort tar bort hela raden
        pg.goto(B + "glas/bourgogne/"); pg.wait_for_selector("#pAdd"); pg.click("#qPlus"); pg.click("#pAdd"); pg.wait_for_selector(".line-del")
        check(t["bort"] in pg.inner_text(".line-del"), pg.inner_text(".line-del"))
        pg.click(".line-del"); check(pg.locator("#lines .line").count() == 0, "Ta bort ska tömma raden med två glas")
        pg.keyboard.press("Escape"); pg.wait_for_timeout(400); pg.click("#pAdd"); pg.wait_for_timeout(300); pg.click("#checkout"); pg.wait_for_selector("#coForm")
        # Kassan: alla fel på en gång, vid sina fält, och de försvinner när man rättar
        till("#coForm input[value=hem]"); pg.fill("#coMail", "anna@"); pg.fill("#coStreet", "Storgatan 1"); pg.fill("#coZip", "123"); pg.fill("#coCity", "Lund")
        till("#coForm .btn-primary"); pg.wait_for_timeout(100)
        check(pg.evaluate("document.activeElement.id") == "coName", "första felet ska få fokus")
        for i, m in (("coName", t["namn"]), ("coMail", t["mejl"]), ("coZip", t["zip"])):
            check(m in pg.inner_text(f"#{i}Err"), f"{lang} {i}: {pg.inner_text('#' + i + 'Err')}")
            check(pg.get_attribute("#" + i, "aria-describedby") == i + "Err" and pg.get_attribute("#" + i, "aria-invalid") == "true", i + " ska vara kopplat till sitt fel")
        check(pg.locator(".f-err").count() == 3 and pg.locator("#toast.on").count() == 0, "bara tre fel och ingen ruta över kassan")
        pg.fill("#coName", "Anna Berg"); check(pg.locator("#coNameErr").count() == 0, "felet ska försvinna när man skriver")
        check(all(pg.locator(f"label[for={i}]:visible").count() == 1 for i in ("coName", "coMail", "coStreet", "coZip", "coCity")), "varje fält ska ha en synlig rubrik")
        pg.fill("#coMail", "anna@exempel.se"); pg.fill("#coZip", "223 50"); till("#coForm .btn-primary"); pg.wait_for_selector("#coDone")
        # Den som har handlat kommer direkt till sina köp i ett nytt besök, inte till inloggningen
        pg.evaluate("sessionStorage.clear()"); pg.goto(B + "glasskap/"); pg.wait_for_selector("[data-gtab=kop]"); pg.click("[data-gtab=kop]")
        o = pg.inner_text(".ord"); r = "".join(c for c in o if c not in " ,\u00a0\u202f"); check("2×" in r and "KupaBourgogne" in r and "1398" in r and "89" in r and "1487" in r, "kvittot ska ha glas, pris, frakt och summa: " + o)
        # Ångern: samma fel vid fältet
        pg.click(".ord [data-anger]"); pg.wait_for_selector("#angerForm"); pg.select_option("#aOrder", ""); till("#angerForm .btn-primary"); pg.wait_for_timeout(100)
        check(t["order"] in pg.inner_text("#aOrderTxtErr") and t["namn"] in pg.inner_text("#aNameErr") and t["mejl"] in pg.inner_text("#aMailErr"), "ångern ska visa fel vid fälten")
        check(not fel, fel)
        miss = [x for x in pg.evaluate("[...(window.__i18nMiss||[])]") if any(k in x for k in ("Skriv", "utgått", "Order", "ombud"))]
        check(not miss, miss); pg.context.close()
        # Glas som har utgått: kvittot har kvar namn och pris, och favoriterna räknas rätt
        pg, fel = sida(b, lang, state=KOP); pg.goto(B + "glasskap/"); pg.wait_for_selector("[data-gtab=kop]")
        check(pg.inner_text(".gkd-stats dd >> nth=0") == "1", "ett utgånget glas ska inte räknas som favorit")
        check(pg.inner_text("#favBadge").strip() == "1", "siffran på Glasskåp ska vara 1"); pg.click("[data-gtab=kop]")
        o = pg.locator(".ord").all_inner_texts(); check("Gammalt glas" in o[0] and "998" in o[0].replace("\u00a0", " "), o[0]); check(t["utg"] in o[1], o[1])
        check(t["ombud"].lower() in o[0].lower() and "2026" in o[0], o[0])
        pg.click("[data-gtab=konto]"); check(pg.locator("#gk [data-login=google]").count() == 1, "Konto ska ha en inloggningsknapp, inte två")
        check(not fel, fel); pg.context.close(); print(lang, "ok")
    # Laptop: pris, svepknappar och första valet syns utan att scrolla
    pg, fel = sida(b)
    ner = lambda s: pg.evaluate("s=>[...document.querySelectorAll(s)].filter(e=>e.offsetParent)[0].getBoundingClientRect().bottom", s)
    for u, s in (("handla/", "#products .card .price"), ("upptack/", "#sbtns"), ("hitta/", "[data-view=hitta] .btn-primary"), ("glasguiden/", "[data-view=glasguiden] .chip"), ("glas/bourgogne/", "#pAdd")):
        pg.goto(B + u); pg.wait_for_timeout(500); y = ner(s); check(y <= 650, f"{u} {s} ska synas på en laptop, låg på {round(y)}")
    check(not fel, fel); b.close()
print("kvitto, kassa och laptop: ok")
