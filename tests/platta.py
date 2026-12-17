"""Version 28: surfplatta (kategorier, Handla, produktrutan, startbilden), tryckytor, notisen vid öppen varukorg,
sommelierknappen utanför startsidan, produktrutan i ljust läge och filtret Märke."""
import os
from playwright.sync_api import sync_playwright

B = "http://localhost:8765/"
errs = []
BLOCK = ("jsdelivr", "gstatic", "googletagmanager")


def check(ok, msg):
    if not ok:
        raise AssertionError(msg)


def page(b, opts, init="", brand=False):
    ctx = b.new_context(**opts)
    ctx.add_init_script("localStorage.setItem('skal-consent','no');" + init)
    pg = ctx.new_page()
    pg.on("pageerror", lambda e: errs.append(str(e)))

    def route(r):
        u = r.request.url
        if any(h in u for h in BLOCK):
            return r.abort()
        if brand and "/assets/site.js" in u:
            # Två glas får ett märke, som när riktiga glas läggs in i P
            body = r.fetch().text()
            n = body.count('{id:"bourgogne",') + body.count('{id:"vitvin",')
            body = body.replace('{id:"bourgogne",', '{id:"bourgogne",brand:"Ågrens Glasbruk",').replace('{id:"vitvin",', '{id:"vitvin",brand:"Ågrens Glasbruk",')
            return r.fulfill(status=200, content_type="application/javascript", body=body if n == 2 else "throw new Error('testet hittade inte glasen i site.js')")
        return r.continue_()
    pg.route("**/*", route)
    return ctx, pg


SEEN = "localStorage.setItem('skal-film','1');"
LAND = {"viewport": {"width": 1024, "height": 768}, "has_touch": True}
PORT = {"viewport": {"width": 820, "height": 1180}, "has_touch": True, "is_mobile": True}
DESK = {"viewport": {"width": 1440, "height": 900}}
ROW = """(()=>{const c=[...document.querySelectorAll('#products .card')];const t=c[0].getBoundingClientRect().top;
const row=c.filter(x=>Math.abs(x.getBoundingClientRect().top-t)<4);
return {n:row.length,pris:row.every(x=>x.querySelector('.price').getBoundingClientRect().bottom<=innerHeight)}})()"""
CATS = """(()=>{const g=document.querySelector('#cats'),c=[...g.children];
return {n:c.length,hog:Math.max(...c.map(x=>x.offsetHeight))/innerHeight,bred:Math.max(...c.map(x=>x.offsetWidth))/g.offsetWidth,
sek:g.closest('section').offsetHeight/innerHeight,sidor:document.documentElement.scrollHeight/innerHeight,x:document.documentElement.scrollWidth<=innerWidth+1}})()"""
PDP = """(()=>{const g=document.querySelector('#modal .pdp .gal').getBoundingClientRect(),b=document.querySelector('#pAdd').getBoundingClientRect(),
p=document.querySelector('#modal .pdp .price').getBoundingClientRect(),t=document.querySelector('#modal .pdp .body').getBoundingClientRect();
return {bredvid:t.left>=g.right-2,kop:b.bottom<=innerHeight&&b.top>0,pris:p.bottom<=innerHeight&&p.top>0,bild:g.height<=innerHeight}})()"""

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None)

    for name, opts, per_row, max_sidor in (("liggande surfplatta", LAND, 4, 19), ("stående surfplatta", PORT, 3, 13)):
        ctx, pg = page(b, opts, SEEN)
        pg.goto(B, wait_until="networkidle"); pg.wait_for_timeout(800)
        c = pg.evaluate(CATS)
        check(c["n"] == 10, f"{name}: tio kategorier väntades, fick {c['n']}")
        check(c["bred"] <= .52, f"{name}: inget kategorikort får vara en hel rad brett, fick {c['bred']:.2f}")
        check(c["hog"] < .8, f"{name}: inget kategorikort får vara en skärm högt, fick {c['hog']:.2f}")
        check(c["sek"] < 2.2, f"{name}: kategorierna ska rymmas på två skärmar, fick {c['sek']:.1f}")
        check(c["sidor"] < max_sidor, f"{name}: startsidan är för lång, {c['sidor']:.1f} skärmar")
        check(c["x"], f"{name}: startsidan ska inte gå att scrolla i sidled")
        check(pg.evaluate("(()=>{const r=document.querySelector('#heroReplay').getBoundingClientRect();return r.height>=44})()"), f"{name}: Se filmen igen ska vara lätt att träffa med fingret")
        if opts is PORT:
            check(pg.evaluate("document.querySelector('.band.settle').getBoundingClientRect().top>innerHeight*.5"), f"{name}: startbildens text ska ligga längst ner, inte över glasen")
            check(pg.evaluate("(()=>{const r=document.querySelector('.band.settle .ctas').getBoundingClientRect();return r.bottom<innerHeight&&r.top>0})()"), f"{name}: knapparna på startbilden ska synas")
        pg.goto(B + "handla/", wait_until="networkidle"); pg.wait_for_timeout(800)
        r = pg.evaluate(ROW)
        check(r["n"] == per_row, f"{name}: Handla ska ha {per_row} kort per rad, fick {r['n']}")
        check(r["pris"], f"{name}: priserna i första raden ska synas utan att scrolla")
        check(pg.evaluate("!document.querySelector('#facets .fl [data-fk=\"marke\"]')"), f"{name}: filtret Märke ska inte synas utan märken")
        # Notisen får inte täcka Till kassan när varukorgen öppnas direkt efter ett köp från kortet
        pg.evaluate("document.querySelector('#products .card [data-add]').click()"); pg.wait_for_timeout(500)
        pg.evaluate("document.querySelector('#cartBtn').click()"); pg.wait_for_timeout(900)
        o = pg.evaluate("""(()=>{const t=document.querySelector('#toast'),a=t.getBoundingClientRect(),c=document.querySelector('#checkout').getBoundingClientRect();
return {syns:t.classList.contains('on'),over:!(a.right<c.left||a.left>c.right||a.bottom<c.top||a.top>c.bottom)}})()""")
        check(o["syns"] and not o["over"], f"{name}: notisen ska synas men inte täcka Till kassan, fick {o}")
        pg.keyboard.press("Escape"); pg.wait_for_timeout(400)
        pg.click("#products .card h3"); pg.wait_for_timeout(1300)
        d = pg.evaluate(PDP)
        check(d["bredvid"], f"{name}: bild och text ska ligga bredvid varandra i produktrutan")
        check(d["pris"] and d["kop"], f"{name}: pris och köpknapp ska synas utan att scrolla, fick {d}")
        check(d["bild"], f"{name}: bildytan ska rymmas på skärmen")
        ctx.close()

    # Dator: sommelierknappen är en ikon utanför startsidan och har texten kvar på startsidan
    ctx, pg = page(b, DESK, SEEN)
    W = "document.querySelector('#concBtn span').getBoundingClientRect().width"
    pg.goto(B, wait_until="networkidle"); pg.wait_for_timeout(900)
    check(pg.evaluate(W) > 60, "startsidan: sommelierknappen ska ha sin text")
    pg.goto(B + "handla/", wait_until="networkidle"); pg.wait_for_timeout(1200)
    check(pg.evaluate(W) < 2, "Handla: sommelierknappen ska vara en ikon")
    check(pg.evaluate("(()=>{const k=document.querySelector('#concBtn').getBoundingClientRect();return [...document.querySelectorAll('#products .card .price')].every(e=>{const r=e.getBoundingClientRect();return r.right<k.left||r.bottom<k.top||r.top>k.bottom||r.top>innerHeight})})()"), "Handla: sommelierknappen ska inte täcka något pris")
    check(pg.evaluate("document.querySelector('#concBtn').textContent.trim().length>5"), "sommelierknappen ska ha kvar sitt namn för skärmläsare")
    ctx.close()

    # Ljust läge: raden med flikar i produktrutan är ljus, och den valda fliken syns
    ctx, pg = page(b, DESK, "localStorage.setItem('skal-skin','light');")
    pg.goto(B + "glas/bourgogne/", wait_until="networkidle"); pg.wait_for_timeout(1300)
    lum = pg.evaluate("""(()=>{const l=c=>{const m=c.match(/[\\d.]+/g).map(Number);return (m[0]*299+m[1]*587+m[2]*114)/1000};
const g=getComputedStyle(document.querySelector('#modal .pdp .gal')).backgroundColor,t=[...document.querySelectorAll('#modal .mtabs button')];
return {gal:l(g),text:l(getComputedStyle(t.find(x=>x.getAttribute('aria-selected')!=='true')).color),vald:l(getComputedStyle(t.find(x=>x.getAttribute('aria-selected')==='true')).backgroundColor)}})()""")
    check(lum["gal"] > 180, f"ljust läge: bildraden ska vara ljus, fick {lum}")
    check(lum["text"] < 90 and lum["vald"] < 90, f"ljust läge: flikarna ska gå att läsa, fick {lum}")
    ctx.close()

    # Märke: filtret kommer av sig självt när glas har brand
    ctx, pg = page(b, DESK, SEEN, brand=True)
    pg.goto(B + "handla/", wait_until="networkidle"); pg.wait_for_timeout(1000)
    btn = '#facets [data-fk="marke"]'
    check(pg.evaluate(f"document.querySelectorAll('{btn}').length") == 1, "Märke: ett märke ska ge ett val i filtret")
    check(pg.evaluate(f"document.querySelector('{btn} small').textContent") == "2", "Märke: antalet glas ska stå vid märket")
    pg.evaluate(f"document.querySelector('{btn}').click()"); pg.wait_for_timeout(700)
    check(pg.evaluate("document.querySelectorAll('#products .card').length") == 2, "Märke: filtret ska visa märkets två glas")
    check("Ågrens Glasbruk" in pg.evaluate("document.querySelector('#activeF').textContent"), "Märke: det valda märket ska stå som valt filter")
    pg.evaluate("document.querySelector('#activeF [data-fx]').click()"); pg.wait_for_timeout(700)
    check(pg.evaluate("document.querySelectorAll('#products .card').length") == 14, "Märke: krysset ska ta bort filtret")
    ctx.close()
    # På engelska översätts inte märkets namn
    ctx, pg = page(b, DESK, SEEN + "localStorage.setItem('skal-lang','en');", brand=True)
    pg.goto(B + "handla/", wait_until="networkidle"); pg.wait_for_timeout(1600)
    check(pg.evaluate(f"document.querySelector('{btn} span').textContent") == "Ågrens Glasbruk", "engelska: märkets namn ska stå kvar")
    check("Brand" in pg.evaluate("[...document.querySelectorAll('#facets summary')].map(s=>s.textContent).join('|')"), "engelska: rubriken Märke ska vara översatt")
    ctx.close()
    b.close()

check(not errs, "fel i konsolen: " + " | ".join(errs[:5]))
print("platta ok")
