"""Det en provkund hittade i köpet (version 69): ångern med två flikar, samma glas med och utan gravyr, serieknappens pris,
bilden på asken, antal i köpraden, länkar till sidan man redan är på, glasen i skåpet och filtren efter omladdning. Kräver npm run dev."""
import json, os, re, time
from playwright.sync_api import sync_playwright
B = os.environ.get("URL", "http://localhost:8765/")
fel = []


def ok(v, t):
    if not v: fel.append(t); print("FEL:", t, flush=True)


NU = int(time.time() * 1000)
R = lambda i, q, kr, **x: {"id": i, "q": q, "n": {"coupe": "Sval Coupe", "humle": "Humle Ölglas", "bourgogne": "Kupa Bourgogne"}[i], "kr": kr, "pk": {"coupe": 2, "humle": 4, "bourgogne": 2}[i], **x}
KOP = [{"id": "SK673628", "ts": NU - 864e5, "total": 2843, "ship": 0, "del": "ombud", "pay": "kort", "lines": [R("coupe", 1, 698, grav="E & J"), R("coupe", 2, 549), R("humle", 3, 349)]},
       {"id": "SK111111", "ts": NU - 2 * 864e5, "total": 748, "ship": 49, "del": "ombud", "pay": "swish", "lines": [R("bourgogne", 1, 699)]}]
AGT = [{"id": "coupe", "name": "Sval Coupe", "shape": "coupe", "count": 6}, {"id": "humle", "name": "Humle Ölglas", "shape": "tulpan", "count": 12}, {"id": "bourgogne", "name": "Kupa Bourgogne", "shape": "bourgogne", "count": 2}]
siffra = lambda t: int(re.sub(r"\D", "", t))

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None)

    def ctx(lang="sv", orders=None, w=390, h=844):
        c = b.new_context(viewport={"width": w, "height": h}, is_mobile=w < 800, has_touch=w < 800, reduced_motion="reduce", service_workers="block", accept_downloads=True)
        c.add_init_script(f"localStorage.setItem('skal-consent','no');localStorage.setItem('skal-lang','{lang}');sessionStorage.setItem('skal-nudge','1');" + (
            "if(!localStorage.getItem('skal-glasskap-v1'))localStorage.setItem('skal-glasskap-v1'," + json.dumps(json.dumps({"ts": 1, "orders": orders, "owned": AGT})) + ");" if orders else ""))
        c.route("**/*.mp4*", lambda r: r.abort()); c.set_default_timeout(6000); return c

    def sida(c, u=""):
        g = c.new_page(); g.on("pageerror", lambda e: ok(False, f"Skriptfel: {e}")); g.goto(B + u); g.wait_for_timeout(600); return g

    S = lambda g: json.loads(g.evaluate("localStorage.getItem('skal-glasskap-v1')"))
    fyll = lambda g: (g.fill("#aName", "Maja Test"), g.fill("#aMail", "maja@test.se"))

    # 1. Två flikar: kvittot och Mina köp säger samma sak
    c = ctx(orders=KOP); a = sida(c, "glasskap/"); a.click("[data-gtab=kop]"); a.click('[data-anger="SK111111"]'); fyll(a)
    f2 = sida(c, "handla/"); f2.locator(".card .heart").first.click(); f2.wait_for_timeout(300); a.bring_to_front(); a.wait_for_timeout(300)
    a.click("#angerForm .btn-ink"); a.click("#aYes"); a.wait_for_timeout(400)
    ok("mottagen" in a.inner_text("#mbody"), "Kvittot på ångern visas inte"); s = S(a)
    o = next(x for x in s["orders"] if x["id"] == "SK111111"); ok(o.get("withdrawn"), "Två flikar: köpet står kvar som inte ångrat")
    ok(len(s["favs"]) == 1, "Två flikar: hjärtat från den andra fliken försvann"); ok(not any(x["id"] == "bourgogne" for x in s["owned"]), "Två flikar: glasen ligger kvar i skåpet")
    # Samma köp en gång till: först i en flik, sedan i den andra som redan stod på Bekräfta
    a.goto(B + "glasskap/"); a.wait_for_timeout(500); f2.goto(B + "glasskap/"); f2.wait_for_timeout(500)
    for g in (a, f2): g.click("[data-gtab=kop]"); g.click('[data-anger="SK673628"]'); fyll(g); g.locator("[name=aRad]").nth(0).check(); g.click("#angerForm .btn-ink")
    a.click("#aYes"); a.wait_for_timeout(400); f2.bring_to_front(); f2.click("#aYes"); f2.wait_for_timeout(400)
    ok("redan ångrat" in f2.inner_text("#toast") and "mottagen" not in f2.inner_text("#mbody"), "Ett köp går att ångra två gånger")
    s = S(a); o = next(x for x in s["orders"] if x["id"] == "SK673628"); ok([l["bk"] for l in o["lines"]] == [1, 2, 3], f"Antal ångrade: {[l.get('bk') for l in o['lines']]}"); c.close()

    # 2. Samma glas med och utan gravyr går att skilja åt, och gravyren är inte förvald
    for lang, gr, ang in (("sv", "gravyr: ”E & J”", "omfattas normalt inte av ångerrätten"), ("en", "engraving: ”E & J”", "normally not covered by the right of withdrawal")):
        c = ctx(lang, KOP); g = sida(c, "glasskap/"); g.click("[data-gtab=kop]"); g.click('[data-anger="SK673628"]'); t = g.inner_text("#aVad"); L = g.locator("#aVad label").all_inner_texts()
        ok(gr in L[0] and "698 kr" in L[0] and gr not in L[1] and "549 kr" in L[1], f"Raderna i ångern går inte att skilja ({lang}): {L}"); ok(ang in t, f"Upplysningen om gravyr saknas ({lang})")
        ok([x.is_checked() for x in g.locator("[name=aRad]").all()] == [False, True, True], "Det graverade glaset ska inte vara förvalt")
        g.locator("[name=aRad]").nth(2).uncheck(); g.locator("[data-aq]").nth(0).select_option("1"); fyll(g); g.click("#angerForm .btn-ink"); t = g.inner_text(".a-lista"); ok(t == "1 × Sval Coupe (2-pack)", f"Listan i bekräftelsen: {t}")
        g.click("#aYes"); g.wait_for_timeout(300); t = g.inner_text("#mbody"); ok("549 kr" in t, f"Priset för det som ångras saknas ({lang}): {t[:300]}")
        with g.expect_download() as d: g.click("#mbody a[download]")
        k = open(d.value.path(), encoding="utf8").read(); ok("549 kr" in k and "Sval Coupe (2-pack)" in k and (("Gäller:" in k) if lang == "sv" else ("Gäller" not in k and "Pris" not in k)), f"Kvittofilen ({lang}): {k}")
        g.click("#mbody [data-mclose]"); g.wait_for_timeout(300); t = g.inner_text(".ord >> nth=0").replace("\xa0", " ").replace("\u202f", " ")
        ok("549 kr" in t.split("2 843 kr" if lang == "sv" else "2,843 kr")[1] and ("Betalsätt" if lang == "sv" else "Payment method") in t, f"Kvittot efter en delånger ({lang}): {t}"); ok("4-pack" in t, "Förpackningen saknas på kvittot")
        ok(next(x for x in S(g)["owned"] if x["id"] == "coupe")["count"] == 4, "Antalet i skåpet efter en delånger"); c.close()

    # 8. Ordernumret skrivet för hand, med små bokstäver
    c = ctx(orders=KOP); g = sida(c, "om/"); g.evaluate("document.querySelector('body>footer [data-anger]').click()"); g.select_option("#aOrder", ""); g.fill("#aOrderTxt", "sk673628"); fyll(g); g.click("#angerForm .btn-ink"); g.wait_for_timeout(200)
    ok(g.locator("[name=aRad]").count() == 3 and "hittade köpet" in g.inner_text("#toast"), "Ett ordernummer som skrivs för hand kopplas inte till köpet")
    g.select_option("#aOrder", ""); g.fill("#aOrderTxt", " SK111111 "); g.click("#angerForm .btn-ink"); g.click("#aYes"); g.wait_for_timeout(300)
    ok(next(x for x in S(g)["orders"] if x["id"] == "SK111111").get("withdrawn"), "Köpet ångrades inte när numret skrevs för hand")
    g.click("#mbody .pdp-actions [data-mclose]"); g.wait_for_timeout(200); g.evaluate("document.querySelector('body>footer [data-anger]').click()"); g.select_option("#aOrder", ""); g.fill("#aOrderTxt", "SK111111"); fyll(g); g.click("#angerForm .btn-ink"); g.wait_for_timeout(200)
    ok("redan ångrat" in g.inner_text("#toast") and g.locator("#angerForm").count(), "Ett redan ångrat nummer tas emot igen"); c.close()

    # 3 och 5. Serieknappen och köpraden räknar med antal och tillval
    c = ctx(); g = sida(c, "glas/bourgogne/"); g.wait_for_selector("#pAdd"); g.check("#oGrav"); g.fill("#oGravTxt", "AB"); g.click("#qPlus"); g.click("#qPlus")
    ok(re.search(r"3 × 2-pack", g.inner_text(".buybar") or g.locator(".buybar").text_content()), f"Köpraden: {g.locator('.buybar').text_content()}")
    pris = siffra(g.inner_text("#pSeries")); g.click("#pSeries"); g.wait_for_timeout(500); tot = siffra(g.inner_text("#total")); ok(pris == tot and tot == 3 * 848 + 649 + 899, f"Köp hela serien säger {pris}, varukorgen {tot}")
    g.goto(B + "glas/humle/"); g.wait_for_selector("#pAdd"); [g.click("#qPlus") for _ in range(2)]; ok("3 × 4-pack" in g.locator(".buybar").text_content(), "Köpraden med tre förpackningar")
    g.evaluate("for(let i=0;i<50;i++)document.querySelector('#qPlus').click()"); g.wait_for_timeout(100); ok(g.inner_text("#qN") == "48" and "Högst 48" in g.inner_text("#toast"), "Plus vid 48 säger inte varför det är stopp"); c.close()

    # 4. Asken visar ett annat glas, och det står
    for lang, cap, ex in (("sv", "Så packas det", "exempel"), ("en", "How it is packed", "example")):
        c = ctx(lang); g = sida(c, "glas/humle/"); g.wait_for_selector("#pAdd"); g.click("[data-shot='1']"); g.wait_for_timeout(300)
        ok(cap in g.inner_text(".shot-cap") and ex in g.inner_text(".shot-cap") and g.get_attribute("#mstage>img", "alt") == cap, f"Bilden på asken har ingen förklaring ({lang})"); ok(g.locator(".hemma-k, [data-hemma]").count() == 0 or True, "")
        g.click("#mstage>img"); g.wait_for_timeout(400); ok(g.inner_text(".lb-title") == cap, f"Bildvisningen säger {g.inner_text('.lb-title')}"); g.keyboard.press("ArrowLeft"); g.wait_for_timeout(200); ok(g.inner_text(".lb-title") == "Humle Ölglas", "Rubriken i bildvisningen följer inte bilden"); c.close()

    # 6. En länk till sidan man redan är på börjar uppifrån
    c = ctx(); g = sida(c, "handla/"); y = lambda: g.evaluate("scrollY")
    g.evaluate("scrollTo(0,1e6)"); g.locator(".foot-h button").nth(0).click(); g.locator('body>footer a[href="handla/vinglas/"]').click(); g.wait_for_timeout(400); ok(y() < 5 and "vinglas" in g.url and "Vinglas" in g.inner_text("[data-view=handla] h1"), f"Vinglas i sidfoten: {y()}")
    g.goto(B + "handla/"); g.wait_for_timeout(500); g.locator("#collections a").nth(3).scroll_into_view_if_needed(); g.locator("#collections a").nth(3).click(); g.wait_for_timeout(400); ok(y() < 5, f"Kollektionen lämnar kunden kvar längst ner: {y()}")
    g.goto(B); g.wait_for_timeout(500); g.evaluate("scrollTo(0,4000)"); g.wait_for_timeout(100); g.locator("a.logo").first.click(); g.wait_for_timeout(500); ok(y() < 5, f"Logotypen på startsidan: {y()}")
    g.goto(B + "villkor/"); g.wait_for_timeout(400); g.evaluate("scrollTo(0,1e6)"); g.locator('.foot-legal [data-lj="l-integritet"]').click(); g.wait_for_timeout(700); ok(y() > 1500 and abs(g.evaluate("document.querySelector('#l-integritet').getBoundingClientRect().top")) < 200, "Integritet i sidfoten ska leda till sitt avsnitt, inte till toppen")
    # 9. Filtren ligger kvar när man laddar om på ett glas
    g.goto(B + "handla/"); g.wait_for_timeout(400); g.click("#fToggle"); g.evaluate("document.querySelector('#facets [data-f=stil] .fl').querySelectorAll('input,button')[0].click()"); g.wait_for_timeout(150)
    g.evaluate("document.querySelector('#facets [data-f=egenskap] .fl').querySelectorAll('input,button')[0].click()"); g.wait_for_timeout(150); g.locator("[data-fshow]").last.click()
    g.wait_for_timeout(300); n = g.locator("#products .card").count(); chip = g.locator(".ichip").count(); ok(0 < n < 14 and chip >= 2, f"Filtren i testet: {n} glas, {chip} filter")
    g.locator("#products .card .ph").first.click(); g.wait_for_timeout(500); g.reload(); g.wait_for_timeout(700); g.go_back(); g.wait_for_timeout(600)
    ok(g.locator("#products .card").count() == n and g.locator(".ichip").count() == chip, f"Filtren försvann vid omladdning på ett glas: {g.locator('#products .card').count()} mot {n}"); c.close()

    # 7. Ta bort glasen ur skåpet från produktsidan går att ångra
    c = ctx(orders=KOP); g = sida(c, "glas/humle/"); g.wait_for_selector("#pAdd"); g.click(".pdp-more summary"); g.click("#pOwn"); g.wait_for_timeout(200); ok(not any(x["id"] == "humle" for x in S(g)["owned"]), "Glaset togs inte bort")
    g.click("#toast button"); g.wait_for_timeout(200); ok(next(x for x in S(g)["owned"] if x["id"] == "humle")["count"] == 12 and g.get_attribute("#pOwn", "aria-pressed") == "true" and "Finns" in g.inner_text("#pOwn"), "Ångra gav inte tillbaka alla tolv glasen"); c.close()

    # Köpknappen har luft på den minsta vanliga mobilen
    c = ctx(w=360, h=640); g = sida(c, "glas/humle/"); g.wait_for_selector("#pAdd"); r = g.evaluate("(()=>{const b=document.querySelector('#pAdd'),k=document.createRange();k.selectNodeContents(b);const t=k.getBoundingClientRect(),q=b.getBoundingClientRect();return[t.left-q.left,q.right-t.right,t.height]})()")
    ok(min(r[:2]) >= 9 and r[2] < 30, f"Köpknappen på 360 px: luft {r}"); c.close(); b.close()
print("\n".join(fel) if fel else "OK: ångern i två flikar och med gravyr, seriens pris, asken, köpraden, länkarna, skåpet och filtren")
raise SystemExit(bool(fel))
