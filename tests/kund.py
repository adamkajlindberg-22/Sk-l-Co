# Kundresan från start till ångrat köp, som om butiken vore öppen.
# Räknar efter att priser, frakt och summor stämmer i varje steg, på dator, mobil och engelska.
import re, os, sys
from playwright.sync_api import sync_playwright

B = os.environ.get("BASE", "http://localhost:8765/")
os.makedirs("tests/out", exist_ok=True)
FREE, OMBUD, HEM = 799, 49, 89
fails = []


def num(s):
    s = (s or "").replace("\u00a0", "").replace("\u202f", "").replace(" ", "").replace(",", "")
    m = re.search(r"\d+", s)
    return int(m.group()) if m else None


def check(ok, msg):
    if not ok:
        fails.append(msg)
        print("FEL", msg)


def journey(b, name, vp, lang="sv"):
    mob = name.startswith("mob")
    c = b.new_context(viewport=vp, is_mobile=mob, has_touch=mob, reduced_motion="reduce")
    c.add_init_script("try{localStorage.setItem('skal-consent','no')}catch(e){}")
    if lang == "en":
        c.add_init_script("try{localStorage.setItem('skal-lang','en')}catch(e){}")
    pg = c.new_page()
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
    pg.on("console", lambda m: m.type == "error" and "Failed to load resource" not in m.text and "gstatic" not in m.text and errs.append(m.text[:200]))
    tag = f"{name}/{lang}"

    # 1. Kategorisidan visar glas med pris
    pg.goto(B + "handla/vinglas/", wait_until="load")
    pg.wait_for_timeout(700)
    cards = pg.locator("#products .card")
    check(cards.count() >= 2, f"{tag}: Vinglas ska visa glas, gav {cards.count()}")
    check(all(num(t) for t in pg.locator("#products .card .price").all_inner_texts()), f"{tag}: alla kort ska ha pris")

    # 2. Produkten öppnas från kortet
    pg.locator("#products .card a, #products .card [data-open]").first.click()
    pg.wait_for_timeout(700)
    check(pg.evaluate("document.querySelector('#modal').classList.contains('open')"), f"{tag}: produkten ska öppnas från kortet")
    check("/glas/" in pg.url, f"{tag}: adressen ska bli glasets, gav {pg.url}")
    price = num(pg.locator("#modal .pdp .price, #modal .pprice").first.inner_text())
    check(bool(price), f"{tag}: produktsidan ska visa pris")

    # 3. Två i varukorgen, varukorgen öppnas ovanpå
    pg.click("#qPlus")
    pg.click("#pAdd")
    pg.wait_for_timeout(500)
    check(pg.evaluate("document.querySelector('#drawer').classList.contains('open')"), f"{tag}: varukorgen ska öppnas efter köp")
    tot = num(pg.inner_text("#total"))
    check(tot == 2 * price, f"{tag}: summan ska vara 2 x {price}, gav {tot}")
    check(num(pg.inner_text("#badge")) == 2, f"{tag}: siffran på varukorgen ska vara 2")
    ship = pg.inner_text("#ship")
    if tot < FREE:
        check(num(ship) == FREE - tot, f"{tag}: kvar till fri frakt ska vara {FREE - tot}, gav {ship!r}")

    # 4. Fler tills frakten blir fri
    plus = pg.locator("#lines [data-q$='~1']").first
    for _ in range(12):
        if num(pg.inner_text("#total")) >= FREE:
            break
        plus.click()
        pg.wait_for_timeout(120)
    tot = num(pg.inner_text("#total"))
    q = round(tot / price)
    check(tot == q * price, f"{tag}: summan ska följa antalet ({q} x {price}), gav {tot}")
    check(tot >= FREE and num(pg.inner_text("#ship")) is None, f"{tag}: över {FREE} kr ska det stå fri frakt, gav {pg.inner_text('#ship')!r}")
    # Högst 24 av samma vara, även när man lägger till från produktsidan igen
    pg.keyboard.press("Escape")
    pg.wait_for_timeout(300)
    if pg.evaluate("document.querySelector('#modal').classList.contains('open')"):
        for _ in range(24):
            pg.click("#qPlus")
        pg.click("#pAdd")
        pg.wait_for_timeout(400)
        qn = pg.evaluate("JSON.parse(localStorage.getItem('skal-cart')||'[]')[0]?.q")
        check(qn == 24, f"{tag}: högst 24 av samma glas i varukorgen, gav {qn}")
        for _ in range(24 - q):
            pg.locator("#lines [data-q$='~-1']").first.click()
            pg.wait_for_timeout(60)
        check(num(pg.inner_text("#total")) == q * price, f"{tag}: minus ska räkna ner summan")

    # 5. Kassan: ombud fritt, hemleverans kostar och kräver adress
    pg.click("#checkout")
    pg.wait_for_timeout(600)
    check(pg.locator("#coForm").count() == 1, f"{tag}: kassan ska öppnas")
    check(not pg.evaluate("document.querySelector('#drawer').classList.contains('open')"), f"{tag}: varukorgen ska stängas i kassan")
    check(num(pg.inner_text("#coShip")) is None, f"{tag}: ombud ska vara fritt över {FREE} kr")
    check(num(pg.inner_text("#coTotal")) == tot, f"{tag}: totalt med fri frakt ska vara {tot}")
    pg.check("#coForm input[value=hem]")
    pg.wait_for_timeout(200)
    check(num(pg.inner_text("#coShip")) == HEM, f"{tag}: hemleverans ska kosta {HEM} kr")
    check(num(pg.inner_text("#coTotal")) == tot + HEM, f"{tag}: totalt med hemleverans ska vara {tot + HEM}")
    check(pg.is_visible("#coStreet"), f"{tag}: adressfälten ska synas vid hemleverans")
    btn = pg.locator("#coForm button.btn-primary")
    check(re.search(r"Köp och betala|Buy and pay|Pay", btn.inner_text()) is not None, f"{tag}: köpknappen ska säga att köpet kostar, gav {btn.inner_text()!r}")
    # Tomt formulär skickas inte
    btn.click()
    pg.wait_for_timeout(300)
    check(pg.locator("#coDone").count() == 0, f"{tag}: tomt formulär ska inte ge ett köp")
    pg.fill("#coName", "Test Testsson")
    pg.fill("#coMail", "test@exempel.se")
    pg.fill("#coStreet", "Glasgatan 1")
    pg.fill("#coZip", "123 45")
    pg.fill("#coCity", "Glasby")
    btn.click()
    pg.wait_for_timeout(600)
    check(pg.locator("#coDone").count() == 1, f"{tag}: köpet ska ge ett kvitto")
    oid = re.search(r"SK\d{6}", pg.inner_text("#mbody"))
    oid = oid.group() if oid else ""
    check(bool(oid), f"{tag}: kvittot ska visa ordernummer")
    check(not pg.evaluate("document.querySelector('#badge').classList.contains('on')"), f"{tag}: varukorgen ska vara tom efter köpet")
    order = pg.evaluate("JSON.parse(localStorage.getItem('skal-glasskap-v1')).orders[0]")
    check(order and order["total"] == tot + HEM and order["ship"] == HEM and order["del"] == "hem", f"{tag}: ordern ska sparas med frakt, gav {order and (order['total'], order['ship'], order['del'])}")
    check("Glasgatan" not in pg.evaluate("localStorage.getItem('skal-glasskap-v1')") and "test@exempel" not in pg.evaluate("localStorage.getItem('skal-glasskap-v1')"), f"{tag}: adress och e-post ska inte sparas")
    pg.screenshot(path=f"tests/out/kund-{name}-{lang}-kvitto.png")

    # 6. Köpet syns i Mitt glasskåp och kan ångras
    pg.click("#mbody [data-gkgo]")
    pg.wait_for_timeout(700)
    check("/glasskap/" in pg.url, f"{tag}: knappen ska leda till Mitt glasskåp, gav {pg.url}")
    row = pg.locator(f"[data-anger='{oid}']")
    check(row.count() == 1, f"{tag}: köpet ska ha knappen Ångra köpet i Mitt glasskåp")
    owned = pg.evaluate("JSON.parse(localStorage.getItem('skal-glasskap-v1')).owned.reduce((a,o)=>a+o.count,0)")
    check(owned > 0, f"{tag}: köpta glas ska ligga bland mina glas")
    if row.count():
        row.click()
        pg.wait_for_timeout(500)
        check(pg.evaluate(f"document.querySelector('#aOrder')?.value") == oid, f"{tag}: ångerrutan ska ha ordern vald")
        pg.fill("#aName", "Test Testsson")
        pg.check("#angerForm input[value=fil]")
        pg.click("#angerForm button")
        pg.wait_for_timeout(300)
        pg.click("#aYes")
        pg.wait_for_timeout(500)
        body = pg.inner_text("#mbody")
        check(oid in body and re.search(r"\d{1,2}:\d{2}", body) is not None, f"{tag}: kvittot på ångern ska ha order och tidpunkt")
        st = pg.evaluate("JSON.parse(localStorage.getItem('skal-glasskap-v1'))")
        check(st["orders"][0].get("withdrawn"), f"{tag}: ordern ska vara markerad som ångrad")
        check(sum(o["count"] for o in st["owned"]) == 0, f"{tag}: ångrat köp ska ta glasen ur Mitt glasskåp")
        pg.screenshot(path=f"tests/out/kund-{name}-{lang}-anger.png")

    # 7. Efter omladdning är allt kvar
    pg.reload(wait_until="load")
    pg.wait_for_timeout(500)
    check(pg.evaluate("JSON.parse(localStorage.getItem('skal-cart')||'[]').length") == 0, f"{tag}: varukorgen ska vara tom efter omladdning")

    # 8. Sök hittar ett glas och öppnar det
    pg.goto(B, wait_until="load")
    pg.wait_for_timeout(500)
    pg.evaluate("document.querySelector('#searchBtn').click()")
    pg.wait_for_timeout(300)
    pg.fill("#sIn", "whisky")
    pg.wait_for_timeout(400)
    hits = pg.locator("#sRes [data-open], #sRes a[href*='glas/']")
    check(hits.count() >= 1, f"{tag}: sök på whisky ska ge glas")
    if hits.count():
        hits.first.click()
        pg.wait_for_timeout(600)
        check(pg.evaluate("document.querySelector('#modal').classList.contains('open')"), f"{tag}: träffen ska öppna glaset")
    # 9. Bakåt stänger produkten utan att lämna sidan
    pg.go_back()
    pg.wait_for_timeout(500)
    check(not pg.evaluate("document.querySelector('#modal').classList.contains('open')"), f"{tag}: bakåt ska stänga produkten")
    check(pg.url.startswith(B), f"{tag}: bakåt ska stanna på sajten")

    if lang == "en":
        # Namn (SKÅL & CO, Journal) och enstaka ord räknas inte, bara meningar med svenska bokstäver
        left = [t for t in pg.evaluate("[...(window.__i18nMiss||[])]") if " " in t.strip() and re.search("[åäöÅÄÖ]", t) and "SKÅL" not in t][:5]
        check(not left, f"{tag}: svensk text kvar på engelska: {left}")
    check(not errs, f"{tag}: fel i konsolen {errs[:3]}")
    c.close()


with sync_playwright() as p:
    b = p.chromium.launch()
    journey(b, "desk", {"width": 1440, "height": 900})
    journey(b, "mob", {"width": 390, "height": 844})
    journey(b, "mob", {"width": 390, "height": 844}, "en")
    b.close()

if fails:
    print(len(fails), "fel i kundresan")
    sys.exit(1)
print("kundresan ok: dator, mobil och engelska")
