"""Chattens och sökningens kunskap i en egen fil (prat.js): hämtas när sidan har visats, och allt fungerar medan man väntar, utan nät och när sajten uppdateras.
Kräver npm run dev och npm install. CHROME=/sökväg väljer webbläsare."""
import os, re, sys
from playwright.sync_api import sync_playwright
B = os.environ.get("BASE", "http://localhost:8765/")
if "prat.js?v=" not in open("docs/assets/site.js", encoding="utf8").read():
    print("prat.js saknas (kör npm install och npm run build). Hoppar över."); sys.exit(0)
errs = []
def check(ok, msg):
    if not ok: errs.append(msg); print("FEL", msg)
def sida(b, path, init="", lang="sv", **kw):
    c = b.new_context(service_workers="block", reduced_motion="reduce", **{"viewport": {"width": 1366, "height": 800}, **kw})
    c.add_init_script("localStorage.setItem('skal-consent','no');localStorage.setItem('skal-lang','%s');try{sessionStorage.setItem('skal-nudge','1')}catch(e){};%s" % (lang, init))
    g = c.new_page(); g.fel = []; g.on("pageerror", lambda e: g.fel.append(str(e))); g.anrop = []
    g.on("request", lambda r: g.anrop.append(r.url)); return c, g
svar = "[...document.querySelectorAll('#msgs .msg.bot')].pop().innerText"
def fraga(g, q):
    g.fill("#concIn", q); g.press("#concIn", "Enter")
def vanta(g, js, ms=9000):
    try: g.wait_for_function(js, timeout=ms); return True
    except Exception: return False

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None)

    # 1. Sidan hämtar inte delen före bilden, men den kommer av sig själv
    c, g = sida(b, ""); g.goto(B + "glas/bourgogne/", wait_until="load")
    check(not any("prat.js" in u for u in g.anrop), "prat.js ska inte hämtas innan sidan har laddat")
    g.wait_for_timeout(4500); n = [u for u in g.anrop if "prat.js" in u]
    check(len(n) == 1, f"prat.js ska hämtas en gång av sig själv, blev {len(n)}")
    c.close()

    # 2. Sparar man data hämtas den först när chatten eller sökrutan öppnas
    c, g = sida(b, "", "Object.defineProperty(navigator,'connection',{value:{saveData:true,effectiveType:'4g',addEventListener(){}}})"); g.goto(B + "om/", wait_until="load"); g.wait_for_timeout(4500)
    check(not any("prat.js" in u for u in g.anrop), "sparar man data ska prat.js vänta tills den behövs")
    g.evaluate("document.querySelector('#concBtn').click()"); g.wait_for_timeout(900)
    check(any("prat.js" in u for u in g.anrop), "prat.js ska hämtas när chatten öppnas"); c.close()

    # 3. Segt nät: den som hinner skriva först får ändå sitt svar, i chatten, i sökrutan och i Beskriv middagen
    def segt(g, ms):
        def h(r): g.wait_for_timeout(ms); r.continue_()
        g.route("**/prat.js*", h)
    c, g = sida(b, ""); segt(g, 1500); g.goto(B + "hitta/", wait_until="load"); g.evaluate("document.querySelector('#concBtn').click()"); g.wait_for_timeout(200)
    fraga(g, "glas till whisky"); check(vanta(g, svar + ".includes('Näsa Provglas')"), "chatten på segt nät: svaret ska komma"); check(not g.fel, f"chatten på segt nät: {g.fel[:2]}"); c.close()
    c, g = sida(b, ""); segt(g, 1500); g.goto(B + "om/", wait_until="load"); g.evaluate("document.querySelector('[data-search],#searchBtn,[aria-label=\"Sök\"]').click()"); g.wait_for_timeout(150)
    g.fill("#sIn", "nora"); g.wait_for_timeout(200); check("Nora Cocktailglas" in g.inner_text("#sRes"), "sökrutan på segt nät: glas med det namnet ska synas direkt")
    g.fill("#sIn", "billiga ölglas"); check(vanta(g, "document.querySelector('#sRes').innerText.includes('Humle Ölglas')"), "sökrutan på segt nät: träffarna ska komma")
    check("Söker" not in g.inner_text("#sRes"), "sökrutan: Söker ska försvinna"); check(not g.fel, f"sökrutan på segt nät: {g.fel[:2]}"); c.close()
    c, g = sida(b, ""); segt(g, 1500); g.goto(B + "dukning/", wait_until="load"); g.fill("#menuIn", "middag för åtta med rött vin och öl"); g.click("#menuGo")
    check(vanta(g, "!document.querySelector('#menuGo').disabled&&!document.querySelector('#menuNote .spin')"), "Beskriv middagen på segt nät: ska bli klar")
    check(g.inner_text("#gN").strip().startswith("8") if g.query_selector("#gN") else "8" in g.inner_text("[data-view=dukning]"), "Beskriv middagen på segt nät: åtta gäster"); check(not g.fel, f"Beskriv middagen: {g.fel[:2]}"); c.close()

    # 4. En sparad meny ritas om när ordlistan har kommit
    c, g = sida(b, "", "sessionStorage.setItem('skal-kort',JSON.stringify({names:'Anna\\nBo',menu:'Oxfilé med rött vin'}))"); segt(g, 1200); g.goto(B + "dukning/", wait_until="load"); g.wait_for_timeout(4200)
    check(not g.fel, f"menyn vid start: {g.fel[:2]}"); c.close()

    # 5. Inget nät: besked och Prova igen, som fungerar när nätet är tillbaka. Båda språken
    for lang, q, glas, ord_ in [("sv", "glas till öl", "Humle Ölglas", "Kontrollera nätet"), ("en", "beer glasses", "Humle Ölglas", "Check your connection")]:
        c, g = sida(b, "", lang=lang); av = {"x": True}
        g.route("**/prat.js*", lambda r: r.abort() if av["x"] else r.continue_()); g.goto(B + "om/", wait_until="load"); g.wait_for_timeout(1200)
        g.evaluate("document.querySelector('#concBtn').click()"); g.wait_for_timeout(300); fraga(g, q)
        check(vanta(g, svar + f".includes('{ord_}')"), f"{lang}: utan nät ska chatten säga det, sa {g.evaluate(svar)[:120]}")
        av["x"] = False; g.evaluate("[...document.querySelectorAll('#msgs .msg.bot')].pop().querySelector('[data-cq]').click()")
        check(vanta(g, svar + f".includes('{glas}')"), f"{lang}: Prova igen ska ge svaret, gav {g.evaluate(svar)[:120]}")
        check(not g.fel, f"{lang} utan nät: {g.fel[:2]}"); c.close()
    c, g = sida(b, ""); g.route("**/prat.js*", lambda r: r.abort()); g.goto(B + "om/", wait_until="load"); g.evaluate("document.querySelector('[data-search],#searchBtn,[aria-label=\"Sök\"]').click()"); g.fill("#sIn", "kupa")
    check(vanta(g, "document.querySelector('#sRes').innerText.includes('Kontrollera nätet')"), "sökrutan utan nät ska säga det"); check("Kupa Vitvin" in g.inner_text("#sRes"), "sökrutan utan nät ska ändå visa glas med namnet"); c.close()

    # 6. Sajten har uppdaterats medan sidan var öppen: två versioner körs aldrig ihop
    c, g = sida(b, ""); txt = re.sub(r'const v="[0-9a-f]+"', 'const v="gammal"', open("docs/assets/prat.js", encoding="utf8").read())
    g.route("**/prat.js*", lambda r: r.fulfill(body=txt, content_type="text/javascript")); g.goto(B + "om/", wait_until="load"); g.wait_for_timeout(400)
    g.evaluate("document.querySelector('#concBtn').click()"); g.wait_for_timeout(300); fraga(g, "glas till öl")
    check(vanta(g, svar + ".includes('Ladda om sidan')"), "en ny version ska be kunden ladda om"); check(g.evaluate("!![...document.querySelectorAll('#msgs .msg.bot')].pop().querySelector('[data-laddaom]')"), "knappen Ladda om ska finnas"); c.close()

    # 7. Varje sida öppnas utan fel även om delen aldrig kommer, och varukorgen är densamma i båda delarna
    c, g = sida(b, ""); g.route("**/prat.js*", lambda r: r.abort())
    for s in ["", "handla/", "handla/vinglas/", "glas/perla/", "hitta/", "guiden/", "dukning/", "drinkar/", "drinkar/negroni/", "set/", "present/", "brollop/", "journal/", "skal/", "glasskap/", "om/", "villkor/", "varumarken/", "swipe/"]:
        g.goto(B + s, wait_until="load"); g.wait_for_timeout(120)
    check(not g.fel, f"sidor utan prat.js: {g.fel[:3]}"); c.close()
    c, g = sida(b, ""); g.goto(B + "glas/humle/", wait_until="load"); g.wait_for_timeout(500); g.evaluate("document.querySelector('.pdp [data-add],.pdp .btn-primary').click()"); g.wait_for_timeout(500)
    g.keyboard.press("Escape"); g.keyboard.press("Escape"); g.wait_for_timeout(400); g.evaluate("document.querySelector('#concBtn').click()"); g.wait_for_timeout(300); fraga(g, "vad ligger i min varukorg")
    check(vanta(g, svar + ".includes('Humle Ölglas')"), "chatten ska se varukorgen från sidan"); fraga(g, "lägg till ett paket noraglas"); check(vanta(g, "document.querySelector('#badge').textContent.trim()==='2'"), "varukorgen ska räkna det som chatten lade i"); c.close()
    b.close()
print("FEL: %d" % len(errs) if errs else "OK prat")
sys.exit(1 if errs else 0)
