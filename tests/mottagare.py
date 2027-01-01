"""Mottagaren för ånger och nyhetsbrev: mottagare/Kod.gs körs mot ett låtsas-Google (tests/lasas-google.cjs), och sajten skickar till den som en kund gör."""
import json, os, re, subprocess, time, urllib.request
from playwright.sync_api import sync_playwright

B = os.environ.get("BAS", "http://localhost:8765/"); PORT = int(os.environ.get("GPORT", "8797")); G = f"http://localhost:{PORT}/"; fel = []
def ok(v, t):
    if not v: fel.append(t); print("FEL:", t)
def http(p, d=None):
    q = urllib.request.Request(G + p, data=None if d is None else json.dumps(d).encode(), headers={"content-type": "text/plain"})
    if d is not None and p == "": # följ svaret som en webbläsare: 302 blir GET
        pass
    return urllib.request.urlopen(q, timeout=10).read().decode()
skicka = lambda d: json.loads(http("", d))
lage = lambda: json.loads(http("lage"))
styr = lambda **k: http("styr", k)

g = subprocess.Popen(["node", "tests/lasas-google.cjs", str(PORT)], stdout=subprocess.PIPE)
try:
    g.stdout.readline(); styr(kor="installera")
    L = lage(); ok(L["ark"]["Ånger"][0][0] == "Ärende" and L["ark"]["Nyhetsbrev"][0][1] == "E-post", "installera skapar inte arken"); ok(len(L["mejl"]) == 1, "inget provmejl")

    # Ånger: sparas, kunden och butiken får mejl
    s = skicka({"typ": "anger", "namn": "Maja <b>Ek</b>", "order": "#1042", "varor": "1 × Kupa Bourgogne", "epost": "Maja@Test.se", "sprak": "sv"})
    ok(s["ok"] and s["nr"] == "A-0001" and s["mejl"], f"svaret: {s}")
    L = lage(); rad = L["ark"]["Ånger"][1]; kund, butik = L["mejl"][-2:]
    ok(rad[2:6] == ["Maja <b>Ek</b>", "#1042", "1 × Kupa Bourgogne", "maja@test.se"] and rad[7] == "Skickat", f"raden: {rad}")
    ok((time.mktime(time.strptime(rad[8], "%Y-%m-%d")) - time.mktime(time.strptime(rad[1][:10], "%Y-%m-%d"))) / 86400 == 14, "betala tillbaka senast är inte 14 dagar")
    ok(kund["to"] == "maja@test.se" and "A-0001" in kund["subject"] and "Maja &lt;b&gt;Ek&lt;/b&gt;" in kund["htmlBody"] and "<b>Ek" not in kund["htmlBody"], "mejlet till kunden")
    for d in ("#1042", "1 × Kupa Bourgogne", rad[1], "14 dagar"): ok(d in kund["htmlBody"] and d in kund["body"], f"{d} saknas i mejlet")
    for m in (kund["htmlBody"], kund["body"]): ok(not re.search(r"%[a-z]+%|\{\{|\[\[|undefined", m), "en platshållare är kvar i mejlet")
    ok("A-0001" in butik["subject"] and "Betala tillbaka senast" in butik["body"] and butik["replyTo"] == "maja@test.se", "mejlet till butiken")
    # Dubbeltryck blir samma ärende, men en ny ånger en annan dag blir ett nytt
    ok(skicka({"typ": "anger", "namn": "Maja <b>Ek</b>", "order": "#1042", "varor": "1 × Kupa Bourgogne", "epost": "maja@test.se"})["nr"] == "A-0001" and len(lage()["ark"]["Ånger"]) == 2, "dubbeltryck ger två ärenden")
    styr(minuter=11); ok(skicka({"typ": "anger", "namn": "Maja <b>Ek</b>", "order": "#1042", "varor": "1 × Kupa Bourgogne", "epost": "maja@test.se"})["nr"] == "A-0002", "en ny ånger får inget eget ärende")
    # Engelska, formler, länkar och skräp
    s = skicka({"typ": "anger", "namn": "=HYPERLINK(1)", "order": "+46", "varor": "se https://elak.test/x och www.elak.test samt elak.com", "epost": "a@b.se", "sprak": "en"}); L = lage(); rad = L["ark"]["Ånger"][3]; m = L["mejl"][-2]
    ok(rad[2] == "=HYPERLINK(1)" and rad[3] == "+46", f"en formel kan köras i arket: {rad}"); ok("withdrawal" in m["subject"] and "Ångra" not in m["htmlBody"] and "elak.test" not in m["htmlBody"] and "elak.com" not in m["htmlBody"], "engelska mejlet eller länkar i mejlet")
    for d in ({}, {"typ": "anger"}, {"typ": "anger", "namn": "", "order": "1"}, {"typ": "x"}, [], "text", {"typ": "brev", "epost": "a@b,c@d.se"}, {"typ": "anger", "namn": {"a": 1}, "order": [1]}): ok(skicka(d)["ok"] is False, f"skräp godkänns: {d}")
    for i in range(7): skicka({"typ": "anger", "namn": f"Test {i}", "order": "9", "epost": "offer@test.se"})
    L = lage(); ok(sum(m["to"] == "offer@test.se" for m in L["mejl"]) == 5 and len(L["ark"]["Ånger"]) == 11, "någon kan mejlbomba en adress, eller så sparas inte alla ånger")
    # Mejlen är slut för dagen: ångern sparas ändå, och svaret säger att mejlet inte gick iväg
    styr(kvot=0); s = skicka({"typ": "anger", "namn": "Nils", "order": "77", "epost": "nils@test.se"}); ok(s["ok"] and s["mejl"] is False and lage()["ark"]["Ånger"][-1][7] == "Gick inte att skicka", f"slut på mejl: {s}")
    ok(skicka({"typ": "brev", "epost": "ny@test.se"})["ok"] is False, "nyhetsbrevet säger att mejlet gick iväg"); styr(kvot=100)
    # Nyhetsbrevet: väntar tills länken har använts
    ok(skicka({"typ": "brev", "epost": "Eva@Test.se"})["ok"], "anmälan"); L = lage(); rad = [r for r in L["ark"]["Nyhetsbrev"] if r[1] == "eva@test.se"][0]; m = L["mejl"][-1]
    ok(rad[3] == "Väntar" and f"?brev={rad[5]}" in m["htmlBody"] and f"?brevslut={rad[5]}" in m["body"], "bekräftelsen")
    skicka({"typ": "brev", "epost": "eva@test.se"}); ok(sum(r[1] == "eva@test.se" for r in lage()["ark"]["Nyhetsbrev"]) == 1, "samma adress två gånger")
    ok(skicka({"typ": "brevsvar", "nyckel": "fel", "svar": "ja"})["fel"] == "nyckel", "fel nyckel"); 
    styr(minuter=31 * 1440); skicka({"typ": "brev", "epost": "sen@test.se"}); ok(not any(r[1] in ("eva@test.se", "ny@test.se") for r in lage()["ark"]["Nyhetsbrev"]), "obekräftade adresser raderas inte efter 30 dagar")
    ok(skicka({"typ": "prov"})["mejlKvar"] == lage()["kvot"], "provet")

    # Som en kund på sajten
    src = open("tests/out/site.src.js", encoding="utf8").read()
    for k in ("ANGER_URL", "NEWS_URL"): ok(f'const {k}="";' in src, k); src = src.replace(f'const {k}="";', f'const {k}="{G}";', 1)
    order = {"id": "SK500100", "ts": int(time.time() * 1000) - 864e5, "total": 2696, "ship": 0, "del": "ombud", "pay": "kort", "lines": [{"id": "bourgogne", "q": 3, "n": "Kupa Bourgogne", "kr": 699, "pk": 2}, {"id": "perla", "q": 1, "n": "Pärla Champagneflöjt", "kr": 499, "pk": 2}]}
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=os.environ.get("CHROME") or None)
        def ny(sprak="sv", w=1280, h=800, **stat):
            c = b.new_context(viewport={"width": w, "height": h}, reduced_motion="reduce", service_workers="block", bypass_csp=True); c.route("**/assets/site.js*", lambda r: r.fulfill(status=200, content_type="application/javascript", body=src)); c.route("**gstatic**", lambda r: r.abort())
            c.add_init_script(f"if(!sessionStorage.t){{sessionStorage.t=1;localStorage.setItem('skal-lang','{sprak}');localStorage.setItem('skal-glasskap-v1',{json.dumps(json.dumps(stat))})}}")
            pg = c.new_page(); pg.set_default_timeout(8000); pg.on("pageerror", lambda e: ok(False, f"skriptfel: {e}")); return pg
        S = "JSON.parse(localStorage['skal-glasskap-v1'])"
        pg = ny(ts=1, orders=[order], owned=[{"id": "bourgogne", "count": 6}, {"id": "perla", "count": 2}]); pg.goto(B + "glasskap/", wait_until="load"); pg.click('[data-gtab=kop]'); pg.click(".ord [data-anger]"); pg.wait_for_selector("#angerForm")
        pg.fill("#aName", "Maja Ek"); pg.fill("#aMail", "maja@kund.se"); ok(pg.locator("[name=aRad]").count() == 2, "raderna i köpet syns inte")
        pg.uncheck("[name=aRad] >> nth=1"); pg.uncheck("[name=aRad] >> nth=0"); pg.click("#angerForm .btn-ink"); ok("minst ett glas" in pg.inner_text(".toast"), "inget valt godkänns")
        pg.check("[name=aRad] >> nth=0"); pg.select_option("[data-aq] >> nth=0", "1"); pg.click("#angerForm .btn-ink"); ok("1 × Kupa Bourgogne" in pg.inner_text("#mbody") and "Flöjt" not in pg.inner_text("#mbody") and "Hela" not in pg.inner_text("#mbody"), "det valda visas inte före bekräftelsen: " + pg.inner_text("#mbody"))
        pg.click("#aYes"); pg.wait_for_selector("text=Ångern är mottagen"); t = pg.inner_text("#mbody"); rad = lage()["ark"]["Ånger"][-1]
        ok(rad[0] in t and "maja@kund.se" in t and rad[2:6] == ["Maja Ek", "SK500100", "1 × Kupa Bourgogne (2-pack)", "maja@kund.se"], f"kvittot: {t} {rad}")
        with pg.expect_download() as d: pg.click("text=Ladda ner kvittot")
        f = open(d.value.path(), encoding="utf8").read(); ok(all(x in f for x in (rad[0], "SK500100", "1 × Kupa Bourgogne", "Maja Ek", "Ångern mottogs")) and "Visningsversion" not in f, "filen: " + f)
        o = pg.evaluate(S); ok(not o["orders"][0].get("withdrawn") and o["orders"][0]["lines"][0]["bk"] == 1 and o["owned"][0]["count"] == 4, f"en del av köpet: {o['orders']} {o['owned']}")
        pg.click("#mbody [data-mclose]"); pg.wait_for_timeout(200); ok("1 st ångrat" in pg.inner_text(".ord") and "Ångra mer" in pg.inner_text(".ord"), "kvittot visar inte vad som är ångrat: " + pg.inner_text(".ord"))
        pg.click(".ord [data-anger]"); pg.fill("#aName", "Maja Ek"); pg.fill("#aMail", "maja@kund.se"); ok(pg.locator("[data-aq] option").all_inner_texts() == ["2 st", "1 st"], "redan ångrade kan ångras igen"); pg.click("#angerForm .btn-ink"); pg.click("#aYes"); pg.wait_for_selector("text=Ångern är mottagen")
        o = pg.evaluate(S); ok(o["orders"][0].get("withdrawn") and not o["owned"], f"resten av köpet: {o['orders']} {o['owned']}")
        # Mejlet gick inte iväg: kunden får veta det och kan spara kvittot
        styr(trasigt=True); pg.goto(B + "?angra=%231042", wait_until="load"); pg.wait_for_selector("#angerForm"); ok(pg.input_value("#aOrderTxt") == "#1042" and pg.is_visible("#aVaror"), "ordernumret i länken"); pg.fill("#aName", "Maja Ek"); pg.fill("#aMail", "maja@kund.se"); pg.fill("#aVaror", "Flöjterna"); pg.click("#angerForm .btn-ink"); pg.click("#aYes"); pg.wait_for_selector("text=Ångern är mottagen")
        ok("gick inte iväg" in pg.inner_text("#mbody") and pg.locator("text=Ladda ner kvittot").is_visible() and lage()["ark"]["Ånger"][-1][4] == "Flöjterna", "besked när mejlet inte går iväg"); styr(trasigt=False); pg.context.close()
        # Köp hos Shopify har inget ordernummer här: summan och glasen följer med. Engelska, mobil
        pg = ny("en", 390, 844, ts=1, orders=[{**order, "id": "Köp 2026-12-29 14:20", "shop": True, "lines": order["lines"][1:]}]); pg.goto(B + "villkor/", wait_until="load"); pg.wait_for_timeout(700); pg.click(".anger-box [data-anger]"); pg.fill("#aName", "Ann Lee"); pg.fill("#aMail", "ann@kund.se"); ok(not pg.locator("#aVad *").count() and pg.is_visible("#aNr"), "ett enda glas behöver inget val, och ordernumret ska gå att fylla i"); pg.fill("#aOrderTxt", "#1077"); pg.click("#angerForm .btn-ink"); pg.wait_for_timeout(200)
        t = pg.inner_text("#mbody"); pg.click("#aYes"); pg.wait_for_selector("text=withdrawal has been received", timeout=8000); pg.wait_for_timeout(300); t += pg.inner_text("#mbody"); rad = lage()["ark"]["Ånger"][-1]
        ok("The whole purchase: 1 × Pärla Champagneflöjt" in t and not re.search(r"ånger|Ångra|Ärende|Skicka|köp\b", t.replace("Köp 2026", "")), "svenska kvar: " + t); ok(rad[3].startswith("#1077, Köp 2026-12-29 14:20, ") and "2 696 kr" in rad[3].replace("\xa0", " ") and rad[5] == "ann@kund.se" and rad[6] == "en" and pg.evaluate(S + ".orders[0].withdrawn"), f"köpet hos Shopify: {rad}")
        with pg.expect_download() as d: pg.click("#mbody a[download]")
        f = open(d.value.path(), encoding="utf8").read(); ok(not re.search(r"ånger|Namn|Skicka|mottogs|december", f), "filen på engelska: " + f); pg.context.close()
        # Länken i orderbekräftelsen hittar köpet i Mitt glasskåp, så att det också markeras som ångrat
        pg = ny(ts=1, orders=[{**order, "id": "Köp 2026-12-29 14:20", "shop": True}]); pg.goto(B + "?angra=%231042", wait_until="load"); pg.wait_for_selector("#angerForm"); ok(pg.input_value("#aOrder") == "Köp 2026-12-29 14:20" and pg.input_value("#aOrderTxt") == "#1042", "länken i mejlet väljer inte köpet"); pg.context.close()
        # Nyhetsbrevet
        pg = ny(); pg.goto(B + "om/", wait_until="load"); pg.fill("footer [data-news] input", "olle@kund.se"); pg.click("footer [data-news] button"); pg.wait_for_function("/bekräfta/.test(document.querySelector('.toast').textContent)"); ok(not pg.evaluate(S + ".newsletter"), "anmäld utan att ha bekräftat")
        k = [r for r in lage()["ark"]["Nyhetsbrev"] if r[1] == "olle@kund.se"][0][5]; pg.goto(B + "?brev=" + k, wait_until="load"); pg.wait_for_selector("#brevJa"); ok([r for r in lage()["ark"]["Nyhetsbrev"] if r[5] == k][0][3] == "Väntar", "länken räcker utan att kunden trycker"); ok("brev=" not in pg.url, "nyckeln ligger kvar i adressen"); pg.click("#brevJa"); pg.wait_for_selector("text=Tack. Du är med.")
        ok([r for r in lage()["ark"]["Nyhetsbrev"] if r[5] == k][0][3] == "Bekräftad", "bekräftelsen sparas inte")
        pg.goto(B + "?brevslut=" + k, wait_until="load"); pg.click("#brevJa"); pg.wait_for_selector("text=Du är borttagen."); ok(not any(r[5] == k for r in lage()["ark"]["Nyhetsbrev"]), "adressen ligger kvar")
        pg.goto(B + "?brev=" + k, wait_until="load"); pg.click("#brevJa"); pg.wait_for_selector("text=Länken gäller inte längre."); b.close()
finally: g.kill()
print("mottagare", "FEL" if fel else "ok"); raise SystemExit(bool(fel))
