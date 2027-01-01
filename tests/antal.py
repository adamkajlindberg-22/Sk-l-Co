# Antal i listor: bröllopslistan räknar ut förpackningarna, flera gäster köper var sin del av samma glas, och ett set sparas med sina antal.
# Kräver: npm run dev. FOTO=mapp sparar bilder.
import json, os, re
from playwright.sync_api import sync_playwright
B = "http://localhost:8765/"; FOTO = os.environ.get("FOTO"); fel = []
FAKE = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "fake-firebase.js"), encoding="utf8").read()
NEKA = FAKE.replace("export async function set(r,v){", "export async function set(r,v){if((window.__nekad||[]).some(x=>r.path.endsWith(x)))throw Object.assign(new Error('permission_denied'),{code:'PERMISSION_DENIED'});if((window.__segt||[]).some(x=>r.path.endsWith(x))){setTimeout(()=>sp(r.path,v),300);throw new Error('timeout')}", 1); assert NEKA != FAKE
ID = "ABCDEFGHJK"; txt = lambda s: re.sub(r"\s+", " ", s.replace("\u2060", ""))


def ok(v, m):
    if not v: fel.append(m); print("  FEL:", m)


def ny(b, w, lang, init=""):
    c = b.new_context(viewport={"width": w, "height": 850}, is_mobile=w < 700, has_touch=w < 700, reduced_motion="reduce", service_workers="block")
    c.add_init_script(f"localStorage.setItem('skal-lang','{lang}');localStorage.setItem('skal-consent','no');" + init)
    c.route("https://www.gstatic.com/**", lambda r: r.fulfill(status=200, content_type="application/javascript", body=NEKA)); c.route("**/*.mp4*", lambda r: r.abort())
    g = c.new_page(); g.set_default_timeout(15000); g.on("pageerror", lambda e: fel.append("skriptfel " + str(e)[:200])); return g


S = "()=>JSON.parse(localStorage.getItem('skal-glasskap-v1')).lists.find(l=>l.type==='brollop')"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None)
    for w in (1280, 390):
        # 1. Paret gör listan för tolv
        g = ny(b, w, "sv"); g.goto(B + "brollop/"); g.fill("#wedNames", "Anna och Kim"); g.click("#wedNew .btn-ink"); g.wait_for_selector("#wedG")
        ok("Flera gäster kan köpa var sin del" in g.inner_text(".wed-gn"), "sidan förklarar inte antalet")
        g.click('[data-wed="bourgogne"]'); ok("1 förpackning" in txt(g.inner_text(".wed-head")) or "En förpackning, 2 glas" in txt(g.inner_text(".wed-head")), "ett glas är en förpackning: " + txt(g.inner_text(".wed-head")))
        g.fill("#wedG", "0"); g.press("#wedG", "Tab"); ok(g.evaluate(S).get("g") is None, "noll personer togs emot")
        g.fill("#wedG", "12"); g.press("#wedG", "Tab"); g.wait_for_timeout(150)
        g.click('[data-wed="bolja"]'); g.click('[data-wed="karaff"]'); h = txt(g.inner_text(".wed-head"))
        ok("11 förpackningar, 24 glas. 7 129 kr totalt." in h, f"räkningen för tolv: {h}")          # 6 x 699 + 3 x 379 + 2 x 899
        kort = txt(g.locator(".wed-p", has=g.locator('[data-wed="bourgogne"]')).inner_text()); ok("6" in kort and "12 glas" in kort and "4 194 kr" in kort, f"kortet: {kort}")
        g.click('[data-lan$="~bourgogne~1"]'); g.click('[data-lan$="~bolja~-1"]'); g.wait_for_timeout(100); L = g.evaluate(S)
        ok(L["n"] == {"bourgogne": 7, "bolja": 2} and L["g"] == 12, f"plus och minus: {L}")
        ok(g.evaluate("()=>document.activeElement.dataset.lan||''").endswith("~bolja~-1") or w < 700, "fokus försvann från minus")
        ok(g.evaluate("()=>document.documentElement.scrollWidth<=innerWidth+1"), f"sidan går utanför skärmen i {w}")
        if FOTO: g.screenshot(path=f"{FOTO}/brollop-{w}.png", full_page=True)
        g.reload(); g.wait_for_selector("#wedG"); ok(g.input_value("#wedG") == "12" and "7" in g.locator('[data-lan$="~bourgogne~1"]').locator("xpath=..").inner_text(), "antalet låg inte kvar")
        # Ett datum som har varit går inte att välja i efterhand
        g.click(".wed-edit summary"); g.fill("#weDate", "2020-01-01"); g.click("#wedEdit .small-btn"); ok(not g.evaluate(S).get("date"), "ett gammalt datum togs emot")
        # Mitt glasskåp visar och ändrar samma antal
        g.goto(B + "glasskap/"); g.wait_for_timeout(500); g.evaluate("()=>document.querySelector('[data-gtab=\"sparat\"]').click()"); g.wait_for_selector('#gk [data-lan$="~bourgogne~-1"]')
        g.click('#gk [data-lan$="~bourgogne~-1"]'); ok(g.evaluate(S)["n"]["bourgogne"] == 6, "antalet går inte att ändra i glasskåpet")
        if FOTO: g.screenshot(path=f"{FOTO}/glasskap-{w}.png", full_page=True)
        g.click('#gk [data-lrm$="~bolja"]'); ok("bolja" not in g.evaluate(S)["n"], "antalet ligger kvar fast glaset är borta")
        g.context.close()

        # 2. Gästerna: sex förpackningar önskas, en är köpt
        for lang in ("sv", "en"):
            meta = {"owner": "u1", "ownerName": "Anna", "name": "Anna och Kim", "type": "brollop", "items": ["bourgogne"] * 6 + ["karaff"], "ts": 1}
            db = {"listor": {ID: {"meta": meta, "kopt": {"bourgogne": {"name": "Eva", "ts": 1}}}}}
            g = ny(b, w, lang, f"window.__fdb={{data:{json.dumps(db)},subs:[]}};"); g.goto(B + "#lista-" + ID); g.wait_for_selector(".lv-item"); g.wait_for_timeout(500)
            t = txt(g.inner_text("#listaV")); ok(g.locator(".lv-item").count() == 2, "samma glas visas flera gånger")
            ok(("1 av 7 köpta" if lang == "sv" else "1 of 7 bought") in t and ("Önskar 6 förpackningar 5 kvar att köpa" if lang == "sv" else "Wishes for 6 packs 5 left to buy") in t, f"{lang}: gästens lista: {t[:420]}")
            if FOTO: g.screenshot(path=f"{FOTO}/gast-{w}-{lang}.png", full_page=True)
            # Två förpackningar i varukorgen: kvittots antal är förvalt när man markerar
            g.evaluate("()=>localStorage.setItem('skal-lista-kop',JSON.stringify({id:'%s',name:'Anna och Kim',ids:[],done:['bourgogne'],q:{bourgogne:2},ts:Date.now()}))" % ID)
            g.evaluate("()=>{window.__nekad=['/kopt/bourgognezab']}")       # någon annan hinner ta nummer två
            g.click('.lv-item [data-lvbuy="bourgogne"]'); g.wait_for_selector("#lvAnt"); ok(g.input_value("#lvAnt") == "2" and g.locator("#lvAnt option").count() == 5, "antalet från kvittot är inte förvalt")
            g.fill("#lvName", "Ola"); g.click("#lvForm .btn-ink"); g.wait_for_timeout(400)
            k = g.evaluate("()=>window.__fdb.data.listor['%s'].kopt" % ID); ok(sorted(k) == ["bourgogne", "bourgognezac", "bourgognezad"], f"nycklarna: {sorted(k)}")
            ok(all(re.fullmatch(r"[a-z]{2,20}", x) for x in k), "en nyckel följer inte databasens regler")
            ok(("3 kvar att köpa" if lang == "sv" else "3 left to buy") in txt(g.inner_text("#listaV")), f"{lang}: tre ska vara kvar: " + txt(g.inner_text("#listaV"))[:300])
            # Alla de andra: bara det som är kvar går att köpa
            g.evaluate("()=>{window.__nekad=['/kopt/bourgognezab','/kopt/bourgognezae']}"); g.click('.lv-item [data-lvbuy="bourgogne"]'); g.wait_for_selector("#lvAnt"); g.select_option("#lvAnt", "3"); g.fill("#lvName", "Bo"); g.click("#lvForm .btn-ink"); g.wait_for_timeout(300)
            ok(("Bara 1 var kvar" if lang == "sv" else "Only 1 left") in txt(g.inner_text("#toast")), f"{lang}: beskedet när någon hann före: " + g.inner_text("#toast"))
            g.context.close()

        # 3. Den som äger listan ser vem som köpte hur många, och kan ångra en
        db["listor"][ID]["kopt"] = {"bourgogne": {"name": "Eva", "ts": 1}, "bourgognezab": {"name": "Ola", "ts": 2}, "bourgognezac": {"name": "Ola", "ts": 3}, "karaff": {"name": "Bo", "ts": 4}}
        g = ny(b, w, "sv", f"localStorage.setItem('skal-har-konto','1');window.__fuser={{uid:'u1',email:'a@b.se',displayName:'Anna'}};window.__fdb={{data:{json.dumps(db)},subs:[]}};"); g.goto(B + "#lista-" + ID); g.wait_for_selector("[data-lvundo]"); g.wait_for_timeout(500)
        t = txt(g.inner_text("#listaV")); ok("Köpt av Eva, Ola (2)" in t and "Köpt av Bo" in t and "4 av 7 köpta" in t, f"ägarens lista: {t[:420]}")
        if FOTO: g.screenshot(path=f"{FOTO}/agare-{w}.png", full_page=True)
        g.click('[data-lvundo^="bourgogne"]'); g.wait_for_timeout(300); ok("3 av 7 köpta" in txt(g.inner_text("#listaV")), "en köpt gick inte att ångra")
        g.context.close()

    # 4. Ett set för tolv som sparas som lista tar med sina antal. Delas listan får databasen ett glas per förpackning
    g = ny(b, 1280, "sv"); g.goto(B + "set/"); g.wait_for_selector("[data-setsave]"); k = g.locator("[data-setsave]").first.get_attribute("data-setsave")
    for _ in range(6): g.locator(f'[data-sg="{k}~1"]').first.click()
    g.locator(f'[data-setsave="{k}"]').first.click(); L = g.evaluate("()=>JSON.parse(localStorage.getItem('skal-glasskap-v1')).lists.slice(-1)[0]")
    ok(L.get("n") and max(L["n"].values()) >= 5, f"setet sparades utan antal: {L}"); g.context.close()
    # 5. Trasiga antal i lagringen
    g = ny(b, 1280, "sv", "if(!localStorage.getItem('skal-glasskap-v1'))localStorage.setItem('skal-glasskap-v1',JSON.stringify({lists:[{id:'l1',name:'A',type:'brollop',items:['bourgogne','finnsinte'],n:{bourgogne:'9999',nora:3,x:'<b>'},g:'12<img>'}]}));")
    g.goto(B + "brollop/"); g.wait_for_selector(".wed-q"); ok("200 förpackningar, 400 glas" in txt(g.inner_text(".wed-head")), "trasiga antal: " + txt(g.inner_text(".wed-head")))
    # 6. Ett bröllop för 120: antalet räcker till alla, även efter omladdning. Förr stannade det på 48 förpackningar utan att säga det
    g.evaluate("()=>localStorage.setItem('skal-glasskap-v1',JSON.stringify({lists:[{id:'l1',name:'A',type:'brollop',items:['bourgogne','bolja']}]}))"); g.reload(); g.wait_for_selector("#wedG"); g.fill("#wedG", "120"); g.press("#wedG", "Tab"); g.wait_for_timeout(200); g.reload(); g.wait_for_selector("#wedG")
    ok("90 förpackningar, 240 glas" in txt(g.inner_text(".wed-head")), "listan för 120: " + txt(g.inner_text(".wed-head"))); g.context.close()
    # 7. Nätet försvinner mitt i: skrivningen kommer fram ändå, och ett nytt försök markerar inte en förpackning till
    meta = {"owner": "u1", "ownerName": "Anna", "name": "Anna och Kim", "type": "brollop", "items": ["bourgogne"] * 6, "ts": 1}
    g = ny(b, 390, "sv", f"window.__fdb={{data:{json.dumps({'listor': {ID: {'meta': meta}}})},subs:[]}};"); g.goto(B + "#lista-" + ID); g.wait_for_selector(".lv-item"); g.evaluate("()=>{window.__segt=['/kopt/bourgogne']}")
    g.click('.lv-item [data-lvbuy="bourgogne"]'); g.wait_for_selector("#lvAnt"); g.select_option("#lvAnt", "2"); g.fill("#lvName", "Ola"); g.click("#lvForm .btn-ink"); g.wait_for_timeout(700)
    ok("Ingen kontakt" in g.inner_text("#toast") and g.locator("#lvForm").count() == 1, "beskedet utan nät: " + g.inner_text("#toast")); g.evaluate("()=>{window.__segt=[]}"); g.click("#lvForm .btn-ink"); g.wait_for_timeout(500)
    k = g.evaluate("()=>Object.keys(window.__fdb.data.listor['%s'].kopt)" % ID); ok(len(k) == 2, f"två skulle markeras, det blev {k}"); g.context.close()
    # 8. Ägaren sänker antalet, eller tar bort ett glas som någon har köpt: räknaren följer det som önskas nu
    st = {"lists": [{"id": "l1", "name": "A", "type": "brollop", "items": ["bourgogne", "karaff"], "n": {"bourgogne": 2}, "pub": ID}], "ts": 5}
    kopt = {x: {"name": "Eva", "ts": 1} for x in ("bourgogne", "bourgognezab", "bourgognezac", "nora")}
    g = ny(b, 1280, "sv", f"localStorage.setItem('skal-har-konto','1');window.__fuser={{uid:'u1',email:'a@b.se',displayName:'Anna',emailVerified:true,providerData:[]}};window.__fdb={{data:{json.dumps({'listor': {ID: {'meta': {**meta, 'items': ['bourgogne', 'bourgogne', 'karaff']}, 'kopt': kopt}}, 'glasskap': {'u1': {'json': json.dumps(st), 'ts': 5}}})},subs:[]}};if(!localStorage.getItem('skal-glasskap-v1'))localStorage.setItem('skal-glasskap-v1',{json.dumps(json.dumps(st))});")
    g.goto(B + "glasskap/"); g.wait_for_timeout(900); g.evaluate("()=>document.querySelector('[data-gtab=\"sparat\"]').click()"); g.wait_for_timeout(600)
    ok("2 av 3 köpta" in txt(g.inner_text("#gk")), "räknaren efter ett sänkt antal: " + str(re.findall(r"\d+ av \d+ köpta|Öppna", txt(g.inner_text("#gk"))))); b.close()
print("\n".join(dict.fromkeys(x for x in fel if x.startswith("skriptfel"))) or "", end="");print("Antal i listor: " + (f"{len(fel)} fel" if fel else "OK")); raise SystemExit(1 if fel else 0)
