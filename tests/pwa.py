"""Appen: service worker, sidor utan nät, Hämta appen (Chrome och iPhone) och manifestet."""
import json, os
from playwright.sync_api import sync_playwright

B = os.environ.get("BASE", "http://localhost:8765/")
errs = []

def ok(cond, msg):
    if not cond:
        errs.append(msg)

with sync_playwright() as p:
    br = p.chromium.launch(executable_path=os.environ.get("CHROME") or None)

    # Dator: service worker och sidor utan nät
    ctx = br.new_context(viewport={"width": 1280, "height": 900})
    pg = ctx.new_page()
    pg.on("pageerror", lambda e: errs.append("sidfel: " + str(e)))
    pg.goto(B + "handla/")
    pg.evaluate("navigator.serviceWorker.ready.then(()=>1)")
    pg.reload(); pg.wait_for_timeout(800)
    ok(pg.evaluate("!!navigator.serviceWorker.controller"), "service workern styr inte sidan")
    for path in ["glasguiden/", "glas/bourgogne/"]:
        pg.goto(B + path); pg.wait_for_timeout(600)
    pg.goto(B + "handla/"); pg.wait_for_timeout(1200)

    ctx.set_offline(True)
    pg.evaluate("dispatchEvent(new Event('offline'))"); pg.wait_for_timeout(200)
    ok("utan nät" in (pg.text_content("#toast") or ""), "inget besked när nätet försvinner")
    pg.reload(); pg.wait_for_timeout(1000)
    ok("Handla som du vill" in pg.inner_text("h1:visible"), "Handla öppnas inte utan nät")
    broken = pg.evaluate("[...document.querySelectorAll('.card img')].slice(0,6).filter(i=>i.currentSrc&&i.complete&&!i.naturalWidth).length")
    ok(broken == 0, f"{broken} kortbilder saknas utan nät")
    pg.goto(B + "glas/bourgogne/"); pg.wait_for_timeout(1200)
    ok(pg.locator("#modal.open").count() == 1, "produktsidan öppnas inte utan nät")
    pg.goto(B + "set/"); pg.wait_for_timeout(1200)  # aldrig besökt: mallen ritar rätt sida
    ok("Allt till bordet" in pg.inner_text("h1:visible"), "obesökt sida visas inte utan nät")
    ctx.set_offline(False)

    # Den som bara har öppnat startsidan har ändå korten i butiken utan nät, och en bild som saknas blir en teckning, aldrig en trasig ikon
    c2 = br.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, reduced_motion="reduce"); g2 = c2.new_page()
    g2.on("pageerror", lambda e: errs.append("sidfel: " + str(e)))
    g2.goto(B); g2.evaluate("navigator.serviceWorker.ready.then(()=>1)"); g2.wait_for_timeout(500); g2.goto(B + "drinkar/"); g2.wait_for_timeout(500)
    c2.set_offline(True); g2.goto(B + "handla/"); g2.wait_for_timeout(700)
    for y in range(0, 4000, 500): g2.evaluate(f"scrollTo(0,{y})"); g2.wait_for_timeout(80)
    kort = g2.evaluate("[...document.querySelectorAll('#products .card .ph img:first-child')].map(i=>i.naturalWidth>0&&!i.src.startsWith('data:'))")
    ok(len(kort) > 10 and all(kort), f"korten ska ligga sparade från första besöket: {kort}")
    c2.set_offline(False); c2.close()
    c3 = br.new_context(viewport={"width": 1280, "height": 900}, reduced_motion="reduce", service_workers="block"); g3 = c3.new_page()
    stopp = {"på": True}; g3.route("**/p-flojt-*", lambda r: r.abort() if stopp["på"] else r.continue_()); g3.route("**/j-rad*", lambda r: r.abort() if stopp["på"] else r.continue_())
    g3.goto(B + "handla/"); g3.wait_for_timeout(900)
    for y in range(0, 2400, 400): g3.evaluate(f"scrollTo(0,{y})"); g3.wait_for_timeout(80)
    ok(g3.evaluate("(document.querySelector('.card img[data-pimg=perla]')||{src:''}).src.startsWith('data:image/svg')"), "ett glas utan bild ska få en teckning")
    stopp["på"] = False; g3.evaluate("dispatchEvent(new Event('online'))"); g3.wait_for_timeout(700)
    ok(g3.evaluate("(()=>{const i=document.querySelector('.card img[data-pimg=perla]');return !i.src.startsWith('data:')&&i.naturalWidth>0})()"), "bilden ska hämtas igen när nätet är tillbaka")
    stopp["på"] = True; g3.goto(B + "journal/"); g3.wait_for_timeout(900)
    ok(g3.evaluate("[...document.querySelectorAll('[data-view=journal] img')].filter(i=>i.complete&&i.currentSrc&&!i.naturalWidth&&getComputedStyle(i).opacity!=='0').length") == 0, "en trasig bildikon syns i Journalen")
    c3.close()

    # Chrome: knappen syns först när appen går att installera
    pg.goto(B); pg.wait_for_timeout(800)
    ok(pg.locator("footer [data-install]").is_hidden(), "Hämta appen syns innan den går att installera")
    pg.evaluate("""(()=>{const e=new Event('beforeinstallprompt');e.prompt=()=>{window.__asked=1};
      e.userChoice=Promise.resolve({outcome:'accepted'});dispatchEvent(e)})()""")
    btn = pg.locator("footer [data-install]")
    ok(btn.is_visible(), "Hämta appen syns inte i sidfoten")
    btn.click(); pg.wait_for_timeout(300)
    ok(pg.evaluate("window.__asked") == 1, "installationsrutan öppnas inte")
    ok(btn.is_hidden(), "knappen ligger kvar efter frågan")

    man = json.loads(pg.evaluate("fetch('site.webmanifest').then(r=>r.text())"))
    ok(man.get("display") == "standalone" and man.get("start_url") == "./", "manifestet saknar appläge")
    for ic in man["icons"]:
        ok(pg.evaluate(f"fetch('{ic['src']}').then(r=>r.ok)"), "ikon saknas: " + ic["src"])
    ctx.close()

    # iPhone: knappen i menyn öppnar hjälprutan, Escape stänger och fokus kommer tillbaka
    ctx = br.new_context(**p.devices["iPhone 13"])
    pg = ctx.new_page()
    pg.goto(B); pg.wait_for_timeout(1000)
    pg.click("#menuBtn"); pg.wait_for_timeout(400)
    mb = pg.locator(".mm-tools [data-install]")
    ok(mb.is_visible(), "Hämta appen syns inte i mobilmenyn på iPhone")
    mb.click(); pg.wait_for_timeout(300)
    ok(pg.evaluate("document.getElementById('appHelp').open"), "hjälprutan öppnas inte")
    ok("hemskärmen" in pg.inner_text("#appHelp"), "hjälprutan saknar stegen")
    pg.keyboard.press("Escape"); pg.wait_for_timeout(300)
    ok(not pg.evaluate("document.getElementById('appHelp').open"), "hjälprutan stängs inte")
    ok(pg.evaluate("document.activeElement.id")=="menuBtn", "fokus kommer inte tillbaka till menyknappen")

    # Startbilden: syns med ?splash, stänger själv och tas bort. Syns inte på vanliga sajten
    ctx3 = br.new_context(**p.devices["iPhone 13"])
    pg3 = ctx3.new_page()
    pg3.goto(B + "?splash", wait_until="commit"); pg3.wait_for_selector("#splash", state="attached")
    ok(pg3.evaluate("document.documentElement.classList.contains('splash-on')"), "startbilden visas inte med ?splash")
    pg3.wait_for_timeout(4800)
    ok(pg3.locator("#splash").count() == 0, "startbilden stängs inte")
    ok(not pg3.evaluate("document.documentElement.classList.contains('splash-on')"), "sidan är låst efter startbilden")
    pg3.goto(B); pg3.wait_for_timeout(500)
    ok(pg3.locator("#splash").count() == 0, "startbilden visas för automatiska tester")
    ctx3.close()

    # Startbilden på vanliga sajten, dator och mobil: första sidan per besök, snabbare än i appen
    UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36"
    for dev in ({"viewport":{"width":1440,"height":900},"user_agent":UA}, p.devices["iPhone 13"]):
        c4 = br.new_context(**dev)
        c4.add_init_script("Object.defineProperty(navigator,'webdriver',{get:()=>false})")
        g4 = c4.new_page()
        g4.goto(B, wait_until="commit"); g4.wait_for_selector("#splash", state="attached")
        ok(g4.evaluate("document.documentElement.classList.contains('splash-on')"), "startbilden visas inte på sajten")
        ok(g4.evaluate("document.documentElement.classList.contains('splash-quick')"), "startbilden på sajten är inte den snabba")
        g4.wait_for_timeout(3600)
        ok(g4.locator("#splash").count() == 0, "startbilden på sajten stängs inte inom 3,6 sekunder")
        ok(not g4.evaluate("document.documentElement.classList.contains('splash-on')"), "sidan är låst efter startbilden på sajten")
        g4.goto(B + "handla/"); g4.wait_for_timeout(400)
        ok(g4.locator("#splash").count() == 0, "startbilden visas igen i samma besök")
        c4.close()
    c5 = br.new_context(user_agent="Mozilla/5.0 (compatible; Googlebot/2.1)")
    c5.add_init_script("Object.defineProperty(navigator,'webdriver',{get:()=>false})")
    g5 = c5.new_page(); g5.goto(B); g5.wait_for_timeout(300)
    ok(g5.locator("#splash").count() == 0, "sökmotorer får startbilden")
    c5.close()

    # I appläge göms knappen
    ctx2 = br.new_context(**p.devices["iPhone 13"])
    pg2 = ctx2.new_page()
    pg2.add_init_script("Object.defineProperty(navigator,'standalone',{get:()=>true})")
    pg2.goto(B); pg2.wait_for_timeout(800)
    ok(pg2.locator("[data-install]:visible").count() == 0, "Hämta appen syns inne i appen")
    ok(pg2.evaluate("document.documentElement.classList.contains('app')"), "klassen app saknas i appläge")
    ok(pg2.evaluate("document.documentElement.classList.contains('splash-on')||!document.getElementById('splash')"), "ingen startbild när appen startar")
    pg2.wait_for_timeout(4500); pg2.reload(); pg2.wait_for_timeout(300)
    ok(pg2.locator("#splash").count() == 0, "startbilden visas igen i samma körning av appen")
    br.close()

# Segt nät: en sida man varit på visas ur lagringen efter högst tre sekunder i stället för att vänta
import functools, threading, time
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
seg = threading.Event()

class Seg(SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        if seg.is_set(): time.sleep(9)
        try: super().do_GET()
        except (BrokenPipeError, ConnectionResetError): pass

docs = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "docs")
srv = ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Seg, directory=docs)); srv.daemon_threads = True
threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as p:
    br = p.chromium.launch(executable_path=os.environ.get("CHROME") or None)
    pg = br.new_page(); S = f"http://127.0.0.1:{srv.server_port}/"
    pg.goto(S + "handla/"); pg.evaluate("navigator.serviceWorker.ready.then(()=>1)")
    for _ in range(2): pg.reload(); pg.wait_for_timeout(900)
    seg.set(); t = time.time()
    pg.goto(S + "handla/", wait_until="commit", timeout=30000); pg.wait_for_selector(".card .price", timeout=30000)
    t = time.time() - t
    ok(t < 7, f"segt nät: priserna kom först efter {t:.1f} s")
    br.close()

assert not errs, errs
print("app ok")
