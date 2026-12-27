"""Genomgången i version 13: tom varukorg, frakt i kassan, glasen i skala i läsbar storlek och bordet som följer med i Dukningsstudion."""
import os
from playwright.sync_api import sync_playwright

B = "http://localhost:8765/"
errs = []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None)
    for name, opts in [("dator", {"viewport": {"width": 1280, "height": 900}}), ("mobil", {**p.devices["iPhone 13"]})]:
        ctx = b.new_context(**opts)
        ctx.add_init_script("localStorage.setItem('skal-consent','no');if(!sessionStorage.getItem('t')){localStorage.removeItem('skal-cart');sessionStorage.setItem('t','1')}")
        pg = ctx.new_page()
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.route("**/*", lambda r: r.abort() if any(h in r.request.url for h in ("jsdelivr", "gstatic", "googletagmanager")) else r.continue_())

        # Tom varukorg: hälsning med vägar vidare, ingen kassa och ingen fraktrad
        pg.goto(B + "handla/", wait_until="networkidle")
        pg.evaluate("document.querySelector('#cartBtn').click()"); pg.wait_for_timeout(500)
        assert pg.is_visible(".cart-empty") and not pg.is_visible("#checkout") and not pg.is_visible("#ship"), name
        pg.click(".cart-empty a[href='glasguiden/']"); pg.wait_for_timeout(600)
        assert pg.url.endswith("/glasguiden/") and "open" not in pg.get_attribute("#drawer", "class"), pg.url

        # Kassan: frakten räknas in i summan och följer valet. Över 799 kr är ombud fritt
        pg.goto(B + "glas/bourgogne/", wait_until="networkidle")
        pg.evaluate("document.querySelector('#pAdd').click()"); pg.wait_for_timeout(300)
        pg.keyboard.press("Escape"); pg.wait_for_timeout(400)
        pg.evaluate("document.querySelector('#cartBtn').click()"); pg.wait_for_timeout(400)
        assert pg.is_visible("#checkout") and not pg.is_visible(".cart-empty")
        pg.click("#checkout"); pg.wait_for_timeout(400)
        num = lambda s: int("".join(c for c in pg.inner_text(s) if c.isdigit()) or 0)
        assert num("#coShip") == 49 and num("#coTotal") == 699 + 49, (pg.inner_text("#coShip"), pg.inner_text("#coTotal"))
        pg.check("#coForm input[value=hem]")
        assert num("#coShip") == 89 and num("#coTotal") == 699 + 89
        pg.fill("#coName", "Test Person"); pg.fill("#coMail", "test@example.com")
        pg.fill("#coStreet", "Exempelgatan 1"); pg.fill("#coZip", "111 22"); pg.fill("#coCity", "Stockholm")
        pg.click("#coForm button.btn-primary"); pg.wait_for_timeout(300)
        order = pg.evaluate("JSON.parse(localStorage.getItem('skal-glasskap-v1')).orders[0]")
        assert order["total"] == 788 and order["ship"] == 89, order
        pg.keyboard.press("Escape"); pg.wait_for_timeout(800)  # Escape backar i historiken, låt det bli klart

        # Produktsidan: valen finns kvar som knappar, och ett glas man har blir markerat
        pg.goto(B + "glas/coupe/", wait_until="networkidle")
        assert pg.locator(".pdp-tools .pt").count() == 5  # Provlådan är pausad (TRIAL_ON), Drinkar till glaset kom i version 63
        pg.evaluate("document.querySelector('#pOwn').click()")
        assert pg.get_attribute("#pOwn", "aria-pressed") == "true"

        # Jämför: glasen i skala (förr Glasväggen). Namnen är minst 10 px, och skalan säger till när den rullar i sidled
        pg.goto(B + "handla/", wait_until="networkidle"); pg.wait_for_timeout(500)
        for i in ["bourgogne", "perla", "whisky", "karaff"]:
            pg.evaluate("id=>{const c=document.querySelector(`[data-view=handla] [data-cmp='${id}']`);c.checked=true;c.dispatchEvent(new Event('change',{bubbles:true}))}", i)
        pg.click("#cmpGo"); pg.wait_for_timeout(500)
        w = pg.evaluate("""(()=>{const w=document.querySelector('#cmpWall'),t=[...w.querySelectorAll('text tspan')].find(x=>x.textContent.includes('Kupa'));
          return {fs:t.getBoundingClientRect().height,more:w.scrollWidth>w.clientWidth+4,hint:!document.querySelector('#cmpMore').hidden,cls:w.className}})()""")
        assert w["fs"] >= 10, w
        assert w["more"] == w["hint"] and ("more-r" in w["cls"]) == w["more"], w
        pg.keyboard.press("Escape"); pg.wait_for_timeout(300)

        # Dukningsstudion: bordet syns kvar när man rullar ner bland valen
        pg.goto(B + "dukning/", wait_until="networkidle"); pg.wait_for_timeout(500)
        pg.evaluate("document.querySelector('#gPlus').scrollIntoView({block:'center'})"); pg.wait_for_timeout(500)
        r = pg.evaluate("(()=>{const r=document.querySelector('#scene').getBoundingClientRect();return [r.top,r.bottom,innerHeight]})()")
        assert -8 <= r[0] < r[2] * .5 and r[1] > 0, (name, r)  # scenen kan ha några pixlar kvar av sin intoning
        assert pg.is_visible("#tAdd") or name == "mobil"
        print("genomgång ok", name)
        ctx.close()
    assert not errs, errs
    b.close()
