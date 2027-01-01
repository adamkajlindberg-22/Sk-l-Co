# Verktygen, rättningar från testkunder (version 69): Glasguiden ger billigare på riktigt och byten går att ångra, Glas-swipe föreslår inte det man sa nej till,
# antalet i en drinklänk ligger kvar, egna glas med samma namn läggs ihop, formen för egna glas ligger kvar öppen, varje set som får plats öppnas på bordet.
# Kräver: npm run dev.
import json, os, re
from playwright.sync_api import sync_playwright
B = "http://localhost:8765/"; fel = []; M = "/* En form som saknar silhuett"
src = open("tests/out/site.src.js", encoding="utf8").read(); assert M in src
src = src.replace(M, "window.__ev=__s=>eval(__s);\n" + M, 1); txt = lambda s: re.sub(r"\s+", " ", s.replace("⁠", ""))


def ok(v, m):
    if not v: fel.append(m); print("  FEL:", m)


with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None)

    def ny(init="", w=1280):
        c = b.new_context(viewport={"width": w, "height": 850}, reduced_motion="reduce", service_workers="block"); c.add_init_script("localStorage.setItem('skal-lang','sv');localStorage.setItem('skal-consent','no');" + init)
        c.route("**/assets/site.js*", lambda r: r.fulfill(body=src, content_type="text/javascript")); c.route("**/*.mp4*", lambda r: r.abort())
        g = c.new_page(); g.set_default_timeout(12000); g.on("pageerror", lambda e: fel.append("skriptfel " + str(e)[:200])); return g

    # 1. Glasguiden: "närmast" är det billigaste när inget ryms, och Billigare ger billigare glas eller säger att det inte finns några
    guide = lambda g, d, bud: g.evaluate(f"()=>__ev(\"fa.drinks={json.dumps(d).replace(chr(34), chr(39))};fa.occ=[];fa.styles=['lyx'];fa.must=[];fa.budget='{bud}';fa.count='6';fSwap={{}};fs=FQ.length;goto('glasguiden');renderFinder()\")")
    pris = lambda g: g.evaluate("()=>__ev('finderRes.map(r=>per(r.p)).join()')")
    g = ny(); g.goto(B + "glasguiden/"); g.wait_for_timeout(700)
    guide(g, ["champagne"], "150"); ok(g.evaluate("()=>__ev('finderRes[0].p.id')") == "perla", "närmast budgeten ska vara det billigaste glaset till bubbel: " + pris(g))
    g.click('[data-fquick="billigare"]'); ok("inga billigare glas" in g.inner_text("#toast"), "Billigare gjorde inget utan besked: " + g.inner_text("#toast"))
    for d, bud in ((["rott", "vatten", "cocktail"], "0"), (["champagne", "cocktail"], "9999"), (["kaffe", "te"], "300"), (["rott", "vitt", "ol"], "9999")):
        guide(g, d, bud); steg = [sum(map(float, pris(g).split(",")))]
        for _ in range(4):
            g.click('[data-fquick="billigare"]'); n = sum(map(float, pris(g).split(",")))
            if n == steg[-1]: ok("inga billigare glas" in g.inner_text("#toast"), f"{d}: Billigare gav samma pris utan besked"); break
            steg.append(n)
        ok(all(a > c for a, c in zip(steg, steg[1:])), f"{d}: priset ska sjunka: {steg}")
        lagst = g.evaluate("()=>__ev('finderSet().every(r=>!r.all.some(x=>inStock(x.p)&&x.p.cat===r.pick.p.cat&&per(x.p)<per(r.pick.p)))')"); ok(lagst, f"{d}: det fanns ett billigare glas av samma sort")
    # Samma glas till två drycker går att ångra
    guide(g, ["whisky", "cocktail"], "0"); g.evaluate("()=>__ev(\"fSwap={cocktail:finderSet()[0].pick.p.id};renderFinder()\")")
    if g.evaluate("()=>__ev('finderRes.length')") == 1: ok(g.locator('[data-fswap="cocktail"]').count() == 1, "ett delat glas gick inte att byta tillbaka")

    # 2. Glas-swipe: det man sa nej till föreslås inte
    for n in range(4):
        g.goto(B + "upptack/"); g.wait_for_timeout(500)
        r = g.evaluate("()=>__ev(\"swStart('svep');for(let i=0;i<SWDECK.length;i++){const c=SWDECK[i],k=i%2?'yes':'no',t=tagsOf(c);for(const x in t)swW[x]=(swW[x]||0)+t[x]*swK(k);swLog.push({kind:k,id:c.p?c.p.id:c.mood})}swI=SWDECK.length;renderDeck();JSON.stringify([swLog.filter(l=>l.kind==='no').map(l=>l.id),[...document.querySelectorAll('#profile .pr-b [data-open]')].map(x=>x.dataset.open)])\")")
        nej, visade = json.loads(r); ok(visade and not set(nej) & set(visade), f"svepet föreslår glas man sa nej till: {set(nej) & set(visade)}")

    # 3. Antalet i en delad drinklänk ligger kvar
    g.goto(B + "drinkar/negroni/?antal=8"); g.wait_for_timeout(600); a = g.evaluate("()=>__ev('drA')"); g.reload(); g.wait_for_timeout(600); ok(a == 8 and g.evaluate("()=>__ev('drA')") == 8, "antalet drinkar försvann vid omladdning")

    # 4. Skåpet: samma namn läggs ihop, formen ligger kvar öppen, den egna karaffen räknas
    eget = {"owned": [{"name": "Mormors", "shape": "rott", "count": 4}, {"name": "Mormors", "shape": "rott", "count": 2}, {"name": "Rött vin", "shape": "rott", "count": 3}, {"name": "Ropen", "shape": "karaff", "count": 1}]}
    g = ny("if(!localStorage.getItem('skal-glasskap-v1'))localStorage.setItem('skal-glasskap-v1',JSON.stringify(%s));sessionStorage.setItem('skal-gk-guest','1');" % json.dumps(eget)); g.goto(B + "glasskap/"); g.wait_for_selector("[data-sk]")
    own = lambda: g.evaluate("()=>JSON.parse(__ev('JSON.stringify(S.owned)'))"); ok([o["count"] for o in own()] == [6, 3, 1], f"två glas med samma namn: {own()}")
    g.click('[data-sk="eget:Rött vin~rott"]'); g.fill("#ownNamn", "mormors"); g.click("#ownRen .small-btn"); ok([o["count"] for o in own()] == [9, 1] and "ihoplagda" in g.inner_text("#toast"), f"ett namn som redan finns: {own()}")
    g.click('[data-tn="rott"]'); ok("Ta fram karaffen också" in g.inner_text("#gkTn"), "den egna karaffen räknas inte")
    g.evaluate("()=>{const s=JSON.parse(localStorage.getItem('skal-glasskap-v1'));s.owned=[];localStorage.setItem('skal-glasskap-v1',JSON.stringify(s))}"); g.reload(); g.wait_for_timeout(500); g.evaluate("()=>document.querySelector('[data-gtab=\"glas\"]').click()")
    g.select_option("#ownSel", "bolja"); g.click("#ownAdd .small-btn"); g.wait_for_timeout(200); ok(g.locator("#ownAdd").count() == 1 and g.locator("[data-skdone]").count() == 1, "formen stängdes efter det första glaset")

    # 5. Alla set där glasen får plats går att öppna på bordet
    g.goto(B + "set/"); g.wait_for_selector(".setc"); k = g.eval_on_selector_all("[data-settable]", "a=>a.map(x=>x.dataset.settable)"); ok({"hemmabaren", "whiskyhornan", "julbordet"} <= set(k), f"set på bordet: {k}")
    g.locator('[data-settable="hemmabaren"]').first.click(); g.wait_for_timeout(500); r = g.evaluate("()=>JSON.parse(__ev('JSON.stringify([...T.on].map(r=>T.pick[r]))'))"); ok(sorted(r) == ["bolja", "coupe", "karaff", "nora", "whisky"], f"Hemmabaren på bordet: {r}")
    b.close()
print("Verktygen, testkundernas fel: " + (f"{len(fel)} fel" if fel else "OK")); raise SystemExit(1 if fel else 0)
