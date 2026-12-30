"""Version 68: verktygen räknar rätt och minns valen.
Beskriv middagen (klockslag, datum och åldrar är inte gäster), slutsålda glas i set, listor och förslag, valen efter en
omladdning, vitt vin på bordet, Ett gick sönder, långa namn, utskriften och ett sortiment med bara vinglas.
Kräver: npm run dev och npm run build (tests/out/site.src.js). FOTO=mapp sparar bilder."""
import json
import os
import re
import sys
from concurrent.futures import ThreadPoolExecutor
from playwright.sync_api import sync_playwright

B = "http://localhost:8765/"
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = open(os.path.join(HERE, "out", "site.src.js"), encoding="utf8").read()
M = "/* En form som saknar silhuett"
assert SRC.count(M) == 1
fel = []


def ok(v, txt):
    if not v: fel.append(txt); print("FEL ", txt)


def sida(b, u="", extra="", mobil=False, state=None, lang="sv", foto=False, **k):
    """extra ändrar sortimentet innan sidan ritas. window.__ev når det som ligger inne i sajten"""
    c = b.new_context(viewport={"width": 390, "height": 800} if mobil else {"width": 1366, "height": 800}, is_mobile=mobil, has_touch=mobil, reduced_motion="reduce", service_workers="block", **k)
    c.add_init_script("if(!localStorage.getItem('skal-consent')){localStorage.setItem('skal-consent','no');localStorage.setItem('skal-lang','%s');%s}sessionStorage.setItem('skal-nudge','1');navigator.share=undefined;navigator.clipboard.writeText=t=>{window.__kop=t;return Promise.resolve()};window.print=()=>{window.__skriv=1}" % (lang, "localStorage.setItem('skal-glasskap-v1',%s)" % json.dumps(json.dumps(state)) if state else ""))
    body = SRC.replace(M, extra + "\nwindow.__ev=__s=>eval(__s);\n" + M, 1)
    c.route("**/assets/site.js*", lambda r: r.fulfill(status=200, content_type="application/javascript", body=body))
    c.route(lambda u: not u.startswith(B), lambda r: r.abort())
    p = c.new_page(); p.set_default_timeout(8000); p.errs = []; p.on("pageerror", lambda e: p.errs.append(str(e)))
    p.goto(B + u, wait_until="load"); p.wait_for_timeout(350)
    p.ev = lambda s: p.evaluate("s=>window.__ev(s)", s)
    return p


def bild(p, n):
    if os.environ.get("FOTO"): p.screenshot(path=os.path.join(os.environ["FOTO"], n + ".png"))


def slut(p, namn):
    ok(not p.errs, f"{namn}: skriptfel {p.errs[:2]}"); p.context.close()


SLUT = lambda *ids: "P.forEach(p=>{if(%s.includes(p.id))p.avail=false});" % json.dumps(ids)


def middagen(b):
    """Vem som är gäst i en mening"""
    p = sida(b, "dukning/")
    for q, n in [("Middag kl 19 med rött vin", 6), ("Middag klockan 18, rött vin och kaffe", 6), ("Middag för fyra kl 19.30", 4), ("Dinner at 7 pm with wine", 6), ("3-rätters middag med vin", 6), ("Tre-rätters middag för åtta", 8),
                 ("Middag den 5 mars med vin", 6), ("Middag 24 december för 7", 7), ("50-årsfest med bubbel", 6), ("50-årsfest med bubbel för 25 personer", 25), ("Farmor fyller 80, bubbel och kaffe", 6), ("Mors 60-årsdag med bubbel", 6),
                 ("två par på middag med vin", 4), ("4 par, rött vin", 8), ("Middag för fjorton med vin", 14), ("vin till tjugofem gäster", 25), ("tretton personer, öl", 13), ("Dinner for fourteen with red wine", 14), ("Dinner for twenty-five with wine", 25),
                 ("Bara jag, ett glas rött", 2), ("Vi är 8 och äter lamm vid 7", 8), ("6 vuxna och 4 barn, vin", 10), ("vår bröllopsdag, bubbel", 2), ("12 st, öl", 12), ("Kräftskiva för åtta", 8)]:
        p.fill("#menuIn", q); p.click("#menuGo"); p.wait_for_timeout(40)
        g = int(p.inner_text("#gNum")); ok(g == n, f"'{q}' ska ge {n} gäster, gav {g}")
    p.fill("#menuIn", "Middag kl 19 med rött vin"); p.click("#menuGo"); p.wait_for_timeout(40)
    ok("Vi räknade med 6 gäster" in p.inner_text("#tWhy"), "säger inte att antalet är en gissning")
    p.fill("#menuIn", "Middag för 60 med vin"); p.click("#menuGo"); p.wait_for_timeout(40)
    ok("högst 40 gäster" in p.inner_text("#menuNote"), "säger inte att studion har en gräns")
    p.click("#gMinus"); ok(not p.inner_text("#menuNote") and not p.inner_text("#tWhy"), "beskeden ligger kvar när antalet har ändrats")
    slut(p, "middagen")


def slutsalt(b):
    """Ett glas som är slut räknas aldrig i en summa och föreslås inte först"""
    p = sida(b, "set/", SLUT("bourgogne"))
    kort = '[data-set="vinkvallen"]'; t = p.inner_text(kort).replace("\xa0", " ")
    ok("3 604 kr" in t and "5 701" not in t and "är slut just nu och räknas inte med" in t and "601 kr per gäst" in t, "setets pris räknar med ett slutsålt glas: " + t[-300:])
    p.click(kort + " [data-setbuy]"); p.wait_for_timeout(200); ok("3 604" in p.inner_text("#total").replace("\xa0", " ") if p.locator("#drawer.open").count() else p.ev("cart.reduce((a,l)=>a+l.q*byId[l.id].price,0)") == 3604, "varukorgen och setet säger olika")
    p.goto(B + "dukning/"); p.wait_for_timeout(300); p.click("#tCopy"); p.wait_for_timeout(200); k = p.evaluate("window.__kop").replace("\xa0", " "); s = p.inner_text("#tTotal").replace("\xa0", " ")
    ok("Totalt " + s in k and "Kupa Bourgogne är slut just nu" in k and "× Kupa Bourgogne" not in k, f"listan man skickar räknar slutsålda glas: {s} {k[:300]}"); slut(p, "slutsålt")
    p = sida(b, "set/", "P.forEach(p=>p.avail=false);"); ok(p.is_disabled('[data-setbuy="vinkvallen"]') and "Slut just nu" in p.inner_text(kort + " .setc-sum"), "ett helt slutsålt set går att köpa"); slut(p, "allt slut")
    ny = {"owned": [{"id": "bourgogne", "name": "Kupa Bourgogne", "shape": "rott", "count": 6}, {"name": "Morfars", "shape": "flojt", "count": 2}, {"name": "Skål", "shape": "dessert", "count": 1}]}
    p = sida(b, "glasskap/", SLUT("humle"), state=ny); p.click('#gk [data-gtab="glas"]'); p.click('[data-tn="ol"]'); p.wait_for_timeout(150)
    ok("Slut just nu" in p.inner_text(".tn-res"), "I kväll säger inte att glaset är slut")
    for i, n in ((1, "Pärla Champagneflöjt"), (2, "Svala")):
        p.ev(f"breakFlow({i})"); p.wait_for_timeout(100); t = p.inner_text("#mbody"); ok(n in t and "samma form" in t, f"Ett gick sönder visar fel form: {t[:200]}"); p.keyboard.press("Escape"); p.wait_for_timeout(100)
    slut(p, "I kväll")
    p = sida(b, "glasskap/", "P.splice(0,P.length,...P.filter(p=>p.shape!=='flojt'));", state=ny); p.ev("breakFlow(1)"); p.wait_for_timeout(100); ok("liknande form" in p.inner_text("#mbody"), "säger samma form fast formen saknas"); slut(p, "liknande form")


def minns(b):
    """Valen ligger kvar efter en omladdning, och ett sparat bord tar inte med sig förra middagens namn"""
    p = sida(b, "dukning/"); p.click('[data-tse="krafta"]'); [p.click("#gPlus") for _ in range(3)]; p.click('[data-tt="marmor"]'); p.locator("#koN").evaluate("x=>{x.value='Eva\\nBo';x.dispatchEvent(new Event('input'))}")
    v = "[document.querySelector('#gNum').textContent,document.querySelector('[data-tse][aria-pressed=true]').dataset.tse,document.querySelector('[data-tt][aria-pressed=true]').dataset.tt,[...document.querySelectorAll('[data-tr]:checked')].map(x=>x.dataset.tr).join(),document.querySelector('#koN').value]"
    a = p.evaluate(v); p.reload(); p.wait_for_timeout(350); ok(a[0] == "13" and p.evaluate(v) == a, f"bordet försvann vid omladdning: {a} {p.evaluate(v)}")
    p.click("#tSave"); p.locator("#koN").evaluate("x=>{x.value='';x.dispatchEvent(new Event('input'))}"); p.click("#gMinus"); p.click("#tSave"); p.locator("#koN").evaluate("x=>{x.value='Gammalt namn';x.dispatchEvent(new Event('input'))}")
    p.goto(B + "glasskap/"); p.wait_for_timeout(300); p.click('#gk [data-gtab="sparat"]'); p.locator("[data-sopen]").first.click() if p.locator("[data-sopen]").count() else p.ev("goto('dukning'),loadDukning({...S.saved[0].data,kort:S.saved[0].data.kort||{}})"); p.wait_for_timeout(300)
    ok(p.input_value("#koN") == "" and p.inner_text("#gNum") == "12", f"ett sparat bord utan kort öppnas med andra namn: {p.input_value('#koN')!r} {p.inner_text('#gNum')}")
    p.goto(B + "set/"); p.wait_for_timeout(250); p.click('[data-sg="bubbel~1"]'); p.reload(); p.wait_for_timeout(300); ok(p.inner_text('[data-set="bubbel"] output') == "9", "antalet gäster i setet försvann")
    p.goto(B + "present/"); p.wait_for_timeout(250); p.click('[data-gv="gWho"][data-v="whisky"]'); p.select_option("#gOcc", "jul"); p.reload(); p.wait_for_timeout(300); ok(p.input_value("#gWho") == "whisky" and p.input_value("#gOcc") == "jul" and p.get_attribute('[data-gv="gWho"][data-v="whisky"]', "aria-pressed") == "true", "Presentguidens val försvann")
    p.goto(B + "drinkar/negroni/"); p.wait_for_timeout(300); [p.click('[data-dra="1"]') for _ in range(3)]; p.reload(); p.wait_for_timeout(300); ok(p.ev("drA") == 4, "antalet drinkar försvann"); p.goto(B + "drinkar/mojito/"); p.wait_for_timeout(300); ok(p.ev("drA") == 1, "en annan drink ska börja på en")
    # Delade förslag i Glasguiden, och bytet som ligger kvar när bara antalet ändras
    p.goto(B + "glasguiden/?dryck=kaffe.te&pris=0&antal=4&glas=kaffe.anga"); p.wait_for_timeout(350); a = p.inner_text(".fres"); p.reload(); p.wait_for_timeout(350); ok("delade förslag" in p.inner_text("#fq").lower() and p.inner_text(".fres") == a, "delade förslag försvann vid omladdning")
    p.click('[data-fswap="te"]'); p.click('[data-fpick="te~kaffe"]'); p.wait_for_timeout(150); t = p.inner_text(".fres"); ok("Samma glas till båda." in t and "Inget annat glas uppfyller" not in t, "fel skäl när kunden själv valde samma glas: " + t[:300])
    p.click('[data-fswap="te"]'); p.click('[data-fpick="te~svavar"]'); p.wait_for_timeout(100); p.locator('.fsum-chip', has_text="Hur många").click(); p.click('[data-fa="8"]'); p.wait_for_timeout(150)
    ok("Svävar" in p.inner_text(".fres") and "8" in p.inner_text('.fsum-chip >> text=8'), "bytet försvann när antalet ändrades")
    p.goto(B + "upptack/"); p.wait_for_timeout(300); p.click('[data-swround="duell"]'); p.wait_for_timeout(200); ok("vända det" not in p.inner_text("#profile"), "Det här eller det där säger att ett tryck vänder glaset")
    slut(p, "minns")
    # Ett gammalt svar utan listan över drycker fick hela sajten att stanna
    p = sida(b, "", state={"finder": {"drink": "vin", "count": 6}}); ok(not p.errs and p.locator(".card, .cat").count() > 0, f"ett gammalt sparat svar stoppar sajten {p.errs[:1]}"); slut(p, "gammalt svar")


def bordet(b):
    """Vinkvällens vita vin är inte bubbel, långa namn ryms och korten skrivs ut utan svart ram"""
    p = sida(b, "set/"); p.click('[data-settable="vinkvallen"]'); p.wait_for_timeout(300); t = p.inner_text("#tDryckT")
    ok("Rött vin: 2 flaskor" in t and "Vitt vin: 2 flaskor" in t and "Bubbel" not in t and p.inner_text('[data-rol="bubbel"] b') == "Vitt vin", "vitvinsglaset står som bubbel: " + t)
    p.click("#tCopy"); p.wait_for_timeout(150); u = p.evaluate("window.__kop").split("\n")[-1]; ok("vitt=1" in u, "länken tappar det vita vinet"); p.reload(); p.wait_for_timeout(300); ok("Vitt vin" in p.inner_text("#tDryckT"), "vitt vin blev bubbel vid omladdning")
    p.goto(B + "handla/"); p.goto(u); p.wait_for_timeout(300); ok("Vitt vin" in p.inner_text("#tDryckT") and "vitt=" not in p.url, "länken öppnar bubbel"); p.locator('[data-tr="bubbel"]').uncheck(force=True); p.locator('[data-tr="bubbel"]').check(force=True); ok("Bubbel" in p.inner_text("#tDryckT") and p.inner_text('[data-rol="bubbel"] b') == "Bubbel", "platsen blir aldrig bubbel igen")
    # Bilden av bordet: en lång rubrik krymper
    p.evaluate("""()=>{window.__t=[];const o=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(t,x,y){__t.push([t,x,this.measureText(t).width,this.textAlign]);return o.call(this,t,x,y)}}""")
    p.locator("#koT").evaluate("x=>{x.value='Silverbröllop hemma hos Margareta och Karl-Gustav Lindqvist';x.dispatchEvent(new Event('input'))}")
    p.ev("T3={photo:(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return Promise.resolve(c)},set(){},view(){},mark(){},turn(){}};document.querySelector('#tPhoto').hidden=false;document.querySelector('#tPhoto').click()"); p.wait_for_timeout(500); L = p.evaluate("window.__t"); r = next(x for x in L if x[0].startswith("Silver")); lg = next(x for x in L if x[0].startswith("SKÅL"))
    ok(r[1] + r[2] < lg[1] - lg[2] - 20, f"rubriken går över namnet på bilden: {r} {lg}"); p.ev("T3=null")
    # Utskriften
    p.locator("#koM").evaluate("x=>{x.value=Array(8).fill('En ganska lång rätt med många tillbehör, krutonger och riesling').join('\\n');x.dispatchEvent(new Event('input'))}"); p.locator("#koN").evaluate("x=>{x.value='Eva\\nBo';x.dispatchEvent(new Event('input'))}"); p.select_option("#koD", "negroni"); p.locator("#koSkriv").click(); p.wait_for_timeout(700); pdf = p.pdf(prefer_css_page_size=True, print_background=True)
    n = len(re.findall(rb"/Type\s*/Page[^s]", pdf)); ok(n == 2, f"kort och en lång meny ska få plats på två ark, blev {n}"); p.emulate_media(media="print"); ok(p.evaluate("getComputedStyle(document.documentElement).colorScheme") == "light" and p.evaluate("getComputedStyle(document.documentElement).backgroundColor") in ("rgb(255, 255, 255)", "rgba(0, 0, 0, 0)"), "utskriften får en mörk ram"); slut(p, "bordet")
    # Namnen under glasen på mobil
    for w in (390, 320):
        p = sida(b, "skal/", mobil=True); p.set_viewport_size({"width": w, "height": 800}); p.fill("#hsTill", "Familjen Andersson"); p.fill("#hsFran", "Margareta och Lars"); p.wait_for_timeout(150)
        R = p.eval_on_selector_all(".hs-n", "a=>a.map(e=>{const r=e.getBoundingClientRect(),g=document.createRange();g.selectNodeContents(e);const t=g.getBoundingClientRect();return [Math.max(r.left,t.left),Math.min(r.right,t.right),r.bottom,e.scrollHeight-e.clientHeight,document.querySelector('.hs-scen').getBoundingClientRect().bottom]})")
        ok(R[0][1] < R[1][0] and R[0][0] >= 0 and R[1][1] <= w and all(x[3] <= 1 and x[2] <= x[4] for x in R), f"namnen går ihop i {w} px: {R}"); bild(p, f"skal-{w}"); slut(p, "skål")


def litet(b):
    """Ett sortiment med bara vinglas: verktygen lovar inget som inte finns"""
    VIN = "P.splice(0,P.length,...P.filter(p=>['bourgogne','vitvin'].includes(p.id)));"
    p = sida(b, "present/", VIN); v = p.eval_on_selector_all('[data-gv="gWho"]', "a=>a.map(x=>x.dataset.v)"); ok("whisky" not in v and "kaffe" not in v and "vin" in v and "Höj budgeten" not in p.inner_text("#gRes"), f"Presentguiden erbjuder drycker utan glas: {v}")
    p.goto(B + "dukning/"); p.wait_for_timeout(300); p.fill("#menuIn", "Kräftskiva för åtta med öl"); p.click("#menuGo"); p.wait_for_timeout(100); t = p.inner_text("#tWhy"); ok("ölglas" not in t and "avecglas" not in t and "finns inte i sortimentet" in t and p.locator("[data-tr]:checked").count() == 1, "lovar glas som inte finns: " + t)
    p.goto(B + "hitta/"); p.wait_for_timeout(300); ok(p.locator("[data-game]").count() == 0, "spelet visas fast det inte går att spela"); slut(p, "litet")
    p = sida(b, "present/"); ok(p.locator("[data-gv='gWho']").count() == 7, "en mottagare försvann"); p.click('[data-gv="gWho"][data-v="vin"]'); p.select_option("#gOcc", "brollop"); p.select_option("#gSet", "set"); p.click('[data-gv="gBud"][data-v="700"]'); p.wait_for_timeout(100); t = p.inner_text("#gRes").replace("\xa0", " ")
    s = int(re.search(r"([\d ]+) kr\s*\n?\s*L", t).group(1).replace(" ", "")); mn = p.ev("(()=>{const V=P.filter(p=>p.drinks.includes('vin')||p.cat==='karaff');let m=1e9;V.forEach(a=>P.forEach(b=>{if(a!==b&&giftFits(a,{p:b,int:V.includes(b)})&&!giftLika(a,b))m=Math.min(m,a.price+b.price)}));return m})()")
    ok("Det här är närmast" in t and s == mn, f"det närmaste setet är inte det billigaste: {s} mot {mn}"); slut(p, "present")


def engelska(b):
    p = sida(b, "dukning/", lang="en"); p.fill("#menuIn", "Dinner at 7 pm with wine and coffee"); p.click("#menuGo"); p.wait_for_timeout(150); t = p.inner_text("#tWhy"); ok("We counted on 6 guests" in t, t)
    p.goto(B + "set/"); p.wait_for_timeout(300); p.click('[data-settable="vinkvallen"]'); p.wait_for_timeout(300); t = p.inner_text("#tDryckT"); ok("Red wine: 2 bottles" in t and "White wine: 2 bottles" in t and p.inner_text('[data-rol="bubbel"] b') == "White wine", t); m = [x for x in p.evaluate("[...(window.__i18nMiss||[])]") if re.search("[åäö]|\\b(och|att|med|vin|glas|gäster)\\b", x)]; ok(not m, f"saknar engelska: {m[:5]}"); slut(p, "engelska")


def kor(f):
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=os.environ.get("CHROME") or None)
        try: f(b)
        except Exception as e: fel.append(f"{f.__name__}: {e}"); print("FEL ", f.__name__, str(e)[:600])
        finally: b.close()


DEL = [middagen, slutsalt, minns, bordet, litet, engelska]
if __name__ == "__main__":
    val = [f for f in DEL if f.__name__ in sys.argv[1:]] or DEL
    with ThreadPoolExecutor(3) as x: list(x.map(kor, val))
    print("val ok" if not fel else f"{len(fel)} fel"); sys.exit(bool(fel))
