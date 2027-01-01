"""Glas att trycka på i Dukningsstudion och Glasguiden, antalet och summan på produktsidan, sista raden i Handla,
Bröllopslistans formulär först och vinrött bara för köp.
Kör: python3 tests/glasval.py   (kräver npm run dev). FOTO=mapp sparar bilder."""
import os, re, sys
from playwright.sync_api import sync_playwright

B = os.environ.get("BASE", "http://localhost:8765/")
FOTO = os.environ.get("FOTO")
fel = []


def ok(v, t):
    if not v:
        fel.append(t)
        print("  FEL:", t)


def sida(b, w=1366, h=768, lang="sv", mobil=False, skin="dark"):
    c = b.new_context(viewport={"width": w, "height": h}, reduced_motion="reduce", has_touch=mobil, is_mobile=mobil, service_workers="block")
    c.route(re.compile(r"^https?://(?!localhost)"), lambda r: r.abort())
    c.add_init_script(f"localStorage.setItem('skal-lang','{lang}');localStorage.setItem('skal-skin','{skin}')")
    pg = c.new_page()
    pg.set_default_timeout(8000)
    pg.on("pageerror", lambda e: ok(False, "sidfel: " + str(e)[:200]))
    return pg


def foto(pg, namn):
    if FOTO:
        os.makedirs(FOTO, exist_ok=True)
        pg.screenshot(path=f"{FOTO}/glasval-{namn}.png", full_page=True)


tal = lambda t: int(re.sub(r"\D", "", t) or 0)

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None)

    print("glasen på bordet")
    for w, h, mob in ((1366, 768, False), (820, 1180, True), (390, 844, True), (320, 640, True)):
        pg = sida(b, w, h, mobil=mob)
        pg.goto(B + "dukning/")
        pg.wait_for_timeout(700)
        fore = tal(pg.inner_text("#tTotal"))
        ok(pg.locator(".role").count() == 10 and pg.locator(".role .gf").count() == 10, f"{w}: tio glas ritade")
        ok(pg.locator(".role.on").count() == pg.locator("[data-tr]:checked").count(), f"{w}: valda glas är markerade")
        # Ett tryck mitt på glaset ställer fram det, ett till tar bort det
        rad = pg.locator('.role[data-rol="ol"]')
        rad.scroll_into_view_if_needed()
        pg.evaluate("document.querySelector('.role[data-rol=ol]').scrollIntoView({block:'center'})")
        pg.wait_for_timeout(200)
        g = rad.locator(".ro-g").bounding_box()
        (pg.touchscreen.tap if mob else pg.mouse.click)(g["x"] + g["width"] / 2, g["y"] + g["height"] / 2)
        pg.wait_for_timeout(250)
        ok(pg.is_checked("#tr-ol") and "on" in rad.get_attribute("class") and tal(pg.inner_text("#tTotal")) > fore, f"{w}: ett tryck på ölglaset ställer fram det")
        ok(rad.locator(".gf").evaluate("e=>e.style.getPropertyValue('--y')") != "100%", f"{w}: glaset fylls")
        # Menyn under byter glas utan att ta bort det
        s = pg.locator('[data-tp="vin"]')
        ok(s.locator("option").count() > 1 and ":" not in s.locator("option").first.inner_text(), f"{w}: menyn visar bara glasets namn")
        fler = s.locator("option").nth(1).get_attribute("value")
        s.select_option(fler)
        pg.wait_for_timeout(200)
        ok(pg.is_checked("#tr-vin") and pg.input_value('[data-tp="vin"]') == fler, f"{w}: byta vinglas")
        x = pg.evaluate("""()=>[...document.querySelectorAll('.role')].map(r=>{const a=r.querySelector('input').getBoundingClientRect(),s=r.querySelector('select').getBoundingClientRect(),R=r.getBoundingClientRect();return [Math.round(a.height),Math.round(s.height),a.bottom<=s.top+3,s.right<=R.right+1]})""")
        ok(all(v[2] and v[3] for v in x), f"{w}: glaset och menyn ligger inte på varandra {x[:2]}")
        ok(not mob or all(v[1] >= 44 for v in x), f"{w}: menyn är minst 44 px hög")
        ok(pg.evaluate("document.documentElement.scrollWidth<=innerWidth"), f"{w}: inget sticker ut åt sidan")
        foto(pg, f"dukning-{w}")
        pg.context.close()
    pg = sida(b)
    pg.goto(B + "dukning/")
    pg.wait_for_timeout(500)
    pg.focus("#tr-drink")
    pg.keyboard.press("Space")
    pg.wait_for_timeout(150)
    ok(pg.is_checked("#tr-drink"), "mellanslag ställer fram glaset")
    pos = pg.evaluate("[document.querySelector('.t-bord').getBoundingClientRect().left,document.querySelector('#scene').getBoundingClientRect().left]")
    ok(abs(pos[0] - pos[1]) < 2, "glasen ligger under bordet på dator")

    print("Glasguidens första fråga")
    pg.goto(B + "glasguiden/")
    pg.wait_for_selector("#fq .gv-g")
    ok(pg.locator("#fq [data-fa] .gf").count() == 10 and pg.is_disabled("#fNext"), "tio drycker på tio glas")
    pg.click('[data-fa="rott"]')
    pg.click('[data-fa="ol"]')
    ok("(2)" in pg.inner_text("#fNext") and pg.get_attribute('[data-fa="ol"]', "aria-pressed") == "true", "två drycker valda")
    pg.click("#fNext")
    pg.wait_for_timeout(200)
    ok(pg.locator("#fq .chips [data-fa]").count() > 2, "nästa fråga har vanliga knappar")
    m = sida(b, 320, 640, mobil=True)
    m.goto(B + "glasguiden/")
    m.wait_for_selector("#fq .gv-g")
    ut = m.evaluate("[...document.querySelectorAll('#fq .gv-g button span:last-child')].filter(s=>s.scrollWidth>s.parentNode.clientWidth+1).map(s=>s.textContent)")
    ok(not ut and m.evaluate("document.documentElement.scrollWidth<=innerWidth"), f"orden ryms på en liten mobil: {ut}")

    print("antalet och summan")
    pg.goto(B + "glas/bourgogne/")
    pg.wait_for_selector("#qPlus")
    pris = tal(pg.inner_text("#pPrice"))
    ok(pg.is_hidden("#qSum"), "ingen extra rad vid en förpackning")
    pg.click("#qPlus")
    pg.click("#qPlus")
    t = pg.inner_text("#qSum")
    ok("6 glas" in t and tal(t.split("glas")[1]) == 3 * pris, f"tre 2-pack är sex glas: {t!r}")
    pg.check("#oWrap")
    ett = tal(pg.inner_text("#pPrice"))
    ok(ett > pris and tal(pg.inner_text("#qSum b")) == 3 * ett and tal(pg.evaluate("document.querySelector('.buybar b').textContent")) == 3 * ett, "inslagning räknas med i summan")
    pg.click("#pAdd")
    pg.wait_for_timeout(500)
    ok(str(3 * ett) in re.sub(r"\D", "", pg.inner_text(".drawer")), "varukorgen har samma summa")

    pg.goto(B + "glas/karaff/")
    pg.wait_for_selector("#qPlus")
    pg.click("#qPlus")
    ok("2 st" in pg.inner_text("#qSum"), "två karaffer är inte två glas: " + pg.inner_text("#qSum"))

    print("sista raden i Handla")
    for w, kol in ((390, 2), (760, 3), (1000, 4), (1150, 3), (1440, 4)):
        s = sida(b, w, 900)
        for u in ("handla/", "handla/vinglas/", "handla/olglas/", "handla/karaffer/"):
            s.goto(B + u)
            s.wait_for_timeout(250)
            n = s.locator("#products .card").count()
            r = s.evaluate("(()=>{const t=document.querySelector('.shop-tip'),g=document.querySelector('#products').getBoundingClientRect(),k=[...document.querySelectorAll('#products .card')].pop().getBoundingClientRect(),q=t.getBoundingClientRect();return [getComputedStyle(t).display!=='none',Math.abs(g.right-q.right)<2,Math.abs(q.top-k.top)<2]})()")
            ok(r[0] == (n % kol > 0) and (not r[0] or (r[1] and r[2])), f"{w} {u}: {n} glas i {kol} kolumner, rutan {r}")
        s.context.close()
    pg.goto(B + "handla/")
    pg.wait_for_timeout(300)
    pg.click(".shop-tip a")
    pg.wait_for_timeout(300)
    ok("/glasguiden/" in pg.url, "rutan leder till Glasguiden")

    print("Bröllopslistan")
    m = sida(b, 390, 844, mobil=True)
    m.goto(B + "brollop/")
    m.wait_for_selector("#wedNew")
    m.wait_for_timeout(400)
    ok(m.evaluate("document.querySelector('#wedNames').getBoundingClientRect().bottom<innerHeight-90"), "första fältet syns utan att scrolla på mobil")
    ok(m.is_visible("#wedSteg"), "stegen finns under formuläret")
    m.fill("#wedNames", "Anna och Kim")
    m.click("#wedNew button")
    m.wait_for_timeout(500)
    ok(m.is_hidden("#wedSteg"), "stegen försvinner när listan finns")

    print("vinrött bara för köp")
    vin = "[...document.querySelectorAll('.btn')].filter(x=>x.offsetParent&&getComputedStyle(x).backgroundColor==='rgb(124, 30, 44)').map(x=>x.textContent.trim())"
    kop = re.compile(r"varukorg|kassan|betala", re.I)
    for skin in ("dark", "light"):
        s = sida(b, skin=skin)
        for u in ("", "hitta/", "glasguiden/", "present/", "dukning/", "set/", "brollop/", "glasskap/", "om/", "upptack/", "drinkar/negroni/", "skal/", "journal/vilket-glas-till-vin/"):
            s.goto(B + u)
            s.wait_for_timeout(250)
            v = [x for x in s.evaluate(vin) if not kop.search(x)]
            ok(not v, f"{skin} {u}: vinröd knapp som inte är ett köp: {v}")
        # Knapparna på mörka bilder är ljusa i båda lägena
        s.goto(B)
        s.wait_for_timeout(300)
        f = s.evaluate("[...document.querySelectorAll('.band .btn-ink,.final .btn-ink')].map(x=>getComputedStyle(x).backgroundColor)")
        ok(len(f) == 2 and set(f) == {"rgb(238, 229, 214)"}, f"{skin}: knappen på filmen och slutbilden är ljus {f}")
        s.context.close()
    b.close()

print("GLASVAL:", "alla kontroller godkända" if not fel else f"{len(fel)} fel")
sys.exit(1 if fel else 0)
