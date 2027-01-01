"""Version 33: Glas-swipe med två rundor (Svep och Det här eller det där), kort som vänds,
blandad kortlek, stilen just nu, glasen du gillade, Jämför från resultatet och engelska."""
import os
from playwright.sync_api import sync_playwright

B = "http://localhost:8765/"
errs = []


def check(ok, msg):
    if not ok:
        raise AssertionError(msg)


def ctx(b, mob=False, en=False):
    vp = {"width": 390, "height": 844} if mob else {"width": 1366, "height": 900}
    c = b.new_context(viewport=vp, has_touch=mob, is_mobile=mob, service_workers="block")
    c.add_init_script("localStorage.setItem('skal-consent','no');" + ("localStorage.setItem('skal-lang','en');" if en else "") + "try{sessionStorage.setItem('skal-nudge','1')}catch(e){}")
    pg = c.new_page()
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(B + "upptack/", wait_until="networkidle"); pg.wait_for_timeout(500)
    return c, pg


def top(pg):
    return pg.evaluate("(()=>{const c=document.querySelector('.scard[data-top=\"true\"] .t b');return c?c.textContent:''})()")


with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None)
    for mob in (False, True):
        name = "mobil" if mob else "dator"
        c, pg = ctx(b, mob)
        check(pg.is_visible("#swRound") and pg.get_attribute('[data-swround="stil"]', "aria-pressed") == "true", f"{name}: Svep ska vara vald från början")

        # Kortet vänds med ett tryck och tillbaka med ett till, och baksidan har bara produktdata
        pg.click('.scard[data-top="true"]'); pg.wait_for_timeout(400)
        flip = pg.evaluate("document.querySelector('.scard[data-top=\"true\"]').classList.contains('flip')")
        check(flip, f"{name}: ett tryck ska vända kortet")
        back = pg.inner_text('.scard[data-top="true"] .sback')
        check("Passar till" in back and "Diskmaskin" in back and "per glas" in back, f"{name}: baksidan ska visa passar till, diskmaskin och pris, visade {back[:120]}")
        check(pg.inner_text("#swSay") != "", f"{name}: baksidan ska läsas upp för skärmläsare")
        pg.click('.scard[data-top="true"]'); pg.wait_for_timeout(300)
        check(not pg.evaluate("document.querySelector('.scard[data-top=\"true\"]').classList.contains('flip')"), f"{name}: ett tryck till ska vända tillbaka")

        # Stilen just nu syns efter tre svep
        for k in ["yes", "no", "yes"]:
            pg.click(f'[data-sw="{k}"]'); pg.wait_for_timeout(330)
        check(pg.inner_text("#profile .pc-h").startswith("Just nu:"), f"{name}: stilen just nu ska synas efter tre svep")

        # Hela rundan, sedan resultatet med glasen du gillade
        n = 0
        while pg.evaluate("!document.querySelector('#swAgain')") and n < 30:
            pg.click('[data-sw="yes"]'); pg.wait_for_timeout(300); n += 1
        check(pg.query_selector("#swAgain"), f"{name}: rundan ska ta slut")
        liked = pg.evaluate("document.querySelectorAll('.sw-liked a').length")
        check(liked >= 2, f"{name}: glasen du gillade ska visas, var {liked}")
        check(pg.query_selector('#profile [data-swround="duell"]'), f"{name}: resultatet ska föreslå den andra rundan")
        if not mob:
            pg.click("#swCmp"); pg.wait_for_timeout(500)
            check(pg.evaluate("document.querySelector('#matchModal,.match.open,[aria-label=\"Jämför\"]')!==null||document.querySelector('.modal.open')!==null"), "Jämför ska öppnas från resultatet")
            pg.keyboard.press("Escape"); pg.wait_for_timeout(300)
        check(pg.evaluate("JSON.parse(localStorage.getItem('skal-glasskap-v1')).profile.name") != "", f"{name}: stilen ska sparas")

        # Det här eller det där
        pg.evaluate("scrollTo(0,0)")
        pg.click('[data-swround="duell"]'); pg.wait_for_timeout(400)
        check(pg.evaluate("document.querySelectorAll('.dcard').length") == 2, f"{name}: duellen ska visa två glas")
        check(not pg.is_visible("#sbtns"), f"{name}: svepknapparna ska vara gömda i duellen")
        a = pg.inner_text(".duel-bar .mono")
        pg.click('[data-duel="0"]'); pg.wait_for_timeout(450)
        check(pg.inner_text(".duel-bar .mono") != a, f"{name}: ett val ska ge nästa par")
        pg.click('[data-duel="undo"]'); pg.wait_for_timeout(300)
        check(pg.inner_text(".duel-bar .mono") == a, f"{name}: Ångra ska ge tillbaka paret")
        pg.click('[data-duel="skip"]'); pg.wait_for_timeout(300)
        n = 0
        while pg.query_selector(".dcard") and n < 10:
            if mob:
                pg.click('[data-duel="1"]')
            else:
                pg.keyboard.press("ArrowRight")
            pg.wait_for_timeout(420); n += 1
        check(pg.query_selector("#swAgain") and pg.inner_text("#profile .pc-h") != "", f"{name}: duellen ska ge en stil")
        check(pg.query_selector('#profile [data-swround="stil"]'), f"{name}: resultatet ska föreslå Svep")

        # En ny runda blandas om
        orders = set()
        for _ in range(4):
            pg.evaluate("scrollTo(0,0)")
            pg.click('[data-swround="stil"]'); pg.wait_for_timeout(300)
            pg.click('[data-sw="yes"]'); pg.wait_for_timeout(330)
            pg.click('[data-swround="duell"]'); pg.wait_for_timeout(300)
            pg.click('[data-swround="stil"]'); pg.wait_for_timeout(300)
            orders.add(top(pg))
        check(len(orders) > 1, f"{name}: korten ska blandas om, fick {orders}")
        c.close()

    # Tillsammans: rundorna göms
    c, pg = ctx(b)
    pg.click('[data-swmode="group"]'); pg.wait_for_timeout(400)
    check(not pg.is_visible("#swRound"), "rundorna ska gömmas under Tillsammans")
    c.close()

    # Engelska
    c, pg = ctx(b, en=True)
    pg.wait_for_timeout(600)
    pg.click('.scard[data-top="true"]'); pg.wait_for_timeout(400)
    pg.click('.scard[data-top="true"]'); pg.wait_for_timeout(300)
    for k in ["yes", "no", "yes", "yes"]:
        pg.click(f'[data-sw="{k}"]'); pg.wait_for_timeout(330)
    pg.click('[data-swround="duell"]'); pg.wait_for_timeout(500)
    while pg.query_selector(".dcard"):
        pg.click('[data-duel="0"]'); pg.wait_for_timeout(420)
    pg.wait_for_timeout(500)
    prof = pg.inner_text("#profile")
    check("The glasses you liked" in prof or "THE GLASSES YOU LIKED" in prof, "engelska: resultatet ska vara översatt, visade " + prof[:300])
    miss = pg.evaluate("Array.from(window.__i18nMiss||[]).filter(x=>/[åäö]|\\b(och|för|är|inte|glas|eller|av)\\b/i.test(x)&&!/SKÅL/.test(x))")
    check(not miss, "engelska saknas för: " + " | ".join(miss[:8]))
    c.close()

    # Minska rörelse: duellen går direkt vidare
    c = b.new_context(viewport={"width": 1366, "height": 900}, reduced_motion="reduce", service_workers="block")
    c.add_init_script("localStorage.setItem('skal-consent','no')")
    pg = c.new_page(); pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(B + "upptack/", wait_until="networkidle"); pg.wait_for_timeout(400)
    pg.click('[data-swround="duell"]'); pg.wait_for_timeout(300)
    a = pg.inner_text(".duel-bar .mono"); pg.click('[data-duel="1"]'); pg.wait_for_timeout(60)
    check(pg.inner_text(".duel-bar .mono") != a, "Minska rörelse: valet ska ge nästa par direkt")
    c.close()
    b.close()

# Version 66: på dator visar kortet hela glaset (4:5), knapparna har namn och står bredvid, och allt ryms på första skärmen
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None)
    for w, h, en in ((1366, 650, False), (1440, 900, False), (1100, 700, True), (1920, 1000, False)):
        c = b.new_context(viewport={"width": w, "height": h}, reduced_motion="reduce", service_workers="block")
        c.add_init_script("localStorage.setItem('skal-consent','no');localStorage.setItem('skal-lang','%s')" % ("en" if en else "sv")); pg = c.new_page(); pg.goto(B + "upptack/", wait_until="networkidle"); pg.wait_for_timeout(400)
        s = pg.evaluate("""(()=>{const r=q=>document.querySelector(q).getBoundingClientRect(),d=r('#deck'),a=r('#profile'),k=[...document.querySelectorAll('#sbtns .sbtn')].map(e=>{const x=e.getBoundingClientRect(),t=document.createElement('canvas').getContext('2d');t.font='15px "Hanken Grotesk"';return {l:x.left,b:x.bottom,r:x.right+14+t.measureText(e.getAttribute('aria-label')).width,n:getComputedStyle(e,'::after').content}});return {kvot:d.width/d.height,botten:d.bottom,hojd:d.height,hoger:d.right,k,a:a.left,bredd:document.documentElement.scrollWidth}})()""")
        check(abs(s["kvot"] - .8) < .01 and s["hojd"] >= 320, f"{w}x{h}: kortet ska visa hela glaset {s['kvot']:.2f} {s['hojd']}")
        check(s["botten"] <= h and all(k["b"] <= h for k in s["k"]), f"{w}x{h}: kort och knappar ska rymmas {s['botten']}")
        check(all(k["l"] > s["hoger"] and k["r"] < s["a"] and len(k["n"]) > 3 for k in s["k"]), f"{w}x{h}: knapparna med namn ska stå mellan kortet och rutan {s['k']} {s['a']}")
        check(s["bredd"] <= w, f"{w}: sidan ska inte gå att dra i sidled")
        pg.click('[data-swround="duell"]'); pg.wait_for_timeout(300)
        d = pg.evaluate("[...document.querySelectorAll('.dcard')].map(e=>e.getBoundingClientRect()).map(r=>[r.width,r.bottom])")
        check(all(x[0] >= 200 and x[1] <= h for x in d), f"{w}x{h}: båda glasen ska synas {d}")
        c.close()
    b.close()

# Version 67: ett snabbt snärt räcker, ett långsamt kort drag gör det inte, och rundan ligger kvar när sidan laddas om
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None)
    c = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, service_workers="block"); pg = c.new_page()
    pg.goto(B + "upptack/", wait_until="networkidle"); pg.wait_for_timeout(700)
    kort = '.scard[data-top="true"]'; antal = lambda: pg.evaluate("JSON.parse(sessionStorage.getItem('skal-svep')||'{\"l\":[]}').l.length")

    def dra(dx, dy, ms):
        r = pg.locator(kort).bounding_box(); x, y = r["x"] + r["width"] / 2, r["y"] + r["height"] / 2
        pg.mouse.move(x, y); pg.mouse.down()
        for k in (1, 2, 3): pg.mouse.move(x + dx * k / 3, y + dy * k / 3); pg.wait_for_timeout(ms / 3)
        pg.mouse.up(); pg.wait_for_timeout(450)
    # En belastad dator kan göra testets egen rörelse långsam. Då var det inget snärt (gränsen är 155 ms), och vi provar igen
    pg.evaluate("()=>{let t=0;addEventListener('pointerdown',e=>t=e.timeStamp,true);addEventListener('pointerup',e=>window.__ms=e.timeStamp-t,true)}")
    for _ in range(8):
        dra(70, 4, 15); ms = pg.evaluate("window.__ms")
        if antal() or ms < 140: break
    check(antal() == 1, f"ett snabbt snärt ({ms:.0f} ms) ska räknas")
    dra(50, 4, 700); check(antal() == 1, "ett kort och långsamt drag ska inte räknas")
    dra(-160, 0, 300); check(antal() == 2, "ett långt drag ska räknas")
    n = pg.get_attribute(kort, "aria-label"); pg.reload(wait_until="networkidle"); pg.wait_for_timeout(500)
    check(pg.get_attribute(kort, "aria-label") == n and antal() == 2, "rundan ska ligga kvar när sidan laddas om")
    c.close(); b.close()

check(not errs, "fel i konsolen: " + " | ".join(errs[:5]))
print("swipe ok")
