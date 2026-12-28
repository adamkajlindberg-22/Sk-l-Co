"""Se glaset hemma: glaset i verklig storlek på det egna bordet.
Filerna (mått, innehåll), knappen på dator, iPhone, Android och i andra appar, QR-koden, länken från koden och engelska.
Kör: npm run dev i ett fönster, sedan python3 tests/hemma.py. FOTO=mapp sparar bilder."""
import json, os, re, struct, sys, zipfile
from urllib.parse import unquote
from playwright.sync_api import sync_playwright

B = os.environ.get("BASE", "http://localhost:8765/")
ROT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
FOTO = os.environ.get("FOTO")
fel = []


def ok(v, txt):
    print(("ok   " if v else "FEL  ") + txt)
    if not v:
        fel.append(txt)


IOS = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1"
DROID = "Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36"
INSTA = IOS.replace("Safari/604.1", "Instagram 380.0.0.0")
# Chromium känner inte till rel=ar. Safari gör det, så testet säger ja åt den
AR = "const s=DOMTokenList.prototype.supports;DOMTokenList.prototype.supports=function(t){return t==='ar'?true:s.call(this,t)};"
# Trycket på en länk till telefonens visare fångas i stället för att följas
FANGA = "window.__ar=[];const c=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){if(this.rel==='ar'||/^intent:/.test(this.getAttribute('href')||'')){window.__ar.push([this.rel,this.getAttribute('href'),this.children.length===1&&this.firstElementChild.tagName]);window.__arA=this;return}return c.call(this)};"


def sida(p, w, h, ua=None, lang="sv", init="", mobil=False):
    b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None)
    kw = {"user_agent": ua} if ua else {}
    c = b.new_context(viewport={"width": w, "height": h}, is_mobile=mobil, has_touch=mobil, service_workers="block", **kw)
    c.add_init_script(f"try{{localStorage.setItem('skal-lang','{lang}')}}catch(e){{}};{FANGA}{init}")
    c.route("**/*", lambda r: r.continue_() if "localhost" in r.request.url or r.request.url.startswith(("data:", "blob:")) else r.abort())
    pg = c.new_page()
    pg.fel = []
    pg.on("pageerror", lambda e: pg.fel.append(str(e)))
    return b, pg


# ---------- Filerna ----------
core = open(os.path.join(ROT, "src/js/01-core.js"), encoding="utf8").read()
P = {m[0]: (float(m[2]), float(m[3])) for m in re.findall(r'\{id:"([a-z]+)",name:"([^"]+)".*?h:([\d.]+),d:([\d.]+)', core)}
ok(len(P) >= 10, f"glasen i P lästes ({len(P)})")
for i, (h, d) in P.items():
    g = open(os.path.join(ROT, f"docs/assets/ar/{i}.glb"), "rb").read()
    n = struct.unpack("<I", g[12:16])[0]
    j = json.loads(g[20:20 + n])
    A = [j["accessors"][m["primitives"][0]["attributes"]["POSITION"]] for m in j["meshes"]]
    hojd = max(a["max"][1] for a in A) * 100
    glas = [a for a, m in zip(A, j["meshes"]) if m["name"] in ("Glas", "Kopp")]
    bredd = (max(a["max"][2] for a in A if a) - min(a["min"][2] for a in A)) * 100
    fat = "kopp" in i or i in ("kaffe", "anga")
    z = zipfile.ZipFile(os.path.join(ROT, f"docs/assets/ar/{i}.usdz"))
    inf = z.infolist()[0]
    raw = open(os.path.join(ROT, f"docs/assets/ar/{i}.usdz"), "rb").read()
    start = inf.header_offset + 30 + sum(struct.unpack("<HH", raw[inf.header_offset + 26:inf.header_offset + 30]))
    usd = z.read(inf).decode()
    # Efterrätten och skummet får gå över kanten, resten ska stämma med måtten i P
    rimlig = -0.1 <= hojd - h <= (0.6 if i in ("svala", "kaffe", "anga") else 0.1)
    ok(rimlig and (fat or abs(bredd - d) < 0.5), f"{i}: {hojd:.1f} cm hög och {bredd:.1f} cm bred, ska vara {h} och {d}")
    ok(z.testzip() is None and inf.compress_type == 0 and start % 64 == 0 and "metersPerUnit = 1" in usd and 'upAxis = "Y"' in usd and len(raw) < 900000, f"{i}: filen till iPhone är hel, okomprimerad och {len(raw) // 1024} kB")

with sync_playwright() as p:
    # ---------- Dator: QR-koden ----------
    b, pg = sida(p, 1366, 768)
    pg.goto(B + "glas/bourgogne/")
    k = pg.locator("#mstage .hemma-k")
    k.wait_for()
    ok(pg.get_by_role("button", name="Se hemma, Kupa Bourgogne i verklig storlek").count() == 1, "knappen har ett namn för skärmläsare")
    bild = pg.evaluate("()=>{const a=document.querySelector('#mstage').getBoundingClientRect(),b=document.querySelector('.hemma-k').getBoundingClientRect(),c=document.querySelector('#modal .x,#mClose,[data-close]')?.getBoundingClientRect();return [b.right<=a.right,b.top>=a.top,b.height]}")
    ok(all(bild[:2]) and bild[2] >= 40, f"knappen ligger på bilden ({bild})")
    k.click()
    pg.wait_for_selector(".hemma-qr svg")
    t = pg.inner_text(".hemma")
    ok("23,5 cm hög" in t and "11 cm" in t and "ritat efter måtten" in t, "rutan visar måtten och säger att glaset är ritat")
    ok(pg.evaluate("window.__ar.length") == 0, "på datorn öppnas ingen visare")
    if FOTO:
        pg.wait_for_timeout(600)
        pg.screenshot(path=f"{FOTO}/hemma-dator.png")
    # Koden läses med en riktig läsare, om OpenCV finns
    try:
        import cv2
        import numpy as np
    except ImportError:
        cv2 = None
        print("     OpenCV saknas (pip install opencv-python-headless): koden läses inte, bara formen kontrolleras")
    lasta = 0
    for i in P:
        pg.goto(B + f"glas/{i}/")
        pg.locator("#mstage .hemma-k").click()
        el = pg.locator(".hemma-qr")
        el.wait_for()
        if cv2:
            im = cv2.imdecode(np.frombuffer(el.screenshot(), np.uint8), 1)
            im = cv2.copyMakeBorder(cv2.resize(im, None, fx=3, fy=3, interpolation=cv2.INTER_NEAREST), 60, 60, 60, 60, cv2.BORDER_CONSTANT, value=(233, 242, 247))
            txt = cv2.QRCodeDetector().detectAndDecode(im)[0]
            if txt == f"{B}glas/{i}/?hemma":
                lasta += 1
            else:
                print("     ", i, repr(txt))
    if cv2:
        ok(lasta == len(P), f"QR-koden går att läsa och leder till rätt glas ({lasta} av {len(P)})")
    # Tillbaka till fotot, och knappen under Form och storlek
    pg.click('[data-mt="form"]')
    ok(pg.locator("#mstage .hemma-k").count() == 1, "knappen finns också under Form och storlek")
    pg.click('[data-mt="foto"]')
    ok(pg.locator("#mstage > img").count() == 1 and pg.locator(".hemma").count() == 0, "Foto leder tillbaka till bilden")
    ok(not pg.fel, f"inga fel på datorn {pg.fel[:2]}")
    b.close()

    # ---------- iPhone ----------
    b, pg = sida(p, 390, 844, IOS, init=AR, mobil=True)
    pg.goto(B + "glas/bourgogne/")
    pg.locator("#mstage .hemma-k").tap()
    pg.wait_for_function("window.__ar.length===1")
    rel, href, barn = pg.evaluate("window.__ar[0]")
    fil, frag = href.split("#")
    ok(rel == "ar" and barn == "IMG" and fil == B + "assets/ar/bourgogne.usdz", "iPhone: länken är den Apple kräver")
    ok("allowsContentScaling=0" in frag, "iPhone: storleken är låst")
    q = dict(x.split("=") for x in frag.split("&"))
    ok(unquote(q["checkoutTitle"]) == "Kupa Bourgogne" and unquote(q["price"]) == "699 kr" and unquote(q["callToAction"]) == "Lägg i varukorg", "iPhone: namn, pris och köpknapp följer med")
    r = pg.request.get(fil)
    ok(r.ok and len(r.body()) > 50000, "iPhone: filen finns")
    pg.evaluate("window.__arA.dispatchEvent(new MessageEvent('message',{data:'_apple_ar_quicklook_button_tapped'}))")
    pg.wait_for_selector("#drawer.open")
    ok(pg.inner_text("#badge").strip() == "1", "iPhone: köpknappen i kameran lägger glaset i varukorgen")
    # Länken ur QR-koden
    pg.goto(B + "glas/perla/?hemma")
    pg.wait_for_selector(".hemma")
    ok("Öppna kameran" in pg.inner_text(".hemma") and "hemma" not in pg.url, "iPhone: koden öppnar rutan med den stora knappen, och adressen är ren")
    if FOTO:
        pg.wait_for_timeout(900)
        pg.screenshot(path=f"{FOTO}/hemma-iphone.png")
    pg.locator(".hemma .btn").tap()
    ok("perla.usdz" in pg.evaluate("window.__ar.at(-1)[1]"), "iPhone: den stora knappen öppnar rätt glas")
    ok(not pg.fel, f"inga fel på iPhone {pg.fel[:2]}")
    b.close()

    # ---------- Android ----------
    b, pg = sida(p, 412, 915, DROID, mobil=True)
    pg.goto(B + "glas/bolja/")
    pg.locator("#mstage .hemma-k").tap()
    pg.wait_for_function("window.__ar.length===1")
    h = pg.evaluate("window.__ar[0][1]")
    ok(h.startswith("intent://arvr.google.com/scene-viewer/1.0?file=") and unquote(h.split("file=")[1].split("&")[0]) == B + "assets/ar/bolja.glb", "Android: länken går till Googles visare med rätt fil")
    ok("resizable=false" in h and "mode=ar_preferred" in h and "package=com.google.android.googlequicksearchbox" in h, "Android: storleken är låst och kameran kommer först")
    ok(unquote(h.split("browser_fallback_url=")[1].split(";")[0]) == B + "glas/bolja/?hemma=nej", "Android: saknas visaren kommer man tillbaka till glaset")
    pg.goto(B + "glas/bolja/?hemma=nej")
    pg.wait_for_selector("#mstage .form")
    ok("kan inte visa glaset" in pg.inner_text("#toast"), "Android: beskedet visas, och Form och storlek i stället")
    ok(not pg.fel, f"inga fel på Android {pg.fel[:2]}")
    b.close()

    # ---------- Inne i en annan app: ingen knapp som inte gör något ----------
    b, pg = sida(p, 390, 844, INSTA, init=AR, mobil=True)
    pg.goto(B + "glas/bourgogne/")
    pg.wait_for_selector("#mstage > img")
    ok(pg.locator(".hemma-k").count() == 0, "inne i Instagram visas ingen knapp")
    pg.goto(B + "glas/bourgogne/?hemma")
    pg.wait_for_selector(".hemma")
    ok("Safari på iPhone" in pg.inner_text(".hemma") and pg.locator(".hemma .btn").count() == 0, "länken säger var glaset går att öppna")
    b.close()

    # ---------- Engelska och ljust läge ----------
    b, pg = sida(p, 1366, 768, lang="en", init="try{localStorage.setItem('skal-skin','light')}catch(e){}")
    pg.goto(B + "glas/vitvin/")
    pg.wait_for_function("document.querySelector('.hemma-k')?.innerText.includes('home')")
    pg.locator(".hemma-k").click()
    pg.wait_for_function("document.querySelector('.hemma')?.innerText.includes('table')")
    pg.wait_for_timeout(300)
    t = pg.inner_text(".hemma")
    ok(not re.search(r"[åäöÅÄÖ]|bordet|glaset|hög", t), "engelska: inget på svenska i rutan: " + " ".join(t.split())[:160])
    b.close()

print("\nAllt fungerar." if not fel else f"\n{len(fel)} fel:\n" + "\n".join(fel))
sys.exit(bool(fel))
