"""Version 69: Beskriv middagen räknar folk i vanliga meningar, läser dryckerna och säger vad den har förstått. Rött, vitt och bubbel
får plats samtidigt, rosé är rosa, glas per gäst följer med i länken och när bordet sparas, och gamla sparade bord öppnas rätt."""
import json, os, sys
from playwright.sync_api import sync_playwright
B = "http://localhost:8765/"; fel = []
def ok(v, m):
    if not v: fel.append(m); print("FEL ", m)
# (texten, antal, platser utöver vattenglas och karaff, ord i svaret)
T = [("Middag för 10 gäster varav 2 barn", 10, "", "10 gäster"), ("Vi blir 7, varav 3 barn", 7, "", ""), ("10 gäster, men 4 personer dricker inte vin", 10, "", ""), ("Vi ska vara 5 men två dricker inte alkohol", 5, "", ""),
     ("6 personer, 3 par", 6, "", ""), ("8 gäster, 3 vänner och 5 kollegor", 8, "", ""), ("Jag, min man och våra tre barn", 5, "", ""), ("Min fru och jag får besök av 4 personer", 6, "", ""), ("2 gäster plus jag och min fru", 4, "", ""),
     ("jag och tre kompisar", 4, "", ""), ("Två par och en kompis", 5, "", ""), ("fyra vuxna och två barn", 6, "", ""), ("6 vuxna och 4 barn", 10, "", ""), ("vi är 4 vuxna och 3 barn", 7, "", ""), ("middag med tre kompisar och rött vin", 4, "vin", "rött vin"),
     ("middag med mamma och pappa", 3, "", ""), ("middag med mina föräldrar", 3, "", ""), ("middag med min fru, lamm", 2, "vin", "vinglas till maten"), ("jag och min man ska ha middag för 6 personer", 6, "", ""), ("ett dussin gäster, vin", 12, "vin", ""),
     ("8 dricker vin och 4 dricker öl", 12, "ol vin", "öl"), ("två familjer med två barn var", 8, "", ""), ("jag, min sambo och hennes föräldrar", 4, "", ""), ("julbord för tolv", 12, "avec ol", "avecglas"), ("Kafferep för 8 damer", 8, "kaffe", "kaffe"),
     ("middag kl 19 för åtta", 8, "", ""), ("Julia fyller 30, vi blir 14", 14, "", ""), ("Middag den 12 juli för åtta", 8, "", ""), ("12 kollegor och jag", 13, "", ""), ("bubbel, vitt vin till förrätten och rött till varmrätten, 8 personer", 8, "bubbel vin vitt", "rött vin, vitt vin, bubbel"),
     ("Alkoholfritt bubbel för 8", 8, "bubbel", "alkoholfritt bubbel"), ("10 personer, rött vin, två dricker alkoholfritt", 10, "vin", "rött vin"), ("rosé på altanen för sex", 6, "vitt", "rosé"), ("fisk och vin för fyra", 4, "vitt", ""),
     ("nykter middag för 6, lamm", 6, "", "utan alkohol"), ("vi är 5, inget vin, bara öl", 5, "ol", "öl"), ("varm choklad till 6 barn", 6, "kaffe", "varm choklad"), ("grillkväll, 7 st, öl och rosé", 7, "ol vitt", "rosé, öl"), ("50-årsfest för 30 personer", 30, "bubbel", "")]
LAS = "()=>({g:+document.querySelector('#gNum').textContent,on:[...document.querySelectorAll('[data-tr]')].filter(x=>x.checked).map(x=>x.dataset.tr).filter(x=>x!=='vatten'&&x!=='karaff').sort().join(' '),why:document.querySelector('#tWhy').innerText,note:document.querySelector('#menuNote').innerText,se:document.querySelector('[data-tse][aria-pressed=true]').dataset.tse,st:document.querySelector('[data-ts][aria-pressed=true]').dataset.ts,dr:document.querySelector('#tDryckT').innerText.replace(/\\u00a0/g,' ')})"
KOP = "navigator.clipboard.writeText=t=>{window.__kop=t;return Promise.resolve()}"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None)
    def sida(adr="dukning/", lang="sv", lager=None, w=1280):
        c = b.new_context(viewport={"width": w, "height": 850}, reduced_motion="reduce", service_workers="block"); c.add_init_script(f"if(!sessionStorage.t){{sessionStorage.t=1;localStorage.setItem('skal-consent','no');localStorage.setItem('skal-lang','{lang}')" + (f";localStorage.setItem('skal-glasskap-v1',{json.dumps(json.dumps(lager))})" if lager else "") + "}" + KOP)
        g = c.new_page(); g.err = []; g.on("pageerror", lambda e: g.err.append(str(e))); g.goto(B + adr); g.wait_for_timeout(600); return g
    g = sida()
    def skriv(q): g.fill("#menuIn", q); g.click("#menuGo"); g.wait_for_timeout(40); return g.evaluate(LAS)
    for q, n, on, ord in T:
        r = skriv(q); ok(r["g"] == n, f"{q}: {r['g']} gäster, ska vara {n}"); ok(r["on"] == on, f"{q}: {r['on']!r}, ska vara {on!r}"); ok(ord in r["why"], f"{q}: säger {r['why']!r}")
    for q in ("Middag den 12 juli för åtta", "Julia fyller 30, vi blir 14"): ok(skriv(q)["se"] == "middag", f"{q} blev julbord")
    ok(skriv("julmiddag för 6")["se"] == "julbord", "julmiddag är jul")
    # Barnkalas får inga champagneglas
    for q in ("Kalas för min dotter som fyller 7", "Födelsedagskalas för min 5-åring, 12 barn", "barnkalas för tio"): r = skriv(q); ok(r["on"] == "" and "barn" in r["note"], f"{q}: {r['on']} {r['note']}")
    # En ny beskrivning börjar från början, men stilen man själv har valt ligger kvar
    r = skriv("sommarfest i färg för sex med öl"); ok(r["st"] == "fargstark", r["st"]); r = skriv("middag för fyra med rött vin"); ok(r["st"] == "lyx", f"stilen från förra beskrivningen ligger kvar: {r['st']}")
    g.click('[data-ts="naturlig"]'); ok(skriv("middag för fyra med rött vin")["st"] == "naturlig", "stilen man valde själv försvann")
    skriv("te för fyra"); te = g.input_value('[data-tp="kaffe"]'); skriv("espresso för fyra"); ok(te == "anga" and g.input_value('[data-tp="kaffe"]') == "svavar", "teglaset ligger kvar till espresson")
    # Glas per gäst följer med i länken, i listan och när bordet sparas
    skriv("rosé och rött vin för åtta"); g.click('[data-tg="3"]'); dr = g.evaluate(LAS)["dr"]; ok(dr == "Rött vin: 5 flaskor · Rosé: 5 flaskor", dr)
    g.click("#tCopy"); g.wait_for_timeout(100); txt = g.evaluate("window.__kop"); lank = txt.split("\n")[-1]; ok("Rosé: 5 flaskor" in txt and "per=3" in lank and "rose=1" in lank, lank)
    g.click("#tSave"); g.wait_for_timeout(200); sparad = g.evaluate("JSON.parse(localStorage['skal-glasskap-v1']).saved[0].data"); g.reload(); g.wait_for_timeout(500); ok(g.evaluate(LAS)["dr"] == dr, "omladdning tappar glas per gäst")
    ok(not g.err, f"skriptfel {g.err[:2]}")
    h = sida(lank.replace("https://adamkajlindberg-22.github.io/Sk-l-Co/", "").replace(B, "")); ok(h.evaluate(LAS)["dr"] == dr and "per=" not in h.url, f"länken: {h.evaluate(LAS)['dr']}"); h.close()
    # Sparade bord: det nya, och två sorters gamla där vinet hade en enda plats
    bas = {"season": "middag", "style": "lyx", "guests": 8, "table": "stil"}
    L = [("nytt", sparad, "vin vitt", dr), ("två vinglas", {**bas, "on": ["vatten", "vin", "bubbel"], "pick": {"vatten": "bolja", "vin": "bourgogne", "bubbel": "vitvin", "vitt": "bubbel"}}, "vin vitt", "Rött vin: 2 flaskor · Vitt vin: 2 flaskor"),
         ("bara vitt", {**bas, "on": ["vatten", "vin"], "pick": {"vatten": "bolja", "vin": "vitvin"}}, "vitt", "Vitt vin: 2 flaskor"), ("rött och bubbel", {**bas, "on": ["vin", "bubbel"], "pick": {"vin": "bourgogne", "bubbel": "perla"}}, "bubbel vin", "Rött vin: 2 flaskor · Bubbel: 2 flaskor")]
    for i, (namn, data, on, dr2) in enumerate(L):
        h = sida("glasskap/", lager={"ts": 1, "favs": [], "saved": [{"type": "dukning", "title": namn, "data": data, "ts": 1}]}); h.click('.gkd-tabs [data-gtab="sparat"]'); h.wait_for_timeout(200); h.click("[data-sopen]"); h.wait_for_timeout(400); r = h.evaluate(LAS); ok(r["on"] == on and r["dr"] == dr2, f"sparat bord, {namn}: {r['on']} | {r['dr']}"); ok(not h.err, f"{namn}: {h.err[:1]}"); h.close()
    # Menyn: rosé är rosa och vitt är gult
    g.fill("#koM", "Lax, rosé\nTorsk, vitt vin\nOxfilé, rött vin"); g.wait_for_timeout(200); f = g.evaluate("[...document.querySelectorAll('#koP .km .ko-g path:first-child')].map(x=>x.getAttribute('fill'))"); ok(f[:3] == ["#d98a83", "#d2b362", "#8a2435"], f"dryckernas färg i menyn: {f}")
    # Engelska
    e = sida(lang="en"); e.fill("#menuIn", "Dinner for eight with red and white wine, then coffee"); e.click("#menuGo"); e.wait_for_timeout(250); r = e.evaluate(LAS); ok(r["why"] == "We understood: 8 guests, red wine, white wine, coffee." and r["on"] == "kaffe vin vitt", str(r))
    e.fill("#menuIn", "me and three friends, pizza"); e.click("#menuGo"); e.wait_for_timeout(250); ok(e.evaluate(LAS)["g"] == 4, "me and three friends är fyra"); ok(e.inner_text('[data-rol="vin"] b') == "Red wine", "rollen på engelska")
    # Tio glas i jämna rader
    for w in (1366, 820, 390, 320):
        h = sida(w=w); y = h.evaluate("(()=>{const m={};document.querySelectorAll('#tRoles .role').forEach(x=>{const t=Math.round(x.getBoundingClientRect().top);m[t]=(m[t]||0)+1});return Object.values(m)})()"); ok(len(set(y)) == 1, f"{w}: ojämna rader {y}"); ok(h.evaluate("document.documentElement.scrollWidth<=innerWidth"), f"{w}: sidan går att dra i sidled"); h.close()
    b.close()
print("middag ok" if not fel else f"{len(fel)} fel"); sys.exit(bool(fel))
