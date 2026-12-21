"""Shopify-kopplingen mot en låtsasbutik: priser och lager från Shopify, kassan går till Shopify."""
import json, os
from playwright.sync_api import sync_playwright

B = "http://localhost:8765/"
SRC = open("docs/assets/site.js").read().replace('const SHOPIFY={domain:"",token:"",', 'const SHOPIFY={domain:"test.myshopify.com",token:"publik-test",', 1)
assert "test.myshopify.com" in SRC, "SHOPIFY-raden har ändrats, uppdatera testet"
sent = []
betald = []

def node(handle, price, avail=True, was=None):
    return {"handle": handle, "availableForSale": avail, "variants": {"nodes": [{"id": "gid://shopify/ProductVariant/" + handle,
            "availableForSale": avail, "price": {"amount": str(price), "currencyCode": "SEK"}, "compareAtPrice": {"amount": str(was)} if was else None}]}}

def api(route):
    body = json.loads(route.request.post_data)
    assert route.request.headers.get("x-shopify-storefront-access-token") == "publik-test"
    if "cartCreate" in body["query"]:
        sent.append(body["variables"]["input"])
        data = {"cartCreate": {"cart": {"id": "gid://shopify/Cart/abc", "checkoutUrl": "https://test.myshopify.com/cart/c/abc"}, "userErrors": []}}
    elif "cart(id:" in body["query"]:
        assert body["variables"]["id"] == "gid://shopify/Cart/abc"
        data = {"cart": None if betald else {"id": "gid://shopify/Cart/abc"}}
    else:
        nodes = [node("bourgogne", 749, was=799), node("karaff", 899, avail=False), node("perla", 499)]
        data = {"products": {"pageInfo": {"hasNextPage": False, "endCursor": None}, "nodes": nodes}}
    route.fulfill(status=200, content_type="application/json", body=json.dumps({"data": data}))

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None)
    pg = b.new_page(service_workers="block"); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.add_init_script("localStorage.setItem('skal-consent','no');if(!sessionStorage.getItem('t')){sessionStorage.setItem('t','1');localStorage.removeItem('skal-cart')}")
    pg.route("**/assets/site.js*", lambda r: r.fulfill(status=200, content_type="application/javascript", body=SRC))
    pg.route("https://test.myshopify.com/api/**", api)
    pg.route("https://test.myshopify.com/cart/**", lambda r: r.fulfill(status=200, content_type="text/html", body="<title>Shopify kassa</title>"))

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

    # Testbutiken: bara i en flik öppnad med ?testbutik, och adressen kan inte komma från länken
    bas = open("docs/assets/site.js").read()
    assert 'const SHOPTEST={domain:"' in bas
    import re
    TEST = re.sub(r'const SHOPTEST=\{domain:"[^"]*",token:"[^"]*"\}', 'const SHOPTEST={domain:"test.myshopify.com",token:"publik-test"}', re.sub(r'const SHOPIFY=\{domain:"[^"]*",token:"[^"]*"', 'const SHOPIFY={domain:"",token:""', bas))
    c2 = b.new_context(service_workers="block"); c2.add_init_script("localStorage.setItem('skal-consent','no')")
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

    print("shopify ok", lines, errs)
    assert not errs, errs
    b.close()
