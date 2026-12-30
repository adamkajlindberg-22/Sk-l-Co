"""Version 67: räknar efter verktygen mot glasens riktiga uppgifter, oavsett vilka glas som säljs.
present: varje kombination av svar i Presentguiden. guide: slumpade svar i Glasguiden. bord: slumpade dukningar.
text: Beskriv middagen ger rätt antal, roller och glas. python3 tests/summor.py [present|guide|bord|text]"""
import json, os, random, re, subprocess, sys, time
from playwright.sync_api import sync_playwright

B = os.environ.get("BAS", "http://localhost:8765/")
ROT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FIL = os.environ.get("GLAS") or os.path.join(ROT, "src/glas.js")
P = json.loads(subprocess.check_output(["node", "-e", "console.log(JSON.stringify(new Function(require('fs').readFileSync(process.argv[1],'utf8')+';return P')()))", FIL]))
NAMN = {p["name"]: p for p in P}; ID = {p["id"]: p for p in P}
SKRAP = re.compile("undefined|NaN|null")
VAL = sys.argv[1:] or ["present", "guide", "bord", "text"]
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
TEXT = [("fisk och vitt vin för fyra", 4, {"vin", "karaff"}, ("vin", "vitt")), ("lamm och rödvin för 6", 6, {"vin", "karaff"}, ("vin", "rott")), ("sushi för två", 2, {"vin"}, ("vin", "vitt")),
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


with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None)
    for v in VAL:
        c = b.new_context(viewport={"width": 1366, "height": 900}, reduced_motion="reduce", service_workers="block"); c.route("**/*", lambda r: r.continue_() if r.request.url.startswith((B, "data:", "blob:")) else r.abort())
        g = c.new_page(); sidfel = []; g.on("pageerror", lambda e: sidfel.append(str(e))); g.set_default_timeout(8000)
        n, fel = globals()[v](g); c.close()
        assert not fel, f"{v}: {len(fel)} fel av {n}: {fel[:3]}"
        assert not sidfel, sidfel[:3]
        print(v, n, "ok")
    b.close()
print("KLART")
