"""Version 62: skåpet i Mitt glasskåp. Glasen man har hemma läggs in med ett tryck på formen, står på hyllor i skala,
fylls när man väljer kvällens dryck och går att skicka som bild. Dessutom drycken som går åt i Dukningsstudion."""
import json
import os
from playwright.sync_api import sync_playwright

B = os.environ.get("BASE", "http://localhost:8765/")
errs = []
KEY = "skal-glasskap-v1"


def check(ok, msg):
    if not ok:
        raise AssertionError(msg)


def init(owned=None, lang="sv"):
    st = json.dumps(json.dumps({"ts": 1, "owned": owned}, ensure_ascii=False), ensure_ascii=False) if owned else "null"
    return ("localStorage.setItem('skal-consent','no');localStorage.setItem('skal-lang','%s');sessionStorage.setItem('skal-nudge','1');sessionStorage.setItem('skal-gk-guest','1');"
            "if(%s&&!sessionStorage.getItem('t'))localStorage.setItem('%s',%s);sessionStorage.setItem('t','1')" % (lang, st, KEY, st))


with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None)

    def ny(name, owned=None, lang="sv", **o):
        o = o or {"viewport": {"width": 1366, "height": 768}}
        c = b.new_context(service_workers="block", accept_downloads=True, **o)
        c.set_default_timeout(8000); c.add_init_script(init(owned, lang))
        g = c.new_page(); g.on("pageerror", lambda e: errs.append(name + ": " + str(e)))
        return c, g

    M = {"viewport": {"width": 390, "height": 844}, "is_mobile": True, "has_touch": True}
    own = lambda g: g.evaluate("JSON.parse(localStorage.getItem('%s')).owned" % KEY)

    for name, o in (("dator", {}), ("mobil", M)):
        # Tomt skåp: formerna visas direkt, och ett tryck är ett glas
        c, g = ny(name, **o)
        g.goto(B + "glasskap/", wait_until="load"); g.click(".gkd-tabs [data-gtab='glas']")
        check(g.locator(".sk-form").count() == 14 and g.locator(".sk-skap").count() == 0, name + ": ett tomt skåp ska visa formerna")
        y = g.evaluate("document.querySelector('[data-skadd=rott]').getBoundingClientRect().top")
        for _ in range(4):
            g.click("[data-skadd='rott']")
        check(own(g) == [{"name": "Rödvinsglas", "shape": "rott", "count": 4}], name + ": fyra tryck ska ge fyra glas: %s" % own(g))
        check(abs(g.evaluate("document.querySelector('[data-skadd=rott]').getBoundingClientRect().top") - y) < 2, name + ": formerna hoppar när skåpet kommer fram")
        check(g.evaluate("document.activeElement.dataset.skadd") == "rott", name + ": fokus försvann")
        for _ in range(6):
            g.click("[data-skadd='flojt']")
        g.click("[data-skless='flojt']")
        check(own(g)[1]["count"] == 5, name + ": minus på formen")
        g.select_option("#ownSel", "karaff"); g.fill("#ownCnt", "1"); g.click("#ownAdd button")
        check(any(x.get("id") == "karaff" for x in own(g)), name + ": ett glas ur sortimentet")
        g.click("[data-skdone]")
        check(g.locator(".sk-form").count() == 0 and g.locator(".sk-g:not(.miss)").count() == 3, name + ": skåpet efter Klart")
        # Så många kan man bjuda
        t = g.inner_text(".sk-bjud").replace("\n", " ")
        check("Bubbel 5" in t and "Rött vin 4" in t and "Öl Inga glas än" in t, name + ": gäster: " + t)
        # Kvällens dryck fyller rätt glas och inget annat
        g.click("[data-tn='rott']"); g.wait_for_timeout(200)
        f = g.evaluate("[...document.querySelectorAll('.sk-g')].map(e=>[e.dataset.sk,e.classList.contains('fyll'),parseFloat([...e.querySelectorAll('.gf')].at(-1).style.getPropertyValue('--til'))])")
        check([x[0] for x in f if x[1]] == ["eget:Rödvinsglas~rott"] and all((x[2] < 99) == x[1] for x in f), name + ": fel glas fylldes: %s" % f)
        check("Rödvinsglas" in g.inner_text(".sk-info") and "fyller ungefär" not in g.inner_text(".sk-info"), name + ": svaret om det egna glaset")
        check(g.evaluate("document.activeElement.dataset.tn") == "rott", name + ": fokus på drycken")
        # Tryck på ett glas: kortet, nytt namn, antal
        g.click("[data-sk='eget:Rödvinsglas~rott']")
        check(g.locator("[data-tn][aria-pressed=true]").count() == 0 and g.get_attribute("[data-sk='eget:Rödvinsglas~rott']", "aria-pressed") == "true", name + ": valet")
        if o:
            g.wait_for_timeout(700)
            r = g.evaluate("(()=>{const r=document.querySelector('.sk-kort h3').getBoundingClientRect();return [r.top,innerHeight]})()")
            check(0 < r[0] < r[1] - 60, name + ": kortet syns inte efter trycket: %s" % r)
        g.fill("#ownNamn", "<img src=x onerror=alert(1)>"); g.click("#ownRen button"); g.wait_for_timeout(150)
        check(g.locator(".sk img").count() == 0 and "<img" in g.inner_text(".sk-kort h3"), name + ": namnet ska visas som text")
        g.fill("#ownNamn", "Mormors röda"); g.click("#ownRen button"); g.wait_for_timeout(150)
        check(own(g)[0]["name"] == "Mormors röda" and g.inner_text(".sk-kort h3") == "Mormors röda", name + ": nytt namn")
        g.click("[data-ocount$='~1']"); check(own(g)[0]["count"] == 5, name + ": plus")
        # Nya tryck på formen blir ett nytt glas, inte Mormors
        g.click("[data-skopen]"); g.click("[data-skadd='rott']")
        check(sorted((x["name"], x["count"]) for x in own(g) if x["shape"] == "rott") == [("Mormors röda", 5), ("Rödvinsglas", 1)], name + ": %s" % own(g))
        g.click("[data-skdone]")
        # Det sista glaset tas bort direkt och går att ångra
        g.click("[data-sk='eget:Rödvinsglas~rott']"); g.click("[data-ocount$='~-1']")
        check(len(own(g)) == 3 and "Borttaget ur skåpet" in g.inner_text("#toast"), name + ": borttaget")
        g.click("[data-undo]"); check(len(own(g)) == 4, name + ": ångra")
        # Karaffen är köpt i serien Kupa: resten av serien syns streckad och går att köpa
        g.click(".sk-g.miss >> nth=0"); g.click(".sk-kort [data-add]"); g.wait_for_timeout(300)
        check(g.inner_text("#badge").strip() == "1", name + ": köp från skåpet")
        check(not g.evaluate("document.documentElement.scrollWidth>innerWidth+1"), name + ": rullar i sidled")
        # Kvar efter omladdning
        g.reload(wait_until="load"); g.wait_for_timeout(300)
        check(g.locator(".sk-g:not(.miss)").count() == 4, name + ": skåpet efter omladdning")
        if not o:
            with g.expect_download() as d:
                g.click("[data-skpic]")
            path = d.value.path()
            head = open(path, "rb").read()
            check(d.value.suggested_filename == "mitt-glasskap.jpg" and head[:2] == b"\xff\xd8" and len(head) > 60000, name + ": bilden av skåpet")
        c.close()

    # Trettio sorter, en okänd form, ett glas som utgått och glas ur flera serier: allt får plats
    many = [{"name": "Glas nummer %d med långt namn" % i, "shape": s, "count": i % 7 + 1} for i, s in enumerate(["rott", "vitt", "flojt", "coupe", "whisky", "tumbler", "ol", "kaffe", "te", "dessert"] * 3)]
    many += [{"id": "finnsinte", "name": "Utgånget glas", "shape": "nicknora", "count": 2}, {"id": "bourgogne", "name": "Kupa Bourgogne", "shape": "rott", "count": 99}]
    for name, o in (("många dator", {}), ("många mobil", M)):
        c, g = ny(name, many, **o)
        g.goto(B + "glasskap/", wait_until="load"); g.wait_for_timeout(300)
        r = g.evaluate("""(()=>{const box=document.querySelector('.sk-skap').getBoundingClientRect(),G=[...document.querySelectorAll('.sk-g')];
          return {n:G.length,ut:G.filter(e=>{const r=e.getBoundingClientRect();return r.left<box.left-1||r.right>box.right+1}).length,
            klipp:G.filter(e=>{const l=e.querySelector('.sk-l').getBoundingClientRect(),r=e.getBoundingClientRect();return l.bottom>r.bottom+1}).length,
            krock:G.filter((e,i)=>{const n=G[i+1];if(!n)return false;const a=e.getBoundingClientRect(),b=n.getBoundingClientRect();return Math.abs(a.top-b.top)<2&&a.right>b.left+1}).length,
            sid:document.documentElement.scrollWidth-innerWidth}})()""")
        check(r["n"] == 34 and not r["ut"] and not r["klipp"] and not r["krock"] and r["sid"] < 2, name + ": %s" % r)
        if not o:
            with g.expect_download() as d:
                g.click("[data-skpic]")
            check(os.path.getsize(d.value.path()) > 60000, name + ": bilden")
        c.close()

    # Drycken som går åt till bordet: 15 cl vin, 12 cl bubbel, flaskor på 75 cl
    c, g = ny("dukning")
    g.goto(B + "dukning/?gaster=6", wait_until="load"); g.wait_for_timeout(500)
    n = int(g.inner_text("#gNum")); import math
    txt = lambda: g.inner_text("#tDryckT").replace("\u00a0", " ")
    fl = lambda a, k: (lambda x: "%d flask%s" % (x, "a" if x == 1 else "or"))(math.ceil(n * k * a / 75))
    for k in (1, 2, 3):
        g.click("[data-tg='%d']" % k)
        check("Rött vin: " + fl(15, k) in txt() and "Bubbel: " + fl(12, k) in txt(), "dryck för %d gäster, %d glas: %s" % (n, k, txt()))
    g.uncheck("#tr-vin"); g.uncheck("#tr-bubbel"); check(g.is_hidden("#tDryck"), "utan vin och bubbel ska raden vara borta")
    g.check("#tr-ol"); check(txt() == "Öl: %d st à 33 cl" % (n * 3), "öl: " + txt())
    c.close()

    # Från Hitta ditt glas rakt till formerna, utan inloggning. Glassommelieren kan skåpet
    c = b.new_context(service_workers="block"); c.set_default_timeout(8000); c.add_init_script("localStorage.setItem('skal-consent','no')")
    g = c.new_page(); g.on("pageerror", lambda e: errs.append("vägen in: " + str(e)))
    g.goto(B + "hitta/", wait_until="load"); g.click("[data-skstart]"); g.wait_for_timeout(500)
    check(g.url.endswith("/glasskap/") and g.locator(".sk-form").count() == 14, "Fyll ditt glasskåp ska öppna formerna: " + g.url)
    g.click("[data-skadd='rott']"); check(len(own(g)) == 1, "första glaset")
    c.close()
    c, g = ny("sommelier", [{"name": "Rödvinsglas", "shape": "rott", "count": 8}, {"name": "Flöjt", "shape": "flojt", "count": 4}])
    g.goto(B + "om/", wait_until="load"); g.wait_for_timeout(400); g.click(".conc-btn"); g.wait_for_timeout(300)
    for q, ord_ in [("Hur mycket vin behövs till 8 personer?", ["4 flaskor", "8 personer"]), ("Hur många kan jag bjuda?", ["Rött vin: 8 st", "Bubbel: 4 st"]),
                    ("Räcker mina glas till 6 gäster?", ["Till 6 gäster", "rött vin"]), ("Kan jag få en bild av mitt glasskåp?", ["Skicka bild av skåpet"])]:
        n = g.locator(".msg.bot").count()
        g.fill("#conc textarea, #conc input", q); g.keyboard.press("Enter")
        g.wait_for_function("n=>document.querySelectorAll('.msg.bot').length>n", arg=n); g.wait_for_timeout(500)
        t = g.locator(".msg.bot").last.inner_text()
        check(all(o in t for o in ord_), "%s gav: %s" % (q, t))
    c.close()

    # Engelska
    c, g = ny("engelska", [{"name": "Kaffekopp", "shape": "kaffe", "count": 2}, {"name": "Mormors glas", "shape": "whisky", "count": 6}, {"id": "bourgogne", "name": "Kupa Bourgogne", "shape": "rott", "count": 1}], "en")
    g.goto(B + "glasskap/", wait_until="load"); g.wait_for_timeout(900)
    t = g.inner_text("#gkTn")
    check("Your cabinet." in t and "Coffee cup" in t and "Mormors glas" in t and "9 GLASSES" in t.upper(), "engelska: " + t[:400])
    g.click("[data-sk^='eget:Mormors']"); g.wait_for_timeout(300)
    check("The shape suits: whisky." in g.inner_text(".sk-kort"), "engelska kortet: " + g.inner_text(".sk-kort"))
    g.click("[data-skopen]"); g.wait_for_timeout(300)
    check("What do you have at home?" in g.inner_text("#gkTn") and g.get_attribute("[data-skadd='flojt']", "aria-label").startswith("Add "), "engelska formerna")
    c.close()
    b.close()

if errs:
    raise SystemExit("FEL: " + " | ".join(errs[:5]))
print("OK: skåpet, kvällens dryck, egna glas, bilden, många glas, drycken till bordet och engelska")
