# Delade länkar som en gäst ser dem, butikens glas direkt i sidan, utskrift, kopiering och stora skärmar.
# Kräver: npm run dev.
import json, os, re
from playwright.sync_api import sync_playwright
os.makedirs("tests/out", exist_ok=True)
B = "http://localhost:8765/"
FAKE = open(os.path.join(os.path.dirname(__file__), "fake-firebase.js")).read()
ID = "ABCDEFGHJK"
LISTA = {"meta": {"owner": "u1", "ownerName": "Adam", "name": "Adam och Sara", "type": "brollop", "items": ["vitvin", "bourgogne", "perla", "karaff"], "ts": 1}, "kopt": {"vitvin": {"name": "Eva", "ts": 1}}}
err = []


def ny(b, w=390, h=844, lang="sv", skin="dark", init="", **k):
    c = b.new_context(viewport={"width": w, "height": h}, is_mobile=w < 700, has_touch=w < 700, reduced_motion="reduce", service_workers="block", **k)
    # Databasen följer med mellan sidladdningar, som på riktigt
    c.add_init_script("localStorage.setItem('skal-lang','%s');localStorage.setItem('skal-skin','%s');window.__fdb={data:{listor:{%s:JSON.parse(localStorage.getItem('t-lista')||%s)}},subs:[]};" % (lang, skin, ID, json.dumps(json.dumps(LISTA))) + init)
    c.route("https://www.gstatic.com/**", lambda r: r.fulfill(status=200, content_type="application/javascript", body=FAKE))
    pg = c.new_page(); pg.set_default_timeout(20000); pg.on("pageerror", lambda e: err.append(str(e)))
    return pg


def klar(namn): print("ok", namn)


with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None)

    # 1. Gästen köper från listan och blir påmind om att markera
    g = ny(b); g.goto(B + "#lista-" + ID); g.wait_for_selector(".lv-item")
    rader = g.eval_on_selector_all(".lv-item", "a=>a.map(e=>[e.querySelector('.lv-body b').innerText,e.getBoundingClientRect().height])")
    assert rader[-1][0] == "Kupa Vitvin", rader      # köpt ligger sist
    assert all(h < 260 for _, h in rader), rader     # flera glas per skärm på mobil
    assert g.locator(".lv-item .plink").count() == 4  # namnen går att nå med tangentbord
    assert g.locator(".lv-mark").count() == 0
    g.click('.lv-item [data-add="bourgogne"]'); g.wait_for_timeout(300)
    if not g.locator(".drawer.open #checkout").count(): g.evaluate("document.querySelector('#dockCart').click()"); g.wait_for_timeout(500)
    g.click("#checkout"); g.fill("#coName", "Ola Ek"); g.fill("#coMail", "ola@exempel.se"); g.click("#coForm .btn-primary"); g.wait_for_selector("#coDone")
    assert "Adam och Sara" in g.inner_text(".rc-gava")
    k = g.inner_text(".rc-ord"); assert "Kupa Bourgogne" in k and "699 kr" in k and "748 kr" in k, k  # glas, pris och summa på kvittot
    g.emulate_media(media="print"); assert g.locator("#coDone").is_visible() and not g.locator("#nav").is_visible() and not g.locator(".modal .shade").is_visible()
    g.emulate_media(media="screen")
    assert g.locator(".lv-mark").count() == 1         # listan under kvittot vet redan, även om kvittot stängs med krysset
    g.click(".rc-gava a"); g.wait_for_selector(".lv-mark"); g.wait_for_timeout(300)
    assert "Kupa Bourgogne" in g.inner_text(".lv-mark")
    g.reload(); g.wait_for_selector(".lv-mark")       # påminnelsen ligger kvar efter omladdning
    g.screenshot(path="tests/out/gast-lista.png")
    g.click(".lv-mark [data-lvbuy]"); g.wait_for_selector("#lvForm")
    g.fill("#lvName", ""); g.click("#lvForm .btn-primary")
    assert g.inner_text("#lvNameErr") == "Skriv ditt namn."
    g.fill("#lvName", "Ola"); g.click("#lvForm .btn-primary"); g.wait_for_timeout(500)
    assert g.locator(".lv-mark").count() == 0 and g.evaluate("localStorage.getItem('skal-lista-kop')") is None
    assert "2 av 4" in g.inner_text(".lv-prog").replace("\n", " ")
    klar("gästens köp från en lista")

    # Minnet raderas efter två veckor
    g.evaluate("localStorage.setItem('skal-lista-kop',JSON.stringify({id:'ABCDEFGHJK',name:'x',ids:[],done:['perla'],ts:Date.now()-15*864e5}))"); g.reload(); g.wait_for_selector(".lv-item")
    assert g.locator(".lv-mark").count() == 0 and g.evaluate("localStorage.getItem('skal-lista-kop')") is None

    # Den som köper utan att komma från en lista får ingen påminnelse
    g = ny(b); g.goto(B + "handla/"); g.click('#products [data-add="perla"]'); g.wait_for_timeout(300)
    if not g.locator(".drawer.open #checkout").count(): g.evaluate("document.querySelector('#dockCart').click()"); g.wait_for_timeout(500)
    g.click("#checkout"); g.fill("#coName", "Ola Ek"); g.fill("#coMail", "ola@exempel.se"); g.click("#coForm .btn-primary"); g.wait_for_selector("#coDone")
    assert g.locator(".rc-gava").count() == 0
    klar("vanligt köp utan påminnelse")

    # 2. Länkar som klippts av på vägen
    g = ny(b); g.goto(B + "#lista-ABC"); g.wait_for_timeout(500); assert "Vi hittar inte listan" in g.inner_text("#listaV")
    for h, v in (("bord-abc", "dukning"), ("rum-12", "upptack")):
        g = ny(b); g.goto(B + "#" + h); g.wait_for_timeout(500)
        assert g.locator(f'[data-view="{v}"]').is_visible() and "Länken är inte hel" in g.inner_text("#toast"), h
    klar("avklippta länkar")

    # 3. Butikens glas ligger i sidan innan skriptet har laddat, i samma ordning som sedan
    for skin in ("dark", "light"):
        for u, chip in (("handla/", None), ("handla/vinglas/", "Vin"), ("handla/nyheter/", None)):
            g = ny(b, skin=skin); g.route("**/site.js*", lambda r: r.abort()); g.goto(B + u)
            namn = "[...document.querySelectorAll('#products .plink')].map(e=>e.textContent)"
            fore, antal = g.evaluate(namn), g.inner_text("#count")
            bild = g.get_attribute("#products img", "src")
            assert len(fore) and ("/d-" if skin == "light" else "/p-") in bild, (u, bild)
            assert "solid" in g.get_attribute("#nav", "class")
            fil = g.inner_text("#activeF .ichip") if g.locator("#activeF .ichip").count() else ""
            g.unroute("**/site.js*"); g.reload(); g.wait_for_selector("#facets details", state="attached")
            assert g.evaluate(namn)[:len(fore)] == fore and g.inner_text("#count") == antal, u
            if fil: assert g.inner_text("#activeF .ichip") == fil, (u, fil)
            if chip: assert fil.startswith(chip)
    # Den som har en egen smak får sin egen ordning av skriptet, inte allas
    g = ny(b, init="localStorage.setItem('skal-glasskap-v1',JSON.stringify({ts:1,favs:['nora']}));"); g.route("**/site.js*", lambda r: r.abort()); g.goto(B + "handla/")
    assert g.locator("#products .card").count() == 0
    klar("butikens glas direkt i sidan")

    # 4. Engelska: egennamn, telefonnummer och ett styck
    g = ny(b, 1280, 900, lang="en"); g.goto(B + "om/"); g.wait_for_timeout(700)
    t = g.inner_text("body"); assert "08 000 00 00" in t and "Visa" in g.inner_text("body>footer") and "Show" not in g.inner_text("body>footer")
    g.goto(B + "handla/karaffer/"); g.wait_for_timeout(700)
    assert "1 pc" in g.inner_text("#products .spec") and "pcs" not in g.inner_text("#products .spec"), g.inner_text("#products .spec")
    g.goto(B + "#lista-" + ID); g.wait_for_selector(".lv-item"); g.wait_for_timeout(300)
    miss = [x for x in g.evaluate("[...(window.__i18nMiss||[])]") if re.search(r"[åäö]|\b(och|att|som)\b", x) and "Adam och" not in x]
    assert not miss, miss
    # Ordlistan kommer inte fram första gången: sajten försöker igen
    n = [0]
    def tappa(r):
        n[0] += 1
        r.abort() if n[0] == 1 else r.continue_()
    g = ny(b, 1280, 900, lang="en"); g.route("**/i18n-en.json*", tappa); g.goto(B + "om/"); g.wait_for_timeout(1500)
    assert n[0] == 2 and "We choose the glasses" in g.inner_text("[data-view=om] h1"), (n, g.inner_text("[data-view=om] h1"))
    # Helt borta: sidan blir svensk, och ett nytt tryck på EN fungerar när nätet är tillbaka
    g = ny(b, 1280, 900, lang="en"); g.route("**/i18n-en.json*", lambda r: r.abort()); g.goto(B + "om/"); g.wait_for_timeout(2600)
    assert "Vi väljer glasen" in g.inner_text("[data-view=om] h1")
    g.unroute("**/i18n-en.json*"); g.click("#nav [data-lang]"); g.wait_for_timeout(900)
    assert "We choose the glasses" in g.inner_text("[data-view=om] h1")
    klar("engelska")

    # 5. Kopiera i en webbläsare som stoppar clipboard (inne i Instagram och liknande)
    g = ny(b, 1280, 900, init="navigator.share=undefined;navigator.clipboard.writeText=()=>Promise.reject(new Error('nej'));document.addEventListener('copy',()=>{window.__kop=String(document.activeElement.value||'')});")
    g.goto(B + "dukning/"); g.wait_for_timeout(500); g.click("#tCopy"); g.wait_for_timeout(300)
    assert "Kupa" in (g.evaluate("window.__kop") or ""), g.evaluate("window.__kop")
    assert "kopierad" in g.inner_text("#toast") and g.evaluate("document.querySelectorAll('body>textarea').length") == 0
    klar("kopiering utan clipboard")

    # 6. Priserna i en rad hamnar på samma höjd på en smal mobil, och loggan är lätt att träffa
    for w in (320, 360, 390):
        g = ny(b, w, 740); g.goto(B + "handla/"); g.wait_for_selector("#facets details", state="attached")
        y = g.eval_on_selector_all("#products .card .price b", "a=>a.map(e=>Math.round(e.getBoundingClientRect().top))")
        fel = [(y[i], y[i + 1]) for i in range(0, len(y) - 1, 2) if abs(y[i] - y[i + 1]) > 3]
        assert not fel, (w, fel)
        assert g.eval_on_selector(".nav .logo", "e=>e.getBoundingClientRect().height") >= 44
    klar("priser i linje")

    # 7. Riktigt stora skärmar använder bredden
    for w, minst in ((1366, 1200), (1920, 1400), (2560, 1600)):
        g = ny(b, w, 1000); g.goto(B + "handla/"); g.wait_for_timeout(300)
        bredd = g.eval_on_selector(".nav-in", "e=>e.getBoundingClientRect().width"); assert bredd >= minst, (w, bredd)
        assert g.evaluate("document.documentElement.scrollWidth<=innerWidth")
    klar("stora skärmar")

    # 8. Utskrift: svart på vitt utan menyer
    g = ny(b, 900, 1100); g.goto(B + "villkor/"); g.emulate_media(media="print"); g.wait_for_timeout(200)
    assert not g.locator("#nav").is_visible() and not g.locator("body>footer").is_visible() and g.locator("[data-view=villkor] h1").is_visible()
    assert g.evaluate("getComputedStyle(document.body).backgroundColor") == "rgb(255, 255, 255)"
    g.screenshot(path="tests/out/utskrift.png")
    klar("utskrift")

    assert not err, err
    b.close()
print("gast.py klar")
