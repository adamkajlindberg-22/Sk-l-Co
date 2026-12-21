"""Version 40: den stora genomgången. Glas-swipe på mobil (knapparna ovanför snabbmenyn, resultatet syns direkt),
guiderna i Journalen (längd, lästid, underrubriker i HTML), en köpknapp i taget på mobil, stjärnor efter betyget,
kapitlen på startsidan, Bröllopslistans bild, texter som är rättade och inget verktyg för utvecklare på Om oss."""
import os
import re
from playwright.sync_api import sync_playwright

B = "http://localhost:8765/"
errs = []


def check(ok, msg):
    if not ok:
        raise AssertionError(msg)


def page(b, w, h, mobil=False, **k):
    c = b.new_context(service_workers="block", viewport={"width": w, "height": h}, **({"is_mobile": True, "has_touch": True} if mobil else {}), **k)
    c.add_init_script("localStorage.setItem('skal-consent','no');try{sessionStorage.setItem('skal-nudge','1')}catch(e){}")
    g = c.new_page(); g.on("pageerror", lambda x: errs.append(str(x)))
    return c, g


# Guiderna: texten i HTML är lika lång som lästiden säger, och ingen guide är tunn
J = "docs/journal"
for d in sorted(os.listdir(J)):
    f = f"{J}/{d}/index.html"
    if not os.path.isdir(f"{J}/{d}"): continue
    art = re.search(r'<article class="article art-page">.*?</article>', open(f, encoding="utf-8").read(), re.S)[0]
    body = re.sub(r"<[^>]+>", " ", art[art.index('<p class="lead">'):])
    n = len(body.split()); t = int(re.search(r"(\d+) min läsning", art)[1])
    check(n >= 130, f"{d}: guiden är tunn, {n} ord")
    check(abs(t - n / 200) <= 1.05, f"{d}: {t} min för {n} ord")
    check("<h2>" in art and "## " not in art, f"{d}: underrubriker saknas")
    check(" \u2013 " not in art and " \u2014 " not in art, f"{d}: tankstreck")

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None)

    # Glas-swipe: knapparna ligger ovanför snabbmenyn på alla vanliga mobiler
    for w, h in ((390, 844), (390, 760), (390, 664), (360, 640), (430, 932)):
        c, g = page(b, w, h, True)
        g.goto(B + "upptack/", wait_until="load"); g.wait_for_timeout(500)
        r = g.evaluate("[document.querySelector('#sbtns').getBoundingClientRect().bottom,document.querySelector('#dock').getBoundingClientRect().top]")
        check(r[0] <= r[1], f"{w}x{h}: svepknapparna ligger under snabbmenyn, {r}")
        if h == 760:
            check(not g.is_visible(".kbd-hint"), "tangenttipset ska inte visas på pekskärm")
            for _ in range(40):
                if g.query_selector("#swAgain"): break
                g.evaluate("document.querySelector('#sbtns [data-sw=yes]').click()"); g.wait_for_timeout(200)
            g.wait_for_timeout(400)
            check(g.evaluate("document.querySelector('#profile h2').getBoundingClientRect().bottom") < h - 80, "resultatet ska synas utan att scrolla")
        c.close()

    # Produktsidan på mobil: raden längst ner vilar när den stora köpknappen syns
    c, g = page(b, 390, 844, True)
    g.goto(B + "glas/bourgogne/", wait_until="load"); g.wait_for_timeout(800)
    check(not g.evaluate("document.querySelector('.buybar').classList.contains('off')"), "raden med köpknapp ska synas först")
    g.evaluate("document.querySelector('#pAdd').scrollIntoView({block:'center'})"); g.wait_for_timeout(600)
    check(g.evaluate("document.querySelector('.buybar').classList.contains('off')"), "två köpknappar syns samtidigt")
    c.close()

    c, g = page(b, 1440, 900)
    g.goto(B + "handla/", wait_until="load"); g.wait_for_timeout(500)
    st = g.evaluate("[...document.querySelectorAll('#products .st')].map(x=>parseFloat(x.style.getPropertyValue('--r')))")
    check(st and max(st) < 100 and len(set(st)) > 1, f"stjärnorna ska följa betyget, var {st}")
    g.goto(B + "om/", wait_until="load"); g.wait_for_timeout(400)
    t = g.inner_text('[data-view="om"]')
    check("mätpunkter" not in t and "Glasväggen" not in t and "via Claude" not in t, "Om oss har kvar gammal text")
    check(g.query_selector('[data-view="om"] [data-ask]'), "Om oss ska ha en knapp till glassommelieren")
    g.goto(B + "villkor/", wait_until="load"); g.wait_for_timeout(300)
    check("svarar vi samma dag" not in g.inner_text('[data-view="villkor"]'), "villkoren lovar svarstid")
    g.goto(B + "brollop/", wait_until="load"); g.wait_for_timeout(700)
    check(g.evaluate("document.querySelector('.wed-start img').naturalWidth") > 0, "Bröllopslistans bild saknas")
    g.goto(B + "provladan/", wait_until="load"); g.wait_for_timeout(300)
    check("Vi skickar ett av varje" not in g.inner_text('[data-view="provladan"]'), "pausad Provlåda lovar leverans")
    # Startsidan: texten i kapitlet hör till bilden som täcker mest
    g.goto(B, wait_until="load"); g.wait_for_timeout(600)
    for q in (0.86, 1.86, 3.86, 4.3):
        ok = g.evaluate("""async q=>{const s=document.querySelector('#show'),C=[...s.querySelectorAll('.show-ch')],r=s.getBoundingClientRect();
          scrollTo({top:r.top+scrollY+(r.height-innerHeight)*q/C.length,behavior:'instant'});await new Promise(r=>setTimeout(r,350));
          const cut=C.map(c=>{const m=c.firstElementChild.style.clipPath.match(/inset\\(([\\d.]+)/);return m?+m[1]:0});
          let top=0;cut.forEach((x,k)=>{if(x<50)top=k});return C[top].classList.contains('on')}""", q)
        check(ok, f"kapitlets text hör inte till bilden vid {q}")
    c.close()
    b.close()

check(not errs, "fel i konsolen: " + " | ".join(errs[:5]))
print("granskning ok")
