"""Läsbart för alla: dubbelt så stor text på mobil, högkontrast i Windows, och ett besked när skriptet saknas, är trasigt eller inte går att hämta."""
import os, sys
from playwright.sync_api import sync_playwright

B = os.environ.get("BAS", "http://localhost:8765/")
STOR = """()=>{const T=[...document.querySelectorAll('body *')].filter(e=>[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())||/INPUT|SELECT|TEXTAREA/.test(e.tagName));
  T.map(e=>[e,parseFloat(getComputedStyle(e).fontSize)]).forEach(([e,s])=>e.style.setProperty('font-size',s*2+'px','important'))}"""
fel = []


def ok(v, t):
    if not v:
        fel.append(t); print("FEL", t)


def ny(b, **o):
    c = b.new_context(service_workers="block", **o)
    c.route("**/*", lambda r: r.continue_() if "localhost" in r.request.url or r.request.url.startswith(("data:", "blob:")) else r.abort())
    g = c.new_page(); g.set_default_timeout(6000); return c, g


with sync_playwright() as p:
    b = p.chromium.launch()
    # 200 % text: ingen sida går att dra i sidled, och varukorgen och menyn ligger kvar i bild
    c, g = ny(b, viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, reduced_motion="reduce")
    for lang in ("sv", "en"):
        g.goto(B + "villkor/"); g.evaluate("l=>localStorage.setItem('skal-lang',l)", lang)
        for s in ("", "handla/", "hitta/", "dukning/", "upptack/", "glasguiden/", "present/", "set/", "drinkar/", "skal/", "brollop/", "om/", "glasskap/", "glas/bourgogne/"):
            g.goto(B + s); g.wait_for_timeout(250); g.evaluate(STOR); g.wait_for_timeout(80)
            br = g.evaluate("document.scrollingElement.scrollWidth"); ok(br <= 392, f"{lang} {s or 'start'}: sidan blir {br} bred med dubbel text")
            r = g.evaluate("['cartBtn','menuBtn'].map(i=>document.getElementById(i).getBoundingClientRect().right)"); ok(max(r) <= 391, f"{lang} {s or 'start'}: varukorgen eller menyn hamnar utanför: {r}")
    c.close()

    # Högkontrast: det valda syns på en ram, köpknappen har en kant
    c, g = ny(b, viewport={"width": 1366, "height": 768}, forced_colors="active", reduced_motion="reduce")
    for s in ("glas/bourgogne/", "present/", "dukning/"):
        g.goto(B + s); g.wait_for_timeout(500)
        r = g.evaluate("[...document.querySelectorAll('button[aria-pressed=true],button[aria-selected=true]')].filter(e=>e.offsetWidth).map(e=>[e.textContent.trim().slice(0,20),getComputedStyle(e).outlineStyle])")
        ok(r and all(x[1] == "solid" for x in r), f"{s}: det valda syns inte i högkontrast: {r}")
        ok(g.evaluate("[...document.querySelectorAll('.btn-primary')].filter(e=>e.offsetWidth).every(e=>getComputedStyle(e).borderTopStyle==='solid')"), f"{s}: köpknappen saknar kant i högkontrast")
    c.close()

    # Utan skript, trasigt skript och skript som inte går att hämta
    for namn, js, lang, svar, ska in (("av", False, "sv", None, "behöver JavaScript"), ("borta", True, "sv", "abort", "Ladda om"), ("trasigt", True, "en", "throw new Error('x')", "Reload"), ("för gammal webbläsare", True, "sv", "let a = ;", "nyare webbläsare"), ("vanligt", True, "sv", None, None)):
        c, g = ny(b, viewport={"width": 390, "height": 844}, java_script_enabled=js)
        if js: c.add_init_script(f"localStorage.setItem('skal-lang','{lang}')")
        if svar: c.route("**/site.js*", (lambda s: lambda r: r.abort() if s == "abort" else r.fulfill(body=s, content_type="text/javascript"))(svar))
        g.goto(B + "dukning/"); g.wait_for_timeout(300); t = " ".join(g.locator(".nojs:visible").all_inner_texts())
        ok(ska in t if ska else not t, f"skriptet {namn}: {t!r}"); c.close()
    b.close()
print("KLART" if not fel else f"{len(fel)} FEL"); sys.exit(bool(fel))
