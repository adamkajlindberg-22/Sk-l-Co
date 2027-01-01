"""Placeringskort och meny i Dukningsstudion: namnen, menyn med rätt glas, välkomstdrinken, utskriften, korten på bordet i 3D,
sparad dukning, att namnen aldrig följer med i en delad länk, engelska och mobil. Också kortet med QR-kod till bröllopsinbjudan.
Kör: python3 tests/kort.py   (kräver npm run dev). FOTO=mapp sparar bilder. QR-koden läses med OpenCV om det finns."""
import json, os, re, sys
from playwright.sync_api import sync_playwright

B = os.environ.get("BASE", "http://localhost:8765/")
FOTO = os.environ.get("FOTO")
fel = []


def ok(v, t):
    if not v:
        fel.append(t)
        print("  FEL:", t)


def sida(p, w=1366, h=768, lang="sv", mobil=False, S=None):
    b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None)
    c = b.new_context(viewport={"width": w, "height": h}, reduced_motion="reduce", has_touch=mobil, is_mobile=mobil, service_workers="block", accept_downloads=True)
    c.route(re.compile(r"^https?://(?!localhost)"), lambda r: r.abort())
    c.add_init_script(f"window.__t3test=null;window.print=()=>{{window.__skriv=(window.__skriv||0)+1}};try{{localStorage.setItem('skal-lang','{lang}');if(!localStorage.getItem('skal-glasskap-v1'))localStorage.setItem('skal-glasskap-v1',{json.dumps(json.dumps(S or {}))})}}catch(e){{}}")
    pg = c.new_page()
    pg.set_default_timeout(15000)
    pg.on("pageerror", lambda e: ok(False, "sidfel: " + str(e)[:200]))
    return b, pg


def ga(pg, adr):
    pg.goto(B + adr, wait_until="load")
    pg.wait_for_function("document.documentElement.classList.contains('lux')")
    pg.wait_for_timeout(200)


def foto(pg, n, sel=None):
    if FOTO:
        (pg.locator(sel) if sel else pg).screenshot(path=f"{FOTO}/{n}.png")


glasen = lambda pg: pg.evaluate("[...document.querySelectorAll('#koP .km-r')].map(r=>[r.querySelector('span').textContent,r.querySelector('.ko-g')?r.querySelector('.ko-g path').getAttribute('fill'):null])")

with sync_playwright() as p:
    # ---------- Namnen, menyn och drinken ----------
    b, pg = sida(p)
    ga(pg, "dukning/")
    ok(pg.locator("#koP .kc.tom").count() == 1 and pg.locator("#koP .km.tom").count() == 1, "en tom sida visar ett exempel")
    pg.click("#koSkriv")
    ok("Skriv minst ett namn" in pg.inner_text("#koNErr") and not pg.evaluate("window.__skriv"), "inget att skriva ut ska ge ett besked vid fältet")
    pg.fill("#koN", "Astrid, Olle\nKarin och Johan; <b>Per</b>\n\n Anna-Karin von Svensson ")
    ok(pg.locator("#koNErr").count() == 0, "beskedet ska försvinna när man skriver")
    ok("6 namn till 6 platser" in pg.inner_text("#koAntal") and pg.locator("[data-koduka]").count() == 0, "sex namn: " + pg.inner_text("#koAntal"))
    ok(pg.locator("#koP b b").count() == 0, "namnen ska aldrig bli kod")
    pg.fill("#koN", "\n".join(f"Gäst {i}" for i in range(1, 9)))
    pg.click("[data-koduka]")
    ok(pg.inner_text("#gNum") == "8" and "8 platser" in pg.inner_text("#koAntal"), "Duka för 8")
    ok("Och 5 kort till" in pg.inner_text("#koP"), "resten av korten räknas")
    pg.click("#koBlanda")
    v = pg.input_value("#koN").split("\n")
    ok(sorted(v) == sorted(f"Gäst {i}" for i in range(1, 9)) and v != [f"Gäst {i}" for i in range(1, 9)], "Blanda platserna ska byta ordning och behålla alla")
    pg.fill("#koT", "Nyår hos oss")
    pg.fill("#koM", "Löjrom på toast, champagne\nHjortfilé med rotfrukter, rött vin\nTorsk med vitvinssås\nChokladtryffel och kaffe\nNegroni")
    # Ordlistan ligger i prat.js och kan komma en stund efter sidan. Då fylls glasen i av sig själva
    for _ in range(50):
        g = dict(glasen(pg))
        if all(g.values()): break
        pg.wait_for_timeout(100)
    ok(g["Löjrom på toast, champagne"] == "#dcbc6c" and g["Hjortfilé med rotfrukter, rött vin"] == "#8a2435" and g["Chokladtryffel och kaffe"] == "#5b3521" and g["Negroni"] == "#b0392a", "rätt glas och färg: " + json.dumps(g, ensure_ascii=False))
    ok(g["Torsk med vitvinssås"] is None, "en sås är ingen dryck")
    ok("Nyår hos oss" in pg.inner_text("#koP .km"), "kvällens namn på menyn")
    pg.select_option("#koD", "dry-martini")
    t = pg.inner_text("#koDrink")
    ok("48 cl gin" in t and "8 cl torr vermouth" in t and "till 8 gäster" in t, "drinken räknas om: " + t)
    ok(pg.locator("#koDrink [data-koglas]").count() == 1, "glaset till drinken erbjuds när det inte står på bordet")
    fore = pg.inner_text("#tTotal")
    pg.click("#koDrink [data-koglas]")
    ok(pg.is_checked("#tr-drink") and pg.inner_text("#tTotal") != fore and pg.locator("#koDrink [data-koglas]").count() == 0, "glaset ställs på bordet")
    ok("3 sidor på A4" in pg.inner_text("#koSidor"), pg.inner_text("#koSidor"))
    foto(pg, "kort-dator", "#kort")

    # ---------- Utskriften ----------
    pg.click("#koSkriv")
    pg.wait_for_function("window.__skriv===1")
    pg.emulate_media(media="print")
    k = float(pg.evaluate("document.querySelector('#kortUt').style.getPropertyValue('--k')"))
    ok(k >= .85, f"en vanlig meny ska behålla sin storlek: {k}")
    r = pg.evaluate("""()=>({sidor:document.querySelectorAll('.kp').length,kort:document.querySelectorAll('.kp .kc').length,menyer:document.querySelectorAll('.kp .km').length,
      syns:[...document.body.children].filter(x=>getComputedStyle(x).display!=='none').map(x=>x.id),
      bredd:document.querySelector('.kp .kc').getBoundingClientRect().width/96*25.4,hojd:document.querySelector('.kp').getBoundingClientRect().height/96*25.4,
      hogst:Math.max(...[...document.querySelectorAll('.kp .km')].map(x=>x.getBoundingClientRect().height/96*25.4)),
      ut:[...document.querySelectorAll('.kp .kc b,.kp .km span')].filter(x=>x.scrollWidth>x.clientWidth+2&&getComputedStyle(x).display!=='inline').length})""")
    ok(r["sidor"] == 3 and r["kort"] == 8 and r["menyer"] == 2, "sidor i utskriften: " + json.dumps(r))
    ok(r["syns"] == ["kortUt"], "bara korten ska skrivas ut: " + json.dumps(r["syns"]))
    ok(abs(r["bredd"] - 90) < .6 and r["hojd"] <= 277, f"måtten på papperet: {r['bredd']:.1f} x {r['hojd']:.1f}")
    pdf = pg.pdf(prefer_css_page_size=True)
    n = max(int(x) for x in re.findall(rb"/Count (\d+)", pdf))
    ok(n == 3, f"utskriften ska vara tre sidor, inte {n}")
    ok(r["hogst"] <= 263.5, f"en lång meny ska få plats på arket: {r['hogst']:.0f} mm")
    if FOTO:
        open(f"{FOTO}/kort.pdf", "wb").write(pdf)
    pg.emulate_media(media="screen")
    pg.fill("#koM", "\n".join(["En lång rätt med många ord som tar två rader på menyn, champagne"] * 12))
    pg.click("#koSkriv"); pg.wait_for_function("window.__skriv===2"); pg.emulate_media(media="print")
    if FOTO:
        pg.locator(".kp .km").first.screenshot(path=f"{FOTO}/meny-lang.png")
    n = max(int(x) for x in re.findall(rb"/Count (\d+)", pg.pdf(prefer_css_page_size=True)))
    ok(n == 3 and pg.locator(".kp .km").first.locator(".km-r").count() == 11, f"den längsta menyn ska rymmas på en sida: {n} sidor")
    # Det som inte får plats sägs, och ett bröllop får sina kort
    pg.emulate_media(media="screen"); ok("plats för 10 rader" in pg.inner_text("#koFram"), "menyn säger inte att den är för lång")
    gamla = pg.input_value("#koN"); pg.fill("#koN", "\n".join(f"Gäst {i}" for i in range(85)) + "\nMaximiliana Fredrika von Oxenstierna af Korsholm och Vasa")
    r = pg.evaluate("()=>[document.getElementById('koAntal').innerText,document.querySelector('.ko-kort').innerText,document.querySelectorAll('.ko-kort .kc').length,document.getElementById('koSidor').textContent]")
    ok("fler än 40 tecken" in r[0] and "Duka för" not in r[0] and r[2] == 3 and "84 kort till" in r[1] and "87 kort" in r[3], f"kort till ett bröllop: {r}")
    pg.set_viewport_size({"width": 390, "height": 800}); pg.fill("#koN", "Anna\nBo\nCarl"); pg.wait_for_timeout(200)
    r = pg.evaluate("()=>[document.querySelectorAll('.ko-kort .kc').length,document.querySelector('.ko-kort').innerText]"); ok(r[0] == 2 and "Och ett kort till" in r[1], f"mobilen räknar fel: {r}")
    pg.set_viewport_size({"width": 1366, "height": 900}); pg.fill("#koN", gamla)
    pg.emulate_media(media="screen")
    pg.evaluate("dispatchEvent(new Event('afterprint'))")
    ok(not pg.evaluate("document.body.classList.contains('skriv-kort')") and pg.is_visible("#kort"), "sidan ska komma tillbaka efter utskriften")

    # ---------- Inget av det följer med i en länk, men det sparas med dukningen ----------
    pg.evaluate("Object.defineProperty(navigator,'share',{value:undefined,configurable:true});Object.defineProperty(navigator,'clipboard',{value:{writeText:t=>{window.__t=t;return Promise.resolve()}},configurable:true})")
    pg.click("#tCopy")
    pg.wait_for_function("window.__t")
    t = pg.evaluate("window.__t")
    ok("Dry Martini" in t and "48 cl gin" in t and "Gäst" not in t and "Nyår hos oss" not in t, "listan har drinken men inga namn: " + t)
    pg.reload(); pg.wait_for_timeout(500)
    ok(pg.locator("#koP .km-r .ko-g").count() >= 4, "menyn ska ritas med glas direkt efter omladdning")
    ok("Gäst 1" in pg.input_value("#koN") and pg.input_value("#koD") == "dry-martini", "det man skrev ligger kvar i fliken")
    pg.click("#tSave")
    s = pg.evaluate("JSON.parse(localStorage.getItem('skal-glasskap-v1')).saved")
    ok(len(s) == 1 and s[0]["data"]["kort"]["t"] == "Nyår hos oss", "namnen sparas med dukningen")
    pg.fill("#koN", ""); pg.fill("#koM", ""); pg.fill("#koT", ""); pg.select_option("#koD", "")
    ok(pg.evaluate("sessionStorage.getItem('skal-kort')") is None, "tomt ska inte ligga kvar")
    ga(pg, "glasskap/")
    pg.click('[data-gt="sparat"]') if pg.locator('[data-gt="sparat"]').count() else pg.evaluate("[...document.querySelectorAll('.gkd-tabs button')].find(b=>/Sparat/.test(b.textContent)).click()")
    pg.locator(".gk-list button", has_text="Öppna").first.click()
    pg.wait_for_timeout(400)
    ok("Gäst 1" in pg.input_value("#koN") and pg.input_value("#koT") == "Nyår hos oss", "en sparad dukning öppnas med namnen")
    b.close()

    # ---------- Korten på bordet i 3D ----------
    b, pg = sida(p)
    ga(pg, "dukning/?3d")
    pg.wait_for_function("window.__t3test")
    pg.wait_for_timeout(500)
    pg.fill("#koN", "Astrid\nOlle\nKarin")
    pg.wait_for_timeout(1300)
    pg.click("#koSe"); pg.wait_for_timeout(1200)
    r = pg.evaluate("__t3test.info()")
    ok(r["mode"] == "seat", "bordet visas från stolen")
    ok(r["names"] == ["Astrid", "Olle", "Karin"], "namnen ska stå på bordet: " + str(r["names"]))
    pg.fill("#koN", ""); pg.wait_for_timeout(700)
    ok(pg.evaluate("__t3test.info().names") == [], "tomma kort ska försvinna")
    pg.fill("#koN", "Astrid\nOlle\nKarin"); pg.wait_for_timeout(700); pg.click('[data-tv="seat"]'); pg.wait_for_timeout(900)
    foto(pg, "kort-3d", "#scene")
    b.close()

    # ---------- Mobil och engelska ----------
    b, pg = sida(p, 390, 844, "en", True)
    ga(pg, "dukning/")
    pg.tap('.stage-acts [data-lj="kort"]'); pg.wait_for_timeout(300)
    y = pg.evaluate("document.querySelector('#kort').getBoundingClientRect().top")
    ok(abs(y) < 160, f"knappen leder till korten: {y}")
    pg.fill("#koN", "Emma\nJack\nLily"); pg.fill("#koM", "Oysters, champagne\nVenison, red wine"); pg.select_option("#koD", "negroni")
    pg.wait_for_timeout(400)
    ok(pg.evaluate("document.documentElement.scrollWidth<=innerWidth"), "sidan är för bred på mobil")
    t = pg.inner_text("#kort")
    ok(not re.search(r"[åäö]", re.sub(r"[A-ZÅÄÖ][a-zåäö]+ (?:Tumbler|Champagneflöjt|Highball|Cocktailglas)", "", t)), "svensk text på engelska: " + str(re.findall(r".{0,30}[åäö].{0,30}", t)[:3]))
    ok([x[1] for x in glasen(pg)] == ["#b0392a", "#dcbc6c", "#8a2435"], "rätt glas på engelska: " + json.dumps(glasen(pg)))
    foto(pg, "kort-mobil", "#kort")
    b.close()

    # ---------- Version 67: glasen menyn behöver, whisky (förr åts den upp av regeln för "sky") och karaffen med samma vin som glasen ----------
    b, pg = sida(p)
    ga(pg, "dukning/"); pg.fill("#menuIn", "fisk och vitt vin för fyra"); pg.click("#menuGo"); pg.wait_for_timeout(300)
    pg.fill("#koM", "Löjrom, champagne\nTorsk, vitt vin\nTryffel, whisky\nEntrecote med rödvinssky"); pg.wait_for_timeout(300)
    ok([x[1] is not None for x in glasen(pg)] == [True, True, True, False], "whisky ska få ett glas och en sky inget: " + json.dumps(glasen(pg)))
    ok(pg.locator("#koFram button").count() == 2, "bubbel och whisky saknar glas på bordet: " + pg.inner_text("#koFram"))
    pg.locator("#koFram button").first.click(); pg.wait_for_timeout(200)
    ok(pg.evaluate("!!document.activeElement.closest('#koFram')"), "markören ska stå på nästa knapp"); pg.locator("#koFram button").first.click(); pg.wait_for_timeout(200)
    ok(pg.locator("#koFram button").count() == 0 and pg.evaluate("document.activeElement.id") == "koM", "alla glas framme: markören till menyn")
    on = pg.evaluate("[...document.querySelectorAll('[data-tr]')].filter(x=>x.checked).map(x=>x.dataset.tr)")
    ok({"bubbel", "avec"} <= set(on) and "karaff" not in on, f"glasen ska stå på bordet: {on}")
    b.close()

    # ---------- Kortet med QR-kod till inbjudan ----------
    S = {"lists": [{"id": "l1", "name": "Anna och Kim", "type": "brollop", "date": "2027-06-12", "items": ["bourgogne"], "pub": "AbCdEfGh12"}]}
    b, pg = sida(p, S=S)
    ga(pg, "brollop/")
    with pg.expect_download() as d:
        pg.click("[data-lqr]")
    f = os.path.join(FOTO or os.environ.get("TMPDIR", "/tmp"), "onskelista-kod.jpg")
    d.value.save_as(f)
    try:
        import cv2
        t = cv2.QRCodeDetector().detectAndDecode(cv2.imread(f))[0]
        ok(t.endswith("#lista-AbCdEfGh12"), "QR-koden ska leda till listan: " + t)
    except ImportError:
        print("  (OpenCV saknas, QR-koden lästes inte)")
    b.close()

print("Placeringskort och meny:", "OK" if not fel else f"{len(fel)} fel")
sys.exit(1 if fel else 0)
