"""Version 68: samtycket följs åt mellan flikar, mätpunkter får aldrig det privata efter #, en tom delad lista,
en gäst som markerar ett köp utan nät, och summorna i orderbekräftelsen med rabatter.
Kräver: npm run dev och npm run build (tests/out/site.src.js). Mejlets summor kräver pip install python-liquid, annars hoppas de över."""
import json
import os
import sys
from concurrent.futures import ThreadPoolExecutor
from playwright.sync_api import sync_playwright

B = "http://localhost:8765/"
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = open(os.path.join(HERE, "out", "site.src.js"), encoding="utf8").read()
FAKE = open(os.path.join(HERE, "fake-firebase.js"), encoding="utf8").read()
M = "/* En form som saknar silhuett"
assert SRC.count(M) == 1
fel = []


def ok(v, txt):
    if not v: fel.append(txt); print("FEL ", txt)


def ctx(b, init=""):
    c = b.new_context(viewport={"width": 1366, "height": 800}, reduced_motion="reduce", service_workers="block")
    c.add_init_script("sessionStorage.setItem('skal-nudge','1');" + init)
    body = SRC.replace(M, "window.__ev=__s=>eval(__s);\n" + M, 1)
    c.route(lambda u: not u.startswith(B), lambda r: r.abort())
    c.route("https://www.gstatic.com/**", lambda r: r.fulfill(status=200, content_type="application/javascript", body=FAKE))
    c.route("**/assets/site.js*", lambda r: r.fulfill(status=200, content_type="application/javascript", body=body))
    return c


def start(pw):
    return pw.chromium.launch(executable_path=os.environ.get("CHROME") or None, args=["--no-sandbox"])


def samtycke():
    with sync_playwright() as pw:
        b = start(pw); c = ctx(b); x, y = c.new_page(), c.new_page()
        for p in (x, y): p.goto(B + "?samtycke", wait_until="load"); p.wait_for_timeout(500)
        ok(x.is_visible("#consent") and y.is_visible("#consent"), "rutan ska synas i båda flikarna")
        x.click("[data-consent='yes']"); y.wait_for_timeout(400)
        ok(not y.is_visible("#consent"), "svaret i en flik ska gälla den andra")
        ok(y.evaluate("window.__ev('consent')") == "yes", "den andra fliken vet inte om svaret")
        x.evaluate("window.__ev(\"setConsent('no')\")"); y.wait_for_timeout(300)
        n = y.evaluate("(window.dataLayer||[]).length"); y.evaluate("window.__ev(\"track('tool_use',{tool:'x'})\")")
        ok(y.evaluate("(window.dataLayer||[]).length") == n, "den andra fliken mäter efter ett nej")
        b.close()


def adress():
    """Hälsningen och listans id ligger efter # och får aldrig följa med i en mätpunkt"""
    with sync_playwright() as pw:
        b = start(pw); c = ctx(b, "localStorage.setItem('skal-consent','yes');"); p = c.new_page()
        for u in ("skal/#s-eyJoZWoiOiJoZW1saWd0In0", "#lista-abcdefghij", "handla/"):
            p.goto(B + u, wait_until="load"); p.wait_for_timeout(500)
            d = p.evaluate("JSON.stringify((window.dataLayer||[]).filter(x=>x&&x.page_location))")
            ok("page_location" in d, f"{u}: ingen sidvisning mättes")
            ok("#" not in d and "abcdefghij" not in d and "eyJ" not in d, f"{u}: det privata följde med: {d[:200]}")
        b.close()


def lista():
    with sync_playwright() as pw:
        b = start(pw); errs = []
        seed = {"listor": {"abcdefghij": {"meta": {"owner": "u9", "ownerName": "Sara", "name": "Tomma listan", "type": "egen", "ts": 1}},
                           "abcdefghik": {"meta": {"owner": "u9", "ownerName": "Sara", "name": "Listan", "type": "egen", "items": ["nora", "bolja"], "ts": 1}}}}
        c = ctx(b, "localStorage.setItem('skal-consent','no');window.__fdb={data:" + json.dumps(seed) + ",subs:[]};"); p = c.new_page(); p.on("pageerror", lambda e: errs.append(str(e)))
        p.goto(B + "#lista-abcdefghij", wait_until="load"); p.wait_for_timeout(1200)
        t = p.inner_text("#listaV"); ok("Tomma listan" in t and "Listan är tom" in t, f"en tom lista ska säga att den är tom: {t[:160]}")
        p.goto(B + "om/", wait_until="load"); p.goto(B + "#lista-abcdefghik", wait_until="load"); p.wait_for_timeout(1200)
        p.evaluate("window.__ev('AUTH.rt.set=()=>new Promise(()=>{});0')")
        p.click("[data-lvbuy='nora']"); p.fill("#lvName", "Moster Eva"); p.click("#lvForm .btn-ink"); p.wait_for_timeout(300)
        ok(p.is_disabled("#lvForm .btn-ink"), "knappen ska vila medan markeringen skickas")
        p.wait_for_timeout(10300)
        ok(p.is_visible("#lvForm") and p.is_enabled("#lvForm .btn-ink") and p.input_value("#lvName") == "Moster Eva", "utan nät ska gästen kunna prova igen")
        ok("nät" in p.inner_text(".toast"), "gästen ska få veta att nätet saknas")
        ok(not errs, f"skriptfel: {errs}"); b.close()


def mejl():
    """Delsumma, rabatt och frakt i orderbekräftelsen ska bli totalen. Beloppen är i ören, som hos Shopify"""
    try:
        from liquid import Environment
    except ImportError:
        print("hoppar över mejlets summor (pip install python-liquid)"); return
    import re
    env = Environment(); env.filters["money"] = lambda *a: f"¤{int(a[-1])}¤"; env.filters["img_url"] = lambda *a, **k: ""
    mall = (env.parse if hasattr(env, 'parse') else env.from_string)(open(os.path.join(HERE, "..", "shopify", "mejl", "orderbekraftelse.liquid"), encoding="utf8").read())
    rad = [{"title": "Nora", "quantity": 2, "final_line_price": 91800, "variant": {"title": "Default Title"}, "image": None}]
    for namn, rab, sub, frakt, tot in [
        ("utan rabatt", [], 91800, 8900, 100700),
        ("tio procent på ordern", [{"target_type": "line_item", "target_selection": "all", "total_allocated_amount": 9180, "title": "TIO"}], 82620, 8900, 91520),
        ("fri frakt", [{"target_type": "shipping_line", "target_selection": "all", "total_allocated_amount": 8900, "title": "FRAKT"}], 91800, 8900, 91800),
        ("båda", [{"target_type": "line_item", "target_selection": "all", "total_allocated_amount": 9180, "title": "TIO"}, {"target_type": "shipping_line", "target_selection": "all", "total_allocated_amount": 8900, "title": "FRAKT"}], 82620, 8900, 82620)]:
        h = mall.render(dict(subtotal_line_items=rad, line_items=rad, discount_applications=rab, subtotal_price=sub, shipping_price=frakt, total_price=tot, tax_price=tot // 5, shipping_method={"title": "Ombud"}, customer={"first_name": "Eva"}, order_name="#1", order_status_url="#", shipping_address={"name": "Eva"}, requires_shipping=True))
        t = re.sub(r"\s+", " ", re.sub(r"<[^<>]+>", " ", h))
        def tal(ord_):
            m = re.search(ord_ + r"[^¤]{0,60}¤(-?\d+)¤", t); return int(m[1]) if m else None
        d, r, f, s = tal("Delsumma"), tal("Rabatt") or 0, 0 if re.search(r"Frakt[^¤]{0,60}(?:Fri|Ingår)", t) else tal("Frakt"), tal("(?:Totalt|Summa|Att betala)")
        ok(None not in (d, f, s), f"{namn}: raderna hittas inte: {d} {r} {f} {s}")
        if None not in (d, f, s): ok(d - abs(r) + f == s == tot, f"{namn}: {d} - {r} + {f} ska bli {tot}, står {s}")


if __name__ == "__main__":
    with ThreadPoolExecutor(4) as ex:
        for f in [ex.submit(x) for x in (samtycke, adress, lista, mejl)]: f.result()
    if fel: print(len(fel), "fel"); sys.exit(1)
    print("ok: samtycke, adresser, delade listor och mejlets summor")
