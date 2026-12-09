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
    ok(pg3.locator("#splash").count() == 0, "startbilden syns på vanliga sajten")
    ctx3.close()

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

assert not errs, errs
print("app ok")
