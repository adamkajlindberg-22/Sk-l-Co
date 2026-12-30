"""Version 52: verktygen. Glasguiden (andra glas att välja, glas man redan har, priset över budget, delad länk),
Dukningsstudion (exempel, gäster, glas hemma, delad länk), Presentguiden (set utanför budget, köp, delad länk),
Glas-swipe (se stilen tidigare, bild av stilen), Gissa glaset (tre slags frågor, utmaning) och I kväll."""
import json, os
from playwright.sync_api import sync_playwright

B = "http://localhost:8765/"
errs = []
KEY = "skal-glasskap-v1"


def ok(v, msg):
    if not v:
        raise AssertionError(msg)


def ny(b, mob=False, state=None, lang="sv"):
    c = b.new_context(viewport={"width": 390, "height": 844} if mob else {"width": 1366, "height": 768}, is_mobile=mob, has_touch=mob,
                      service_workers="block", reduced_motion="reduce", accept_downloads=True)
    c.grant_permissions(["clipboard-read", "clipboard-write"])
    c.add_init_script("localStorage.setItem('skal-lang','%s');try{sessionStorage.setItem('skal-nudge','1')}catch(e){}" % lang)
    if state:
        c.add_init_script("if(!localStorage.getItem('%s'))localStorage.setItem('%s',%s)" % (KEY, KEY, json.dumps(json.dumps({"ts": 1, **state}))))
    g = c.new_page(); g.set_default_timeout(6000); g.on("pageerror", lambda e: errs.append(str(e)))
    return g


def oppna(g, vag):
    g.goto(B + vag, wait_until="load"); g.wait_for_timeout(400)


klipp = lambda g: g.evaluate("navigator.clipboard.readText()")
lank = lambda t: t.strip().split("\n")[-1]
plock = lambda g: g.evaluate("[...document.querySelectorAll('#fq .pick b .plink')].map(a=>a.dataset.open)")
sparat = lambda g: json.loads(g.evaluate("localStorage.getItem('%s')" % KEY) or "{}")
kr = lambda t: int("".join(ch for ch in t if ch.isdigit()) or 0)


def svara(g, *steg):
    for v in steg:
        for x in v:
            g.click(f'[data-fa="{x}"]')
        if g.locator("#fNext").count():
            g.click("#fNext")


with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None)

    # --- Glasguiden
    for mob in (False, True):
        n = "mobil" if mob else "dator"
        g = ny(b, mob); oppna(g, "glasguiden/")
        svara(g, ["rott", "champagne"], ["middag"], ["klassisk"], [], ["300"], ["6"])
        t = g.inner_text("#fq")
        ok("350 kr per glas, lite över din budget" in t, f"{n}: priset över budgeten ska sägas: {t[:300]}")
        ok(g.locator(".fside-m svg" if mob else "#gSide svg").is_visible(), f"{n}: glasen sida vid sida ska synas")
        ok(g.locator("#gSide .side-s>g").count() == 2, f"{n}: ett glas per dryck i bilden")
        if mob:
            ok(g.evaluate("document.querySelector('#fAll').getBoundingClientRect().top<document.querySelector('.fside-m').getBoundingClientRect().top"), "köpknappen ska ligga före bilden på mobil")
        # Byt glas: se alla, välj ett, och de andra dryckerna ligger kvar
        fore = plock(g)
        g.click('[data-fswap="champagne"]')
        ok(g.get_attribute('[data-fswap="champagne"]', "aria-expanded") == "true" and g.locator(".falt button").count() >= 2, f"{n}: glasen att byta till ska visas")
        ok(g.locator('.falt [aria-pressed="true"]').count() == 1, f"{n}: det valda ska vara markerat")
        nytt = g.get_attribute('.falt button[aria-pressed="false"]', "data-fpick").split("~")[1]
        g.click('.falt button[aria-pressed="false"]')
        efter = plock(g)
        ok(efter == [fore[0], nytt] and g.locator(".falt").count() == 0, f"{n}: bytet ska ge just det glaset, {fore} {efter} {nytt}")
        ok(g.evaluate("document.activeElement.dataset.fswap") == "champagne", f"{n}: fokus ska ligga kvar på Byt glas")
        g.reload(); g.wait_for_timeout(500); ok(plock(g) == efter, f"{n}: valet ska ligga kvar efter omladdning")
        # Dela: länken öppnar samma förslag hos någon annan, utan att spara dem som mottagarens egna
        if not mob:
            summa = g.inner_text(".ftotal b"); g.click("#fShare"); g.wait_for_timeout(300); u = lank(klipp(g))
            ok(u.startswith(B + "glasguiden/?dryck=rott.champagne"), u)
            v = ny(b); v.goto(u); v.wait_for_timeout(600)
            ok(plock(v) == efter and v.inner_text(".ftotal b") == summa, f"delad länk ska ge samma glas: {plock(v)}")
            ok("delade med dig" in v.inner_text("#fq") and "?" not in v.url, v.url)
            ok(not sparat(v).get("finder"), "någon annans svar ska inte sparas som mina")
            v.click('[data-fquick="disk"]'); v.wait_for_timeout(200)
            ok("delade med dig" not in v.inner_text("#fq") and sparat(v)["finder"]["drinks"] == ["rott", "champagne"], "ändrade svar blir mina")
            v.goto(B + "glasguiden/?dryck=xx.rott&antal=abc&glas=finnsinte.bourgogne&stil=zz"); v.wait_for_timeout(500)
            ok(len(plock(v)) == 1 and "undefined" not in v.inner_text("#fq") and "NaN" not in v.inner_text("#fq"), "okända värden i länken ska hoppas över")

    # Glasen man redan har räknas bort, och går att räkna med igen
    g = ny(b, state={"owned": [{"id": "bourgogne", "name": "Bourgogne", "shape": "rott", "count": 4}]}); oppna(g, "glasguiden/")
    svara(g, ["rott"], [], [], [], ["0"], ["6"])
    t = g.inner_text("#fq"); ok("Du har redan 4 hemma." in t and "1 × 2-pack" in t, t[:300])
    g.click("#fHave"); ok("3 × 2-pack" in g.inner_text("#fq"), "rutan ska räkna med alla glas igen")
    g.click("#fHave"); g.click("#fAll"); g.wait_for_timeout(200); ok(g.inner_text("#badge") == "1", "bara det som saknas ska köpas")
    g = ny(b, state={"owned": [{"id": "bourgogne", "name": "Bourgogne", "shape": "rott", "count": 6}]}); oppna(g, "glasguiden/")
    svara(g, ["rott"], [], [], [], ["0"], ["6"])
    ok("Du har redan alla glas du behöver." in g.inner_text("#fq") and g.locator("#fAll").count() == 0, "inget att köpa när allt finns hemma")
    print("ok glasguiden")

    # --- Dukningsstudion
    for mob in (False, True):
        g = ny(b, mob, state={"owned": [{"id": "bourgogne", "name": "Bourgogne", "shape": "rott", "count": 4}]}); oppna(g, "dukning/")
        ok(g.evaluate("document.querySelector('#gNum').getBoundingClientRect().top<document.querySelector('#tStyle').getBoundingClientRect().top"), "gästerna ska ligga högt upp")
        g.click("#menuEx button >> nth=1"); g.wait_for_timeout(400)
        ok(g.inner_text("#gNum") == "10" and g.get_attribute('[data-tse="krafta"]', "aria-pressed") == "true", "exemplet ska duka en kräftskiva för tio")
        g.click("#menuEx button >> nth=0"); g.wait_for_timeout(400)
        ok(g.inner_text("#gNum") == "8" and "2 × Kupa Bourgogne" in g.inner_text("#tDetail"), "fyra av åtta finns hemma: " + g.inner_text("#tDetail"))
        s1 = kr(g.inner_text("#tTotal")); g.click("#tHave"); s2 = kr(g.inner_text("#tTotal")); ok(s2 - s1 == 2 * 699, f"rutan ska ändra summan, {s1} {s2}")
        g.click("#tHave")
        if not mob:
            g.select_option('[data-tp="vatten"]', "boljahigh"); g.click('[data-tt="ek"]'); g.click("#tCopy"); g.wait_for_timeout(300)
            txt = klipp(g); u = lank(txt); ok("× Bölja Highball" in txt and "/dukning/?tillfalle=" in u, txt)
            v = ny(b); v.goto(u); v.wait_for_timeout(600)
            lika = "[document.querySelector('#gNum').textContent,...[...document.querySelectorAll('[data-tr]:checked')].map(c=>c.dataset.tr+document.querySelector(`[data-tp=${c.dataset.tr}]`).value),document.querySelector('[data-tt][aria-pressed=true]').dataset.tt]"
            ok(v.evaluate(lika) == g.evaluate(lika), f"länken ska öppna samma bord: {v.evaluate(lika)}")
            ok("delad med dig" in v.inner_text("#tWhy") and not v.is_visible("#tHaveL") and "?" not in v.url, "beskedet om delad dukning")
    print("ok dukningen")

    # --- Presentguiden
    g = ny(b); oppna(g, "present/")
    g.select_option("#gSet", "set"); t = g.inner_text("#gRes")
    ok("ryms inte i 700 kr" in t and g.locator("#gRes [data-addall]").count() == 1 and kr(g.inner_text(".g-set-foot b")) > 700, "närmaste set ska visas med pris: " + t)
    g.select_option("#gBud", "3000"); ok("ryms inte" not in g.inner_text("#gRes"), "beskedet ska försvinna när budgeten räcker")
    g.click('[data-gv="gWho"][data-v="whisky"]')
    ok(g.input_value("#gWho") == "whisky" and g.get_attribute('[data-gv="gWho"][data-v="whisky"]', "aria-pressed") == "true" and g.locator('[data-gv="gWho"][aria-pressed="true"]').count() == 1, "glasen i Presentguiden är knappar")
    ok(g.get_attribute('[data-gv="gBud"][data-v="3000"]', "aria-pressed") == "true", "budgeten i Presentguiden följer valet")
    g.select_option("#gSet", "en"); g.click("#gRes [data-add]"); g.wait_for_timeout(300)
    ok(int(g.inner_text("#badge")) == 1, "glaset ska gå att köpa från förslaget")
    g.keyboard.press("Escape"); g.wait_for_timeout(300); g.click("#gSend"); g.wait_for_timeout(300); u = lank(klipp(g))
    v = ny(b); v.goto(u); v.wait_for_timeout(600)
    ok(v.get_attribute('[data-gv="gWho"][data-v="whisky"]', "aria-pressed") == "true", "länken ska markera rätt glas")
    ok(v.input_value("#gWho") == "whisky" and v.input_value("#gBud") == "3000" and v.inner_text("#gRes") == g.inner_text("#gRes"), "länken ska ge samma förslag")
    print("ok presenter")

    # --- Glas-swipe: stilen innan rundan är slut, hela bredden, och en bild att dela
    for mob in (False, True):
        g = ny(b, mob); oppna(g, "upptack/")
        ok(not g.is_visible("#swNow"), "knappen ska inte synas från början")
        for i in range(6):
            g.click('[data-sw="yes"]'); g.wait_for_timeout(60)
        ok(g.is_visible("#swNow"), "efter sex svep ska stilen gå att se"); g.click("#swNow"); g.wait_for_timeout(200)
        ok(not g.is_visible("#deck") and g.locator("#profile .gk-item").count() == 3, "resultatet ska ta hela ytan med tre glas")
        ok(len(set(g.locator("#profile .gk-item small").all_inner_texts())) == 3, "varje glas ska ha sitt eget skäl")
        ok(g.evaluate("document.activeElement.matches('#profile .pc-h')"), "fokus ska ligga på resultatet")
        bredd = g.evaluate("document.querySelector('#profile').getBoundingClientRect().width/innerWidth"); ok(bredd > .8, f"resultatet är för smalt: {bredd}")
        ok(g.evaluate("document.documentElement.scrollWidth<=innerWidth"), "sidan får inte bli för bred")
        if not mob:
            with g.expect_download() as d:
                g.click("#swPic")
            f = d.value.path(); ok(os.path.getsize(f) > 60000, "bilden av stilen är tom")
            os.makedirs("tests/out", exist_ok=True); d.value.save_as("tests/out/stil.jpg")
        g.click("#swAgain"); g.wait_for_timeout(200); ok(g.is_visible("#deck") and not g.is_visible("#swNow"), "en ny runda ska börja om")
    print("ok swipe")

    # --- Gissa glaset: alla slags frågor, rätt svar stämmer med produktdatan, utmaningen öppnar spelet
    for mob in (False, True):
        g = ny(b, mob); oppna(g, "hitta/"); slag = set()
        for varv in range(4):
            g.click('[data-view="hitta"] [data-game]' if varv == 0 else "#game [data-game]"); g.wait_for_timeout(80)
            for k in range(5):
                q = g.inner_text(".game-h"); slag.add("glas" if q.startswith("Vilket glas") else "dryck" if q.startswith("Vad är") else "mått")
                ok(g.locator(".game-opt").count() == 3, "tre svar per fråga")
                if q.startswith("Vad är"):
                    ok(g.locator(".game-show svg").count() == 1, "glaset ska visas")
                else:
                    ok("Glas 1" in g.inner_text(".game-opts"), "namnen ska vara dolda")
                g.click(f'[data-gpick="{k % 3}"]')
                ok(g.locator(".game-opt.right").count() == 1 and g.is_visible(".game-res"), "svaret ska visas")
                if g.locator(".game-opt small").count():
                    tal = [float(x.split()[0].replace(",", ".")) for x in g.locator(".game-opt small").all_inner_texts()]
                    ok(float(g.inner_text(".game-opt.right small").split()[0].replace(",", ".")) == max(tal), f"störst ska vara rätt: {tal}")
                ok(g.evaluate("(()=>{const r=document.querySelector('.modal .box').getBoundingClientRect(),n=document.querySelector('#gNext').getBoundingClientRect();return n.bottom<=Math.min(r.bottom,innerHeight)})()"), "Nästa ska synas utan att scrolla")
                g.click("#gNext")
        ok(slag == {"glas", "dryck", "mått"}, f"alla slags frågor ska komma: {slag}")
        if not mob:
            g.click("#gChall"); g.wait_for_timeout(300); t = klipp(g); ok("av 5 rätt i Gissa glaset" in t and lank(t).endswith("/hitta/?spel"), t)
            v = ny(b); v.goto(lank(t)); v.wait_for_selector("#game .game-opt"); ok("?" not in v.url, v.url)
    print("ok spelet")

    # --- I kväll: hur långt glasen räcker
    g = ny(b, state={"owned": [{"id": "bourgogne", "name": "Bourgogne", "shape": "rott", "count": 4}, {"id": "bolja", "name": "Bölja", "shape": "tumbler", "count": 6}]}); oppna(g, "glasskap/")
    ok(f"Du har rätt glas till {g.locator('.tn-has').count()} av 10 drycker." in g.inner_text(".tn-cov"), g.inner_text(".tn-cov"))
    g.click('.chip:not(.tn-has)[data-tn]'); ok("Inget av dina glas är gjort för det." in g.inner_text(".tn-out") or "Inget av dina glas är gjort just" in g.inner_text(".tn-out"), "en dryck utan prick ska inte ha ett eget glas")
    g.click(".chip.tn-has"); ok("Ta fram" in g.inner_text(".tn-out") or "TA FRAM" in g.inner_text(".tn-out"), "en dryck med prick ska ge ett eget glas")
    print("ok i kväll")

    # --- Glassommelieren om våra egna verktyg
    def fraga(g, q):
        n = g.evaluate("document.querySelectorAll('#msgs > *').length"); g.fill("#concIn", q); g.keyboard.press("Enter"); g.wait_for_timeout(700)
        return g.evaluate("n=>[...document.querySelectorAll('#msgs > *')].slice(n+1).map(e=>e.innerText).join(' ')", n)
    g = ny(b, state={"owned": [{"id": "bourgogne", "name": "Bourgogne", "shape": "rott", "count": 4}]}); oppna(g, "hitta/"); g.evaluate("document.querySelector('[data-ask]').click()"); g.wait_for_timeout(300)
    for q, ord_ in [("hur skickar jag min dukning till en vän?", "Skicka lista och länk"), ("kan jag dela mina förslag från glasguiden?", "samma bord eller förslag"), ("jag har redan fyra vinglas, räknas de bort?", "Du köper bara det som saknas"),
                    ("kan jag utmana en kompis?", "Utmana en vän"), ("vilka drycker saknar jag glas till?", "bubbel"), ("kan flera ge en present tillsammans?", "Skicka förslagen"), ("vad är roligast att göra här?", "svep fram din stil"),
                    ("mina svärföräldrar kommer på middag imorgon", "Två glas per person"), ("jag vill imponera på en dejt", "levande ljus"), ("vad passar till en picknick?", "låga glas"), ("ryms glasen i min hylla, den är 20 cm", "För höga"),
                    ("kan jag se bordet i 3d?", "Dukningsstudion"), ("vad betyder matchprocenten?", "vår egen uträkning"), ("kan jag spara min stil som bild?", "Gör en bild av min stil"),
                    # Det som redan fungerade ska inte tas över av de nya svaren
                    ("vilket glas till whisky?", "Näsa"), ("jag har trångt i skåpet", "stapla"), ("skickar ni till norge?", "Sverige"), ("sex vinglas till middag", "Kupa"), ("hur dukar man för en middag?", "")]:
        svar = fraga(g, q); ok(ord_.lower() in svar.lower() and svar, f"'{q}' ska nämna '{ord_}': {svar[:220]}")
    ok("bourgogne" not in fraga(g, "får glasen plats på en hylla på 15 cm?").split("För höga")[0].lower(), "för höga glas ska inte föreslås")
    print("ok glassommelieren")

    # --- Engelska: inget svenskt kvar i det nya
    g = ny(b, lang="en", state={"owned": [{"id": "bourgogne", "name": "Bourgogne", "shape": "rott", "count": 4}]}); g.goto(B + "glasguiden/?dryck=rott.champagne&pris=150&antal=6&glas=bourgogne.coupe"); g.wait_for_timeout(900)
    g.click('[data-fswap="champagne"]'); g.wait_for_timeout(200); t = g.inner_text("#fq") + g.inner_text("#gSide"); oppna(g, "dukning/"); t += g.inner_text(".studio"); oppna(g, "present/"); g.select_option("#gSet", "set"); g.wait_for_timeout(200); t += g.inner_text(".gift")
    oppna(g, "upptack/")
    for i in range(6):
        g.click('[data-sw="yes"]'); g.wait_for_timeout(60)
    t += g.inner_text("#swNow"); g.click("#swNow"); g.wait_for_timeout(300); t += g.inner_text("#profile"); oppna(g, "hitta/"); g.click('[data-view="hitta"] [data-game]')
    for varv in range(3):
        for k in range(5):
            g.wait_for_timeout(60); t += g.inner_text("#game"); g.click('[data-gpick="0"]'); g.wait_for_timeout(60); t += g.inner_text("#game"); g.click("#gNext")
        g.wait_for_timeout(60); t += g.inner_text("#game"); g.click("#game [data-game]")
    delat = []
    for vag, knapp in (("glasguiden/", "#fShare"), ("dukning/", "#tCopy"), ("present/", "#gSend")):
        oppna(g, vag)
        if knapp == "#fShare":
            if g.locator("#fRestart").count(): g.click("#fRestart")  # förslagen från den delade länken ligger kvar i fliken
            g.click('[data-fa="rott"]'); g.click("#fNext"); g.click("#fSkip"); g.click("#fSkip"); g.click("#fSkip"); g.click('[data-fa="0"]'); g.click('[data-fa="6"]')
        g.click(knapp); g.wait_for_timeout(300); delat.append(klipp(g))
    t += "\n".join(delat)
    oppna(g, "hitta/"); g.evaluate("document.querySelector('[data-ask]').click()"); g.wait_for_timeout(300)
    for q in ["can I see the table in 3d?", "do the glasses fit on a shelf that is 20 cm?", "how do I send my table setting to a friend?"]:
        svar = fraga(g, q); ok(any(x in svar for x in ("Table studio", "Dukningsstudion", "Table Studio", "fit on a shelf")), f"{q}: {svar[:200]}"); t += "\n" + svar + "\n"
    oppna(g, "glasskap/"); g.click('[data-gtab="glas"]'); g.wait_for_timeout(200); t += g.inner_text("#gkTn")
    miss = g.evaluate("[...(window.__i18nMiss||[])]")
    sv = sorted({r for r in t.split("\n") if any(f" {w} " in f" {r.lower()} " for w in ["totalt", "och", "är", "du", "till", "för", "inte", "glaset", "av", "redan", "med"])})
    ok(not sv, f"svenska kvar: {sv[:12]} {miss[:6]}")
    print("ok engelska", errs, delat)
    ok(not errs, errs)
    b.close()
print("verktyg ok")
