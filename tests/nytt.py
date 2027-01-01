# Dagen då exempelglasen byts ut: inget av de 14 finns kvar i P. Sajten ska fungera ändå.
# Tre sortiment: ett helt nytt med alla former, ett litet med bara vinglas, och ett där ett enda exempelglas saknas.
# Besökaren har dessutom gamla saker sparade (dukning, favoriter, varukorg, köp) med glas som inte finns längre.
import json
import os
import sys
from concurrent.futures import ThreadPoolExecutor
from playwright.sync_api import sync_playwright

B = os.environ.get("BASE", "http://localhost:8765/")
SRC = open("tests/out/site.src.js", encoding="utf8").read()
MARK = "/* En form som saknar silhuett"
assert SRC.count(MARK) == 1, "raden efter P har ändrats, uppdatera testet"
NYA = {
    "nytt": "{const o=JSON.parse(JSON.stringify(P));P.length=0;['Orrefors','Riedel'].forEach((b,j)=>o.forEach((p,i)=>{const q={...p,id:'ny'+'abcdefghijklmnop'[i]+'ab'[j],brand:b,name:b+' Modell'+(j?' Bistro ':' ')+(i+1),price:p.price+50*j};delete q.tag;delete q.was;if(i%3===0){delete q.why;delete q.story;delete q.series}P.push(q)}))}",
    "litet": "{const o=P.filter(p=>p.cat==='vin').map((p,i)=>({...p,id:'vin'+'abc'[i],name:'Riktigt Vinglas '+(i+1),brand:'Zalto'}));P.length=0;P.push(...o)}",
    "ett": "P.splice(P.findIndex(p=>p.id==='coupe'),1);",
}
SIDOR = ["", "handla/", "handla/vinglas/", "hitta/", "glasguiden/", "upptack/", "dukning/", "set/", "present/", "brollop/",
         "journal/", "journal/glas-till-gin-och-tonic/", "varumarken/", "glasskap/", "om/", "villkor/", "drinkar/", "drinkar/negroni/", "drinkar/spritz/", "glas/bourgogne/"]
DUK = {"season": "middag", "style": "lyx", "guests": 6, "on": ["vatten", "vin", "bubbel", "gammalt"],
       "pick": {"vatten": "bolja", "vin": "bourgogne", "bubbel": "coupe"}, "table": "stil"}
STATE = {"ts": 1, "favs": ["bourgogne", "coupe"], "lists": [{"id": "l1", "name": "Önskelista", "type": "onske", "items": ["coupe"]}],
         "owned": [{"id": "coupe", "name": "Sval Coupe", "shape": "coupe", "count": 2}], "watches": [], "dates": [], "reviews": [],
         "saved": [{"type": "dukning", "title": "Gammal dukning", "data": DUK, "ts": 1}, {"type": "guide", "title": "Guide", "data": {"ids": ["coupe"], "count": 6}, "ts": 1}],
         "orders": [{"id": "SK-1", "ts": 1, "total": 549, "lines": [{"id": "coupe", "q": 1}]}], "recent": ["coupe"]}


def kor(namn):
    fel = []

    def check(ok, msg):
        if not ok:
            fel.append(f"{namn}: {msg}")

    src = SRC.replace(MARK, NYA[namn] + "\n" + MARK, 1)
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None)
        c = b.new_context(viewport={"width": 1280, "height": 860}, reduced_motion="reduce", service_workers="block")
        c.add_init_script("try{localStorage.setItem('skal-consent','no');if(!localStorage.getItem('skal-glasskap-v1'))localStorage.setItem('skal-glasskap-v1',%s)}catch(e){}" % json.dumps(json.dumps(STATE)))
        c.route("**/assets/site.js*", lambda r: r.fulfill(status=200, content_type="application/javascript", body=src))
        pg = c.new_page()
        pg.set_default_timeout(5000)
        errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        for u in SIDOR:
            pg.goto(B + u, wait_until="load")
            pg.wait_for_timeout(120)
            t = pg.evaluate("document.body.innerText")
            check(not errs, f"/{u}: {errs[:2]}")
            check("undefined" not in t and "NaN" not in t, f"/{u}: undefined eller NaN på sidan")
            errs.clear()

        # Startsidans scen pekar på glas som finns, eller på butiken
        pg.goto(B, wait_until="load")
        dod = pg.evaluate("[...document.querySelectorAll('.show-ch a')].map(a=>a.getAttribute('href')).filter(h=>/^glas\\/(bourgogne|perla|whisky|humle|nora|kaffe)\\//.test(h)).length")
        check(dod == (6 if namn == "ett" else 0), f"startsidans knappar leder till borttagna glas ({dod})")
        check(namn == "ett" or "Kupa Bourgogne" not in pg.inner_text(".show"), "startsidan nämner ett borttaget glas")

        # Studion: varje roll har ett glas som finns, summan stämmer och går att köpa
        pg.goto(B + "dukning/", wait_until="load")
        tom = pg.evaluate("[...document.querySelectorAll('[data-tp]')].filter(s=>s.selectedIndex<0||!s.value).length")
        check(tom == 0 and pg.locator("[data-tp]").count() == (3 if namn == "litet" else 10), f"studions menyer: {pg.locator('[data-tp]').count()} roller, {tom} tomma")
        n = pg.locator("[data-tp=vin] option").count()
        check(n == {"nytt": 4, "litet": 2, "ett": 2}[namn], f"alla vinglas ska gå att välja i studion, gav {n}")
        pg.click("#tAdd")
        pg.wait_for_timeout(200)
        check(pg.evaluate("document.querySelector('#badge').textContent") not in ("", "0"), "dukningen hamnade inte i varukorgen")

        # Färdiga set visas bara när formerna finns
        pg.goto(B + "set/", wait_until="load")
        s = pg.locator("#setList [data-set]").count()
        check(s == {"nytt": 7, "litet": 0, "ett": 6}[namn], f"antal färdiga set: {s}")
        if s:
            pg.locator("[data-setbuy]").first.click()

        # En gammal sparad dukning går att öppna, och antalet gäster går att ändra
        pg.goto(B + "glasskap/", wait_until="load")
        g = pg.locator("text=Fortsätt utan konto")
        if g.count() and g.first.is_visible():
            g.first.click()
        for f in ("Mina glas", "Sparat", "Mina köp", "Översikt"):
            pg.evaluate("t=>[...document.querySelectorAll('.gkd-tabs button')].find(b=>b.textContent.trim()===t)?.click()", f)
            pg.wait_for_timeout(100)
        pg.evaluate("[...document.querySelectorAll('.gkd-tabs button')].find(b=>b.textContent.trim()==='Sparat')?.click()")
        pg.wait_for_timeout(100)
        op = pg.locator("[data-sopen], [data-savedopen], [data-open-saved]")
        check(op.count() > 0, "den sparade dukningen syns inte")
        if op.count():
            op.first.click()
            pg.wait_for_timeout(300)
            if "dukning" in pg.url:
                fore = pg.inner_text("#tTotal")
                for _ in range(4):
                    pg.click("#gPlus")
                check(pg.inner_text("#tTotal") != fore, "summan ändras inte i en gammal sparad dukning")

        # Produktsida, Glasguiden, Gissa glaset och sommelieren
        pid = {"nytt": "nyaa", "litet": "vina", "ett": "bourgogne"}[namn]
        pg.goto(B + "handla/", wait_until="load")
        pg.locator(f"#products [data-open='{pid}']").first.click()
        pg.wait_for_selector("#pAdd")
        pg.evaluate("document.querySelector('.pdp-more').open=true;document.querySelector('#pTable').click()")
        pg.wait_for_timeout(500)
        check(pg.url.endswith("/dukning/"), f"Se i en dukning leder till {pg.url}")
        check(pg.input_value("[data-tp=vin]") == pid, "glaset från produktsidan står inte på bordet")
        pg.go_back()
        pg.wait_for_timeout(300)
        check(pg.url.endswith("/handla/"), f"bakåt från studion leder till {pg.url}")
        pg.evaluate("document.querySelector('.conc-btn').click()")
        for q in ("Vad passar till rödvin?", "Vad passar till sushi?", "Ett glas till allt?", "Ge mig tips", "Vad kostar Riedel Modell Bistro 1?"):
            pg.fill("#concIn", q)
            pg.keyboard.press("Enter")
            pg.wait_for_timeout(700)
        t = pg.inner_text("#msgs")
        check("undefined" not in t and "Kupa Bourgogne" not in t or namn == "ett", "sommelieren nämner borttagna glas")
        if namn == "nytt":
            check("Här är skillnaden" not in t, "ett namn inuti ett annat ska inte bli en jämförelse")
        check(not errs, f"verktygen: {errs[:3]}")
        b.close()
    return fel


with ThreadPoolExecutor(3) as ex:
    alla = [f for r in ex.map(kor, NYA) for f in r]
for f in alla:
    print("FEL", f)
if alla:
    sys.exit(1)
print("nytt: OK")
