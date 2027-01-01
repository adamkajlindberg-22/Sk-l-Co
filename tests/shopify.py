"""Shopify-kopplingen mot en låtsasbutik: priser och lager från Shopify, kassan går till Shopify."""
import json, os
from playwright.sync_api import sync_playwright

B = "http://localhost:8765/"
SRC = open("tests/out/site.src.js").read().replace('const SHOPIFY={domain:"",token:"",', 'const SHOPIFY={domain:"test.myshopify.com",token:"publik-test",', 1)
assert "test.myshopify.com" in SRC, "SHOPIFY-raden har ändrats, uppdatera testet"
sent = []
betald = []
lager = {}          # variant -> hur många Shopify har (saknas = gott om)
lage = {"pris": 749, "fel": False}

def node(handle, price, avail=True, was=None):
    return {"handle": handle, "availableForSale": avail, "variants": {"nodes": [{"id": "gid://shopify/ProductVariant/" + handle,
            "availableForSale": avail, "price": {"amount": str(price), "currencyCode": "SEK"}, "compareAtPrice": {"amount": str(was)} if was else None}]}}

def api(route):
    body = json.loads(route.request.post_data)
    if lage["fel"]: return route.fulfill(status=503, body="")
    assert route.request.headers.get("x-shopify-storefront-access-token") in ("publik-test", None)
    if "cartCreate" in body["query"]:
        inp = body["variables"]["input"]; sent.append(inp)
        # Som Shopify: räcker lagret inte sänks antalet, och det sägs bara i en varning
        kvar = dict(lager); rader = []
        for l in inp["lines"]:
            v = l["merchandiseId"]; n = min(l["quantity"], kvar.get(v, 999)); kvar[v] = kvar.get(v, 999) - n
            if n: rader.append({"quantity": n, "merchandise": {"id": v}})
        data = {"cartCreate": {"cart": {"id": "gid://shopify/Cart/abc", "checkoutUrl": "https://test.myshopify.com/cart/c/abc", "lines": {"nodes": rader}}, "userErrors": []}}
    elif "cart(id:" in body["query"]:
        assert body["variables"]["id"] == "gid://shopify/Cart/abc"
        data = {"cart": None if betald else {"id": "gid://shopify/Cart/abc"}}
    else:
        nodes = [node("bourgogne", lage["pris"], was=799), node("karaff", 899, avail=False), node("perla", 499), node("gravyr", 159)]
        data = {"products": {"pageInfo": {"hasNextPage": False, "endCursor": None}, "nodes": nodes}}
    route.fulfill(status=200, content_type="application/json", body=json.dumps({"data": data}))

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None)
    pg = b.new_page(service_workers="block", bypass_csp=True); errs = []; pg.set_default_timeout(8000)
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.add_init_script("localStorage.setItem('skal-consent','no');if(!sessionStorage.getItem('t')){sessionStorage.setItem('t','1');localStorage.removeItem('skal-cart')}")
    pg.route("**/assets/site.js*", lambda r: r.fulfill(status=200, content_type="application/javascript", body=SRC))
    pg.route("https://test.myshopify.com/api/**", api)
    pg.route("https://test.myshopify.com/cart/**", lambda r: r.fulfill(status=200, content_type="text/html", body="<title>Shopify kassa</title>"))

    # Kunden hinner välja innan Shopify har svarat. Då ligger valen kvar när priset kommer
    vanta = []; pg.unroute("https://test.myshopify.com/api/**"); pg.route("https://test.myshopify.com/api/**", lambda r: vanta.append(r))
    pg.goto(B + "glas/bourgogne/", wait_until="load"); pg.wait_for_timeout(300); pg.check("#oGrav"); pg.fill("#oGravTxt", "E & J 2027"); pg.click("#qPlus"); pg.click("#qPlus")
    pg.unroute("https://test.myshopify.com/api/**"); pg.route("https://test.myshopify.com/api/**", api); [api(r) for r in vanta]; pg.wait_for_function("document.querySelector('#modal .opts').textContent.includes('159')")
    val = pg.evaluate("[document.querySelector('#oGrav').checked,document.querySelector('#oGravTxt').value,document.querySelector('#qN').textContent,document.querySelector('#qSum').textContent]")
    assert val[:3] == [True, "E & J 2027", "3"] and "2 724" in val[3].replace("\xa0", " "), f"valen försvann när priset kom: {val}"
    pg.goto(B + "glas/bourgogne/", wait_until="networkidle"); pg.wait_for_timeout(400)
    txt = pg.inner_text("#modal")
    assert "749" in txt, "priset från Shopify syns inte"
    pg.click("#pAdd"); pg.keyboard.press("Escape"); pg.wait_for_timeout(300)

    # Slut i Shopify och glas som saknas i Shopify går inte att lägga i varukorgen
    pg.evaluate("location.hash='p-karaff'"); pg.wait_for_timeout(400)
    assert "Slut just nu" in pg.inner_text("#modal"), "slutsålt syns inte"
    assert pg.is_disabled("#pAdd"), "köpknappen ska vara avstängd för ett slutsålt glas"; pg.evaluate("document.querySelector('#pAdd').click()"); pg.wait_for_timeout(200)
    assert not pg.evaluate("document.querySelector('#drawer').classList.contains('open')"), "varukorgen ska inte öppnas för ett slutsålt glas"
    pg.keyboard.press("Escape"); pg.wait_for_timeout(300)
    assert pg.evaluate("JSON.parse(localStorage.getItem('skal-cart')).length") == 1, "slutsålt hamnade i varukorgen"

    pg.click("#cartBtn"); pg.wait_for_timeout(300)
    assert "749" in pg.inner_text("#total"), pg.inner_text("#total")
    with pg.expect_navigation(url="https://test.myshopify.com/cart/c/abc"):
        pg.click("#checkout")
    lines = sent[0]["lines"]
    assert lines[0]["merchandiseId"].endswith("/bourgogne") and lines[0]["quantity"] == 1, lines
    # Avbruten betalning: varukorgen finns kvar
    pg.goto(B + "handla/", wait_until="load"); pg.wait_for_timeout(700)
    assert pg.inner_text("#badge") == "1", "varukorgen försvann fast köpet inte är betalt"
    # Betald: varukorgen töms, glasen och köpet ligger i Mitt glasskåp, bara en gång
    betald.append(1)
    for _ in range(2):
        pg.goto(B + "handla/", wait_until="load"); pg.wait_for_timeout(700)
    st = pg.evaluate("JSON.parse(localStorage['skal-glasskap-v1'])")
    assert pg.evaluate("JSON.parse(localStorage['skal-cart']).length") == 0, "varukorgen ska tömmas efter köpet"
    assert [(o["id"], o["count"]) for o in st["owned"]] == [("bourgogne", 2)], st["owned"]
    assert len(st["orders"]) == 1 and st["orders"][0]["total"] == 749, st["orders"]
    assert pg.evaluate("localStorage.getItem('skal-shop-kop')") is None

    # Tilläggen följer Shopify: gravyren kostar 159 där, och inslagningen finns inte och erbjuds inte
    pg.goto(B + "glas/bourgogne/", wait_until="load"); pg.wait_for_timeout(700)
    opts = pg.inner_text("#modal .opts"); assert "159" in opts and "149" not in opts and "inslagning" not in opts, opts
    toast = lambda: pg.inner_text(".toast")
    BG = "gid://shopify/ProductVariant/bourgogne"
    betald.clear()
    def korg(q):
        if not pg.url.startswith(B): pg.goto(B + "handla/", wait_until="load")
        pg.evaluate("q=>{localStorage.setItem('skal-cart',JSON.stringify([{key:'bourgogne||',id:'bourgogne',q,grav:'',wrap:false,items:null}]));localStorage.removeItem('skal-shop-kop')}", q)
        pg.goto(B + "handla/", wait_until="load"); pg.wait_for_timeout(700); pg.click("#cartBtn"); pg.wait_for_timeout(300)
    antal = lambda: pg.evaluate("JSON.parse(localStorage['skal-cart']).map(l=>l.q)")
    # Fler än som finns i lager: antalet sänks, kunden får veta det och stannar kvar. Nästa tryck går till kassan
    lager[BG] = 5; korg(8); pg.click("#checkout"); pg.wait_for_timeout(500)
    assert pg.url.startswith(B) and "bara 5 förpackningar kvar" in toast() and antal() == [5], (pg.url, toast(), antal())
    assert pg.evaluate("localStorage.getItem('skal-shop-kop')") is None, "köpet får inte räknas som påbörjat"
    with pg.expect_navigation(url="https://test.myshopify.com/cart/c/abc"): pg.click("#checkout")
    assert sent[-1]["lines"][0]["quantity"] == 5
    # Medan Shopify svarar går varukorgen inte att ändra, och en ändring från en annan flik stoppar resan till kassan
    korg(2); vanta = []; pg.unroute("https://test.myshopify.com/api/**"); pg.route("https://test.myshopify.com/api/**", lambda r: vanta.append(r) if "cartCreate" in r.request.post_data else api(r)); pg.click("#checkout"); pg.wait_for_timeout(400)
    assert pg.evaluate("[document.querySelector('#lines').inert,document.querySelector('#checkout').disabled,document.querySelector('#checkout').textContent]") == [True, True, "Öppnar kassan"] and len(vanta) == 1
    pg.evaluate("()=>{const k='skal-cart',c=JSON.parse(localStorage[k]);c[0].q=5;const v=JSON.stringify(c);localStorage[k]=v;dispatchEvent(new StorageEvent('storage',{key:k,newValue:v}))}"); api(vanta[0]); pg.wait_for_timeout(400)
    assert pg.url.startswith(B) and "Varukorgen ändrades" in toast() and antal() == [5] and pg.is_enabled("#checkout") and pg.inner_text("#checkout") == "Till kassan" and not pg.evaluate("document.querySelector('#lines').inert"), (pg.url, toast(), antal())
    pg.unroute("https://test.myshopify.com/api/**"); pg.route("https://test.myshopify.com/api/**", api)
    # Tar slut i sista stund
    lager[BG] = 0; korg(2); pg.click("#checkout"); pg.wait_for_timeout(500)
    assert pg.url.startswith(B) and "slut just nu" in toast() and pg.is_disabled("#checkout"), toast()
    lager.clear()
    # Priset ändras medan sidan är öppen: kunden får se den nya summan före kassan
    korg(1); lage["pris"] = 779; n = len(sent); pg.click("#checkout"); pg.wait_for_timeout(500)
    assert pg.url.startswith(B) and "Priserna har uppdaterats" in toast() and "779" in pg.inner_text("#total") and len(sent) == n, toast()
    with pg.expect_navigation(url="https://test.myshopify.com/cart/c/abc"): pg.click("#checkout")
    # Shopify svarar inte: varukorgen finns kvar och kassan går igen när butiken svarar
    lage["fel"] = True; korg(1); pg.click("#checkout"); pg.wait_for_timeout(500)
    assert "Kassan svarar inte" in toast() and antal() == [1] and pg.is_enabled("#checkout"), toast()
    lage["fel"] = False; pg.click("#checkout"); pg.wait_for_timeout(600)
    if pg.url.startswith(B):
        with pg.expect_navigation(url="https://test.myshopify.com/cart/c/abc"): pg.click("#checkout")
    lage["pris"] = 749

    # Testbutiken: bara i en flik öppnad med ?testbutik, och adressen kan inte komma från länken
    bas = open("tests/out/site.src.js").read()
    assert 'const SHOPTEST={domain:"' in bas
    import re
    TEST = re.sub(r'const SHOPTEST=\{domain:"[^"]*",token:"[^"]*"\}', 'const SHOPTEST={domain:"test.myshopify.com",token:"publik-test"}', re.sub(r'const SHOPIFY=\{domain:"[^"]*",token:"[^"]*"', 'const SHOPIFY={domain:"",token:""', bas))
    c2 = b.new_context(service_workers="block", bypass_csp=True); c2.add_init_script("localStorage.setItem('skal-consent','no')")
    c2.route("**/assets/site.js*", lambda r: r.fulfill(status=200, content_type="application/javascript", body=TEST))
    c2.route("https://test.myshopify.com/api/**", api)
    t = c2.new_page(); t.on("pageerror", lambda e: errs.append(str(e)))
    vart = []; t.on("request", lambda r: vart.append(r.url))
    def pris(url):
        t.goto(B + url, wait_until="load"); t.wait_for_timeout(700); return t.inner_text("#modal")
    assert "699" in pris("glas/bourgogne/") and not t.query_selector(".shoptest"), "testbutiken syns för vanliga besökare"
    assert "749" in pris("glas/bourgogne/?testbutik=ond.example.com") and t.is_visible(".shoptest"), "testbutiken slogs inte på"
    assert not [u for u in vart if "ond.example.com" in u and not u.startswith(B)], "adressen lästes från länken"
    assert "749" in pris("glas/bourgogne/"), "testläget ska ligga kvar i fliken"
    assert "699" in pris("glas/bourgogne/?testbutik=av") and not t.query_selector(".shoptest"), "testläget går inte att stänga av"
    c2.close()

    # En öppen butik svarar utan nyckel (Tokenless access). Då behövs inte kanalen Headless, och ingen tom nyckel får skickas med
    utan = []; c3 = b.new_context(service_workers="block", bypass_csp=True); c3.add_init_script("localStorage.setItem('skal-consent','no')")
    c3.route("**/assets/site.js*", lambda r: r.fulfill(status=200, content_type="application/javascript", body=SRC.replace("publik-test", "")))
    def fri(route):
        utan.append("x-shopify-storefront-access-token" in route.request.headers); api(route)
    c3.route("https://test.myshopify.com/api/**", fri); t = c3.new_page(); t.goto(B + "glas/bourgogne/", wait_until="load"); t.wait_for_timeout(700)
    assert "749" in t.inner_text("#modal") and utan and not any(utan), f"utan nyckel ska priserna ändå komma: {utan}"
    c3.close()

    print("shopify ok", lines, errs)
    assert not errs, errs
    b.close()
