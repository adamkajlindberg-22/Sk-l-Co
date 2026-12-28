"""Version 66: inloggningen hämtas från Google först när den behövs. Vanliga besök går utan ett enda anrop dit.
Och: den som kommer direkt till ett glas ser ingen ring runt krysset, tangentbordet håller sig i rutan, Se hemma heter som det står."""
import os, json, time
from playwright.sync_api import sync_playwright
B = "http://localhost:8765/"
FAKE = open(os.path.join(os.path.dirname(__file__), "fake-konto.js"), encoding="utf8").read()
fel = []
def ok(c, t):
    print(("ok   " if c else "FEL  ") + t)
    if not c: fel.append(t)
def ny(b, w=1280, h=800, ls={}, svar="ja", vanta=0, lang="sv"):
    c = b.new_context(viewport={"width": w, "height": h}, is_mobile=w < 700, has_touch=w < 700, reduced_motion="reduce", service_workers="block")
    s = {"skal-consent": "no", "skal-lang": lang, **ls}
    c.add_init_script("if(!localStorage.getItem('__s')){localStorage.setItem('__s','1');" + "".join(f"localStorage.setItem({json.dumps(k)},{json.dumps(v if isinstance(v, str) else json.dumps(v))});" for k, v in s.items()) + "}")
    c.g = []; c.svar = svar
    def rt(r):
        c.g.append(r.request.url)
        if vanta: time.sleep(vanta)
        r.fulfill(status=200, content_type="application/javascript", body=FAKE) if c.svar == "ja" else r.abort()
    c.route("https://www.gstatic.com/**", rt); c.set_default_timeout(6000)
    p = c.new_page(); p.errs = []; p.on("pageerror", lambda e: p.errs.append(str(e))); return c, p
oppen = lambda p: p.evaluate("document.querySelector('#modal').classList.contains('open')&&document.querySelector('#modal').dataset.kind||''")
toast = lambda p: p.inner_text("#toast")
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.environ.get("CHROME") or None)
    # 1. Vanliga sidor frågar aldrig Google
    c, p = ny(b)
    for u in ["", "handla/", "glas/nora/", "hitta/", "glasguiden/", "dukning/", "drinkar/negroni/", "journal/", "skal/", "villkor/"]:
        p.goto(B + u, wait_until="load"); p.wait_for_timeout(350)
    ok(not c.g, f"tio sidor utan ett anrop till Google {c.g[:2]}")
    # 2. Mitt glasskåp hämtar den, och rutan öppnas direkt
    p.goto(B + "glasskap/", wait_until="load"); p.wait_for_timeout(600); ok(len(c.g) >= 3, "Mitt glasskåp hämtar inloggningen")
    p.click("[data-login=up] >> nth=0"); p.wait_for_timeout(200); ok(oppen(p) == "login", "Skapa konto öppnas direkt"); ok(not p.errs, f"inga skriptfel {p.errs}"); c.close()
    # 3. Första hjärtat: rutan kommer, en gång
    c, p = ny(b, 390, 844); p.goto(B + "handla/", wait_until="load"); p.wait_for_timeout(400); p.click("#products [data-fav] >> nth=0"); p.wait_for_selector("#loginForm"); ok(True, "första hjärtat visar rutan")
    p.keyboard.press("Escape"); p.wait_for_timeout(300); p.click("#products [data-fav] >> nth=1"); p.wait_for_timeout(700); ok(oppen(p) == "", "andra hjärtat visar den inte igen"); c.close()
    # 4. Den som har loggat in förut får den vid start, och blir inte ombedd att logga in medan den hämtas
    U = {"uid": "u1", "displayName": "Karin", "email": "k@x.se", "emailVerified": True, "providerData": [{"providerId": "password"}]}
    c, p = ny(b, ls={"__fuser": U, "skal-har-konto": "1"}, vanta=.25); p.goto(B + "handla/", wait_until="load"); p.click("#products [data-fav] >> nth=0"); p.wait_for_timeout(2600)
    ok(len(c.g) >= 3 and oppen(p) == "", "den som är inloggad får ingen fråga om konto"); ok("inloggad som" in p.inner_text("#userSr"), "namnet syns i menyn"); c.close()
    # 5. Segt nät: besked, sedan rutan. Har man gått vidare till en annan sida öppnas den inte
    c, p = ny(b, vanta=.5); p.goto(B + "glas/nora/", wait_until="load"); p.evaluate("closeBtn=document.querySelector('#modal .x');closeBtn.click()"); p.wait_for_timeout(300)
    p.evaluate("(()=>{const x=document.createElement('button');x.dataset.login='in';x.id='prov';document.body.append(x);x.click()})()"); p.wait_for_timeout(800)
    ok("Ett ögonblick" in toast(p), "segt nät: beskedet kommer"); p.wait_for_selector("#loginForm"); ok(True, "rutan öppnas när inloggningen är hämtad"); c.close()
    # 6. Utan nät: ett besked, och nästa tryck försöker igen
    c, p = ny(b, svar="nej"); p.goto(B + "glasskap/", wait_until="load"); p.wait_for_timeout(500); p.click("[data-login=in] >> nth=0"); p.wait_for_timeout(500)
    ok("Kontrollera nätet" in toast(p) and oppen(p) == "", "utan nät: beskedet säger vad man kan göra")
    p.goto(B + "#tillsammans", wait_until="load"); p.wait_for_timeout(900); n = len(c.g); p.wait_for_timeout(900); ok(len(c.g) == n and n < 20, f"grupperna frågar inte om och om igen utan nät ({n})")
    ok(p.is_visible("#swLobby"), "gruppens sida visas ändå"); ok(not p.errs, f"inga skriptfel {p.errs}"); c.close()
    # 7. Direkt till ett glas: ingen ring runt krysset, tabb håller sig i rutan
    for w, h in ((1280, 800), (390, 844)):
        c, p = ny(b, w, h); p.goto(B + "glas/bourgogne/", wait_until="load"); p.wait_for_timeout(700)
        s = p.evaluate("(()=>{const x=document.querySelector('#modal .x'),a=document.activeElement;return [a.className,getComputedStyle(a).outlineStyle,a===x,getComputedStyle(x).outlineStyle]})()")
        ok(s[2] is False and s[1] == "none" and s[3] == "none", f"{w}: inget ser valt ut {s}")
        p.keyboard.press("Tab"); ok(p.evaluate("document.querySelector('#modal .box').contains(document.activeElement)&&getComputedStyle(document.activeElement).outlineStyle") == "solid", f"{w}: första tabben hamnar i rutan, med ring")
        p.evaluate("document.querySelector('#modal .box').focus()"); p.keyboard.press("Shift+Tab"); ok(p.evaluate("document.querySelector('#modal .box').contains(document.activeElement)"), f"{w}: bakåt stannar också i rutan")
        p.keyboard.press("Escape"); p.wait_for_timeout(300); ok(oppen(p) == "" or not p.evaluate("document.querySelector('#modal').classList.contains('open')"), f"{w}: Escape stänger")
        n = p.evaluate("(()=>{const k=document.querySelector('.hemma-k');return k?[k.innerText.trim(),k.getAttribute('aria-label')]:null})()")
        ok(n is None or n[1].startswith(n[0]), f"{w}: Se hemma heter som det står {n}"); c.close()
    # Öppnat från ett kort med tangentbordet får krysset fokus som förut
    c, p = ny(b); p.goto(B + "handla/", wait_until="load"); p.wait_for_timeout(300); p.focus("#products .card .plink >> nth=1"); p.keyboard.press("Enter"); p.wait_for_timeout(500)
    ok(p.evaluate("document.activeElement.matches('#modal .x')"), "med tangentbord hamnar man på krysset"); c.close()
    b.close()
print(f"\n{len(fel)} FEL: " + "; ".join(fel) if fel else "\nInloggningen och fokus: allt stämmer")
raise SystemExit(1 if fel else 0)
