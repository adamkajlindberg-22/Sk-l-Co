"""Version 22: varukorgen öppnas ovanpå produkten efter köp, Mer med glaset på produktsidan,
snabbmenyn på mobil (Start, Handla, Hitta, Glasskåp, Varukorg), kortare startsida och dov sommelierknapp."""
import os
from playwright.sync_api import sync_playwright

B = "http://localhost:8765/"
errs = []


def check(ok, msg):
    if not ok:
        raise AssertionError(msg)


def state(pg):
    return pg.evaluate("({d:document.querySelector('#drawer').classList.contains('open'),m:document.querySelector('#modal').classList.contains('open'),k:document.querySelector('#modal').dataset.kind||'',p:location.pathname})")


with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None)
    for name, opts in [("dator", {"viewport": {"width": 1366, "height": 900}}),
                       ("mobil", {"viewport": {"width": 390, "height": 844}, "is_mobile": True, "has_touch": True})]:
        c = b.new_context(service_workers="block", **opts)
        c.add_init_script("localStorage.setItem('skal-consent','no');try{sessionStorage.setItem('skal-nudge','1')}catch(e){}")
        pg = c.new_page()
        pg.on("pageerror", lambda e, n=name: errs.append(n + ": " + str(e)))
        mobile = name == "mobil"

        # Startsidan: de bortplockade avsnitten är borta, de tre vägarna leder rätt
        pg.goto(B, wait_until="networkidle"); pg.wait_for_timeout(500)
        for sel in ["#today", "#tools", "#treGrid", "#faqHome", "#newsMail"]:
            check(pg.locator(sel).count() == 0, f"{name}: {sel} ska inte finnas på startsidan")
        hrefs = pg.eval_on_selector_all("#hemHitta .path a", "L=>L.map(a=>a.getAttribute('href'))")
        check(hrefs == ["glasguiden/", "set/", "present/"], hrefs)
        check(pg.locator("[data-view=hem] > section, [data-view=hem] > div").count() <= 14, f"{name}: startsidan har fått fler avsnitt")
        check(pg.locator("footer [data-news]").count() == 1, f"{name}: nyhetsbrevet ska finnas kvar i sidfoten")

        # Produktsidan: köp, spara och tillval syns. Resten ligger under Mer med glaset
        pg.goto(B + "handla/", wait_until="networkidle"); pg.wait_for_timeout(500)
        pg.locator("[data-view=handla] .card .ph").first.click(); pg.wait_for_timeout(900)
        check(state(pg)["k"] == "product", f"{name}: produktsidan öppnades inte")
        check(not pg.evaluate("document.querySelector('.pdp-more').open"), f"{name}: Mer med glaset ska vara stängd från början")
        check(not pg.is_visible("#pTable") and not pg.is_visible("#pList"), f"{name}: verktygen ska ligga under Mer med glaset")
        check(pg.is_visible("#pAdd") and pg.is_visible("#modal [data-fav]"), f"{name}: köp och spara ska synas")
        pg.click(".pdp-more > summary"); pg.wait_for_timeout(300)
        check(pg.is_visible("#pTable") and pg.is_visible("#pList") and pg.is_visible("#modal .pdp-more [data-cmp]"), f"{name}: Mer med glaset öppnades inte")
        pg.click(".pdp-more > summary"); pg.wait_for_timeout(200)

        # Köp: varukorgen öppnas ovanpå produkten och går att nå med riktiga klick
        prod = pg.evaluate("location.pathname")
        pg.click("#pAdd"); pg.wait_for_timeout(600)
        s = state(pg)
        check(s["d"] and s["m"] and s["p"] == prod, f"{name}: varukorgen ska ligga ovanpå produkten, {s}")
        check(pg.evaluate("+document.querySelector('#badge').textContent") == 1, f"{name}: märket på varukorgen")
        pg.keyboard.press("Escape"); pg.wait_for_timeout(400)
        s = state(pg)
        check(not s["d"] and s["m"], f"{name}: Escape ska stänga varukorgen först, {s}")
        pg.click("#pAdd"); pg.wait_for_timeout(600)
        pg.click("#checkout"); pg.wait_for_timeout(600)
        s = state(pg)
        check(s["k"] == "co" and not s["d"] and "/glas/" not in s["p"], f"{name}: kassan ska öppnas och adressen lämna produkten, {s}")
        pg.keyboard.press("Escape"); pg.wait_for_timeout(400)
        check(not state(pg)["m"], f"{name}: kassan stängdes inte")

        if mobile:
            # Snabbmenyn: Start, Handla, Hitta, Glasskåp och Varukorg med antal
            pg.goto(B + "handla/", wait_until="networkidle"); pg.wait_for_timeout(700)
            labels = pg.eval_on_selector_all("#dock > *", "L=>L.map(e=>e.querySelector('span').textContent)")
            check(labels == ["Start", "Handla", "Hitta", "Glasskåp", "Varukorg"], labels)
            check(pg.inner_text("#dockN") == pg.inner_text("#badge") and pg.is_visible("#dockN"), "antalet i snabbmenyn")
            pg.click("#dockCart"); pg.wait_for_timeout(500)
            check(state(pg)["d"], "Varukorg i snabbmenyn ska öppna varukorgen")
            pg.keyboard.press("Escape"); pg.wait_for_timeout(300)
            pg.click("#dock a[href='hitta/']"); pg.wait_for_timeout(700)
            check(pg.url.endswith("/hitta/"), pg.url)
            pg.goto(B + "glasguiden/", wait_until="networkidle"); pg.wait_for_timeout(600)
            cur = pg.eval_on_selector_all("#dock [aria-current]", "L=>L.map(e=>e.querySelector('span').textContent)")
            check(cur == ["Hitta"], f"verktygssidor ska markera Hitta, {cur}")
            # Sommelierknappen täcker inget på mobil. Den nås från menyn
            check(not pg.is_visible("#concBtn"), "sommelierknappen ska vara gömd på mobil")
            pg.click("#menuBtn"); pg.wait_for_timeout(500)
            pg.locator("#mmenu [data-ask]").scroll_into_view_if_needed()
            pg.click("#mmenu [data-ask]"); pg.wait_for_timeout(600)
            check(pg.evaluate("document.querySelector('#conc').classList.contains('open')&&!document.querySelector('#mmenu').classList.contains('open')"), "sommelieren ska öppnas från menyn och menyn stängas")
        else:
            # Sommelierknappen är dov: vinrött är köpknappens färg
            pg.goto(B + "handla/", wait_until="networkidle"); pg.wait_for_timeout(600)
            bg, vin = pg.evaluate("[getComputedStyle(document.querySelector('#concBtn')).backgroundColor,getComputedStyle(document.querySelector('.btn-primary')).backgroundColor]")
            check(pg.is_visible("#concBtn") and bg != vin, f"sommelierknappen ska inte ha köpknappens färg, {bg}")
            pg.click("#concBtn"); pg.wait_for_timeout(500)
            check(pg.evaluate("document.querySelector('#conc').classList.contains('open')"), "sommelieren öppnades inte")
        c.close()
    b.close()

check(not errs, errs)
print("kop ok")
