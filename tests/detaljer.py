"""Detaljer från genomgången i version 44: dolt postnummer stoppar inte köpet, sök på form och pris utan kr,
etiketten går fri från hjärtat, 3D-bordet på liggande mobil, lätta bilder på mobil och inga påhittade bästsäljare."""
import os
import re
from pathlib import Path
from playwright.sync_api import sync_playwright

B = "http://localhost:8765/"
DOCS = Path(__file__).resolve().parent.parent / "docs"
GL = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"]
errs = []


def check(ok, msg):
    if not ok:
        raise AssertionError(msg)


def page(b, w, h, touch=True, **k):
    c = b.new_context(viewport={"width": w, "height": h}, service_workers="block", has_touch=touch, is_mobile=touch, reduced_motion="reduce", **k)
    c.add_init_script("localStorage.setItem('skal-consent','no');window.__t3test=null")
    pg = c.new_page()
    pg.on("pageerror", lambda e: errs.append(str(e)))
    return pg


# Inget har sålts, så inget får kallas bästsäljare eller mest sparat
for f in ("index.html", "assets/site.js"):
    t = (DOCS / f).read_text(encoding="utf8")
    for m in ("Bästsäljare", "Trendar nu", "mest sparade", "Populära sökningar"):
        check(m not in t, f"{f}: {m}")

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None, args=GL)

    # Sök: form, pris utan kr, och antal glas som inte är ett pris
    pg = page(b, 360, 740)
    pg.goto(B + "handla/", wait_until="load")
    pg.evaluate("document.querySelector('#searchBtn').click()")

    def sok(q):
        pg.fill("#sIn", q)
        pg.wait_for_timeout(200)
        return pg.inner_text("#sRes"), pg.evaluate("[...document.querySelectorAll('#sRes [data-open]')].map(a=>a.dataset.open)")

    t, h = sok("tumbler max 1 000")
    check(h == ["bolja"] and "1 000" in t.replace("\u00a0", " "), (t, h))
    t, _ = sok("vinglas under 300")
    check("Max 300" in t and "Inget matchar allt" in t, t)
    for q in ("max 120 glas", "glas högst 25 cl"):
        check("Max " not in sok(q)[0], q)
    pg.keyboard.press("Escape")

    # Etiketten och hjärtat krockar inte
    hit = pg.evaluate("""()=>[...document.querySelectorAll('#products .card')].filter(c=>{const a=c.querySelector('.tag'),h=c.querySelector('.heart');
      return a&&h&&a.getBoundingClientRect().right>h.getBoundingClientRect().left}).map(c=>c.querySelector('h3').textContent)""")
    check(not hit, f"etiketten ligger över hjärtat: {hit}")

    # Kassan: beskedet göms, och ett felskrivet postnummer som inte längre syns stoppar inte köpet
    pg.evaluate("document.querySelector('.card [data-add]').click()")
    pg.evaluate("document.querySelector('#dockCart').click()")
    pg.wait_for_selector("#drawer.open")
    pg.wait_for_timeout(500)
    pg.click("#checkout")
    pg.wait_for_selector("#coForm")
    check(not pg.evaluate("document.querySelector('#toast').classList.contains('on')"), "beskedet täcker kassan")
    pg.fill("#coName", "Test Testsson")
    pg.fill("#coMail", "test@exempel.se")
    pg.check("#coForm input[value=hem]")
    pg.fill("#coZip", "fel")
    pg.check("#coForm input[value=ombud]")
    pg.click("#coForm button.btn-primary")
    pg.wait_for_timeout(400)
    check(pg.locator("#coDone").count() == 1, "ett dolt postnummer stoppar köpet")
    pg.context.close()

    # Startsidan på en låg mobil: rubriken och knapparna går fria från snabbmenyn. Lätta bilder
    pg = page(b, 360, 640, device_scale_factor=2)
    bilder = []
    pg.on("request", lambda r: bilder.append(r.url))
    pg.goto(B, wait_until="load")
    pg.evaluate("scrollTo(0,700)")
    pg.wait_for_timeout(700)
    k = [u for u in bilder if re.search(r"/c-(te|ol|kaffe|dessert)", u)]
    check(k and all("-560" in u for u in k), f"tunga bilder på mobil: {k}")
    pg.evaluate("scrollTo(0,0)")
    pg.wait_for_timeout(700)
    y = pg.evaluate("Math.max(...[...document.querySelectorAll('.band.settle .ctas .btn')].map(x=>x.getBoundingClientRect().bottom))")
    d = pg.evaluate("document.querySelector('#dock').getBoundingClientRect().top")
    check(y <= d, f"knapparna ligger under snabbmenyn: {y} {d}")
    pg.context.close()

    # Liggande mobil: 3D-bordet är minst 240 px högt och ritat
    pg = page(b, 844, 390)
    pg.goto(B + "dukning/?3d", wait_until="load")
    pg.wait_for_function("window.__t3test", timeout=40000)
    check(pg.evaluate("document.querySelector('#t3 canvas').getBoundingClientRect().height") >= 240, "bordet är för lågt på liggande mobil")
    pg.context.close()
    b.close()

check(not errs, errs)
print("detaljer: OK")
