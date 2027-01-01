"""Mobilen som kunden håller den: sidfoten hopfälld, varumärkena tätt, raderna i Journalen, glaset till drinken i hel bild,
ingressen före knappen, och årtalet på datum som inte är i år. Kräver npm run dev."""
import os
from playwright.sync_api import sync_playwright
B = os.environ.get("URL", "http://localhost:8765/")
fel = []


def ok(v, t):
    if not v: fel.append(t); print("FEL:", t, flush=True)


with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None)

    def ny(w=390, h=844, lang="sv", mer=""):
        c = b.new_context(viewport={"width": w, "height": h}, is_mobile=w < 800, has_touch=w < 800, reduced_motion="reduce", service_workers="block")
        c.add_init_script(f"localStorage.setItem('skal-consent','no');localStorage.setItem('skal-lang','{lang}');sessionStorage.setItem('skal-nudge','1');{mer}")
        c.route("**/*.mp4*", lambda r: r.abort()); g = c.new_page(); g.on("pageerror", lambda e: ok(False, f"Skriptfel: {e}")); return g

    # 1. Sidfoten: kort på mobil, öppnas med ett tryck, vanlig lista på dator
    for lang in ("sv", "en"):
        g = ny(lang=lang); g.goto(B + "skal/"); g.wait_for_timeout(700)
        hojd = lambda: g.evaluate("document.querySelector('body>footer').getBoundingClientRect().height")
        h0 = hojd(); ok(h0 < 1080, f"Sidfoten är {h0:.0f} px på mobil ({lang})")
        kn = g.locator(".foot-h button"); ok(kn.count() == 3, "Tre rubriker i sidfoten ska gå att öppna")
        ok(kn.nth(0).get_attribute("aria-expanded") == "false" and not g.locator('body>footer a[href="handla/vinglas/"]').is_visible(), "Länkarna ska vara hopfällda")
        ok(min(x["height"] for x in [kn.nth(i).bounding_box() for i in range(3)]) >= 44, "Rubrikerna i sidfoten är för låga att trycka på")
        kn.nth(1).scroll_into_view_if_needed(); kn.nth(1).tap(); g.wait_for_timeout(120)
        ok(kn.nth(1).get_attribute("aria-expanded") == "true" and g.locator('body>footer a[href="dukning/"]').is_visible(), "Rubriken öppnar inte sina länkar")
        ok(g.evaluate("document.getElementById(document.querySelectorAll('.foot-h button')[1].getAttribute('aria-controls')).contains(document.querySelector('body>footer a[href=\"dukning/\"]'))"), "aria-controls pekar fel")
        g.locator('body>footer a[href="dukning/"]').tap(); g.wait_for_timeout(400); ok(g.url.rstrip("/").endswith("dukning"), "Länken i sidfoten leder fel")
        ok(g.locator("body>footer [data-anger]").is_visible(), "Ångra avtalet ska alltid synas i sidfoten")
        if lang == "en": ok("Shop" in kn.nth(0).text_content() or "SHOP" in kn.nth(0).text_content(), f"Rubriken är inte på engelska: {kn.nth(0).text_content()}")
        g.close()
    g = ny(1366, 650); g.goto(B + "om/"); g.wait_for_timeout(600)
    ok(g.locator(".foot-h button").count() == 0 and g.locator('body>footer a[href="handla/vinglas/"]').is_visible(), "Sidfoten på dator ska visa alla länkar")
    g.set_viewport_size({"width": 500, "height": 800}); g.wait_for_timeout(200); ok(g.locator(".foot-h button").count() == 3, "Sidfoten fälls inte ihop när fönstret blir smalt")
    g.set_viewport_size({"width": 1366, "height": 650}); g.wait_for_timeout(200)
    ok(g.locator(".foot-h button").count() == 0 and g.locator('body>footer a[href="handla/vinglas/"]').is_visible() and g.inner_text(".foot-h >> nth=0").upper() == "HANDLA", "Sidfoten kommer inte tillbaka på dator")
    g.close()

    # 2. Varumärken: knappen till höger om namnet, inte på en egen rad
    g = ny(); g.goto(B + "varumarken/"); g.wait_for_selector(".bcard")
    fel_rad = g.evaluate("[...document.querySelectorAll('.bcard')].filter(c=>{const t=c.firstElementChild.getBoundingClientRect(),k=c.querySelector('button').getBoundingClientRect();return k.top>=t.bottom-4||k.left<t.right-1}).map(c=>c.querySelector('b').textContent)")
    ok(not fel_rad, f"Bevaka ligger inte bredvid namnet: {fel_rad[:4]}")
    H = g.evaluate("document.querySelector('#brandList').getBoundingClientRect().height"); ok(H < 4200, f"Varumärken är {H:.0f} px")
    g.close()

    # 3. Journalen: raden är länken. Läs guiden finns kvar för skärmläsare men tar ingen plats
    g = ny(); g.goto(B + "journal/"); g.wait_for_selector("#journalGrid .art")
    r = g.evaluate("(()=>{const a=document.querySelector('#journalGrid .art'),m=a.querySelector('.more');return[a.getBoundingClientRect().height,m.getBoundingClientRect().height,m.textContent]})()")
    ok(r[0] < 190 and r[1] <= 1.5 and "Läs guiden" in r[2], f"Raderna i Journalen: {r}")
    g.close()

    # 4. Glaset till drinken i 4:5, inte avklippt
    for w in (390, 1366):
        g = ny(w, 800); g.goto(B + "drinkar/negroni/"); g.wait_for_selector(".dr-p img"); r = g.locator(".dr-p img").bounding_box()
        ok(abs(r["width"] / r["height"] - .8) < .02 and r["width"] >= 90, f"Bilden av glaset till drinken är {r['width']:.0f} x {r['height']:.0f} ({w})"); g.close()

    # 5. Ångerblanketten har samma plustecken som allt annat, inte webbläsarens triangel
    g = ny(); g.goto(B + "villkor/"); s = g.locator(".blankett summary")
    ok(s.evaluate("e=>getComputedStyle(e).display") == "flex" and "+" in s.evaluate("e=>getComputedStyle(e,'::after').content"), "Ångerblanketten har webbläsarens triangel")
    s.scroll_into_view_if_needed(); s.tap(); ok("frånträder" in g.inner_text(".blankett"), "Ångerblanketten öppnas inte"); g.close()

    # 6. För dig: rubrik, text och sedan knappen. Den som har en stil får sina glas direkt
    g = ny(); g.goto(B); g.wait_for_timeout(700)
    y = g.evaluate("['#forDigTitle','#forDigLead','#forDigCta','#forDigBody .card'].map(q=>document.querySelector(q).getBoundingClientRect().top)"); ok(y == sorted(y), f"Ordningen i För dig: {y}"); g.close()

    # 7. Datum: årtalet står med när det inte är i år, annars ser ett köp i december ut att ligga i framtiden
    for lang, nu, da in (("sv", "2 jan", "28 dec 2026"), ("en", "2 Jan", "28 Dec 2026")):
        g = ny(lang=lang, mer="""localStorage.setItem('skal-glasskap-v1',JSON.stringify({orders:[
          {id:'SK000002',ts:Date.UTC(2027,0,2,11),lines:[{id:'bourgogne',q:1,n:'Kupa Bourgogne',kr:699,pk:2}],total:748,ship:49,del:'ombud',pay:'kort'},
          {id:'SK000001',ts:Date.UTC(2026,11,28,11),lines:[{id:'bourgogne',q:1,n:'Kupa Bourgogne',kr:699,pk:2}],total:748,ship:49,del:'ombud',pay:'kort'}]}))""")
        g.clock.set_fixed_time("2027-01-03T12:00:00Z"); g.goto(B + "glasskap/"); g.wait_for_timeout(700)
        g.evaluate("document.querySelector('body>footer [data-anger]').click()"); g.wait_for_selector("#aOrder"); v = [x.replace(".", "") for x in g.locator("#aOrder option").all_text_contents()]
        ok(f"SK000002, {nu}," in v[0], f"Datum i år ska stå utan årtal: {v[0]}"); ok(f"SK000001, {da}," in v[1], f"Köp förra året ska ha årtal: {v[1]}")
        g.close()
    b.close()
print("\n".join(fel) if fel else "OK: sidfoten, varumärkena, Journalen, glaset till drinken, blanketten, För dig och årtalen")
raise SystemExit(bool(fel))
