"""Skicka en skål (skal/): välja glas, skriva, skicka länken, öppna den som mottagare, skåla och skåla tillbaka.
Hälsningen sparas aldrig och lämnar aldrig webbläsaren, trasiga länkar får ett besked och kod i en hälsning visas som text.
Kör: python3 tests/skal.py   (kräver npm run dev). FOTO=mapp sparar bilder."""
import base64, json, os, re, sys
from playwright.sync_api import sync_playwright

B = os.environ.get("BASE", "http://localhost:8765/")
FOTO = os.environ.get("FOTO")
fel = []


def ok(v, t):
    if not v:
        fel.append(t)
        print("  FEL:", t)


def kod(*a):
    return base64.urlsafe_b64encode(json.dumps(list(a), ensure_ascii=False).encode()).decode().rstrip("=")


def sida(b, w=1366, h=768, lang="sv", mobil=False, rm="reduce", skin="dark"):
    c = b.new_context(viewport={"width": w, "height": h}, reduced_motion=rm, has_touch=mobil, is_mobile=mobil, service_workers="block")
    c.route(re.compile(r"^https?://(?!localhost)"), lambda r: r.abort())
    # Delningsrutan finns inte i testet, så länken kopieras. Den fångas här
    c.add_init_script(f"localStorage.setItem('skal-lang','{lang}');localStorage.setItem('skal-skin','{skin}');Object.defineProperty(navigator,'share',{{value:undefined}});"
                      "Object.defineProperty(navigator,'clipboard',{value:{writeText:t=>{window.__kopia=t;return Promise.resolve()}}});"
                      "window.__ton=0;const A=window.AudioContext;if(A){const o=A.prototype.createOscillator;A.prototype.createOscillator=function(){window.__ton++;return o.call(this)}}")
    pg = c.new_page()
    pg.set_default_timeout(8000)
    pg.on("pageerror", lambda e: ok(False, "sidfel: " + str(e)[:200]))
    pg.anrop = []
    pg.on("request", lambda r: pg.anrop.append(r.url))
    return pg


def foto(pg, namn):
    if FOTO:
        os.makedirs(FOTO, exist_ok=True)
        pg.screenshot(path=f"{FOTO}/skal-{namn}.png")


with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None)

    print("skapa och skicka")
    pg = sida(b)
    pg.goto(B + "skal/")
    pg.wait_for_selector("#hsF")
    ok(pg.locator("[data-hsd]").count() == 8 and pg.locator("[data-hsd][aria-pressed=true]").count() == 1, "åtta glas, ett valt")
    ok(len(pg.input_value("#hsT")) > 5, "hälsningen är ifylld från början")
    pg.click('[data-hsd="whisky"]')
    pg.fill("#hsT", "Skål för femtio år & en <b>lång</b> kväll!")
    pg.fill("#hsTill", "Åke")
    pg.fill("#hsFran", "Karin")
    ok("femtio år & en <b>lång</b> kväll" in pg.inner_text("#hsO"), "hälsningen syns medan man skriver, som text")
    pg.click("#hsProva")
    ok(pg.evaluate("__ton") > 0, "klangen spelas när man provar")
    pg.click("#hsSkicka")
    pg.wait_for_timeout(300)
    lank = (re.search(r"https?://\S+", pg.evaluate("window.__kopia||''")) or [""])[0]
    ok("/skal/#s-" in lank, "länken kopieras: " + lank[:80])
    ok("kopierad" in pg.inner_text("#toast"), "besked om att länken är kopierad")
    allt = pg.evaluate("JSON.stringify([Object.values(localStorage),Object.values(sessionStorage)])")
    ok("femtio" not in allt and "Åke" not in allt, "hälsningen sparas inte i webbläsaren")
    foto(pg, "skapa")

    print("mottagaren")
    g = sida(b, 390, 844, mobil=True, skin="light")
    g.goto(lank)
    g.wait_for_selector("#hsGo")
    h1 = " ".join(g.inner_text("#hsV h1").replace("\u2060", "").split())
    ok("Karin skålar med dig" in h1, f"vem som skålar står i rubriken: {h1!r}")
    ok("femtio" not in g.inner_text("#hsV"), "hälsningen väntar tills man har skålat")
    ok(g.evaluate("__ton") == 0, "ingen klang före trycket")
    ut = g.evaluate("(()=>{const r=document.querySelector('#hsGo').getBoundingClientRect();return [r.top>=0,r.bottom<=innerHeight]})()")
    ok(all(ut), "knappen syns utan att scrolla på mobil")
    foto(g, "mottagare-fore")
    g.click("#hsGo")
    g.wait_for_selector("#hsSvar:visible")
    ok("Skål för femtio år & en <b>lång</b> kväll!" in g.inner_text("#hsO"), "hälsningen visas som text, inte som kod")
    ok(g.locator("#hsO b").count() == 0 and g.evaluate("__ton") > 0, "ingen kod körs, och glasen klingar")
    ok(g.is_visible("#hsP"), "ett sådant glas ur butiken visas efteråt")
    foto(g, "mottagare-efter")
    ok(not any("s-" + lank.split("#s-")[1][:12] in u for u in g.anrop), "koden följer inte med i någon förfrågan")
    g.click("#hsSvar")
    g.wait_for_selector("#hsF")
    ok(g.input_value("#hsTill") == "Karin" and g.input_value("#hsFran") == "Åke", "namnen byter plats när man skålar tillbaka")
    ok(g.get_attribute('[data-hsd="whisky"]', "aria-pressed") == "true" and "#" not in g.url, "samma glas, och adressen är ren")

    print("elaka och trasiga länkar")
    ond = '<img src=x onerror="window.__ond=1">'
    g.goto(B + "?x#")  # en ny sida, så att bytet av # inte bara hoppar
    g.goto(B + "skal/#s-" + kod("rott", ond, ond, ond))
    g.wait_for_selector("#hsGo")
    g.click("#hsGo")
    g.wait_for_selector("#hsSvar:visible")
    ok(g.evaluate("window.__ond") is None and g.locator("#hsV img[src=x]").count() == 0, "kod i en hälsning körs inte")
    for trasig in ("s-abc", "s-" + kod("bubbel", "A", "B", "C")[:-9], "s-" + kod("constructor", "A"), "s-" + kod(1, 2), "s-%E4%"):
        g.goto(B + "om/")
        g.goto(B + "skal/#" + trasig)
        g.wait_for_selector("#hsF")
        ok("inte hel" in g.inner_text("#toast"), f"en trasig länk får ett besked: {trasig[:20]}")
    lang = "x" * 5000
    g.goto(B + "om/")
    g.goto(B + "skal/#s-" + kod("ol", lang, lang, lang))
    g.wait_for_selector("#hsGo")
    g.click("#hsGo")
    g.wait_for_selector("#hsSvar:visible")
    ok(len(g.inner_text("#hsO")) < 200 and g.evaluate("document.documentElement.scrollWidth<=innerWidth"), "en för lång hälsning kortas och spränger inte sidan")

    print("rörelsen")
    r = sida(b, rm="no-preference")
    r.goto(B + "skal/")
    r.wait_for_selector("#hsF")
    for k in ("bubbel", "rott", "vitt", "ol", "drink", "whisky", "alkfri", "kaffe"):
        r.click(f'[data-hsd="{k}"]')
        r.wait_for_timeout(60)
        r.click("#hsProva")
        # Mitt i skålen: glasens kanter möts, varken luft emellan eller glas i glas
        gap = r.evaluate("""()=>{const S=document.querySelector('#hsS');for(const a of document.getAnimations()){const t=a.effect.target;if(t&&t.closest&&t.closest('#hsS')&&!(a instanceof CSSTransition)){a.pause();a.currentTime=575}}
          const kant=(q,d)=>{const p=S.querySelector(q+' .gf-o path'),m=p.getScreenCTM(),L=p.getTotalLength();let x=d>0?-1e9:1e9;for(let i=0;i<=400;i++){const v=p.getPointAtLength(L*i/400).matrixTransform(m);if(v.y<p.getBoundingClientRect().top+p.getBoundingClientRect().height*.75)x=d>0?Math.max(x,v.x):Math.min(x,v.x)}return x};
          const g=kant('.hs-b',-1)-kant('.hs-a',1);for(const a of document.getAnimations()){const t=a.effect.target;if(t&&t.closest&&t.closest('#hsS'))try{a.finish()}catch(e){}}return g}""")
        ok(abs(gap) < 7, f"{k}: glasen möts inte kant mot kant ({gap:.1f} px)")

    print("engelska, vägarna in och delningsbilden")
    e = sida(b, lang="en")
    e.goto(B + "skal/")
    e.wait_for_selector("#hsF")
    e.wait_for_timeout(900)
    t = e.inner_text("#hsV") + e.inner_text("#hsH") + e.input_value("#hsT")
    ok(not re.search(r"[åäöÅÄÖ]", t), "svensk text på den engelska sidan: " + str(re.findall(r".{0,20}[åäöÅÄÖ].{0,20}", t)[:4]))
    e.click("#hsSkicka")
    e.wait_for_timeout(300)
    ok("to you" in e.evaluate("window.__kopia||''") or "toast" in e.evaluate("window.__kopia||''").lower(), "texten till länken är på engelska")
    for u, q in (("hitta/", '[data-view=hitta] a[href="skal/"]'), ("om/", 'footer a[href="skal/"]'), ("drinkar/negroni/", "[data-hs]")):
        pg.goto(B + u)
        pg.wait_for_timeout(500)
        ok(pg.locator(q).count() > 0, f"vägen till skålen finns på {u}")
    pg.locator("[data-hs]").first.click()
    pg.wait_for_selector("#hsF")
    ok(pg.get_attribute('[data-hsd="drink"]', "aria-pressed") == "true", "från en drink är drinkglaset valt")
    h = open("docs/skal/index.html", encoding="utf8").read()
    ok('og:title" content="En skål till dig"' in h and "dela/skal.jpg" in h and os.path.exists("docs/assets/dela/skal.jpg"), "delningsbild och titel för länken")
    b.close()

print("SKÅLEN:", "alla kontroller godkända" if not fel else f"{len(fel)} fel")
sys.exit(1 if fel else 0)
