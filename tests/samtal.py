"""Version 48: glassommelieren minns samtalet (följdfrågor, val, köp i chatten, flera drycker på en gång),
sökrutan hittar hjälp, verktyg, set och guider, och samma sak på engelska."""
from playwright.sync_api import sync_playwright

B = "http://localhost:8765/"
LAS = "n=>[...document.querySelectorAll('#msgs > *')].slice(n+1).map(e=>e.innerText).join(' ').replace(/\\s+/g,' ')"


def check(ok, msg):
    if not ok:
        raise AssertionError(msg)


def ask(pg, q):
    n = pg.evaluate("document.querySelectorAll('#msgs > *').length")
    pg.fill("#concIn", q); pg.keyboard.press("Enter")
    old, lika = "", 0
    for _ in range(50):
        pg.wait_for_timeout(70)
        t = pg.evaluate(LAS, n)
        lika = lika + 1 if t and t == old else 0
        old = t
        if lika >= 3:
            break
    return old


CART = "()=>JSON.parse(localStorage.getItem('skal-cart')||'[]').map(l=>l.id+':'+l.q).join(',')"

# Varje samtal: (fråga, ord som ska finnas, ord som inte får finnas). Sist: varukorgen efteråt
SV = [
    ([("vilket glas till rödvin?", ["Kupa Bourgogne"], []),
      ("har du något billigare?", ["Kupa Vitvin"], ["Ölglas", "Tumbler"]),
      ("och till vitt?", ["Kupa Vitvin"], []),
      ("tål det diskmaskin?", ["Kupa Vitvin", "Tål diskmaskin"], ["skonsamt program"]),
      ("ta sex av dem", ["Vilket av dem?"], ["Klart"]),
      ("den första", ["Klart", "3 × 2-pack"], [])], "vitvin:3"),
    ([("Jag vill ha champagneglas", ["Pärla"], ["Klart"]),
      ("den första, hur hög är den?", ["Pärla", "24 cm hög"], ["Sval Coupe"]),
      ("lägg den i varukorgen", ["Klart", "Pärla"], []),
      ("vad kostar frakten då?", ["Frakten är"], [])], "perla:1"),
    ([("present till min pappa som gillar whisky", ["Näsa Provglas"], ["Kupa Bourgogne"]),
      ("max 800 kr", ["Näsa Provglas", "399 kr"], ["Kupa Bourgogne"]),
      ("fler förslag", ["alla glas jag har"], [])], ""),
    ([("Vad är skillnaden på Kupa Bourgogne och Nora?", ["skillnaden"], []),
      ("vilken är billigast?", ["Nora"], ["Bourgogne"]),
      ("ja tack", ["Ska jag lägga"], ["Klart"]),
      ("ja", ["Klart", "Nora"], [])], "nora:1"),
    ([("vi blir 8 personer på middag", ["8 gäster"], []),
      ("vi ska dricka rött", ["2 796 kr totalt"], []),
      ("och bubbel innan", ["1 996 kr totalt"], [])], ""),
    ([("rött, öl och whisky för 6 personer", ["Rött vin", "Öl", "Whisky", "Tillsammans: 3 992 kr"], ["inte säker på att jag förstod"]),
      ("vilken skulle du välja?", ["Kupa Bourgogne"], []),
      ("något billigare?", ["Så här blir det billigare", "Kupa Vitvin", "Ölglas", "mindre än förut"], [])], ""),
    ([("vitt vin och öl till 4 gäster", ["Kupa Vitvin", "Humle"], []),
      ("lägg alla i varukorgen", ["Klart", "Kupa Vitvin", "Humle"], [])], "vitvin:2,humle:1"),
    ([("berätta om Pärla", ["Pärla"], []),
      ("finns den i lager?", ["Pärla", "Finns i lager"], ["Ölglas"]),
      ("visa något liknande", ["Mest likt"], ["Pärla Champagneflöjt Kristall"])], ""),
    ([("köp Nora", ["Klart", "Nora"], [])], "nora:1"),
    ([("ta hand om glasen", [], ["Klart", "Vilket av dem"]),
      ("kan man köpa ett enda glas?", ["förpackningar"], ["Klart"]),
      ("lägg till i listan", [], ["Klart"]),
      ("vad är klockan?", ["Det kan jag inte svara på"], []),
      ("hejdå", ["Hej då"], [])], ""),
]
EN = [
    ([("red wine glasses", ["Kupa Bourgogne"], []),
      ("which one would you choose?", ["I would start with"], []),
      ("add it to the cart", ["Done", "Bourgogne"], []),
      ("something similar", ["Most similar"], []),
      ("no thanks", [], ["Klart"])], "bourgogne:1"),
    ([("a glass for champagne", ["Pärla"], []),
      ("take six of them", ["Which one of them?"], []),
      ("the first one", ["Done", "3 × 2-pack"], [])], "perla:3"),
]
SOK = {"sv": [("frakt", ["Frakten är", "Köpvillkor"]), ("retur", ["14 dagars ångerrätt"]), ("glasguiden", ["Glasguiden"]), ("logga in", ["Mitt glasskåp"]),
              ("julbord", ["Julbordet"]), ("skötsel", ["Skötsel av glas"]), ("dekantera", ["karaff"]), ("glögg", ["Vilket glas till glögg?"]), ("cookies", ["Cookies"]),
              ("xyzzy", ["Vi hittar inget"]), ("svart", ["Den färgen står inte på något av glasen"]), ("champange", ["Visar resultat för"])],
       "en": [("shipping", ["Shipping is"]), ("log in", ["glass cabinet"]), ("care", ["Glass care"]), ("christmas", ["Christmas"])]}

with sync_playwright() as p:
    b = p.chromium.launch()
    for lang, talks in (("sv", SV), ("en", EN)):
        c = b.new_context(viewport={"width": 1280, "height": 800}, reduced_motion="reduce", service_workers="block")
        c.add_init_script(f"localStorage.setItem('skal-lang','{lang}');sessionStorage.setItem('skal-nudge','1')")
        c.route("**/*gstatic*", lambda r: r.abort())
        errs = []
        for T, korg in talks:
            pg = c.new_page(); pg.on("pageerror", lambda e: errs.append(str(e)))
            pg.goto(B + "om/"); pg.wait_for_function("document.querySelector('#sugg button')")
            pg.evaluate("localStorage.setItem('skal-cart','[]')"); pg.reload(); pg.wait_for_function("document.querySelector('#sugg button')")
            pg.wait_for_timeout(250)
            pg.evaluate("document.querySelector('#concBtn').click()")
            for q, ja, nej in T:
                t = ask(pg, q)
                for w in ja:
                    check(w in t, f"{q!r}: saknar {w!r} i {t[:300]!r}")
                for w in nej:
                    check(w not in t, f"{q!r}: {w!r} ska inte stå i {t[:300]!r}")
            check(pg.evaluate(CART) == korg, f"varukorgen efter {T[-1][0]!r}: {pg.evaluate(CART)!r}, inte {korg!r}")
            pg.close()
        # Förslagen under samtalet följer svaret, och knappen fungerar
        pg = c.new_page(); pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto(B + "om/"); pg.wait_for_function("document.querySelector('#sugg button')")
        pg.wait_for_timeout(250)
        pg.evaluate("document.querySelector('#concBtn').click()")
        ask(pg, "vinglas" if lang == "sv" else "wine glasses")
        pg.click("#sugg button >> nth=0"); pg.wait_for_timeout(700)
        check(pg.locator("#msgs [data-chcart]").count() == 1, "förslaget lade inget i varukorgen")
        pg.click("#msgs [data-chcart]"); pg.wait_for_timeout(300)
        check(pg.locator(".drawer.open").count() == 1, "varukorgen öppnas inte från chatten")
        pg.keyboard.press("Escape")
        # Sökrutan: hjälp, verktyg, set och guider
        pg.goto(B + "handla/"); pg.wait_for_timeout(400); pg.click("#searchBtn")
        for q, ja in SOK[lang]:
            pg.fill("#sIn", q); pg.wait_for_timeout(140)
            t = pg.inner_text("#sRes")
            for w in ja:
                check(w.lower() in t.lower(), f"sök {q!r}: saknar {w!r} i {t[:260]!r}")
        if lang == "sv":
            pg.fill("#sIn", "vitt vin"); pg.wait_for_timeout(120)
            check(pg.get_attribute("#sRes [data-open] >> nth=0", "data-open") == "vitvin", "vitvinsglaset ska stå först")
            pg.fill("#sIn", "hur håller man ett vinglas"); pg.wait_for_timeout(120)
            check(pg.inner_text("#sRes").strip().startswith("Håll i foten"), "svaret på en fråga ska stå överst")
            # Piltangent och Enter går till sidan, och sökrutan stängs
            pg.fill("#sIn", "retur"); pg.wait_for_timeout(120); pg.focus("#sIn"); pg.keyboard.press("ArrowDown"); pg.keyboard.press("Enter"); pg.wait_for_timeout(500)
            check(pg.url.endswith("villkor/") and pg.locator("#search.open").count() == 0, "raden leder inte till villkoren: " + pg.url)
            pg.click("#searchBtn"); pg.fill("#sIn", "glasguiden"); pg.wait_for_timeout(120); pg.click("#sRes [data-site]"); pg.wait_for_timeout(400)
            check(pg.url.endswith("glasguiden/"), pg.url)
        check(not errs, errs)
        c.close()
        print(lang, "ok")
    # Mobil: hela svaret syns ovanför förslagen, knapparna har luft emellan, och köpförslag visas bara när svaret handlar om glas
    m = b.new_page(viewport={"width": 390, "height": 844}, reduced_motion="reduce"); m.goto(B + "hitta/"); m.wait_for_timeout(500); m.evaluate("document.querySelector('[data-ask]').click()"); m.wait_for_timeout(300)
    for q, glas in (("finns det glas med guldkant?", True), ("hur tar jag bort mitt konto?", False), ("mitt paket har inte kommit", False)):
        m.fill("#concIn", q); m.keyboard.press("Enter"); m.wait_for_timeout(700)
        check(("Lägg den första" in m.inner_text("#sugg")) == glas, f"förslagen efter '{q}': " + m.inner_text("#sugg")[:80])
        r = m.evaluate("(()=>{const b=[...document.querySelectorAll('#msgs .msg.bot')].pop(),g=document.querySelector('#msgs').getBoundingClientRect(),k=[...b.querySelectorAll('a.small-btn')].map(e=>e.getBoundingClientRect());return{ner:b.getBoundingClientRect().bottom-g.bottom,hog:b.offsetHeight>g.height-80,tat:k.length>1&&k[1].top>=k[0].bottom-1?k[1].top-k[0].bottom:9}})()")
        check(r["hog"] or r["ner"] <= 1, f"svaret på '{q}' göms bakom förslagen: {r}"); check(r["tat"] >= 6, f"knapparna ligger för tätt: {r}")
    m.close()
    # Kassan: betaltjänstlagen 7 a kap, kredit får inte ligga först eller vara förvald
    pg = b.new_page(); pg.goto(B + "glas/bourgogne/"); pg.click("#pAdd"); pg.click("#checkout"); pg.wait_for_selector('input[name="pay"]', state="attached")
    pay = pg.evaluate("[...document.querySelectorAll('input[name=pay]')].map(i=>i.value+(i.checked?'*':''))")
    check(pay[0] == "kort*" and pay[-1] == "klarna", pay)
    b.close()
print("samtalet och sökrutan: ok")
