"""Säsongerna under ett helt år och små saker från genomgången i version 47.
Klockan låses på varje säsong: rätt text och bild på startsidan och i megamenyn, ingen svenska kvar på engelska."""
import json, os, re, sys, glob
from playwright.sync_api import sync_playwright

BASE = os.environ.get("BASE", "http://localhost:8765/")
ROT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "docs")
fel = []


def ok(villkor, text):
    print(("OK   " if villkor else "FEL  ") + text)
    if not villkor:
        fel.append(text)


ARET = [("2027-01-01", "Vinterns", "sa-vinter"), ("2027-02-15", "Vårens", "sa-var"), ("2027-06-20", "Midsommar", "sa-midsommar"),
        ("2027-06-27", "Sommarens", "sa-midsommar"), ("2027-08-10", "Kräft", "sa-krafta"), ("2027-10-15", "Höstens", "sa-host"),
        ("2027-12-25", "julbord", "sa-jul"), ("2027-12-26", "Nyår", "sa-vinter")]
SV = re.compile(r"[åäöÅÄÖ]|\b(och|vin|bordet|per kuvert|på)\b")

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.environ.get("CHROME") or None)

    def ny(w=1280, h=900, lang="sv", mobil=False):
        c = b.new_context(viewport={"width": w, "height": h}, service_workers="block", timezone_id="Europe/Stockholm", reduced_motion="reduce", is_mobile=mobil, has_touch=mobil)
        c.add_init_script(f"localStorage.setItem('skal-consent','no');localStorage.setItem('skal-lang','{lang}');sessionStorage.setItem('skal-gk-guest','1');sessionStorage.setItem('skal-nudge','1')")
        c.route("https://www.gstatic.com/**", lambda r: r.abort())
        return c

    for lang in ("sv", "en"):
        c = ny(lang=lang)
        for dag, ord_, bild in ARET:
            p = c.new_page()
            p.on("pageerror", lambda e: fel.append(str(e)))
            p.clock.set_fixed_time(dag + "T12:00:00+01:00")
            p.goto(BASE, wait_until="load")
            p.wait_for_function("document.documentElement.lang==='%s'&&!document.documentElement.classList.contains('lang-wait')" % lang)
            p.evaluate("document.querySelector('#megaBtn').click()")
            p.wait_for_timeout(300)
            t = p.evaluate("[document.querySelector('#season').innerText,document.querySelector('.mega-card').innerText].map(x=>x.replace(/\\s+/g,' '))")
            s = p.evaluate("[document.querySelector('#season img'),document.querySelector('.mega-card img')].map(i=>i.getAttribute('src'))")
            if lang == "sv":
                ok(ord_ in t[0] and "Duka" in t[1], f"{dag}: {t[0][:60]}")
                ok(s == [f"assets/{bild}.webp", f"assets/{bild}-800.webp"] and all(os.path.exists(os.path.join(ROT, x)) for x in s), f"{dag}: rätt bild på båda ställena")
                ok("2027" in p.evaluate("document.querySelector('#copyY').textContent"), f"{dag}: årtalet i sidfoten")
            else:
                kvar = [x for x in t if SV.search(x)]
                ok(not kvar, f"{dag}: engelska {kvar or t[1]}")
            p.close()
        c.close()

    # Nyhetsbrevet finns i sidfoten på startsidan också
    c = ny()
    p = c.new_page()
    p.goto(BASE)
    ok(p.evaluate("!!document.querySelector('.foot-news').offsetParent"), "Nyhetsbrevet syns på startsidan")
    c.close()

    c = ny(390, 844, mobil=True)
    p = c.new_page()
    p.goto(BASE)
    ty = p.evaluate("[...document.querySelectorAll('.mmenu .mm-sub>*')].map(e=>getComputedStyle(e).fontFamily+getComputedStyle(e).fontSize)")
    ok(len(ty) == 4 and len(set(ty)) == 1, "Verktygen i mobilmenyn har samma typsnitt")
    p.evaluate("""()=>{const s=JSON.parse(localStorage.getItem('skal-glasskap-v1')||'{}');s.owned=[{id:'nicknora',name:'Nora Cocktailglas',count:4,shape:'nicknora'}];localStorage.setItem('skal-glasskap-v1',JSON.stringify(s))}""")
    p.goto(BASE + "glasskap/")
    p.wait_for_selector("[data-broke]", state="attached")
    h = p.evaluate("(()=>{const e=document.querySelector('[data-broke]').closest('.gk-item').querySelector('b');return e.getBoundingClientRect().height/parseFloat(getComputedStyle(e).lineHeight)})()")
    ok(h < 1.5, f"Glasnamnet bryts inte i glasskåpet ({h:.1f} rader)")
    c.close()
    b.close()

for f in glob.glob(ROT + "/journal/*/index.html") + [ROT + "/set/index.html"]:
    d = re.search(r'<meta name="description" content="([^"]*)"', open(f, encoding="utf8").read()).group(1)
    if not 60 <= len(d) <= 165:
        ok(False, f"Beskrivningen är {len(d)} tecken: {os.path.relpath(f, ROT)}")
print("\nFEL:", fel) if fel else print("\nAllt gick igenom")
sys.exit(bool(fel))
