"""Riktig AI bakom glassommelieren (radgivare/): servern mot en låtsas-AI, och hela vägen från chatten i webbläsaren.
Svaret och varukorgen, Ångra, elak text, reserven när AI:n inte svarar, olyckor som aldrig går via nätet, engelska."""
import json, os, subprocess, sys, time, urllib.request
from playwright.sync_api import sync_playwright
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + "/"; B = os.environ.get("BAS", "http://localhost:8765/"); PORT = 8797
if subprocess.run(["node", R + "tests/radgivare.mjs"], cwd=R).returncode: sys.exit(1)
fel = []
def ok(v, t):
    if not v: fel.append(t); print("FEL", t)
M = "/* En form som saknar silhuett"; src = open(R + "tests/out/site.src.js", encoding="utf8").read(); TOM = 'const AIURL="";'; assert M in src
if TOM not in src: print("Rådgivaren är påslagen i butik.json, så chatten provas mot låtsas-AI:n ändå")
import re
src = re.sub(r'const AIURL="[^"]*";', f'const AIURL="http://localhost:{PORT}/";', src, count=1).replace(M, "window.__ev=__s=>eval(__s);\n" + M, 1)
srv = subprocess.Popen(["node", R + "tests/radgivare.mjs", str(PORT), B], cwd=R, stdout=subprocess.PIPE)
try:
    srv.stdout.readline()
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None)
        def sida(lang="sv", **kw):
            c = b.new_context(service_workers="block", reduced_motion="reduce", bypass_csp=True, **kw); c.add_init_script(f"localStorage.setItem('skal-consent','no');localStorage.setItem('skal-lang','{lang}')")
            c.route("**/assets/site.js*", lambda r: r.fulfill(body=src, content_type="text/javascript")); c.route("**/*.mp4*", lambda r: r.abort())
            g = c.new_page(); g.set_default_timeout(8000); g.js = []; g.fragor = []; g.on("pageerror", lambda e: g.js.append(str(e))); g.on("request", lambda q: g.fragor.append(json.loads(q.post_data)) if f":{PORT}" in q.url and q.method == "POST" else None)
            g.goto(B + "om/"); g.click("#concBtn"); g.wait_for_timeout(300); return c, g
        def fraga(g, q):
            n = g.locator("#msgs .msg.bot").count(); g.fill("#concIn", q); g.keyboard.press("Enter")
            g.wait_for_function("n=>{const b=[...document.querySelectorAll('#msgs .msg.bot')];return b.length>n&&!b[b.length-1].querySelector('.spin')}", arg=n); g.wait_for_timeout(80); return g.locator("#msgs .msg.bot").last
        korg = lambda g: g.evaluate("()=>__ev(\"cart.map(l=>l.id+':'+l.q).join()\")")
        c, g = sida()
        ok("skrivs av AI" in g.inner_text("#concMode"), "chatten säger inte att svaren skrivs av AI")
        g.evaluate("()=>{__ev(\"S.owned=[{id:'nora',name:'Mormors Nora',count:2,shape:'cocktail'},{name:'Hemligt glas',count:1,shape:'vitt'}];S.profile=null;cloud.name='Anna Testsson'\")}")
        m = fraga(g, "vilket glas till rött vin, tack"); t = m.inner_text()
        ok("brett glas passar bäst" in t and "Kupa Bourgogne" in t and "Säg till om" in t and m.locator(".mp").count() == 1 and m.locator("a[href='glasguiden/']").count() == 1, "svaret är inte helt: " + t[:200])
        q = g.fragor[-1]; ok(q["fraga"] == "vilket glas till rött vin, tack" and q["hemma"] == ["nora"] and q["korg"] == {} and q["en"] is False and set(q["lev"]) == {"A", "B", "C"}, "fel uppgifter skickades: " + json.dumps(q, ensure_ascii=False)[:300])
        ok(not any(x in json.dumps(q, ensure_ascii=False) for x in ("Anna", "Mormors", "Hemligt")), "namn skickades till AI:n")
        m = fraga(g, "jag tar två paket"); ok(korg(g) == "bourgogne:2" and "1 398 kr" in m.inner_text().replace("\u00a0", " "), f"köpet: {korg(g)} {m.inner_text()[:200]}")
        ok(len(g.fragor[-1]["samtal"]) == 2 and g.fragor[-1]["samtal"][1]["r"] == "s", "samtalet skickades inte med")
        m = fraga(g, "ett till"); ok(korg(g) == "bourgogne:3" and g.fragor[-1]["korg"] == {"bourgogne": 2}, "ett till: " + korg(g))
        n = len(g.fragor); m.get_by_role("button", name="Ångra").click(); g.wait_for_timeout(400); ok(korg(g) == "bourgogne:2" and len(g.fragor) == n, f"Ångra: {korg(g)}, {len(g.fragor) - n} frågor till AI:n")
        m = fraga(g, "ta bort dem"); ok(korg(g) == "" and "Varukorgen är tom" in m.inner_text(), "ta bort: " + korg(g) + m.inner_text()[:100])
        m = fraga(g, "minns du"); ok("vilket glas till rött vin" in m.inner_text(), "samtalet minns inte början: " + m.inner_text()[:160])
        m = fraga(g, "elak text"); g.wait_for_timeout(200); ok(not g.evaluate("()=>window.__elak") and m.locator("img[src=x]").count() == 0 and m.locator("a[href*=ond]").count() == 0 and "<b>du</b>" in m.inner_text() and korg(g) == "", "elak text från AI:n: " + m.inner_html()[:300])
        # En olycka går aldrig via nätet
        n = len(g.fragor); m = fraga(g, "jag skar mig på glaset och det blöder mycket"); ok("112" in m.inner_text() and len(g.fragor) == n, "olyckan gick till AI:n: " + m.inner_text()[:160])
        m = fraga(g, "är det farligt då?"); ok(len(g.fragor) == n, "frågan efter olyckan gick till AI:n")
        m = fraga(g, "vilket glas till rött vin"); ok(len(g.fragor) == n + 1 and not re.search("skar mig|blöder|farligt|112|1177", json.dumps(g.fragor[-1], ensure_ascii=False)), "olyckan följde med i nästa fråga: " + json.dumps(g.fragor[-1]["samtal"], ensure_ascii=False)[-300:])
        for q in ("min 2 åring bet i ett glas", "jag dricker för mycket", "tack", "kan man skicka tillbaka glasen"):
            n = len(g.fragor); m = fraga(g, q); ok((len(g.fragor) == n) == ("skicka" not in q), f"'{q}' gick {'inte ' if len(g.fragor) == n else ''}till AI:n")
        # AI:n svarar inte: reglerna tar över med en gång, och nästa fråga väntar inte på servern
        m = fraga(g, "låtsasfel. vilket glas till öl"); ok("Humle" in m.inner_text(), "reserven svarar inte: " + m.inner_text()[:200])
        n = len(g.fragor); m = fraga(g, "och till whisky"); ok("Näsa" in m.inner_text() and len(g.fragor) == n, "reserven håller inte samtalet: " + m.inner_text()[:200])
        g.evaluate("()=>__ev('aiVila=0')"); m = fraga(g, "minns du"); ok(any("öl" in x["t"] for x in g.fragor[-1]["samtal"]), "AI:n får inte veta vad som sades medan den var borta")
        # Utan nät till servern
        c.route(f"**:{PORT}/**", lambda r: r.abort()); m = fraga(g, "vad kostar frakten"); ok("39 kr" in m.inner_text().replace("\u00a0", " "), "utan nät: " + m.inner_text()[:160])
        ok(not g.js, f"skriptfel {g.js[:2]}"); c.close()
        c, g = sida("en", viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True) if False else sida("en")
        ok("written by AI" in g.inner_text("#concMode"), "engelska: " + g.inner_text("#concMode"))
        m = fraga(g, "glasses for red wine"); t = m.inner_text(); ok("These suit red wine." in t and "Start the Glass Guide" in t and g.fragor[-1]["en"] is True, "engelska svaret: " + t[:200])
        g.locator("#sugg button").first.click(); g.wait_for_timeout(900); ok(not any(x in g.fragor[-1]["fraga"] for x in "åäö") and "varukorgen" not in g.fragor[-1]["fraga"], "en knapp skickades på svenska från engelska sajten: " + g.fragor[-1]["fraga"])
        miss = [x for x in g.evaluate("()=>[...(window.__i18nMiss||[])]") if "suit red" in x or "AI" in x]; ok(not miss, f"AI:ns svar skickades till översättaren: {miss}")
        ok(not g.js, f"skriptfel på engelska {g.js[:2]}"); c.close(); b.close()
finally: srv.kill()
print("Rådgivaren: " + (f"{len(fel)} fel" if fel else "chatten stämmer")); sys.exit(1 if fel else 0)
