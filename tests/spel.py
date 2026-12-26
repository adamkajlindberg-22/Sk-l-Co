"""Version 25: spelet Gissa glaset, recensioner bara efter köp, diskmaskin i tre lägen,
ämnen i Journalen, hopfällda set på mobil, bokstäverna i Varumärken och märkta löften."""
import os
from playwright.sync_api import sync_playwright

B = "http://localhost:8765/"
errs = []


def check(ok, msg):
    if not ok:
        raise AssertionError(msg)


with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None)
    for name, opts in [("dator", {"viewport": {"width": 1366, "height": 900}}),
                       ("mobil", {"viewport": {"width": 390, "height": 844}, "is_mobile": True, "has_touch": True})]:
        c = b.new_context(service_workers="block", **opts)
        c.add_init_script("localStorage.setItem('skal-consent','no');try{sessionStorage.setItem('skal-nudge','1')}catch(e){}")
        pg = c.new_page()
        pg.on("pageerror", lambda e, n=name: errs.append(n + ": " + str(e)))
        mobile = name == "mobil"

        # Gissa glaset: fem frågor, tre glas med olika form, rätt glas är gjort för drycken
        pg.goto(B + "hitta/", wait_until="networkidle"); pg.wait_for_timeout(500)
        pg.click("[data-view=hitta] [data-game]"); pg.wait_for_timeout(400)
        check(pg.evaluate("document.querySelector('#modal').dataset.kind") == "game", f"{name}: spelet öppnades inte")
        check(pg.evaluate("document.activeElement.closest('#modal')!==null"), f"{name}: fokus ska ligga i spelet")
        right = 0
        for k in range(5):
            check(pg.locator(".game-opt").count() == 3, f"{name}: tre glas per fråga")
            check(pg.locator(".game-show").count() or "Glas 1" in pg.inner_text(".game-opts"), f"{name}: namnen ska vara dolda innan man svarar")
            pick = k % 3
            pg.click(f"[data-gpick='{pick}']"); pg.wait_for_timeout(200)
            check(pg.locator(".game-opt.right").count() == 1 and pg.locator(".game-opt[disabled]").count() == 3, f"{name}: rätt svar ska visas efter valet")
            if pg.locator(f".game-opt.right[data-gpick='{pick}']").count():
                right += 1
            check(pg.is_visible(".game-res") and pg.evaluate("document.activeElement.id") == "gNext", f"{name}: skälet och Nästa ska visas")
            pg.click("#gNext"); pg.wait_for_timeout(200)
        end = pg.inner_text("#game")
        check(f"{right} av 5 rätt." in end, f"{name}: poängen stämmer inte, väntade {right}: {end[:80]}")
        check(pg.locator(".game-row").count() == 5, f"{name}: sammanfattningen ska visa fem glas")
        pg.click("#game [data-game]"); pg.wait_for_timeout(300)
        check("1 av 5" in pg.text_content(".game-top"), f"{name}: Spela igen ska börja om")
        pg.keyboard.press("Escape"); pg.wait_for_timeout(300)

        # Frågan och skälet hör ihop: ett teglas är aldrig svaret på vilket glas som är gjort för kaffe
        if not mobile:
            par = pg.evaluate('''async()=>{const v=()=>new Promise(r=>setTimeout(r,15)),U=[];document.querySelector("[data-view=hitta] [data-game]").click();await v();
              for(let i=0;i<150;i++){const g=document.querySelector("#game"),n=g.querySelector("#gNext");if(!g.querySelector("[data-gpick]")){g.querySelector("[data-game]").click();await v();continue}
                const f=g.querySelector("h2,h3").textContent;g.querySelector("[data-gpick]").click();await v();U.push([f,g.querySelector(".game-res").textContent]);g.querySelector("#gNext").click();await v()}return U}''')
            ratt = {"kaffe": ("Glöd Kaffekopp", "Svävar Espressoglas"), "te": ("Ånga Teglas",), "vatten": ("Bölja Tumbler",), "bubbel": ("Pärla Champagneflöjt", "Sval Coupe"), "vitt vin": ("Kupa Vitvin",)}
            sedda = set()
            for f, r in par:
                for d, L in ratt.items():
                    if f == f"Vilket glas är gjort för {d}?":
                        sedda.add(d); check(any(n in r for n in L), f"spelet: {f} fick {r[:80]}")
            check(len(sedda) >= 4, f"spelet: för få frågor provade, {sedda}")
            pg.keyboard.press("Escape"); pg.wait_for_timeout(300)

        # Recensioner: inget formulär före köp, inga poäng när poängen är gömda
        pg.goto(B + "glas/nora/", wait_until="networkidle"); pg.wait_for_timeout(800)
        txt = pg.inner_text("#modal")
        check(pg.locator("#revForm").count() == 0 and "när du har köpt glaset här" in txt, f"{name}: omdöme ska bara gå att skriva efter köp")
        check("skålpoäng" not in txt, f"{name}: produktsidan ska inte nämna skålpoäng")
        # Diskmaskin: Nora är märkt handdisk, inte gissad
        check("Nej, handdisk" in txt, f"{name}: Nora ska visa handdisk")
        pg.keyboard.press("Escape"); pg.wait_for_timeout(300)

        if not mobile:
            # Kassan: lagens 14 dagar, och 60 dagar märkt som exempel
            pg.goto(B + "glas/bourgogne/", wait_until="networkidle"); pg.wait_for_timeout(800)
            pg.click("#pAdd"); pg.wait_for_timeout(500); pg.click("#checkout"); pg.wait_for_timeout(500)
            co = pg.inner_text("#modal")
            check("14 dagars ångerrätt enligt lag" in co and "exempel i visningsversionen" in co, f"kassan ska märka öppet köp som exempel: {co[-300:]}")
            pg.fill("#coName", "Test Person"); pg.fill("#coMail", "test@example.com"); pg.click("#coForm .btn-primary"); pg.wait_for_timeout(700)
            pg.goto(B + "glas/bourgogne/", wait_until="networkidle"); pg.wait_for_timeout(800)
            check(pg.locator("#revForm").count() == 1, "efter köp ska omdömet gå att skriva")
            check("skålpoäng" not in pg.inner_text("#revForm"), "recensionsknappen ska inte lova poäng")
            pg.keyboard.press("Escape"); pg.wait_for_timeout(300)

        # Löftena på startsidan är märkta
        pg.goto(B, wait_until="networkidle"); pg.wait_for_timeout(400)
        check(pg.locator(".trust .trust-ex").count() == 1, f"{name}: trygghetsraden ska märka löftena som exempel")

        # Journalen: ämnen filtrerar listan
        pg.goto(B + "journal/", wait_until="networkidle"); pg.wait_for_timeout(500)
        total = pg.locator("#journalGrid .art").count()
        pg.click("[data-jt=bar]"); pg.wait_for_timeout(200)
        n = pg.locator("#journalGrid .art").count()
        check(0 < n < total and pg.get_attribute("[data-jt=bar]", "aria-pressed") == "true", f"{name}: ämnesfiltret, {n} av {total}")
        check(pg.evaluate("document.activeElement.dataset.jt") == "bar", f"{name}: fokus ska ligga kvar på ämnet")
        pg.click("[data-jt=alla]"); pg.wait_for_timeout(200)
        check(pg.locator("#journalGrid .art").count() == total, f"{name}: Alla ska visa alla guider")

        # Färdiga set: listan är hopfälld på mobil och öppen på dator, och ligger kvar när gästerna ändras
        pg.goto(B + "set/", wait_until="networkidle"); pg.wait_for_timeout(500)
        opened = pg.evaluate("[...document.querySelectorAll('#setList .setc-d')].map(d=>d.open)")
        check(all(not o for o in opened) if mobile else all(opened), f"{name}: set öppna {opened}")
        pg.locator("#setList .setc-d > summary").first.click(); pg.wait_for_timeout(150)
        first = pg.evaluate("document.querySelector('#setList .setc-d').open")
        pg.locator("#setList [data-sg$='~1']").first.click(); pg.wait_for_timeout(200)
        check(pg.evaluate("document.querySelector('#setList .setc-d').open") == first, f"{name}: setet ska inte fällas när gästerna ändras")

        # Varumärken: på mobil bara bokstäver som finns, i en rad
        pg.goto(B + "varumarken/", wait_until="networkidle"); pg.wait_for_timeout(500)
        if mobile:
            check(pg.evaluate("[...document.querySelectorAll('#brandIdx span')].every(s=>!s.offsetParent)"), "tomma bokstäver ska vara dolda på mobil")
            check(pg.evaluate("document.querySelector('#brandIdx').offsetHeight") < 70, "bokstäverna ska ligga i en rad på mobil")
        check(not pg.evaluate("document.documentElement.scrollWidth>innerWidth"), f"{name}: Varumärken scrollar i sidled")
        c.close()
    b.close()

check(not errs, errs)
print("spel ok")
