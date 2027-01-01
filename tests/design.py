"""Designen (version 53): glaset som fylls, ett utseende för det valda, filterpanelen på mobil, kvittot som skålar, sommelierens start och inga tomrum.
Kräver: npm run dev"""
import os, re, sys
from playwright.sync_api import sync_playwright
B = os.environ.get("BASE", "http://localhost:8765/")
fel = []
def check(ok, msg):
    if not ok: fel.append(msg); print("FEL", msg)
def ny(p, w, h, lang="sv", rm="reduce", **k):
    b = p.chromium.launch(executable_path=os.environ.get("CHROME")); c = b.new_context(viewport={"width": w, "height": h}, reduced_motion=rm, service_workers="block", **k)
    c.add_init_script(f"localStorage.setItem('skal-lang','{lang}')")
    pg = c.new_page(); pg.set_default_timeout(8000); pg.route("**/*gstatic*", lambda r: r.abort()); pg.on("pageerror", lambda e: check(False, f"{w}: {e}")); return b, pg
Y = "s=>parseFloat(document.querySelector(s).style.getPropertyValue('--y'))"
VALD = "s=>{const e=document.querySelector(s);const c=getComputedStyle(e),r=document.createElement('i');r.style.color='var(--ink)';document.body.append(r);const i=getComputedStyle(r).color;r.remove();return c.backgroundColor===i}"

def css():
    s = open(os.path.join(os.path.dirname(__file__), "../docs/assets/site.css"), encoding="utf8").read()
    fs = {x for x in re.findall(r"font-size:([\d.]+)px", s)}
    check(not [x for x in fs if "." in x], f"halva textstorlekar: {sorted(fs)}"); check(len(fs) <= 18, f"för många textstorlekar: {sorted(fs)}")
    hard = [x for d in re.findall(r"border-radius:([^;}]+)", s) for x in re.findall(r"([\d.]+)px", d) if 9 < float(x) < 90]
    check(not hard, f"runda hörn ska vara --r1, --r2 eller --r3: {hard}")

def dator(p):
    b, pg = ny(p, 1366, 650)
    pg.goto(B + "glas/bourgogne/"); pg.wait_for_selector(".pdp-facts")
    check(pg.locator(".pdp-facts span").all_inner_texts() == ["62 cl", "23,5 cm hög", "tål diskmaskin"], pg.inner_text(".pdp-facts"))
    check(pg.locator("#pAdd").bounding_box()["y"] < 600, "köpknappen syns inte på en laptop")
    pg.click("#pAdd"); pg.wait_for_selector("#drawer.open"); y1 = pg.evaluate(Y, "#ship .gf")
    pg.click("#lines [data-q$='~1']"); pg.wait_for_timeout(200); y2 = pg.evaluate(Y, "#ship .gf")
    check(y2 < y1 < 100, f"glaset i varukorgen fylls inte: {y1} {y2}")
    pg.click("#checkout"); pg.fill("#coName", "Anna Berg") if pg.locator("#coName").count() else None
    pg.evaluate("document.querySelectorAll('.modal input').forEach(i=>{if(i.type==='email')i.value='a@b.se';else if((i.type==='text'||!i.type)&&!i.disabled)i.value='Anna Berg'})")
    pg.click(".modal button:has-text('Köp och betala')"); pg.wait_for_selector("#coDone")
    check(pg.locator(".clink .gf").count() == 2, "kvittot ska ha två glas")
    # Handla: beskedet om köpet har glaset och en väg till varukorgen
    pg.goto(B + "handla/"); pg.wait_for_selector("#products [data-add]", state="attached"); pg.evaluate("document.querySelector('#products [data-add]').click()")
    check(pg.locator("#toast.on.rich .gf").count() == 1 and "ligger i varukorgen" in pg.inner_text("#toast"), "beskedet saknar glaset")
    pg.click("#toast [data-opencart]"); check(pg.locator("#drawer.open").count() == 1, "Visa öppnar inte varukorgen")
    # Sommelieren börjar med sex glas, alla synliga, och ger rätt glas
    pg.goto(B + "hitta/"); pg.evaluate("document.querySelector('[data-ask]').click()"); pg.wait_for_selector(".conc-start"); pg.wait_for_timeout(500)
    m = pg.locator("#msgs").bounding_box(); k = pg.locator(".conc-start button").last.bounding_box()
    check(pg.locator(".conc-start button").count() == 6 and k["y"] + k["height"] <= m["y"] + m["height"] + 1, "alla sex glasen ska synas")
    pg.click(".conc-start button:has-text('Vitt vin')"); pg.wait_for_selector("#msgs .mp")
    check("Kupa Vitvin" in pg.inner_text("#msgs .mp >> nth=0") and not pg.locator(".conc-start").count(), "Vitt vin ska ge vitvinsglaset")
    # Guiden: tomt överst, fyllt sist, och fyllt i listan efteråt
    pg.goto(B + "journal/glas-till-ol/"); pg.wait_for_selector("#artGlas .gf"); b2, p2 = ny(p, 1366, 800, rm="no-preference")
    p2.goto(B + "journal/glas-till-ol/"); p2.wait_for_selector("#artGlas .gf"); p2.wait_for_timeout(400); y1 = p2.evaluate(Y, "#artGlas .gf")
    p2.evaluate("scrollTo({top:document.querySelector('#artText').offsetHeight,behavior:'instant'})"); p2.wait_for_timeout(300); y2 = p2.evaluate(Y, "#artGlas .gf")
    check(y2 < y1 - 10, f"glaset fylls inte medan man läser: {y1} {y2}")
    p2.goto(B + "journal/"); p2.wait_for_selector("#jRead"); check("1 av 26 lästa" in p2.inner_text("#jRead"), p2.inner_text("#jRead"))
    check(p2.locator("#journalGrid .gf.full").count() == 1 and p2.locator("#journalGrid .gf").count() == 26, "läst guide ska ha fyllt glas"); b2.close()
    # Färdiga set: inget tomrum under bilden eller sist i kortet
    pg.goto(B + "set/"); pg.wait_for_selector(".setc"); pg.wait_for_timeout(300)
    gap = pg.evaluate("[...document.querySelectorAll('.setc:not(.big)')].map(c=>{const b=c.querySelector('.setc-b'),a=b.querySelector('.setc-a')||b.lastElementChild,s=b.querySelector('details'),g=b.querySelector('.setc-g');return Math.max(b.getBoundingClientRect().bottom-a.getBoundingClientRect().bottom,g.getBoundingClientRect().top-s.getBoundingClientRect().bottom)})")
    check(max(gap) < 60, f"tomrum i set: {gap}")
    pg.goto(B + "upptack/"); check(pg.evaluate(VALD, "[data-swmode][aria-pressed=true]") and pg.evaluate(VALD, "[data-swround][aria-pressed=true]"), "valt i Glas-swipe ska vara ljust")
    b.close()

def mobil(p):
    b, pg = ny(p, 390, 844, is_mobile=True, has_touch=True)
    pg.goto(B + "handla/"); pg.wait_for_selector("#facets details", state="attached"); y0 = pg.locator("#products").bounding_box()["y"]
    pg.tap("#fToggle"); pg.wait_for_timeout(200); a = pg.locator("#facets").bounding_box()
    check(abs(a["y"] + a["height"] - 844) < 2 and pg.locator("#products").bounding_box()["y"] == y0, "filtret ska vara en panel som inte flyttar glasen")
    check(pg.get_attribute("#facets", "aria-modal") == "true", "panelen ska vara en dialog")
    pg.tap("#facets [data-fv=whisky]"); pg.wait_for_timeout(200)
    check(pg.evaluate("document.querySelector('#facets').classList.contains('open')") and "Visa 1 produkt" in pg.inner_text(".f-foot"), pg.inner_text(".f-foot"))
    pg.go_back(); pg.wait_for_timeout(400)
    check(not pg.is_visible("#facets") and "/handla/" in pg.url and pg.locator("#products .card").count() == 1, f"bakåt ska bara stänga filtret: {pg.url}")
    pg.tap("#fToggle"); pg.wait_for_timeout(300); pg.touchscreen.tap(190, 40); pg.wait_for_timeout(400); check(not pg.is_visible("#facets"), "tryck utanför ska stänga filtret")
    pg.tap("#fToggle"); pg.wait_for_timeout(200); pg.tap("[data-fshow] >> nth=-1"); pg.wait_for_timeout(400)
    check(not pg.is_visible("#facets") and not pg.evaluate("document.documentElement.classList.contains('lock-f')"), "Visa ska stänga och släppa sidan")
    # Köpraden på en rad
    pg.goto(B + "glas/bourgogne/"); pg.wait_for_selector("#pAdd"); r = [pg.locator(s).bounding_box() for s in ("#qMinus", "#pAdd", ".pdp .buy [data-fav]")]
    m = [x["y"] + x["height"] / 2 for x in r]; check(max(m) - min(m) < 4 and r[2]["width"] >= 44, f"köpraden bryts: {r}")
    # Sidfoten: tre hopfällda rubriker under varandra i full bredd, utan tomrum mellan
    pg.goto(B + "om/"); f = [pg.locator(f".foot>div:nth-child({i})").bounding_box() for i in (2, 3, 4)]
    check(f[0]["x"] == f[1]["x"] == f[2]["x"] and f[0]["width"] > 340 and abs(f[1]["y"] - f[0]["y"] - f[0]["height"]) < 2 and abs(f[2]["y"] - f[1]["y"] - f[1]["height"]) < 2, f"sidfotens rubriker har tomrum: {f}")
    b.close()

def engelska(p):
    b, pg = ny(p, 1280, 800, "en")
    pg.goto(B + "glas/bourgogne/"); pg.wait_for_function("document.querySelector('.pdp-facts')?.innerText.includes('tall')")
    pg.goto(B + "journal/"); pg.wait_for_function("/of 26 read/.test(document.querySelector('#jRead').innerText)")
    pg.goto(B + "handla/"); pg.wait_for_function("document.querySelector('#fToggle')&&document.documentElement.lang==='en'"); pg.wait_for_selector("#products [data-add]", state="attached"); pg.evaluate("document.querySelector('#products [data-add]').click()"); pg.wait_for_timeout(300)
    t = pg.inner_text("#toast"); check("varukorgen" not in t and "cart" in t.lower(), t)
    b.close()

def guideglas(p):
    """Glaset bredvid guiden får aldrig klippas av kanten eller ligga på texten"""
    b, pg = ny(p, 1100, 768)
    pg.goto(B + "journal/glas-till-ol/"); pg.wait_for_selector(".art-side", state="attached"); check(not pg.is_visible(".art-side"), "1100: glaset vid guiden får inte plats och ska inte visas")
    for w in (1240, 1280, 1366, 1920):
        pg.set_viewport_size({"width": w, "height": 768}); pg.goto(B + "journal/glas-till-ol/"); pg.wait_for_selector(".art-side .gf", state="visible"); pg.mouse.wheel(0, 500); pg.wait_for_timeout(200)
        r = pg.evaluate("(()=>{const g=document.querySelector('.art-side .gf').getBoundingClientRect(),t=Math.max(...[...document.querySelectorAll('#artV p')].map(e=>e.getBoundingClientRect().right));return [g.left,g.right,t,document.documentElement.clientWidth]})()")
        check(r[1] <= r[3] and r[0] >= r[2], f"{w}: glaset vid guiden klipps eller ligger på texten {r}")
    b.close()

css()
with sync_playwright() as p:
    for f in (dator, mobil, engelska, guideglas): f(p)
print("design:", "FEL" if fel else "OK"); sys.exit(bool(fel))
