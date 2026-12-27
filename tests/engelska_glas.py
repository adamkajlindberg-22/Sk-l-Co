"""Engelska med riktiga glas: egna märken, serier, siffror i namnet och vanliga material.
Exempelglasens namn finns i ordlistan, men nya glas ska översättas utan att någon lägger till rader."""
import json, os
from playwright.sync_api import sync_playwright

B = os.environ.get("BASE", "http://localhost:8765/")
SRC = open("tests/out/site.src.js", encoding="utf8").read()
MARK = "/* En form som saknar silhuett"
assert SRC.count(MARK) == 1, "raden efter P har ändrats, uppdatera testet"
GEN = r"""
(()=>{const se=["Vinova","Superleggero","Line","Essence","Intermezzo"],ma=["Blyfri kristall","Titankristall","Kristallglas","Handblåst glas","Härdat glas","Benporslin","Maskinblåst kristallglas","Sodaglas"],br=["Orrefors","Riedel","Zalto"];
P.forEach((p,i)=>{p.brand=br[i%3];p.name=br[i%3]+" "+se[i%5]+" "+(i+1);p.series=se[i%5];p.mat=ma[i%8];delete p.why;delete p.story;delete p.tag})})();
"""
SRC = SRC.replace(MARK, GEN + MARK, 1)
SV = "[...new Set([...(window.__i18nMiss||[])])].filter(x=>/[åäö]|serie|kristall|glas\\b|rymmer|kostar/i.test(x)&&!/SKÅL|skalochco/.test(x)&&!/^Se /.test(x))"
OWN = [{"id": i, "name": "x", "shape": "rott", "count": 4} for i in ("bourgogne", "humle")]
ST = {"ts": 1, "favs": ["nora"], "lists": [{"id": "onske", "name": "Önskelista", "type": "onske", "items": ["nora"]}], "owned": OWN, "saved": [], "watches": [], "dates": [], "reviews": [], "orders": []}


def check(ok, msg):
    if not ok:
        raise AssertionError(msg)


with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None)
    c = b.new_context(viewport={"width": 1366, "height": 800}, service_workers="block", reduced_motion="reduce")
    c.add_init_script("localStorage.setItem('skal-consent','no');localStorage.setItem('skal-lang','en');sessionStorage.setItem('skal-nudge','1');localStorage.setItem('skal-glasskap-v1',%s)" % json.dumps(json.dumps(ST)))
    c.route("https://www.gstatic.com/**", lambda r: r.abort())
    c.route("**/assets/site.js*", lambda r: r.fulfill(status=200, content_type="application/javascript", body=SRC))
    pg = c.new_page()
    fel = []
    pg.on("pageerror", lambda e: fel.append(str(e)))

    def ren(var):
        pg.wait_for_timeout(300)
        m = pg.evaluate(SV)
        check(not m, f"{var}: svensk text kvar: {m}")

    pg.goto(B + "handla/"); pg.wait_for_timeout(700)
    pg.evaluate("[...document.querySelectorAll('#products [data-cmp]')].slice(0,3).forEach(e=>e.click())")
    pg.evaluate("[...document.querySelectorAll('button')].find(b=>/^Compare/.test(b.textContent)&&b.offsetParent).click()"); ren("Jämför")
    check("holds the most" in pg.inner_text("#modal"), "Jämför ska vara på engelska: " + pg.inner_text("#modal")[:200])
    pg.goto(B + "glas/bourgogne/"); pg.wait_for_timeout(700)
    t = pg.inner_text("#modal").lower()
    check("vinova series" in t and "lead-free crystal" in t and "watch the vinova series" in pg.inner_html("#modal").lower(), "produktsidan: " + t[:200])
    pg.evaluate("document.querySelector('.pdp-more summary').click();document.querySelector('[data-pbuy]').click()"); ren("produkt och varukorg")
    pg.goto(B + "glasskap/"); pg.wait_for_timeout(700); ren("glasskåpet")
    pg.click("#gk .gkd-tabs [data-gtab='glas']"); ren("Mina glas")
    pg.click(".sk-g:not(.miss)"); pg.wait_for_timeout(400); ren("glaset i skåpet")
    check("series" in pg.inner_text("#gk").lower() and "serie " not in pg.inner_text("#gk").lower(), "serien i Mina glas ska vara på engelska")
    for u in ("glasguiden/?dryck=rott.cocktail&nar=middag&pris=0&antal=6", "present/", "set/", "brollop/", "dukning/", "drinkar/", "drinkar/spritz/", "hitta/?spel"):
        pg.goto(B + u); pg.wait_for_timeout(600); ren(u)
    check(not fel, str(fel)); b.close()
print("engelska med riktiga glas ok")
