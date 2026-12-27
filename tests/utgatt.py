# Ett glas som har tagits bort ur sortimentet (som exempelglasen när de riktiga kommer)
# får inte ge fel hos en kund som har det sparat, i varukorgen, bland köpen eller i en gammal länk.
import json, os, sys
from playwright.sync_api import sync_playwright

B = os.environ.get("BASE", "http://localhost:8765/")
GONE = "utgatt"
state = {
    "ts": 1, "favs": [GONE, "bourgogne"], "lists": [{"id": "onske", "name": "Önskelista", "type": "onske", "items": [GONE, "coupe"]},
                                                    {"id": "b1", "name": "Vårt bröllop", "type": "brollop", "items": [GONE], "date": "2027-06-12"}],
    "owned": [{"id": GONE, "name": "Utgånget glas", "shape": "rott", "count": 6}, {"id": "whisky", "name": "Näsa Provglas", "shape": "whisky", "count": 2}],
    "saved": [], "watches": [{"series": "Finns ej", "id": GONE}], "dates": [], "reviews": [{"id": GONE, "stars": 5, "text": "Fint", "ts": 1}],
    "orders": [{"id": "SK000001", "ts": 1700000000000, "total": 999, "ship": 0, "del": "ombud", "pay": "kort", "pts": 0, "lines": [{"id": GONE, "q": 1}, {"id": "bourgogne", "q": 1}]}],
    "points": 0, "pointsLog": [], "profile": None, "recent": [GONE, "coupe"], "finder": None, "read": [], "rooms": []}
cart = [{"key": GONE + "||0", "id": GONE, "q": 2, "grav": "", "wrap": False, "items": None}, {"key": "coupe||0", "id": "coupe", "q": 1, "grav": "", "wrap": False, "items": None}]
fails = []
# Lokalt ligger sajten i roten, inte under /Sk-l-Co/ som på GitHub Pages
TPL404 = open("docs/404.html", encoding="utf8").read().replace('<base href="/Sk-l-Co/">', '<base href="/">')

with sync_playwright() as p:
    b = p.chromium.launch()
    for name, vp in [("desk", {"width": 1440, "height": 900}), ("mob", {"width": 390, "height": 844})]:
        mob = name == "mob"
        c = b.new_context(viewport=vp, is_mobile=mob, has_touch=mob, reduced_motion="reduce", service_workers="block")
        c.add_init_script(f"""if(!sessionStorage.getItem('seeded')){{sessionStorage.setItem('seeded','1');
          localStorage.setItem('skal-consent','no');localStorage.setItem('skal-glasskap-v1',{json.dumps(json.dumps(state))});
          localStorage.setItem('skal-cart',{json.dumps(json.dumps(cart))});sessionStorage.setItem('skal-gk-guest','1')}}""")
        # GitHub Pages svarar med 404.html för en adress som inte finns, som ett borttaget glas
        c.route(f"**/glas/{GONE}/**", lambda r: r.fulfill(status=404, content_type="text/html", body=TPL404))
        pg = c.new_page()
        errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        pg.on("console", lambda m: m.type == "error" and "Failed to load resource" not in m.text and "gstatic" not in m.text and errs.append(m.text[:200]))
        pages = ["", "handla/", "glasskap/", "brollop/", "hitta/", "set/", "dukning/", "upptack/", "glasguiden/", "drinkar/", "drinkar/negroni/"]
        for u in pages:
            pg.goto(B + u, wait_until="load")
            pg.wait_for_timeout(500)
            t = pg.inner_text("body")
            if "undefined" in t or "NaN" in t:
                fails.append(f"{name} {u or '/'}: visar undefined eller NaN")
        # Alla flikar i Mitt glasskåp, och varukorgen
        pg.goto(B + "glasskap/", wait_until="load")
        pg.wait_for_timeout(500)
        for tab in pg.locator(".gkd-tabs [data-gtab]:visible").all():
            tab.click()
            pg.wait_for_timeout(250)
            if "undefined" in pg.inner_text("body"):
                fails.append(f"{name}: fliken {tab.inner_text()!r} visar undefined")
        pg.evaluate("document.querySelector('#cartBtn').click()")
        pg.wait_for_timeout(400)
        lines = pg.locator("#lines .line").count()
        if lines != 1:
            fails.append(f"{name}: varukorgen ska bara ha glaset som finns, gav {lines} rader")
        # En gammal länk till glaset leder till startsidan med ett besked
        pg.goto(B + f"glas/{GONE}/", wait_until="load")
        pg.wait_for_timeout(700)
        if pg.evaluate("document.querySelector('#modal').classList.contains('open')"):
            fails.append(f"{name}: en länk till ett borttaget glas ska inte öppna en tom produkt")
        if "finns inte" not in pg.inner_text("body") or "/handla/" not in pg.url:
            fails.append(f"{name}: en länk till ett borttaget glas ska ge beskedet att sidan inte finns")
        if errs:
            fails.append(f"{name}: fel i konsolen {errs[:3]}")
        c.close()
    b.close()

for f in fails:
    print("FEL", f)
if fails:
    sys.exit(1)
print("utgångna glas ok: sparat, varukorg, köp och gamla länkar")
