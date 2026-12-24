# Lager och leveransdatum som i en riktig butik.
# Slutsålda glas (avail:false, som Shopify sätter) får ingen köpknapp eller leveranslöfte, hamnar sist,
# föreslås inte för fri frakt och följer inte med ett set. Ett glas som tar slut i varukorgen stoppar kassan.
# Leveransdatum hoppar över svenska helgdagar, och raden om jul visas bara 1 november till 23 december.
import os, re, sys
from datetime import datetime
from playwright.sync_api import sync_playwright

B = os.environ.get("BASE", "http://localhost:8765/")
SRC = open("tests/out/site.src.js", encoding="utf8").read()
MARK = "/* En form som saknar silhuett"
assert SRC.count(MARK) == 1, "raden efter P har ändrats, uppdatera testet"
OUT = ["coupe", "svala"]
SOLD = SRC.replace(MARK, ";P.forEach(p=>{if(%s.includes(p.id))p.avail=false});\n" % OUT + MARK, 1)
fails = []


def check(ok, msg):
    if not ok:
        fails.append(msg)
        print("FEL", msg)


def ctx(b, src, when=None, mob=False, state=None):
    c = b.new_context(viewport={"width": 390, "height": 844} if mob else {"width": 1440, "height": 900}, is_mobile=mob, has_touch=mob,
                      reduced_motion="reduce", service_workers="block")
    c.add_init_script("try{localStorage.setItem('skal-consent','no')}catch(e){}")
    if state:
        c.add_init_script("if(!sessionStorage.getItem('s')){sessionStorage.setItem('s','1');%s}" % state)
    c.route("**/assets/site.js*", lambda r: r.fulfill(status=200, content_type="application/javascript", body=src))
    pg = c.new_page()
    if when:
        pg.clock.set_fixed_time(datetime.fromisoformat(when))
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
    return c, pg, errs


with sync_playwright() as p:
    b = p.chromium.launch()
    ids = re.findall(r'\{id:"([a-z]+)"', open("src/js/01-core.js", encoding="utf8").read())
    out = [i for i in OUT if i in ids]
    check(len(out) >= 1, "testet behöver minst ett glas att markera som slut")

    for mob in (False, True):
        tag = "mob" if mob else "desk"
        # Ett glas som redan ligger i varukorgen tar slut
        c, pg, errs = ctx(b, SOLD, mob=mob, state="localStorage.setItem('skal-cart',JSON.stringify([{key:'%s||0',id:'%s',q:1,grav:'',wrap:false,items:null},{key:'perla||0',id:'perla',q:1,grav:'',wrap:false,items:null}]))" % (out[0], out[0]))
        pg.goto(B + "handla/", wait_until="load")
        pg.wait_for_timeout(600)
        order = pg.evaluate("[...document.querySelectorAll('#products .card .info')].map(i=>i.dataset.open)")
        tail = order[-len(out):]
        check(sorted(tail) == sorted(out), f"{tag}: slutsålda glas ska ligga sist i Handla, gav {tail}")
        check(pg.locator(f"#products .card .info[data-open='{out[0]}'] .stock.out").count() == 1, f"{tag}: kortet ska visa Slut just nu")
        # Produktsidan
        pg.goto(B + f"#p-{out[0]}", wait_until="load")
        pg.wait_for_timeout(700)
        txt = pg.inner_text("#modal")
        check(pg.is_disabled("#pAdd") and "Slut just nu" in pg.inner_text("#pAdd"), f"{tag}: köpknappen ska vara avstängd och säga Slut just nu")
        check("hemma senast" not in txt and "före jul" not in txt, f"{tag}: ett slutsålt glas ska inte lova leverans")
        check(pg.locator("#modal .pdp-alt-i").count() >= 1, f"{tag}: produktsidan ska visa liknande glas i lager")
        alt = pg.evaluate("[...document.querySelectorAll('#modal .pdp-alt-i')].map(a=>a.getAttribute('href'))")
        check(not any(o in h for o in out for h in alt), f"{tag}: liknande glas ska vara i lager, gav {alt}")
        pg.keyboard.press("Escape")
        pg.wait_for_timeout(300)
        # Varukorgen stoppar kassan tills glaset är borttaget
        pg.evaluate("document.querySelector('#cartBtn').click()")
        pg.wait_for_timeout(400)
        check(pg.locator("#lines .line-out").count() == 1, f"{tag}: varukorgen ska märka glaset som slut")
        check(pg.is_disabled("#checkout"), f"{tag}: Till kassan ska vara avstängd med ett slutsålt glas")
        tip = pg.evaluate("document.querySelector('[data-shipadd]')?.dataset.shipadd||''")
        check(tip not in out, f"{tag}: fri frakt ska inte föreslå ett slutsålt glas, gav {tip}")
        pg.locator(f"#lines [data-q^='{out[0]}|'][data-q$='~-1']").click()
        pg.wait_for_timeout(300)
        check(not pg.is_disabled("#checkout"), f"{tag}: Till kassan ska gå när glaset är borttaget")
        # Ett set med ett slutsålt glas
        pg.goto(B + "set/", wait_until="load")
        pg.wait_for_timeout(500)
        sets = pg.evaluate("[...new Set([...document.querySelectorAll('[data-setbuy]')].filter(b=>b.offsetParent).map(b=>b.dataset.setbuy))]")
        before = pg.evaluate("JSON.parse(localStorage.getItem('skal-cart')||'[]').map(l=>l.id)")
        for k in sets:
            pg.locator(f"[data-setbuy='{k}']:visible").first.click()
            pg.wait_for_timeout(150)
        after = pg.evaluate("JSON.parse(localStorage.getItem('skal-cart')||'[]').map(l=>l.id)")
        check(not (set(after) - set(before)) & set(out), f"{tag}: set ska inte lägga slutsålda glas i varukorgen")
        # Glasguiden och sommelieren sätter glas i lager först
        pg.evaluate("document.querySelector('#concBtn').click()")
        pg.wait_for_timeout(300)
        pg.fill("#concIn", "glas till champagne")
        pg.press("#concIn", "Enter")
        pg.wait_for_timeout(1200)
        first = pg.evaluate("document.querySelector('#msgs .mp:last-of-type [data-add], #msgs [data-add]')?.dataset.add||''")
        firsts = pg.evaluate("[...document.querySelectorAll('#msgs [data-add]')].map(b=>b.dataset.add)")
        if firsts:
            check(firsts[0] not in out, f"{tag}: sommelieren ska visa glas i lager först, gav {firsts}")
        check(not errs, f"{tag}: fel {errs[:3]}")
        c.close()

    # Leveransdatum och julraden med låst klocka (glaset från glasbruk A: 4 vardagar)
    def deliv(when, pid="bourgogne"):
        c, pg, errs = ctx(b, SRC, when=when)
        pg.goto(B + f"#p-{pid}", wait_until="load")
        pg.wait_for_timeout(700)
        t = " ".join(pg.locator("#modal .deliv").all_inner_texts())
        check(not errs, f"{when}: fel {errs[:3]}")
        c.close()
        return t

    sup = re.search(r'\{id:"bourgogne"[^}]*sup:"([ABC])"', open("src/js/01-core.js", encoding="utf8").read()).group(1)
    days = {"A": 4, "B": 5, "C": 7}[sup]
    # Lördag 19 december 2026: fyra vardagar fram (21, 22, 23 och, efter julafton, juldagen och annandagen, 28 december)
    t = deliv("2026-12-19T10:00:00")
    want = {4: "30 december", 5: "1 januari", 7: "5 januari"}
    check("28 december" in t if days == 4 else True, f"19 dec: leverans ska hoppa över julen, gav {t!r}")
    check("24 december" not in t and "25 december" not in t and "26 december" not in t, f"19 dec: leverans får inte landa på en helgdag, gav {t!r}")
    check("hinner inte fram före jul" in t, f"19 dec: julraden ska säga att det inte hinner fram, gav {t!r}")
    # Mellan jul och nyår: ingen julrad, och nyårsdagen räknas inte
    t = deliv("2026-12-28T10:00:00")
    check("jul" not in t, f"28 dec: julraden ska vara borta, gav {t!r}")
    check("1 januari" not in t and "31 december" not in t, f"28 dec: leverans får inte landa på nyårsafton eller nyårsdagen, gav {t!r}")
    # 1 december: sista beställningsdag räknas bakåt från 23 december med vardagar
    t = deliv("2026-12-01T10:00:00")
    check("för leverans före jul" in t and re.search(r"Beställ senast \w+ \d+ december", t), f"1 dec: julraden ska visa sista beställningsdag, gav {t!r}")
    # Februari: ingen julrad
    t = deliv("2027-02-10T10:00:00")
    check("jul" not in t, f"februari: ingen julrad, gav {t!r}")
    # Påsk 2027 (långfredag 26 mars, annandag påsk 29 mars) och midsommarafton 2027 (25 juni)
    t = deliv("2027-03-24T10:00:00")
    check("26 mars" not in t and "29 mars" not in t, f"påsk: leverans får inte landa på långfredag eller annandag påsk, gav {t!r}")
    t = deliv("2027-06-21T10:00:00")
    check("25 juni" not in t, f"midsommar: leverans får inte landa på midsommarafton, gav {t!r}")
    b.close()

if fails:
    print(len(fails), "fel i lager och leverans")
    sys.exit(1)
print("lager och leverans ok: slutsålda glas, helgdagar och julraden")
