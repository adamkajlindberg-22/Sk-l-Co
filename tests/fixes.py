"""Rättningar efter genomgången av alla flöden (version 13): Glasväggen, set till dukningen, Glasguiden,
Glas-swipe, sök, butikens adresser, varukorg, kassa, produktsidan och glassommelierens reservsvar."""
import os, json
from playwright.sync_api import sync_playwright

B = "http://localhost:8765/"
errs = []
STORE = "JSON.parse(localStorage.getItem('skal-glasskap-v1')||'{}')"


def run(p, name, opts, lang="sv"):
    b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None)
    ctx = b.new_context(**opts)
    ctx.add_init_script("localStorage.setItem('skal-consent','no');" + ("localStorage.setItem('skal-lang','en');" if lang == "en" else "")
                        + "if(!sessionStorage.getItem('t')){localStorage.removeItem('skal-cart');localStorage.removeItem('skal-glasskap-v1');sessionStorage.setItem('t','1')}")
    pg = ctx.new_page()
    pg.on("pageerror", lambda e: errs.append(name + ": " + str(e)))
    pg.route("**/*", lambda r: r.abort() if any(h in r.request.url for h in ("jsdelivr", "gstatic", "googletagmanager")) else r.continue_())
    mobile = name == "mobil"
    go = lambda path: (pg.goto(B + path, wait_until="networkidle"), pg.wait_for_timeout(250))
    js = pg.evaluate
    wait = pg.wait_for_timeout
    opened = lambda: "open" in (pg.get_attribute("#modal", "class") or "")

    def ask(q):
        js("q=>{document.querySelector('#concIn').value=q;document.querySelector('#concForm').requestSubmit()}", q)
        wait(900)
        return js("[...document.querySelectorAll('#msgs .msg.bot')].pop().innerText")

    if lang == "en":
        # Engelska: sommelieren och sökningen förstår engelska ord
        go("handla/"); wait(1200)
        js("document.querySelector('#concBtn').click()"); wait(500)
        a = ask("red wine glasses")
        assert "Dessert" not in a and "Bourgogne" in a, a
        js("document.querySelector('#concX').click()"); wait(300)
        js("document.querySelector('#searchBtn').click()"); wait(400)
        pg.fill("#sIn", "wine glasses"); wait(500)
        hits = js("[...document.querySelectorAll('#sRes .hit b')].map(x=>x.textContent)")
        assert hits and all("Dessert" not in h for h in hits), hits
        ctx.close(); b.close(); return

    # Glasväggen: hela glaset går att klicka på, och Enter öppnar utan att stänga igen
    go("glasvaggen/")
    box = js("(()=>{const g=document.querySelector('#wall g.g');g.scrollIntoView({block:'center',behavior:'instant'});const r=g.querySelector('path').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()")
    pg.mouse.click(*box); wait(700)
    assert opened() and "/glas/" in pg.url, (name, "vägg klick", pg.url)
    pg.keyboard.press("Escape"); wait(500)
    if not mobile:
        js("document.querySelector('#wall g.g').focus()")
        pg.keyboard.press("Enter"); wait(700)
        assert opened() and "/glas/" in pg.url, "Enter på glas ska hålla produkten öppen"
        pg.keyboard.press("Escape"); wait(500)

    # Färdiga set till dukningen: alla glas följer med och antalet stannar vid studions tak
    go("set/")
    js("(()=>{const c=document.querySelector('#setList [data-settable]').closest('[data-set]');window.__k=c.dataset.set})()")
    for _ in range(16):
        js("document.querySelector(`#setList [data-set=\"${__k}\"] [data-sg$='~1']`).click()")
    names = js("[...document.querySelectorAll(`#setList [data-set=\"${__k}\"] .setc-l b`)].map(x=>x.textContent)")
    js("document.querySelector(`#setList [data-set=\"${__k}\"] [data-settable]`).click()"); wait(700)
    assert pg.url.endswith("/dukning/") and pg.inner_text("#gNum") == "12", (pg.url, pg.inner_text("#gNum"))
    det = pg.inner_text("#tDetail")
    assert all(n in det for n in names), (names, det)
    assert "12" in pg.inner_text("#tWhy")
    # Ovanifrån: alla glas står på bordet
    js("document.querySelector('[data-tv=\"top\"]').click()"); wait(300)
    off = js("[...document.querySelectorAll('#tableSvg circle')].filter(c=>+c.getAttribute('r')<16).filter(c=>{const x=+c.getAttribute('cx'),y=+c.getAttribute('cy'),r=+c.getAttribute('r');return x-r<110||x+r>890||y-r<110||y+r>450}).length")
    assert off == 0, f"{off} glas står utanför bordet ovanifrån"
    # Beskriv middagen: "inget vin" och "kvinnor" ger inget vinglas
    pg.fill("#menuIn", "Tjejkväll för fyra kvinnor, inget vin"); js("document.querySelector('#menuGo').click()"); wait(900)
    assert not js("document.querySelector('#tr-vin').checked") and pg.inner_text("#gNum") == "4", "inget vin ska ge inget vinglas"
    # En tom dukning kan inte sparas
    js("document.querySelectorAll('[data-tr]').forEach(c=>{if(c.checked)c.click()})"); wait(200)
    assert js("document.querySelector('#tSave').disabled&&document.querySelector('#tCopy').disabled")

    # Glasguiden: ett glas visas en gång, antalet räknar förpackningar och svaren ligger kvar efter omladdning
    go("glasguiden/")
    for vals in (["vitt", "champagne"], [], [], ["munblast"]):
        for v in vals: js("v=>document.querySelector(`#fq [data-fa='${v}']`).click()", v)
        js("document.querySelector('#fNext').click()"); wait(120)
    js("document.querySelector(`#fq [data-fa='0']`).click()"); wait(120)
    js("document.querySelector(`#fq [data-fa='6']`).click()"); wait(300)
    picks = js("[...document.querySelectorAll('#fq .pick b')].map(x=>x.textContent)")
    assert picks and len(picks) == len(set(picks)), ("samma glas två gånger", picks)
    packs = js("[...document.querySelectorAll('#fq .pick [data-add]')].map(b=>[b.dataset.add,+b.dataset.qty])")
    total = pg.inner_text("#fq .ftotal span")
    pk = js("ids=>ids.map(([id,q])=>q*(+document.querySelector(`[data-add='${id}']`).closest('.pick').innerText.match(/(\\d+)-pack/)?.[1]||1))", packs)
    assert str(sum(pk)) + " glas" in total, (total, pk)
    if any(js("!!document.querySelector('#fq [data-fswap]')") for _ in [0]):
        js("document.querySelector('#fq [data-fswap]').click()"); wait(200)
    before = js("[...document.querySelectorAll('#fq .pick b,#fq .match')].map(x=>x.textContent)")
    ts = js(STORE + ".finder.ts")
    pg.reload(wait_until="networkidle"); wait(400)
    assert js("[...document.querySelectorAll('#fq .pick b,#fq .match')].map(x=>x.textContent)") == before, "förslagen ska vara samma efter omladdning"
    go("om/")
    assert js(STORE + ".finder.ts") == ts, "en sidvisning ska inte spara om Glasguiden"
    # Ändra ett svar: tillbaka till förslagen direkt
    go("glasguiden/")
    js("document.querySelector('#fq [data-fedit=\"4\"]').click()"); wait(150)
    js("document.querySelector(`#fq [data-fa='300']`).click()"); wait(250)
    assert js("!!document.querySelector('#fq .fres')"), "efter en ändring ska förslagen visas igen"
    # Spara två gånger ger en rad
    js("document.querySelector('#fSave').click();document.querySelector('#fSave').click()"); wait(200)
    assert js(STORE + ".saved.filter(x=>x.type==='guide').length") == 1

    # Glas-swipe: snabba klick räknas som ett svep, och stilen sparas en gång
    go("upptack/")
    vis = js("(()=>{const r=document.querySelector('#sbtns').getBoundingClientRect();return r.bottom<=innerHeight+2})()")
    assert vis, f"{name}: knapparna i Glas-swipe ska synas utan att scrolla"
    js("for(let i=0;i<3;i++)document.querySelector('[data-sw=\"yes\"]').click()"); wait(500)
    assert js("document.querySelector('[data-sw=\"save\"]').disabled"), "Spara ska vila på en stämningsbild"
    assert pg.inner_text("#profile").count("1 av") == 1, pg.inner_text("#profile")[-60:]
    for _ in range(40):
        if js("!!document.querySelector('#swAgain')"): break
        js("document.querySelector('[data-sw=\"yes\"]').click()"); wait(330)
    assert js("!!document.querySelector('#swAgain')")
    js("document.querySelector('[data-sw=\"undo\"]').click()"); wait(300)
    js("document.querySelector('[data-sw=\"yes\"]').click()"); wait(500)
    assert js(STORE + ".saved.filter(x=>x.type==='swipe').length") == 1

    # Butiken: Handla visar allt även efter en kategori, och bakåt går kategori för kategori
    go("handla/vinglas/")
    n_cat = len(pg.query_selector_all("#products .card"))
    js("document.querySelector('a[href=\"om/\"]').click()"); wait(500)
    js("document.querySelector('a[href=\"handla/\"]').click()"); wait(600)
    assert pg.url.endswith("/handla/") and len(pg.query_selector_all("#products .card")) > n_cat, (pg.url, n_cat)
    go("om/")
    js("document.querySelector('a[href=\"handla/vinglas/\"]').click()"); wait(500)
    js("document.querySelector('a[href=\"handla/whiskyglas/\"]').click()"); wait(500)
    assert pg.url.endswith("/handla/whiskyglas/"), pg.url
    pg.go_back(); wait(500)
    assert pg.url.endswith("/handla/vinglas/"), "bakåt ska gå till förra kategorin, inte " + pg.url
    assert pg.title().startswith("Vinglas"), pg.title()

    # Sök: Enter på en träff öppnar den, hela ord gäller och antal förstås
    js("document.querySelector('#searchBtn').click()"); wait(400)
    pg.fill("#sIn", "kupa"); wait(400)
    if not mobile:
        pg.keyboard.press("ArrowDown"); pg.keyboard.press("Enter"); wait(800)
        assert opened() and "/glas/" in pg.url, "Enter på en sökträff ska öppna produkten"
        assert "Kupa" in pg.title(), pg.title()
        pg.keyboard.press("Escape"); wait(500)
        assert not pg.title().startswith("Kupa"), "titeln ska gå tillbaka när produkten stängs"
        js("document.querySelector('#searchBtn').click()"); wait(400)
    chips = lambda q: (pg.fill("#sIn", q), wait(350), js("[...document.querySelectorAll('#sRes .ichip')].map(x=>x.firstChild.textContent)"))[2]
    assert chips("vintage") == ["Vintage"], chips("vintage")
    assert "Hemmabar" not in chips("underbar present")
    assert any("200" in c for c in chips("6 vinglas för 1200 kr")), chips("6 vinglas för 1200 kr")
    pg.fill("#sIn", "öl"); wait(350)
    assert "Öl" in js("document.querySelector('#sRes .hit b').textContent"), "ölglaset ska komma först på öl"
    pg.keyboard.press("Escape"); wait(300)

    # Varukorg: gravyr med ~ i texten går att ändra, och högst 24 per rad
    go("glas/bourgogne/")
    js("document.querySelector('#oGrav').click()"); wait(100)
    pg.fill("#oGravTxt", "a~b")
    js("document.querySelector('#oWrap').click()"); wait(100)
    if mobile:
        assert pg.inner_text(".buybar b") == pg.inner_text("#pPrice"), "köpraden ska visa priset med tillval"
    js("document.querySelector('#pAdd').click()"); wait(300)
    # Köpet öppnar varukorgen ovanpå produkten. Escape stänger den, och resten ligger under Mer med glaset
    assert js("document.querySelector('#drawer').classList.contains('open')"), "varukorgen ska öppnas efter köp"
    pg.keyboard.press("Escape"); wait(400)
    assert js("document.querySelector('#modal').classList.contains('open')"), "produkten ska ligga kvar"
    js("document.querySelector('.pdp-more').open=true"); wait(100)
    # Ny lista två gånger ger en lista
    js("(()=>{const s=document.querySelector('#pList');s.value='__ny';s.dispatchEvent(new Event('change',{bubbles:true}))})()")
    pg.fill("#pListNew", "Bröllop"); js("document.querySelector('#pListGo').click()"); wait(150)
    js("document.querySelector('#pListGo').click()"); wait(150)
    assert js(STORE + ".lists.filter(l=>l.name==='Bröllop').length") == 1
    # Jag har detta glas går att ångra
    js("document.querySelector('#pOwn').click()"); wait(100)
    assert js(STORE + ".owned.length") == 1
    js("document.querySelector('#pOwn').click()"); wait(100)
    assert js(STORE + ".owned.length") == 0 and pg.get_attribute("#pOwn", "aria-pressed") == "false"
    pg.keyboard.press("Escape"); wait(400)
    js("document.querySelector('#cartBtn').click()"); wait(400)
    js("document.querySelector('#lines [data-q$=\"~1\"]').click()"); wait(200)
    qty = lambda: js("JSON.parse(localStorage.getItem('skal-cart')).map(l=>l.q)")
    assert qty() == [2], qty()
    js("document.querySelector('#lines [data-q$=\"~-1\"]').click()"); wait(200)
    assert qty() == [1]

    # Kassan: e-post krävs, adress vid hemleverans, och kvittot leder till köpet
    js("document.querySelector('#checkout').click()"); wait(500)
    js("document.querySelector('#coForm').requestSubmit()"); wait(300)
    assert js("!!document.querySelector('#coForm')"), "kassan ska kräva namn och e-post"
    pg.fill("#coName", "Test Person"); pg.fill("#coMail", "test@example.com")
    js("document.querySelector('#coForm input[value=\"hem\"]').click()"); wait(150)
    assert pg.is_visible("#coStreet")
    js("document.querySelector('#coForm').requestSubmit()"); wait(300)
    assert js("!!document.querySelector('#coForm')"), "hemleverans ska kräva adress"
    pg.fill("#coStreet", "Exempelgatan 1"); pg.fill("#coZip", "111 22"); pg.fill("#coCity", "Stockholm")
    js("document.querySelector('#coForm').requestSubmit()"); wait(400)
    o = js(STORE + ".orders[0]")
    assert o["del"] == "hem" and o["pay"] == "klarna" and o["ship"] == 89, o
    assert "mail" not in json.dumps(o) and "example.com" not in json.dumps(o), "e-posten ska inte sparas i visningsversionen"
    js("document.querySelector('[data-gkgo]').click()"); wait(700)
    assert pg.url.endswith("/glasskap/") and pg.get_attribute('#gk [data-gtab="kop"]', "aria-pressed") == "true", pg.url
    assert o["id"] in pg.inner_text("#gk")
    # Ångrat köp: glasen följer med tillbaka. Poängen är gömda (POINTS_ON) och ska stå på noll
    assert js(STORE + ".owned.some(x=>x.id==='bourgogne')") and js(STORE + ".points") == 0
    js("document.querySelector('#gk [data-anger]').click()"); wait(400)
    pg.fill("#aName", "Test Person"); js("document.querySelector('[name=aForm][value=fil]').click()")
    js("document.querySelector('#angerForm').requestSubmit()"); wait(300)
    js("document.querySelector('#aYes').click()"); wait(400)
    assert not js(STORE + ".owned.some(x=>x.id==='bourgogne')") and js(STORE + ".points") == 0, js(STORE + ".points")
    pg.keyboard.press("Escape"); wait(400)

    # Glassommelierens reserv: svarar på frågan, visar det som ryms först och gissar inte
    js("document.querySelector('#concBtn').click()"); wait(500)
    a = ask("Tål Kupa Karaff diskmaskin?")
    assert "handdisk" in a.lower() or "diskmaskin" in a.lower(), a
    a = ask("Vad väger Kupa Bourgogne?")
    assert "inte verifierad" in a, a
    a = ask("sex champagneglas till nyår för 1 500 kr")
    assert "6 glas" in a and "250 kr per glas" in a, a
    a = ask("Fyra tunna vinglas för 1 000 kr")
    assert ("Det här passar" in a and "över budget" not in a) or "Inget ryms i budgeten" in a, a
    a = ask("Jag vill ha ett vintage glas")
    assert "Bourgogne" not in a.split("\n")[0], a
    pg.keyboard.press("Escape"); wait(300)
    assert "open" not in pg.get_attribute("#conc", "class")
    ctx.close(); b.close()


with sync_playwright() as p:
    run(p, "dator", {"viewport": {"width": 1280, "height": 900}})
    run(p, "mobil", {**p.devices["iPhone 13"]})
    run(p, "engelska", {"viewport": {"width": 1280, "height": 900}}, "en")
assert not errs, errs
print("rättningar ok")
