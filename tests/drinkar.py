"""Drinkboken: varje drink steg för steg, rätt glas och mått, antal, länkar från glas och skåp, sök, glassommelieren,
sidorna i HTML, engelska, mobil och Minska rörelse. Också Dukningsstudion för fler än tolv, Beskriv middagen och Presentguiden.
Kör: python3 tests/drinkar.py   (kräver npm run dev). FOTO=mapp sparar bilder"""
import json, os, re, sys
from playwright.sync_api import sync_playwright

B = os.environ.get("BASE", "http://localhost:8765/")
ROT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FOTO = os.environ.get("FOTO")
fel = []


def ok(v, t):
    if not v:
        fel.append(t)
        print("  FEL:", t)


def sida(p, w=1366, h=768, lang="sv", skin="dark", rm="reduce", mobil=False, own=None):
    b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None)
    c = b.new_context(viewport={"width": w, "height": h}, reduced_motion=rm, has_touch=mobil, is_mobile=mobil, service_workers="block", permissions=["clipboard-read", "clipboard-write"])
    c.route(re.compile(r"^https?://(?!localhost)"), lambda r: r.abort())
    S = json.dumps({"owned": own} if own else {})
    c.add_init_script(f"try{{localStorage.setItem('skal-lang','{lang}');localStorage.setItem('skal-skin','{skin}');if(!localStorage.getItem('skal-glasskap-v1'))localStorage.setItem('skal-glasskap-v1',{S!r})}}catch(e){{}}")
    pg = c.new_page()
    pg.on("pageerror", lambda e: fel.append("sidfel: " + str(e)[:200]))
    return b, pg


def ga(pg, adr):
    pg.goto(B + adr, wait_until="load")
    pg.wait_for_function("document.documentElement.classList.contains('lux')")
    pg.wait_for_timeout(150)


def foto(pg, n):
    if FOTO:
        pg.wait_for_timeout(900)
        pg.screenshot(path=f"{FOTO}/{n}.png")


def fraga(pg, q):
    if pg.locator("#concIn").is_hidden() or pg.evaluate("!!document.querySelector('#concIn').closest('[inert]')"):
        pg.click(".conc-btn")
        pg.wait_for_timeout(200)
    n = pg.evaluate("document.querySelectorAll('#msgs > *').length")
    pg.fill("#concIn", q)
    pg.press("#concIn", "Enter")
    gammal, lika = "", 0
    for _ in range(40):
        pg.wait_for_timeout(80)
        t = pg.evaluate("n=>[...document.querySelectorAll('#msgs > *')].slice(n+1).map(e=>e.innerText).join(' ').replace(/\\s+/g,' ')", n)
        lika = lika + 1 if t and t == gammal else 0
        gammal = t
        if lika >= 3:
            break
    return gammal


SRC = open(f"{ROT}/src/js/043-drinkar.js", encoding="utf8").read()
IDS = re.findall(r'^\{id:"([a-z0-9-]+)"', SRC, re.M)

with sync_playwright() as p:
    # ---------- HTML utan skript ----------
    ok(len(IDS) == 24 and len(set(IDS)) == 24, f"24 olika drinkar, nu {len(IDS)}")
    kart = open(f"{ROT}/docs/sitemap.xml", encoding="utf8").read()
    for d in IDS:
        h = open(f"{ROT}/docs/drinkar/{d}/index.html", encoding="utf8").read()
        ok(f"drinkar/{d}/" in kart, d + " saknas i sitemapen")
        r = [json.loads(x) for x in re.findall(r'<script type="application/ld\+json">(.*?)</script>', h, re.S)]
        R = next((x for x in r if x.get("@type") == "Recipe"), None)
        ok(R and R["recipeIngredient"] and R["recipeInstructions"] and "aggregateRating" not in R, d + " saknar recept i strukturerad data")
        ok(re.search(r'<ol class="dr-l"><li><span>', h), d + " saknar receptet i HTML")
        ok(h.count("<h1") - h.count("hidden><h1") >= 1 and "recept och rätt glas" in h, d + " titel")
        ok(os.path.exists(f"{ROT}/docs/assets/dela/drink-{d}.jpg") and f"drink-{d}.jpg" in h, d + " saknar delningsbild")

    # ---------- Listan och varje drink ----------
    b, pg = sida(p)
    ga(pg, "drinkar/")
    ok(pg.locator(".dr-card").count() == 24, "alla drinkar i listan")
    ok(pg.locator("[data-drmina]").count() == 0, "Till mina glas ska inte synas utan egna glas")
    for bas, minst in (("gin", 4), ("whisky", 4), ("rom", 2), ("vodka", 3), ("tequila", 2), ("bubbel", 3), ("utan", 7)):
        pg.click(f'[data-drbas="{bas}"]')
        ok(pg.locator(".dr-card").count() >= minst, f"{bas}: för få drinkar")
        ok(pg.get_attribute(f'[data-drbas="{bas}"]', "aria-pressed") == "true" and pg.evaluate("document.activeElement.dataset.drbas") == bas, bas + ": valet och fokus")
    ok("alkohol" not in " ".join(x for x in pg.locator(".dr-card b").all_inner_texts() if "utan" not in x), "listan utan alkohol")
    foto(pg, "lista")
    pg.click("[data-drslump]")
    pg.wait_for_selector("#drNext")
    ok(re.search(r"/drinkar/[a-z0-9-]+/$", pg.url), "Överraska mig ska öppna en drink: " + pg.url)
    pg.go_back()
    pg.wait_for_selector(".dr-card")
    ok(pg.url.endswith("/drinkar/"), "bakåt till listan")
    # Varje drink: alla steg, nivån stiger och stannar i glaset
    NIV = "[...document.querySelectorAll('.dr-scen .dr-g:not(.dr-shaker) [data-l]')].map(e=>parseFloat(e.style.getPropertyValue('--y')))"
    for d in IDS:
        pg.click(f'a[href="drinkar/"]:visible') if not pg.url.endswith("/drinkar/") else None
        pg.click('[data-drbas="alla"]')
        pg.click(f'.dr-card[href="drinkar/{d}/"]')
        pg.wait_for_selector("#drNext")
        n = pg.locator("#drI li").count()
        ok("Skål" in pg.inner_text("#drCl"), d + ": börjar färdig")
        y = pg.evaluate(NIV)
        ok(y and max(y) < 99 and y == sorted(y) and y[0] > 4, f"{d}: nivåerna {y}")
        pg.click("#drNext")
        ok(min(pg.evaluate(NIV)) > 90 and pg.locator("#drBack").is_hidden(), d + ": glaset ska vara tomt från början")
        for i in range(n):
            ok(pg.locator("#drI .nu").count() == 1, f"{d}: steg {i} ska vara markerat")
            pg.click("#drNext")
        ok(pg.evaluate(NIV) == y and pg.locator("#drI .nu").count() == 0, d + ": samma nivå i slutet som i början")
        ok(not re.search("undefined|NaN|null", pg.inner_text("#drV")), d + ": konstig text")
    # Måtten räknas om, och länken bär med sig antalet
    ga(pg, "drinkar/negroni/?antal=6")
    ok(pg.inner_text("#drAn") == "6" and pg.locator("#drI li").nth(1).inner_text().split() == ["18", "cl", "gin"], "sex negroni är 18 cl gin: " + pg.locator("#drI li").nth(1).inner_text())
    ok("antal" not in pg.url, "antalet ska inte ligga kvar i adressen")
    pg.click("#drShare")
    pg.wait_for_timeout(200)
    k = pg.evaluate("navigator.clipboard.readText()")
    ok("18 cl gin" in k and "drinkar/negroni/?antal=6" in k and "6 drinkar" in k, "receptet som skickas: " + k)
    ga(pg, "drinkar/daiquiri/?antal=99")
    ok(pg.inner_text("#drAn") == "24" and pg.locator("#drMax").is_visible(), "högst 24, och rådet om shakern")
    # Tryck på ett steg i listan hoppar dit, tryck igen backar
    pg.locator("#drI button").nth(1).click()
    ok(pg.locator("#drI li.on").count() == 2, "tryck på ett steg fyller till och med det")
    pg.locator("#drI button").nth(1).click()
    ok(pg.locator("#drI li.on").count() == 1, "tryck på samma steg igen backar ett")
    foto(pg, "daiquiri")
    # Glaset till drinken går att köpa
    pg.click(".dr-glas [data-add]")
    pg.wait_for_timeout(200)
    ok(pg.inner_text("#badge") == "1", "glaset ska ligga i varukorgen")
    # Okänd drink
    pg.goto(B + "drinkar/finns-inte/")
    b.close()

    # ---------- Från glaset, skåpet och guiden ----------
    b, pg = sida(p, own=[{"id": "coupe", "name": "Sval Coupe", "count": 4}, {"id": "own-1", "name": "Tumbler", "shape": "tumbler", "count": 2}])
    ga(pg, "glas/boljahigh/")
    pg.click(".pdp-more summary")
    pg.click(".pdp-tools [data-drglas]")
    pg.wait_for_selector(".dr-card")
    ok(pg.url.endswith("/drinkar/") and pg.locator("#modal.open").count() == 0, "länken från glaset: " + pg.url)
    ok(all(x == "Bölja Highball" for x in pg.locator(".dr-card small").all_inner_texts()) and pg.locator(".dr-card").count() >= 5, "bara drinkar till glaset")
    pg.click("[data-drglasbort]")
    ok(pg.locator(".dr-card").count() == 24, "krysset visar alla igen")
    pg.click("button[data-drmina]")
    ok(0 < pg.locator(".dr-card").count() < 24 and pg.locator(".dr-card em").count() == pg.locator(".dr-card").count(), "drinkar till mina glas")
    foto(pg, "mina")
    ga(pg, "drinkar/daiquiri/")
    ok("Sval Coupe" in pg.inner_text(".dr-glas") and "redan" in pg.inner_text(".dr-glas") and pg.locator(".dr-glas [data-add]").count() == 0, "har man glaset ska vi inte sälja det igen")
    ga(pg, "glasskap/")
    pg.locator(".sk-g", has=pg.locator(".sk-gl")).first.click()
    pg.wait_for_timeout(300)
    ok(pg.locator(".sk-kort [data-drglas]").count() == 1, "kortet i skåpet ska leda till drinkarna")
    pg.locator(".sk-kort [data-drglas]").click()
    pg.wait_for_selector(".dr-card")
    ok(pg.locator("[data-drglasbort]").count() == 1, "skåpets länk visar glaset som filter")
    b.close()

    # ---------- Sök och glassommelieren ----------
    b, pg = sida(p)
    ga(pg, "handla/")
    pg.click("#searchBtn")
    for q, href in (("negroni", "drinkar/negroni/"), ("gin", "drinkar/gin-och-tonic/"), ("mojto", "drinkar/mojito/"), ("drinkar", "drinkar/"), ("recept", "drinkar/")):
        pg.fill("#sIn", q)
        pg.wait_for_timeout(350)
        ok(pg.locator(f'.hit-s[href="{href}"]').count() >= 1, f"sök på {q} ska visa {href}")
    pg.keyboard.press("Escape")
    ga(pg, "om/")
    for q, med, utan in (
        ("Hur gör man en negroni?", ["3 cl", "gin", "Bölja Tumbler"], []),
        ("vilket glas till spritz?", ["Kupa Vitvin", "Se receptet"], []),
        ("Vilka drinkar kan jag göra med gin?", ["Gin och tonic", "Negroni"], ["Mojito"]),
        ("tips på alkoholfri drink", ["Fläder"], ["Negroni"]),
        ("Hur mycket is ska man ha?", ["smälter"], []),
        ("Vi blir 80 gäster på bröllop", ["80"], []),
        ("present till chefen under 500", ["budget"], ["80"]),
        ("får jag kvitto?", ["Mina köp"], ["kalk"]),
        ("hur tar jag bort ett glas ur skåpet?", ["minus"], ["diska"]),
        ("hur sparar jag mina glas?", ["tryck på formen"], []),
        ("kan min sambo se mitt glasskåp?", ["bara ditt"], []),
        ("vad kostar det att duka för åtta?", ["Dukningsstudion"], ["bestick"]),
        ("kan man köra kristall i diskmaskin?", ["handdisk"], []),
        ("How do you make a mojito?", ["mynta"], []),
    ):
        s = fraga(pg, q)
        ok(all(x.lower() in s.lower() for x in med) and not any(x.lower() in s.lower() for x in utan), f"{q} → {s[:260]!r}")
    b.close()

    # ---------- Beskriv middagen, många gäster och presenterna ----------
    b, pg = sida(p)
    ga(pg, "dukning/")
    for q, n, roll in (("jag och min sambo, pasta och vin", "2", "vin"), ("grillkväll, 7 st, öl och rosé", "7", "ol"), ("brunch för 4, mimosa och kaffe", "4", "bubbel"), ("8, rött vin", "8", "vin"), ("Dinner for six with red wine", "6", "vin"), ("middag kl 19 för fem, vin", "5", "vin"), ("nyår för 20", "20", "bubbel")):
        pg.fill("#menuIn", q)
        pg.click("#menuGo")
        pg.wait_for_timeout(250)
        ok(pg.inner_text("#gNum") == n and pg.is_checked(f"#tr-{roll}, [data-tr={roll}]"), f"{q} → {pg.inner_text('#gNum')}")
    ok(pg.locator("#gNote").is_visible() and "20" in pg.inner_text("#gNote"), "texten om att glasen räknas för alla")
    ok(pg.evaluate("[...document.querySelectorAll('#tDetail')][0].textContent.match(/^\\d+/)!==null"), "listan över glasen")
    foto(pg, "bord20")
    for i in range(25):
        if pg.is_disabled("#gPlus"): break
        pg.click("#gPlus")
    ok(pg.inner_text("#gNum") == "40" and pg.is_disabled("#gPlus"), "högst 40 gäster: " + pg.inner_text("#gNum"))
    r = pg.locator("#gMinus").bounding_box()
    pg.mouse.move(r["x"] + 20, r["y"] + 20); pg.mouse.down(); pg.wait_for_timeout(1300); pg.mouse.up()
    ok(int(pg.inner_text("#gNum")) < 38, "håll in knappen ska räkna fortare: " + pg.inner_text("#gNum"))
    ga(pg, "present/")
    pg.select_option("#gWho", "cocktail"); pg.select_option("#gOcc", "tack")
    pg.wait_for_timeout(200)
    ok("Nora" in pg.locator(".g").first.inner_text(), "till cocktailblandaren kommer cocktailglaset först: " + pg.locator(".g").first.inner_text())
    pg.select_option("#gWho", "allt"); pg.select_option("#gOcc", "examen")
    pg.wait_for_timeout(200)
    ok(all(x.strip() for x in pg.locator(".g-why").all_inner_texts()), "varje förslag ska ha ett skäl")
    b.close()

    # ---------- Mobil: knappen ligger still och syns, menyn ryms ----------
    for w, h in ((390, 844), (375, 667)):
        b, pg = sida(p, w, h, mobil=True, rm="no-preference")
        ga(pg, "drinkar/whiskey-sour/")
        pg.wait_for_timeout(500)
        dock = pg.evaluate("document.querySelector('#dock').getBoundingClientRect().top")
        pg.tap("#drNext"); pg.wait_for_timeout(100)
        L = []
        for i in range(pg.locator("#drI li").count()):
            r = pg.locator("#drNext").bounding_box(); L.append(round(r["y"]))
            ok(r["y"] + r["height"] <= dock + 1, f"{w}x{h}: knappen ligger under snabbmenyn ({r['y'] + r['height']:.0f} mot {dock:.0f})")
            if i == 2: foto(pg, f"mobil-{w}")
            pg.tap("#drNext"); pg.wait_for_timeout(60)
        ok(max(L) - min(L) <= 1, f"{w}x{h}: knappen ska ligga still: {L}")
        ok(pg.evaluate("document.documentElement.scrollWidth<=innerWidth"), f"{w}: sidan är för bred")
        pg.tap("#menuBtn")
        pg.wait_for_timeout(700)
        ok(pg.locator('.mm-sub a[href="drinkar/"]').is_visible(), "Drinkboken i mobilmenyn")
        foto(pg, f"meny-{w}")
        pg.tap('.mm-sub a[href="drinkar/"]')
        pg.wait_for_selector(".dr-card")
        ok(pg.locator(".dr-card").first.is_visible(), "listan från menyn")
        b.close()

    # ---------- Vad har du hemma? ----------
    src = open(f"{ROT}/tests/out/site.src.js", encoding="utf8").read()
    i = src.rindex("})();")
    b, pg = sida(p)
    pg.route("**/assets/site.js*", lambda r: r.fulfill(body=src[:i] + "window.__b={DRINKAR,DRALLA,DRNYCK,DRORD,drBehov,drSaknas,drHarI};" + src[i:], content_type="text/javascript"))
    ga(pg, "drinkar/")
    r = pg.evaluate("""()=>{const {DRINKAR,DRALLA,DRNYCK,DRORD,drBehov,drSaknas,drHarI}=__b,okand=[];
      DRINKAR.forEach(d=>drBehov(d).forEach(v=>{if(!DRALLA.includes(v))okand.push(d.id+": "+v)}));
      return {okand,tomma:DRINKAR.filter(d=>!drBehov(d).length).map(d=>d.id),nyck:Object.values(DRNYCK).filter(v=>v&&!DRALLA.includes(v)),
        onodig:DRALLA.filter(v=>!DRINKAR.some(d=>drBehov(d).includes(v))),alla:DRINKAR.filter(d=>drSaknas(d,DRALLA).length).map(d=>d.id),utan:DRALLA.filter(v=>!DRORD[v]||!drHarI("jag har "+v).includes(v))}}""")
    ok(not any(r.values()), "varje ingrediens ska gå att kryssa i, och varje vara ska behövas: " + json.dumps(r, ensure_ascii=False))
    ok(pg.locator("#drBar").count() == 0, "rutan är stängd från början")
    pg.click("[data-drbar]")
    ok(pg.evaluate("document.activeElement.textContent") == "Vad har du hemma?", "markören ska stå i rutan")
    for v in ("gin", "lime", "tonic"):
        pg.click(f'.dr-bar-g [data-drvara="{v}"]')
    ok(pg.evaluate("document.activeElement.dataset.drvara") == "tonic", "markören ska ligga kvar på varan")
    ok("Du kan göra en drink." in pg.inner_text(".dr-bar-s"), "antalet: " + pg.inner_text(".dr-bar-s"))
    ok(pg.locator(".dr-del").first.locator(".dr-card").count() == 1 and "Gin och tonic" in pg.locator(".dr-del").first.inner_text(), "gin och tonic går att göra")
    ok(all(x.count(",") == 0 for x in pg.locator(".dr-del").nth(1).locator(".dr-sak").all_inner_texts()), "en sak saknas ska betyda en sak")
    ok(pg.locator(".dr-card").count() == 24, "alla drinkar ska finnas kvar")
    pg.locator(".dr-bar-s [data-drvara]").click()
    ok(len(pg.evaluate("JSON.parse(localStorage.getItem('skal-glasskap-v1')).bar")) == 4, "förslaget ska gå att kryssa i")
    foto(pg, "hemma")
    ga(pg, "drinkar/negroni/")
    ok("röd vermouth" in pg.inner_text(".dr-hem"), "drinken ska säga vad som saknas: " + pg.inner_text(".dr-hem"))
    ga(pg, "drinkar/gin-tonic/") if pg.evaluate("!!__b.DRINKAR.find(d=>d.id==='gin-tonic')") else ga(pg, "drinkar/" + pg.evaluate("__b.DRINKAR.find(d=>d.n==='Gin och tonic').id") + "/")
    ok("Du har allt" in pg.inner_text(".dr-hem"), "allt finns hemma: " + pg.inner_text(".dr-hem"))
    ga(pg, "drinkar/")
    ok(pg.locator("#drBar").count() == 1, "rutan ska vara öppen vid nästa besök")
    pg.click("[data-drtom]"); pg.wait_for_timeout(150)
    ok(pg.evaluate("JSON.parse(localStorage.getItem('skal-glasskap-v1')).bar.length") == 0 and pg.evaluate("document.activeElement!==document.body"), "Rensa valen")
    pg.click(".toast button"); pg.wait_for_timeout(150)
    ok(pg.evaluate("JSON.parse(localStorage.getItem('skal-glasskap-v1')).bar.length") == 4, "Ångra ska ge valen tillbaka")
    for q, m, inte in (("Jag har gin, lime och tonic hemma", "Gin och tonic", "kr per glas"), ("vad kan jag göra med vodka och ginger beer?", "Moscow Mule", "kr per glas"),
                       ("jag har vinglas och whisky", "kr per glas", "göra av det"), ("vi har champagne och vin till festen", "kr per glas", "göra av det"), ("Kan jag se glaset hemma hos mig?", "Se hemma", "Whiskyglas")):
        s = fraga(pg, q)
        ok(m in s and inte not in s, f"{q}: {s[:160]}")
    b.close()

    # ---------- Engelska ----------
    b, pg = sida(p, lang="en")
    ga(pg, "drinkar/margarita/")
    pg.wait_for_function("document.querySelector('#drNext').textContent.includes('Mix')")
    pg.click("#drNext"); pg.click("#drNext")
    pg.wait_for_timeout(150)
    ok("Pour in 5 cl" in pg.inner_text("#drNext"), "engelska steg: " + pg.inner_text("#drNext"))
    s = fraga(pg, "How do you make a negroni?")
    ok("red vermouth" in s and "Half" not in s, "engelskt recept: " + s[:200])
    s = fraga(pg, "which drinks can I make with gin?")
    ok("Dry Martini" in s and "Try one" in s, "engelska förslag: " + s[:200])
    s = fraga(pg, "we have rum, mint, lime and soda water")
    ok("Mojito" in s and "what you have" in s, "engelska, det man har hemma: " + s[:200])
    s = fraga(pg, "can I see the glass at home?")
    ok("See at home" in s, "engelska, se hemma: " + s[:200])
    b.close()

print("Drinkboken:", "OK" if not fel else f"{len(fel)} fel")
sys.exit(1 if fel else 0)
