"""Granskningen i version 44: ett slutsålt glas räknas inte i dukningen eller Glasguidens set, gäster läses rätt i
Beskriv middagen, och 3D-bordet ritar aldrig flera varv per bild (annars låser sig sidan när ett glas läggs till)."""
import os
from playwright.sync_api import sync_playwright

B = "http://localhost:8765/"
SRC = open("tests/out/site.src.js", encoding="utf8").read()
MARK = "/* En form som saknar silhuett"
assert SRC.count(MARK) == 1, "raden efter P har ändrats, uppdatera testet"
SLUT = SRC.replace(MARK, "P.forEach(p=>{if(p.id==='bourgogne'||p.id==='humle')p.avail=false});\n" + MARK, 1)
GL = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"]
errs = []


def check(ok, msg):
    if not ok:
        raise AssertionError(msg)


def num(s):
    return int("".join(c for c in s if c.isdigit()) or 0)


with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None, args=GL)
    c = b.new_context(viewport={"width": 1280, "height": 860}, reduced_motion="reduce", service_workers="block")
    c.add_init_script("localStorage.setItem('skal-consent','no')")
    c.route("**/assets/site.js*", lambda r: r.fulfill(status=200, content_type="application/javascript", body=SLUT))
    pg = c.new_page()
    pg.on("pageerror", lambda e: errs.append(str(e)))

    # Studion: det slutsålda vinglaset räknas inte, och det sägs
    pg.goto(B + "dukning/", wait_until="load")
    check("Kupa Bourgogne är slut just nu" in pg.inner_text("#tDetail").replace("\u2060", ""), pg.inner_text("#tDetail"))
    summa = num(pg.inner_text("#tTotal"))
    pg.click("#tAdd")
    pg.wait_for_timeout(300)
    check("utom Kupa Bourgogne" in pg.inner_text("#toast").replace("\u2060", ""), pg.inner_text("#toast"))
    pg.evaluate("document.querySelector('#cartBtn')?.click()")
    pg.wait_for_timeout(400)
    check(num(pg.inner_text("#total")) == summa, f"varukorgen {pg.inner_text('#total')} ska vara lika med dukningen {summa}")
    pg.keyboard.press("Escape")

    # Beskriv middagen: rätt antal gäster
    for q, n in (("Middag, 8 vänner och rött vin", "8"), ("Vi blir 8 på lördag, rött vin", "8"), ("tre gäster och sex rätter med vin", "3"), ("middag för fyra med kött", "4")):
        pg.fill("#menuIn", q)
        pg.click("#menuGo")
        pg.wait_for_timeout(250)
        check(pg.inner_text("#gNum") == n, f"{q}: {pg.inner_text('#gNum')} gäster, ska vara {n}")

    # Glasguiden: öl är slut, setet räknar bara vinglaset
    pg.goto(B + "glasguiden/", wait_until="load")
    pg.click("[data-fa=vitt]")
    pg.click("[data-fa=ol]")
    pg.click("#fNext")
    for _ in range(8):
        if pg.locator("#fAll").count():
            break
        (pg.locator("#fSkip") if pg.locator("#fSkip").count() else pg.locator("[data-fa]").first).click()
        pg.wait_for_timeout(80)
    check("räknas inte med" in pg.inner_text("#fq"), "Glasguiden säger inte att ölglaset är slut")
    pg.click("#fAll")
    pg.wait_for_timeout(200)
    check("utom Humle" in pg.inner_text("#toast").replace("\u2060", ""), pg.inner_text("#toast"))
    c.close()

    # 3D-bordet med rörelse: högst ett varv per bild när glas läggs till
    c = b.new_context(viewport={"width": 700, "height": 500}, service_workers="block")
    if os.environ.get("BORD"):
        c.route("**/assets/bord3d.js*", lambda r: r.fulfill(status=200, content_type="application/javascript", body=open(os.environ["BORD"], encoding="utf8").read()))
    c.add_init_script("""localStorage.setItem('skal-consent','no');window.__t3test=null;window.__m=0;let n=0;const q=requestAnimationFrame.bind(window);
      window.requestAnimationFrame=f=>{if(/\\.until/.test(f.toString()))n++;return q(f)};q(function r(){window.__m=Math.max(window.__m,n);n=0;q(r)})""")
    pg = c.new_page()
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(B + "dukning/?3d", wait_until="load")
    pg.wait_for_function("window.__t3test", timeout=40000)
    pg.evaluate("document.querySelector('#scene').scrollIntoView()")
    pg.wait_for_timeout(1500)
    pg.evaluate("document.querySelector('[data-tr=ol]').click()")
    pg.wait_for_timeout(2500)
    m = pg.evaluate("window.__m")
    check(1 <= m <= 2, f"3D-bordet beställde {m} varv i samma bild")
    b.close()

check(not errs, errs)
print("slut: OK")
