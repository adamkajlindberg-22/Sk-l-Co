"""Sajten i Safaris motor (WebKitGTK). Samma motor som Safari, men inte iOS: prova också på en riktig iPhone före lansering.
Kräver: apt-get install webkit2gtk-driver xvfb, och pip install selenium. Saknas något av det hoppar testet över sig själv.
Kräver en server på http://localhost:8765 (npm run dev)."""
import os
import shutil
import subprocess
import sys
import time

DRIVER = shutil.which("WebKitWebDriver")
MINI = "/usr/lib/x86_64-linux-gnu/webkitgtk-6.0/MiniBrowser"
for m in ("/usr/lib/x86_64-linux-gnu/webkitgtk-6.0/MiniBrowser", "/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser"):
    if os.path.exists(m):
        MINI = m
try:
    from selenium import webdriver
    from selenium.webdriver.common.action_chains import ActionChains
    from selenium.common.exceptions import InvalidSessionIdException, NoSuchWindowException
    from selenium.webdriver.common.by import By
except ImportError:
    webdriver = None
if not (webdriver and DRIVER and shutil.which("Xvfb") and os.path.exists(MINI)):
    print("safari: hoppar över, WebKitGTK eller selenium saknas"); sys.exit(0)
STORLEK = {"dator": (1366, 800), "mobil": (390, 844)}
if len(sys.argv) < 2:  # dator och mobil samtidigt, var sin osynlig skärm
    kor = lambda n: subprocess.Popen(["xvfb-run", "-a", "-s", "-screen 0 1600x1200x24", sys.executable, __file__, n])
    P = {"dator": kor("dator")}; time.sleep(1); P["mobil"] = kor("mobil"); fel = 0
    for n, p in P.items():
        r = p.wait()
        if r == 3:  # filmspelaren i Linux (GStreamer) kraschar ibland. Den används inte av Safari, så ett nytt försök är rätt
            print("safari", n, "nytt försök", flush=True); r = kor(n).wait()
        fel += r != 0
    print("safari: ok" if not fel else "safari: FEL"); sys.exit(1 if fel else 0)
for k in list(os.environ):
    if k.lower().endswith("_proxy"):
        del os.environ[k]
os.environ.update(LIBGL_ALWAYS_SOFTWARE="1", WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS="1")
B = "http://localhost:8765/"


def check(v, msg):
    if not v:
        raise AssertionError(msg)


def start(w, h):
    o = webdriver.WebKitGTKOptions(); o.binary_location = MINI; o.add_argument("--automation")
    d = webdriver.WebKitGTK(options=o, service=webdriver.WebKitGTKService(executable_path=DRIVER))
    d.set_window_size(w, h); return d


def go(d, u, vant=1.0):
    d.get(B + u); time.sleep(vant)
    d.execute_script("window.__fel=[];addEventListener('error',e=>__fel.push(e.message));addEventListener('unhandledrejection',e=>__fel.push(String(e.reason)))")


def js(d, s, *a):
    return d.execute_script("return " + s, *a)


def vanta(d, uttryck, msg, tid=8):
    t = time.time()
    while not js(d, uttryck):
        check(time.time() - t < tid, msg); time.sleep(.1)


def klick(d, css, vant=.6, text=None):
    L = [e for e in d.find_elements(By.CSS_SELECTOR, css) if e.is_displayed() and (not text or text in e.text)]
    check(L, f"syns inte: {css} {text or ''}")
    d.execute_script("arguments[0].scrollIntoView({block:'center',behavior:'instant'})", L[0]); time.sleep(.2); L[0].click(); time.sleep(vant)


def prova(namn, w, h):
    d = start(w, h)
    try:
        go(d, "om/"); d.execute_script("localStorage.setItem('skal-lang','sv');localStorage.setItem('skal-skin','dark')")
        for u in ("", "handla/", "glas/bourgogne/", "hitta/", "glasguiden/", "set/", "journal/", "glasskap/", "present/", "dukning/", "skal/", "drinkar/", "drinkar/mojito/", "villkor/"):
            go(d, u, .7)
            check(js(d, "document.documentElement.classList.contains('lux')&&document.documentElement.classList.contains('motion')"), f"{namn} {u}: skriptet stannade")
            check(js(d, "document.documentElement.scrollWidth-innerWidth") <= 1, f"{namn} {u}: sidan är för bred")
        # Menyer och val har vår egen form, inte Safaris grå
        go(d, "present/", .7)
        check(js(d, "getComputedStyle(document.querySelector('#gWho')).webkitAppearance||getComputedStyle(document.querySelector('#gWho')).appearance") == "none", namn + ": menyn ska ha vår form")
        # Hela köpet, med bilden som glider in
        go(d, "handla/vinglas/", 1.2); klick(d, "#products .card [data-open]", 1.6)
        vanta(d, "(e=>e&&e.naturalWidth>0&&getComputedStyle(e).opacity=='1')(document.querySelector('#mstage>img:not(.was)'))", namn + ": produktbilden syns inte")
        klick(d, ".pdp #pAdd, .pdp [data-pbuy]", 1.1); vanta(d, "!!document.querySelector('.drawer.open')", namn + ": varukorgen öppnas inte")
        d.back(); vanta(d, "!document.querySelector('.drawer.open')&&!!document.querySelector('.pdp')", namn + ": bakåt ska bara stänga varukorgen")
        klick(d, ".pdp #pAdd, .pdp [data-pbuy]", 1.1); klick(d, ".drawer .btn-primary", 1.2, "Till kassan")
        check(js(d, "getComputedStyle(document.querySelector('#coForm input[type=radio]')).appearance") == "none", namn + ": valen i kassan ska ha vår form")
        klick(d, "#coForm .btn-primary", .5); check(js(d, "document.querySelectorAll('#coForm [aria-invalid=true]').length") == 2, namn + ": två fel ska visas")
        d.find_element(By.ID, "coName").send_keys("Test Testsson"); d.find_element(By.ID, "coMail").send_keys("test@exempel.se")
        klick(d, "#coForm .btn-primary", 1.4); vanta(d, "document.querySelector('#mbody').innerText.includes('Tack')", namn + ": kvittot visas inte")
        # Skåpet: lägg in glas, välj dryck, glaset fylls och bilden ritas
        go(d, "hitta/", .8); klick(d, "[data-skstart]", .8)
        d.execute_script("sessionStorage.setItem('skal-nudge','1')")
        if js(d, "!document.querySelector('.sk-form')"):  # köpet ovan har redan lagt glas i skåpet
            klick(d, "[data-skopen]", .4)
        klick(d, "[data-skadd='rott']", .2); klick(d, "[data-skadd='rott']", .2); klick(d, "[data-skdone]", .5); klick(d, "[data-tn='rott']", 1.6)
        r = js(d, "(()=>{const g=document.querySelector('.sk-g.fyll'),l=[...g.querySelectorAll('.gf-l')].at(-1),b=g.getBoundingClientRect(),s=document.querySelector('.sk-skap').getBoundingClientRect();return {clip:getComputedStyle(l).clipPath,h:l.getBoundingClientRect().height,inne:b.left>=s.left&&b.right<=s.right,bred:document.documentElement.scrollWidth-innerWidth}})()")
        check(r["inne"] and r["h"] > 80 and r["bred"] <= 1 and "inset" in r["clip"] and "100%" not in r["clip"], f"{namn}: skåpet: {r}")
        d.execute_script("window.__share=navigator.canShare;navigator.canShare=undefined;HTMLAnchorElement.prototype.click=function(){window.__bild=this.href}")
        klick(d, "[data-skpic]", .5); vanta(d, "!!window.__bild", namn + ": bilden av skåpet görs inte")
        d.execute_script("const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const g=c.getContext('2d');g.drawImage(i,0,0);const p=g.getImageData(0,0,i.width,i.height).data;let vin=0,ljus=0;for(let k=0;k<p.length;k+=4){if(p[k]>120&&p[k+1]<60&&p[k+2]<75)vin++;if(p[k]>215&&p[k+1]>205)ljus++}window.__matt=[i.width,i.height,vin,ljus]};i.src=window.__bild")
        vanta(d, "!!window.__matt", namn + ": bilden går inte att läsa"); m = js(d, "window.__matt")
        check(m[:2] == [1080, 1350] and m[2] > 1500 and m[3] > 1500, f"{namn}: bilden av skåpet är tom: {m}")
        # Svep ett kort med pekaren
        go(d, "upptack/", 1.2); f = js(d, "document.querySelector('.deck').innerText"); k = d.find_elements(By.CSS_SELECTOR, ".scard")[-1]
        ActionChains(d).move_to_element(k).click_and_hold().move_by_offset(60, 0).move_by_offset(110, 4).release().perform(); time.sleep(.9)
        check(js(d, "document.querySelector('.deck').innerText") != f, namn + ": kortet går inte att svepa")
        go(d, "dukning/?3d", 4); vanta(d, "!!document.querySelector('.t3-c')", namn + ": 3D-bordet startar inte")
        check(not js(d, "window.__fel"), f"{namn}: {js(d, 'window.__fel')}")
        print("safari", namn, "ok", flush=True)
    finally:
        try:
            d.quit()
        except Exception:
            pass


try:
    prova(sys.argv[1], *STORLEK[sys.argv[1]])
except (InvalidSessionIdException, NoSuchWindowException) as e:
    print("safari", sys.argv[1], "webbläsaren kraschade:", str(e)[:90], flush=True); sys.exit(3)
