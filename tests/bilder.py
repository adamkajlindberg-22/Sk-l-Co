"""Bilderna: varje glas har tre storlekar i rätt mått, inga filer saknas, inget visas uppförstorat, sidhuvuden och vägar
har sina bilder, bildvisningen hämtar den stora bilden, och de tecknade glasen täcks inte av knapparna."""
import os, re, sys
from PIL import Image
from playwright.sync_api import sync_playwright
B = os.environ.get("BASE", "http://localhost:8765/")
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../docs/assets/")
CORE = open(os.path.join(A, "../../src/js/01-core.js"), encoding="utf8").read()
fel = []


def check(ok, vad):
    if not ok:
        fel.append(vad); print("FEL", vad)


# Tre storlekar per glas och läge
P = re.findall(r'^ \{id:"(\w+)".*?img:"([\w-]+)"', CORE, re.M)
check(len(P) >= 14, "hittar inte glasen i P")
for _, namn in P:
    for lage in "pd":
        for slut, w in (("-640", 640), ("-1200", 1200), ("-stor", None)):
            f = f"{A}{lage}-{namn}{slut}.webp"
            if not os.path.exists(f):
                check(False, f"saknas: {lage}-{namn}{slut}.webp"); continue
            W, H = Image.open(f).size
            check(abs(W / H - .8) < .01, f"{lage}-{namn}{slut} är inte 4:5 ({W}x{H})")
            check(W == w if w else W > 1200, f"{lage}-{namn}{slut} har fel bredd ({W})")
        check(os.path.getsize(f"{A}{lage}-{namn}-640.webp") < 90_000, f"{lage}-{namn}-640 är för tung för ett kort")

# Allt som nämns i markup och kod finns
txt = open(os.path.join(A, "../index.html"), encoding="utf8").read()
for u in sorted(set(re.findall(r'assets/([\w-]+\.(?:webp|png|jpe?g|svg|mp4))', txt))):
    check(os.path.exists(A + u), "index.html pekar på en fil som saknas: " + u)

# Hur mycket varje synlig bild förstoras. Bilder i webp tål lite, men inte mer än cirka en tredjedel
SKALA = """async()=>{const syns=i=>i.checkVisibility()&&i.offsetWidth>40;
 const L=[...document.querySelectorAll('img')].filter(syns);L.forEach(i=>i.loading='eager');
 await Promise.all(L.map(i=>i.complete?0:new Promise(ok=>{i.onload=i.onerror=ok;setTimeout(ok,4000)})));
 const ut=[];for(const i of L){if(!i.isConnected||!i.currentSrc)continue;const x=new Image();x.src=i.currentSrc;try{await x.decode()}catch(e){ut.push([i.currentSrc,99]);continue}
   const w=i.offsetWidth*devicePixelRatio/x.naturalWidth,h=i.offsetHeight*devicePixelRatio/x.naturalHeight;
   ut.push([i.currentSrc.split('/').pop(),+(getComputedStyle(i).objectFit==='contain'?Math.min(w,h):Math.max(w,h)).toFixed(2)])}
 return ut}"""
SIDOR = ["", "handla/", "hitta/", "set/", "journal/", "om/", "brollop/", "glas/bourgogne/", "present/"]

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None)

    def ny(w, h, dpr=1, skin="dark"):
        c = b.new_context(viewport={"width": w, "height": h}, device_scale_factor=dpr, reduced_motion="reduce", service_workers="block")
        c.add_init_script(f"localStorage.setItem('skal-skin','{skin}')")
        pg = c.new_page(); pg.route("**/*gstatic*", lambda r: r.abort())
        pg.on("pageerror", lambda e: fel.append("sidfel: " + str(e)[:160]))
        pg.on("response", lambda r: check(False, f"{r.status}: {r.url}") if r.status >= 400 and "localhost" in r.url else None)
        return c, pg

    for w, h, dpr, skin in ((1440, 900, 2, "dark"), (390, 844, 3, "light")):
        c, pg = ny(w, h, dpr, skin)
        for s in SIDOR:
            pg.goto(B + s, wait_until="load"); pg.wait_for_timeout(250)
            L = pg.evaluate(SKALA)
            check(len(L) > 0, f"inga bilder på /{s}")
            for namn, x in L:
                check(x <= 1.4, f"{namn} visas {x} gånger sin storlek på /{s} i {w}x{h}@{dpr}")
        c.close()

    c, pg = ny(1366, 650)
    pg.goto(B + "hitta/", wait_until="load"); pg.wait_for_timeout(300)
    check(pg.locator(".path.pic .path-img img").count() == 3, "Hitta ditt glas ska ha en bild per väg")
    check(pg.locator("[data-view=hitta] .path .btn").first.bounding_box()["y"] < 620, "första valet på Hitta ditt glas ska synas på en laptop")
    alla = pg.evaluate("[...document.querySelectorAll('.path-img img,.hp-img')].map(i=>i.getAttribute('src'))")
    check(len(alla) == len(set(alla)) == 5, "varje väg och sidhuvud ska ha sin egen bild")
    pg.goto(B, wait_until="load"); pg.wait_for_timeout(300)
    check(pg.locator("#hemHitta .path-g .gf").count() == 3, "vägarna på startsidan ska ha varsitt tecknat glas")

    # Knapparna för dryck ligger under bilden av formen, aldrig ovanpå texten
    for vy in ((390, 844), (1366, 650), (1440, 900)):
        c2, q = ny(*vy)
        for glas in ("anga", "karaff"):
            q.goto(B + f"glas/{glas}/", wait_until="load"); q.wait_for_timeout(300)
            q.evaluate("[...document.querySelectorAll('.mtabs button')].find(x=>x.textContent.trim()==='Form och storlek').click()"); q.wait_for_timeout(300)
            o = q.evaluate("(()=>{const s=document.querySelector('.mstage .form svg').getBoundingClientRect(),k=document.querySelector('.pourbar').getBoundingClientRect();return k.top-s.bottom})()")
            check(o >= -1, f"knapparna täcker formen av {glas} i {vy[0]}x{vy[1]} ({o:.0f} px)")
        c2.close()

    # Bildvisningen hämtar den stora bilden
    stora = []
    pg.on("request", lambda r: stora.append(r.url) if "-stor.webp" in r.url else None)
    pg.goto(B + "glas/bourgogne/", wait_until="load"); pg.wait_for_timeout(400)
    check(not stora, "den stora bilden ska inte hämtas innan den behövs")
    pg.locator(".mstage>img").first.click(); pg.wait_for_timeout(600)
    check(bool(stora), "bildvisningen ska hämta den stora bilden")
    c.close(); b.close()

print("Bilderna: " + ("klart" if not fel else f"{len(fel)} fel"))
sys.exit(1 if fel else 0)
