"""Version 27: tätare Handla med pris utan scroll, produktbilden som fyller rutan, flikarna i Mitt glasskåp,
löftena på startsidan och den korta startsidan för den som har sett filmen."""
import os
from playwright.sync_api import sync_playwright

B = "http://localhost:8765/"
errs = []


def check(ok, msg):
    if not ok:
        raise AssertionError(msg)


def page(b, opts, init=""):
    ctx = b.new_context(**opts)
    ctx.add_init_script("localStorage.setItem('skal-consent','no');" + init)
    pg = ctx.new_page()
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.route("**/*", lambda r: r.abort() if any(h in r.request.url for h in ("jsdelivr", "gstatic", "googletagmanager")) else r.continue_())
    return ctx, pg


DESK = {"viewport": {"width": 1440, "height": 900}}
MOB = {"viewport": {"width": 390, "height": 844}, "is_mobile": True, "has_touch": True, "device_scale_factor": 2}
# Första radens kort: antal i raden och om priset syns utan att scrolla
ROW = """(()=>{const c=[...document.querySelectorAll('#products .card')];const t=c[0].getBoundingClientRect().top;
const row=c.filter(x=>Math.abs(x.getBoundingClientRect().top-t)<4);
const dock=document.querySelector('#dock');const lim=dock&&getComputedStyle(dock).display!=='none'?dock.getBoundingClientRect().top:innerHeight;
return {n:row.length,pris:row.every(x=>x.querySelector('.price').getBoundingClientRect().bottom<=lim),
jamn:new Set(row.map(x=>Math.round(x.querySelector('.price').getBoundingClientRect().bottom))).size===1}})()"""

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None)

    # Dator: Handla, produktrutan och löftena
    ctx, pg = page(b, DESK)
    pg.goto(B + "handla/", wait_until="networkidle"); pg.wait_for_timeout(700)
    r = pg.evaluate(ROW)
    check(r["n"] == 4, f"dator: Handla ska ha fyra kort per rad, fick {r['n']}")
    check(r["pris"], "dator: priserna i första raden ska synas utan att scrolla")
    check(r["jamn"], "dator: priserna i en rad ska stå på samma höjd")
    pg.click("#products .card a, #products .card"); pg.wait_for_timeout(1200)
    box = pg.evaluate("""(()=>{const s=document.querySelector('#modal .pdp .mstage'),g=document.querySelector('#modal .pdp .gal'),m=document.querySelector('#modal .box');
if(!s)return null;const a=s.getBoundingClientRect(),c=g.getBoundingClientRect(),d=m.getBoundingClientRect();
return {bild:a.height,tomt:d.bottom-c.bottom,ruta:d.height,bred:a.width}})()""")
    check(box, "dator: produktrutan öppnades inte")
    check(box["bild"] > 900 * .6, f"dator: produktbilden ska fylla rutans höjd, fick {box}")
    check(box["tomt"] < 60, f"dator: inget tomt fält under bilden, fick {box}")
    pg.evaluate("document.querySelector('#modal .mtabs button:nth-child(2)').click()"); pg.wait_for_timeout(500)
    check(pg.evaluate("!!document.querySelector('#modal .pdp svg')"), "dator: Form och storlek ska fungera i den nya rutan")
    pg.keyboard.press("Escape"); pg.wait_for_timeout(400)
    pg.goto(B, wait_until="networkidle"); pg.wait_for_timeout(600)
    check(pg.evaluate("document.querySelectorAll('.vows li').length") == 3, "startsidan ska ha tre löften")
    check(pg.evaluate("!document.querySelector('.facts')"), "siffrorna ska vara borta från startsidan")
    check(pg.evaluate("document.documentElement.classList.contains('show-on')&&!document.documentElement.classList.contains('hero-loop')"), "första besöket ska få filmen och scenen")
    ctx.close()

    # Version 30: filmen och scenen kommer vid varje besök, även med en gammal markering från version 27
    ctx, pg = page(b, DESK, "localStorage.setItem('skal-film','1')")
    pg.goto(B, wait_until="networkidle"); pg.wait_for_timeout(700)
    st = pg.evaluate("({film:document.documentElement.classList.contains('show-on')&&!document.documentElement.classList.contains('hero-loop'),igen:!!document.querySelector('#heroReplay'),mark:localStorage.getItem('skal-film')})")
    check(st["film"], f"återbesök: filmen och scenen ska visas varje gång, fick {st}")
    check(not st["igen"], "Se filmen igen behövs inte längre")
    check(st["mark"] is None, "den gamla markeringen ska tas bort")
    ctx.close()

    # Minska rörelse: stillbild med knappar och kapitlen som rutnät
    ctx, pg = page(b, {**DESK, "reduced_motion": "reduce"})
    pg.goto(B, wait_until="networkidle"); pg.wait_for_timeout(700)
    st = pg.evaluate("""(()=>{const d=document.documentElement,h=document.querySelector('#hero'),c=document.querySelector('.band.settle .ctas').getBoundingClientRect();
return {loop:d.classList.contains('hero-loop'),scen:d.classList.contains('show-on'),hero:h.offsetHeight/innerHeight,knappar:c.top>0&&c.bottom<innerHeight}})()""")
    check(st["loop"] and not st["scen"], f"minska rörelse: stillbild och rutnät, fick {st}")
    check(st["hero"] < 1.2, f"minska rörelse: startbilden ska vara en skärm hög, fick {st['hero']:.1f}")
    check(st["knappar"], "minska rörelse: knapparna ska synas direkt")
    ctx.close()

    # Mobil: Handla, korten, flikarna och rutnätet
    ctx, pg = page(b, {**MOB, "reduced_motion": "reduce"}, "sessionStorage.setItem('skal-gk-guest','1')")
    pg.goto(B + "handla/", wait_until="networkidle"); pg.wait_for_timeout(700)
    r = pg.evaluate(ROW)
    check(r["n"] == 2, f"mobil: Handla ska ha två kort per rad, fick {r['n']}")
    check(r["pris"], "mobil: priserna i första raden ska synas ovanför snabbmenyn")
    check(r["jamn"], "mobil: priserna i en rad ska stå på samma höjd")
    check(pg.evaluate("[...document.querySelectorAll('#products .card .spec')].every(s=>s.scrollWidth<=s.clientWidth+1)"), "mobil: raden med mått ska få plats på kortet")
    check(pg.evaluate("(()=>{const g=document.querySelector('.gridbar');return [...g.children].every(c=>Math.abs(c.getBoundingClientRect().top-g.children[0].getBoundingClientRect().top)<30)})()"), "mobil: filter, antal och sortering ska ligga på en rad")
    check(pg.evaluate("!!document.querySelector('#sort').labels.length"), "mobil: sorteringen ska ha kvar sin etikett för skärmläsare")
    pg.goto(B + "glasskap/", wait_until="networkidle"); pg.wait_for_timeout(900)
    tabs = pg.evaluate("""(()=>{const t=document.querySelector('.gkd-tabs');if(!t)return null;const b=[...t.querySelectorAll('button')];
return {n:b.length,inne:b.every(x=>x.getBoundingClientRect().right<=innerWidth+1&&x.scrollWidth<=x.clientWidth+1),rad:new Set(b.map(x=>Math.round(x.getBoundingClientRect().top))).size}})()""")
    check(tabs and tabs["n"] == 5, f"mobil: Mitt glasskåp ska ha fem flikar, fick {tabs}")
    check(tabs["inne"] and tabs["rad"] == 1, f"mobil: alla flikar ska rymmas på en rad utan klippt text, fick {tabs}")
    pg.goto(B, wait_until="networkidle"); pg.wait_for_timeout(700)
    g = pg.evaluate("(()=>{const s=document.querySelector('#show');return {h:s.offsetHeight/innerHeight,bred:document.documentElement.scrollWidth<=innerWidth+1}})()")
    check(g["h"] < 2.2, f"mobil: rutnätet med kapitlen ska vara kort, fick {g['h']:.1f} skärmar")
    check(g["bred"], "mobil: startsidan ska inte gå att scrolla i sidled")
    ctx.close()

    # Engelska: de nya texterna och korten
    ctx, pg = page(b, DESK, "localStorage.setItem('skal-lang','en')")
    pg.goto(B, wait_until="networkidle"); pg.wait_for_timeout(1500)
    check("A glass for every drink." in pg.evaluate("document.querySelector('.vows').innerText"), "engelska: löftena ska vara översatta")
    pg.goto(B + "handla/", wait_until="networkidle"); pg.wait_for_timeout(1500)
    sv = pg.evaluate("[...document.querySelectorAll('#products .card .spec')].map(s=>s.textContent).filter(t=>/tål|diskmaskin/.test(t))")
    check(not sv, f"engelska: korten har kvar svensk text: {sv[:2]}")
    ctx.close()
    b.close()

check(not errs, "fel i konsolen: " + " | ".join(errs[:5]))
print("butik ok")
