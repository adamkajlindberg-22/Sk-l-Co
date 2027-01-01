"""Version 67: räknar efter verktygen mot glasens riktiga uppgifter, oavsett vilka glas som säljs.
present: varje kombination av svar i Presentguiden. guide: slumpade svar i Glasguiden. bord: slumpade dukningar.
text: Beskriv middagen ger rätt antal, roller och glas. set: varje set för 2 till 40 gäster. drinkar: varje mått för 1 till 24 drinkar och Vad har du hemma.
spel: Gissa glaset har alltid ett rätt svar. python3 tests/summor.py [present|guide|bord|text|set|drinkar|spel]"""
import json, os, random, re, subprocess, sys, time
from playwright.sync_api import sync_playwright

B = os.environ.get("BAS", "http://localhost:8765/")
ROT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FIL = os.environ.get("GLAS") or os.path.join(ROT, "src/glas.js")
P = json.loads(subprocess.check_output(["node", "-e", "console.log(JSON.stringify(new Function(require('fs').readFileSync(process.argv[1],'utf8')+';return P')()))", FIL]))
NAMN = {p["name"]: p for p in P}; ID = {p["id"]: p for p in P}
SKRAP = re.compile("undefined|NaN|null")
VAL = sys.argv[1:] or ["present", "guide", "bord", "text", "set", "drinkar", "spel"]
random.seed(67)


def tal(t):
    return int(re.sub(r"\D", "", t) or 0)


def upp(a, b):
    return -(-a // b)


def present(g):
    g.goto(B + "present/"); g.wait_for_timeout(600); fel = []
    R = g.evaluate("""()=>{const $=s=>document.querySelector(s),O=id=>[...$('#'+id).options].map(o=>o.value),out=[];
      for(const who of O('gWho'))for(const f of O('gFor'))for(const occ of O('gOcc'))for(const bud of O('gBud'))for(const st of O('gStyle'))for(const set of O('gSet')){
        const v={gWho:who,gFor:f,gOcc:occ,gBud:bud,gStyle:st,gSet:set};for(const k in v)$('#'+k).value=v[k];$('#gWho').dispatchEvent(new Event('change',{bubbles:true}));
        out.push([v,[...document.querySelectorAll('#gRes .g')].map(x=>[(x.querySelector('.plink')||x.querySelector('b')).textContent,x.querySelector('.g-why').textContent]),
          [...document.querySelectorAll('#gRes .g-set')].map(x=>[x.querySelector('p').textContent,x.querySelector('b').textContent]),$('#gRes').textContent])}return out}""")
    for v, kort, sets, t in R:
        bud = int(v["gBud"]); nar = "närmast" in t
        if SKRAP.search(t): fel.append(("skräp", v, t[:200]))
        for n, varfor in kort:
            if NAMN[n]["price"] > bud and not nar: fel.append(("över budget utan besked", v, n))
            if not varfor.strip(): fel.append(("inget skäl", v, n))
        for n, s in sets:
            su = sum(NAMN[x.strip()]["price"] for x in n.split(" + "))
            if su != tal(s): fel.append(("fel summa", v, n, s, su))
            if su > bud and not nar: fel.append(("set över budget utan besked", v, n, su))
    return len(R), fel


def guide(g):
    Q = {"dryck": ["rott", "vitt", "champagne", "whisky", "cocktail", "ol", "vatten", "kaffe", "te", "dessert"], "nar": ["vardag", "frukost", "middag", "fest", "hemmabar", "present"],
         "stil": ["klassisk", "skandinavisk", "modern", "fargstark", "vintage", "lyx", "rustik"], "krav": ["diskmaskin", "munblast", "kristall", "stapelbart", "fargat"]}
    TXT = {"rott": "rött vin", "vitt": "vitt vin", "champagne": "bubbel", "whisky": "whisky", "cocktail": "cocktail", "ol": "öl", "vatten": "vatten", "kaffe": "kaffe", "te": "te", "dessert": "dessert"}
    har = lambda d, p: d in p["drinks"] or p["cat"] == d
    Q["dryck"] = [d for d in Q["dryck"] if any(har(d, p) for p in P)]; fel = []; n = 0; t0 = time.time()
    while time.time() - t0 < 14:
        v = {k: random.sample(L, min(len(L), random.randint(1 if k == "dryck" else 0, 4 if k == "dryck" else 2))) for k, L in Q.items()}; pris = random.choice(["150", "300", "9999", "0"]); antal = random.choice([2, 4, 6, 8, 12])
        g.goto(B + "glasguiden/?" + "&".join(f"{k}={'.'.join(x)}" for k, x in v.items()) + f"&pris={pris}&antal={antal}"); g.wait_for_selector(".fres .pick"); n += 1
        r = g.evaluate("()=>({L:[...document.querySelectorAll('.fres .pick:not(.none)')].map(x=>[(x.querySelector('.plink')||x.querySelector('b')).textContent,x.innerText]),tot:document.querySelector('.ftotal')?.innerText||'',t:document.querySelector('#fq').innerText})")
        su = gl = 0; tackt = []
        if SKRAP.search(r["t"]): fel.append(("skräp", v, r["t"][:300]))
        for namn, t in r["L"]:
            p = NAMN[namn]; rubrik = [x.strip().lower() for x in re.split(r"\n|\+", t[:t.lower().index("match")])]; ds = [d for d in v["dryck"] if TXT[d] in rubrik]; tackt += ds
            fel += [("glaset hör inte till drycken", v, namn, d) for d in ds if not har(d, p) and not (d in ("rott", "vitt") and "vin" in p["drinks"])]
            if p.get("avail") is False: continue
            k = upp(antal, p["pack"]); su += k * p["price"]; gl += k * p["pack"]
            brist = [m for m in v["krav"] if m not in p["props"]]
            if brist and not re.search("uppfyller", t.lower()): fel.append(("krav som inte uppfylls utan besked", v, namn, brist))
            if pris in ("150", "300") and p["price"] / p["pack"] > int(pris) + .5 and "budget" not in t.lower(): fel.append(("över budget utan besked", v, namn))
        if sorted(tackt) != sorted(v["dryck"]): fel.append(("en dryck saknar glas", v, tackt))
        if r["tot"] and (tal(r["tot"].split("\n")[-1]) != su or str(gl) not in r["tot"]): fel.append(("fel summa", v, r["tot"], su, gl))
    return n, fel


LAS = """()=>({g:+document.querySelector('#gNum').textContent,on:[...document.querySelectorAll('[data-tr]')].filter(x=>x.checked).map(x=>[x.dataset.tr,document.querySelector(`[data-tp="${x.dataset.tr}"]`)?.value]),
  tot:document.querySelector('#tTotal').textContent,d:document.querySelector('#tDetail').textContent,ov:document.querySelector('#tWhy').textContent+document.querySelector('#tDryck').innerText,note:document.querySelector('#menuNote').textContent})"""


def bord(g):
    g.goto(B + "dukning/"); g.wait_for_selector("#tRoles [data-tr]", state="attached"); g.wait_for_timeout(600); fel = []; n = 0; t0 = time.time()
    while time.time() - t0 < 12:
        for _ in range(random.randint(1, 4)):
            g.evaluate("""([w,x])=>{const L=w==='g'?[document.querySelector('#gPlus'),document.querySelector('#gMinus')]:[...document.querySelectorAll('[data-'+w+']')],e=L[Math.floor(x*L.length)];if(!e||e.disabled)return;
              if(e.tagName==='SELECT'){e.selectedIndex=Math.floor((x*97%1)*e.options.length);e.dispatchEvent(new Event('change',{bubbles:true}))}else e.click()}""", [random.choice(["tse", "ts", "tt", "tr", "tp", "g", "tg"]), random.random()])
        r = g.evaluate(LAS); n += 1; behov = {}
        for roll, i in r["on"]: behov[i] = behov.get(i, 0) + (upp(r["g"], 6) if ID[i]["cat"] == "karaff" else r["g"])
        rader = {i: upp(k, ID[i]["pack"]) for i, k in behov.items() if ID[i].get("avail") is not False}
        if tal(r["tot"]) != sum(k * ID[i]["price"] for i, k in rader.items()): fel.append(("fel summa", r))
        fel += [("raden saknas", r["d"], ID[i]["name"], k) for i, k in rader.items() if f"{k} × {ID[i]['name']}" not in r["d"]]
        if SKRAP.search(r["d"] + r["ov"]): fel.append(("skräp", r))
    return n, fel


# (texten, antal gäster, roller utöver vatten, dryck som glaset i en roll främst ska vara gjort för)
TEXT = [("fisk och vitt vin för fyra", 4, {"vitt"}, ("vitt", "vitt")), ("vitt vin i karaff för 4", 4, {"vitt", "karaff"}, ("vitt", "vitt")), ("lamm och rödvin för 6", 6, {"vin", "karaff"}, ("vin", "rott")), ("sushi för två", 2, {"vitt"}, ("vitt", "vitt")),
        ("te med farmor", 2, {"kaffe"}, ("kaffe", "te")), ("pizza och film för fem", 5, {"ol"}, None), ("mingel för trettio", 30, {"bubbel"}, None), ("bara vatten, 5 personer", 5, set(), None),
        ("inget vin, öl för 7", 7, {"ol"}, None), ("2 vuxna och 3 barn, ingen alkohol", 5, set(), None), ("fest för 60 personer med bubbel", 40, {"bubbel"}, None), ("dinner for eight with red wine", 8, {"vin", "karaff"}, ("vin", "rott"))]


def text(g):
    g.goto(B + "dukning/"); g.wait_for_selector("#tRoles [data-tr]", state="attached"); g.wait_for_timeout(600); fel = []; finns = set(g.evaluate("[...document.querySelectorAll('[data-tr]')].map(x=>x.dataset.tr)"))
    for q, gaster, roller, glas in TEXT:
        g.fill("#menuIn", q); g.click("#menuGo"); g.wait_for_timeout(150); r = g.evaluate(LAS); on = dict(r["on"])
        if r["g"] != gaster or set(on) - {"vatten"} != roller & finns: fel.append((q, r["g"], sorted(on)))
        if glas and glas[0] in on:
            huvud = lambda p: next((d for d in p["drinks"] if d != "vin"), "vin")
            if any(huvud(p) == glas[1] for p in P if p.get("avail") is not False) and huvud(ID[on[glas[0]]]) != glas[1]: fel.append((q, "fel glas", on[glas[0]]))
        if "60" in q and "40" not in r["note"]: fel.append((q, "säger inte att studion räknar på högst 40", r["note"]))
        if q.startswith("bara vatten") and "hittade ingen dryck" in r["note"]: fel.append((q, r["note"]))
    return len(TEXT), fel


def set_(g):
    g.goto(B + "set/"); g.wait_for_selector("#setList [data-set]"); g.wait_for_timeout(500); fel = []
    R = g.evaluate("""()=>{const out=[];for(const k of [...document.querySelectorAll('#setList [data-set]')].map(x=>x.dataset.set)){const K=()=>document.querySelector(`#setList [data-set="${k}"]`),ner=()=>K().querySelector(`[data-sg="${k}~-1"]`),upp=()=>K().querySelector(`[data-sg="${k}~1"]`);
      while(!ner().disabled)ner().click();for(;;){const c=K();out.push([k,+c.querySelector('output').textContent,[...c.querySelectorAll('.setc-l [data-open]')].map(b=>[b.dataset.open,b.querySelector('small').textContent]),c.querySelector('.setc-sum b').textContent,c.querySelector('.setc-sum small').textContent]);if(upp().disabled)break;upp().click()}}return out}""")
    for k, n, rader, su, per in R:
        s = 0
        for i, t in rader:
            p = ID[i]; m = re.match(r"(\d+) ×", t); packs = int(m[1]) if m else tal(re.sub(r"\D.*", "", t) or "1"); s += packs * p["price"]
            if p["cat"] != "karaff" and packs != upp(n, p["pack"]): fel.append(("fel antal förpackningar", k, n, i, t))
        if s != tal(su): fel.append(("fel summa", k, n, s, su))
        if abs(tal(per) - tal(su) / n) > .51: fel.append(("fel per gäst", k, n, su, per))
    if {x[1] for x in R} != set(range(2, 41)): fel.append(("ska gå från 2 till 40", sorted({x[1] for x in R})))
    return len(R), fel


def drinkar(g):
    K = open(os.path.join(ROT, "src/js/043-drinkar.js"), encoding="utf8").read(); a = K.index("const DRINKAR=["); D = json.loads(subprocess.check_output(["node", "-e", "console.log(JSON.stringify(new Function(process.argv[1]+';return DRINKAR')()))", K[a:K.index("\n];", a) + 3]]))
    fel = []; n = 0; dec = lambda x: ("%.1f" % x).rstrip("0").rstrip(".").replace(".", ",")
    for d in D:
        for antal in (1, 2, 7, 24):
            g.goto(B + f"drinkar/{d['id']}/?antal={antal}"); g.wait_for_selector("#drI li"); n += 1; L = [x.replace("\xa0", " ") for x in g.locator("#drI li").all_inner_texts()]
            t = " | ".join(re.sub(r"\s+", " ", x) for x in L)
            if g.inner_text("#drAn") != str(antal): fel.append((d["id"], antal, "fel antal"))
            for x in d["s"]:
                if isinstance(x, list) and x[0] != "x" and f"{dec(x[1] * antal)} cl {x[0]}" not in t: fel.append((d["id"], antal, x, t))
                if isinstance(x, list) and x[0] == "x" and not re.search(rf"\b{x[2] * antal}\b", t): fel.append((d["id"], antal, x, t))
            if SKRAP.search(t): fel.append((d["id"], "skräp", t))
    g.goto(B + "drinkar/"); g.wait_for_selector(".dr-card"); g.click("[data-drbar]") if g.locator("[data-drbar]").count() else None; g.wait_for_selector("[data-drvara]"); V = g.evaluate("[...new Set([...document.querySelectorAll('.dr-bar-g [data-drvara]')].map(x=>x.dataset.drvara))]"); val = set()
    for _ in range(60):
        v = random.choice(V); val ^= {v}; g.evaluate("v=>document.querySelector(`.dr-bar-g [data-drvara=\"${v}\"]`).click()", v); n += 1
        r = g.evaluate("()=>({s:document.querySelector('.dr-bar-s').innerText,del:[...document.querySelectorAll('.dr-del')].map(x=>[x.querySelector('h2').textContent,x.querySelectorAll('.dr-card').length,[...x.querySelectorAll('.dr-sak')].map(y=>y.textContent)])})")
        A = {x[0]: x for x in r["del"]}; nu = A.get("Går att göra nu", [0, 0])[1]; m = re.search(r"göra (\d+|en) ", r["s"])
        if val and (1 if m and m[1] == "en" else int(m[1]) if m else 0) != nu: fel.append(("rubriken stämmer inte", sorted(val), r["s"], nu))
        if val and sum(x[1] for x in r["del"]) != len(D): fel.append(("alla drinkar ska synas", r["del"]))
        fel += [("har redan varan", x) for x in A.get("En sak saknas", [0, 0, []])[2] if x.replace("Saknas: ", "") in val]
    return n, fel


def spel(g):
    g.goto(B + "hitta/?spel"); g.wait_for_selector("#game .game-opt"); fel = []; n = 0; t0 = time.time(); huvud = lambda p: next((d for d in p["drinks"] if d != "vin"), p["cat"])
    while time.time() - t0 < 12:
        g.evaluate("i=>document.querySelectorAll('#game .game-opt')[i].click()", random.randint(0, 2)); n += 1
        r = g.evaluate("""()=>({q:document.querySelector('.game-h').textContent,ratt:document.querySelectorAll('.game-opt.right').length,o:[...document.querySelectorAll('.game-opt')].map(x=>[x.classList.contains('right'),x.innerText]),res:document.querySelector('.game-res').innerText})""")
        if r["ratt"] != 1 or SKRAP.search(json.dumps(r)): fel.append(r)
        if re.search("rymmer mest|högst", r["q"]):
            f = "vol" if "mest" in r["q"] else "h"; v = [(NAMN[t.split("\n")[0]].get(f, 0), ok) for ok, t in r["o"]]
            if max(v)[1] is not True: fel.append(("fel svar", r))
        g.click("#gNext"); g.wait_for_timeout(20)
        if g.locator("#game .game-sum").count():
            if g.locator("#game .game-row").count() != 5: fel.append("fem frågor per omgång")
            g.click("#game [data-game]"); g.wait_for_selector("#game .game-opt")
    return n, fel


with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None)
    for v in VAL:
        c = b.new_context(viewport={"width": 1366, "height": 900}, reduced_motion="reduce", service_workers="block"); c.route("**/*", lambda r: r.continue_() if r.request.url.startswith((B, "data:", "blob:")) else r.abort())
        g = c.new_page(); sidfel = []; g.on("pageerror", lambda e: sidfel.append(str(e))); g.set_default_timeout(8000)
        n, fel = globals().get(v + "_", globals().get(v))(g); c.close()
        assert not fel, f"{v}: {len(fel)} fel av {n}: {fel[:3]}"
        assert not sidfel, sidfel[:3]
        print(v, n, "ok")
    b.close()
print("KLART")
