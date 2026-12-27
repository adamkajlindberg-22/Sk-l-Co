# Redo för riktiga glas: sajten med 194 glas från åtta märken, där många har glesa uppgifter.
# Glasen byggs av exempelglasen men får egna namn, märken, priser och luckor:
# utan beskrivning, serie och betyg, med en bild (day:false), egna extrabilder, handdisk,
# okänd form, mycket långa namn, kampanjpris och utan märke. Sajten ska fungera som vanligt.
import os, re, sys, time
from playwright.sync_api import sync_playwright

B = os.environ.get("BASE", "http://localhost:8765/")
SRC = open("tests/out/site.src.js", encoding="utf8").read()
MARK = "/* En form som saknar silhuett"
assert SRC.count(MARK) == 1, "raden efter P har ändrats, uppdatera testet"
GEN = r"""
(()=>{const brands=["Orrefors","Kosta Boda","Riedel","Zalto","Iittala","Spiegelau","Schott Zwiesel","Rosendahl"];
const base=P.filter(p=>p.cat!=="karaff"),abc="abcdefghijklmnopqrstuvwxyz";
for(let i=0;i<180;i++){const t=base[i%base.length],p=JSON.parse(JSON.stringify(t));
 p.id="zz"+abc[i%26]+abc[Math.floor(i/26)];p.brand=brands[i%brands.length];
 p.name=p.brand+" "+t.name.split(" ").slice(-1)[0]+" "+(i+1);
 p.price=t.price+(i*37)%900;p.pop=i%10;p.isNew=i%17===0;delete p.tag;delete p.was;
 if(i%3===0){delete p.why;delete p.story;delete p.series;delete p.rating;delete p.reviews}
 if(i%4===0)p.day=false;
 if(i%5===0)p.props=p.props.filter(x=>x!=="diskmaskin").concat("handdisk");
 if(i%6===0)p.props=p.props.filter(x=>x!=="diskmaskin"&&x!=="handdisk");
 if(i%7===0)p.gallery=["assets/d-"+t.img+"-1200.webp"];
 if(i%9===0)p.shape="okand";
 if(i%11===0)p.name=p.brand+" Handblåst kristallglas med lång stjälk och tunn kant "+(i+1);
 if(i%13===0)p.was=p.price+120;
 if(i%10===0)delete p.brand;
 P.push(p)}})();
"""
SRC = SRC.replace(MARK, GEN + MARK, 1)
fails = []


def check(ok, msg):
    if not ok:
        fails.append(msg)
        print("FEL", msg)


def run(b, name, vp):
    mob = name == "mob"
    c = b.new_context(viewport=vp, is_mobile=mob, has_touch=mob, reduced_motion="reduce", service_workers="block")
    c.add_init_script("try{localStorage.setItem('skal-consent','no')}catch(e){}")
    c.route("**/assets/site.js*", lambda r: r.fulfill(status=200, content_type="application/javascript", body=SRC))
    pg = c.new_page()
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
    pg.on("console", lambda m: m.type == "error" and "Failed to load resource" not in m.text and "gstatic" not in m.text and errs.append(m.text[:200]))

    # Handla visar alla glas, snabbt
    t0 = time.time()
    pg.goto(B + "handla/", wait_until="load")
    pg.wait_for_function("document.querySelectorAll('#products .card').length>150", timeout=8000)
    ms = int((time.time() - t0) * 1000)
    n = pg.locator("#products .card").count()
    check(n >= 190, f"{name}: Handla ska visa alla glas, gav {n}")
    check(ms < 5000, f"{name}: Handla med {n} glas tog {ms} ms")
    check(re.search(r"\d{3}", pg.inner_text("#count") or "") is not None, f"{name}: antalet ska stå i Handla, gav {pg.inner_text('#count')!r}")
    # Ingen bild hämtas förrän den behövs
    eager = pg.evaluate("[...document.querySelectorAll('#products .card img[src]')].filter(i=>i.loading!=='lazy').length")
    check(eager <= 8, f"{name}: korten ska ladda bilder när de behövs, {eager} hämtas direkt")
    over = pg.evaluate("document.documentElement.scrollWidth-innerWidth")
    check(over <= 1, f"{name}: långa namn får inte göra sidan bredare ({over} px)")

    # Filtret Märke kommer av sig självt och filtrerar
    if mob:
        pg.click("#fToggle")
    opts = pg.locator("[data-fk='marke']")
    check(opts.count() == 8, f"{name}: filtret Märke ska ha åtta märken, gav {opts.count()}")
    if opts.count():
        pg.locator("#facets details:has([data-fk='marke']) summary").click()
        pg.click("[data-fk='marke'][data-fv='Riedel']")
        pg.wait_for_timeout(400)
        brands = set(pg.locator("#products .card .brand, #products .card [class*=brand]").all_inner_texts())
        cnt = pg.locator("#products .card").count()
        check(0 < cnt < 40, f"{name}: Riedel ska ge några glas, gav {cnt}")
        check(not brands or brands <= {"Riedel", "RIEDEL"}, f"{name}: bara Riedel efter filtret, gav {brands}")

    # Sök på ett märke
    pg.goto(B, wait_until="load")
    pg.wait_for_timeout(400)
    pg.evaluate("document.querySelector('#searchBtn').click()")
    pg.wait_for_timeout(200)
    pg.fill("#sIn", "Zalto")
    pg.wait_for_timeout(400)
    check(pg.locator("#sRes [data-open], #sRes a[href*='glas/']").count() >= 1, f"{name}: sök på Zalto ska ge glas")
    pg.keyboard.press("Escape")

    # Produktsidor med glesa uppgifter, en bild, extrabilder, okänd form och långt namn
    for pid, what in [("zzaa", "gles, en bild, handdisk, okänd form, långt namn"), ("zzha", "extrabild"), ("zzba", "vanlig med märke"), ("zzna", "kampanjpris")]:
        # Riktiga glas får egna sidor av bygget. Här finns de bara i skriptet, så de öppnas med den gamla adressen
        pg.goto(B + f"#p-{pid}", wait_until="load")
        pg.wait_for_timeout(700)
        ok = pg.evaluate("document.querySelector('#modal').classList.contains('open')")
        check(ok, f"{name}: glas/{pid}/ ({what}) ska öppnas")
        if not ok:
            continue
        txt = pg.inner_text("#modal")
        check("undefined" not in txt and "NaN" not in txt and "null" not in txt, f"{name}: glas/{pid}/ visar undefined, NaN eller null")
        pg.click("#modal [data-stage='form'], #modal button:has-text('Form och storlek')")
        pg.wait_for_timeout(300)
        check(pg.locator("#modal svg").count() > 0, f"{name}: Form och storlek ska ritas för {pid}")
        if pid == "zzaa":
            check(re.search(r"[Hh]and", txt) is not None, f"{name}: handdisk ska stå på produktsidan")
            check(not pg.is_visible("#modal [data-light], #modal .lightsw"), f"{name}: Kvällsljus och Dagsljus ska döljas när glaset har en bild")
        if pid == "zzna":
            check("Lägsta pris" in txt, f"{name}: kampanjpris ska ha raden om lägsta pris")
        over = pg.evaluate("document.querySelector('#modal .box')?.scrollWidth-document.querySelector('#modal .box')?.clientWidth")
        check((over or 0) <= 1, f"{name}: glas/{pid}/ blir för brett ({over} px)")
        pg.screenshot(path=f"tests/out/katalog-{name}-{pid}.png")

    # Ett glas utan serie hör inte ihop med andra glas utan serie, och samma serienamn hos två märken blandas inte
    pg.goto(B + "#p-zzaa", wait_until="load"); pg.wait_for_timeout(500)
    check("Hela serien" not in pg.inner_text("#modal"), f"{name}: ett glas utan serie får inte ha Hela serien")
    pg.goto("about:blank"); pg.goto(B + "#p-zzca", wait_until="load"); pg.wait_for_timeout(600)
    hs = pg.evaluate("[...document.querySelectorAll('#modal .story')].filter(e=>/Hela serien/.test(e.textContent)).map(e=>e.querySelector('p').textContent).join()")
    check(hs and all(x.strip().startswith("Riedel") for x in hs.rstrip(".").split(",")), f"{name}: Hela serien ska bara ha ett märke: {hs[:200]}")
    pg.evaluate("(()=>{const k='skal-glasskap-v1',s=JSON.parse(localStorage.getItem(k)||'{}');s.owned=[{id:'zzaa',name:'Orrefors',shape:'rott',count:2}];s.ts=9;localStorage.setItem(k,JSON.stringify(s))})()")
    pg.goto(B + "glasskap/", wait_until="load"); pg.wait_for_timeout(600); pg.click("#gk .gkd-tabs [data-gtab='glas']"); pg.wait_for_timeout(200)
    gk = pg.inner_text("#gk")
    check("2 st" in gk and "· serie" not in gk and not pg.evaluate("[...document.querySelectorAll('#gk .mono')].some(e=>/Saknas i serien/.test(e.textContent))") and "undefined" not in gk, f"{name}: Mina glas för ett glas utan serie: {gk[:300]}")

    # Jämför fyra glas, Glasguiden, Glas-swipe, set, sommelieren och I kväll ska klara de nya glasen
    for url, sel in [("glasguiden/", "[data-fa]"), ("upptack/", ".scard, .deck"), ("set/", "#setList [data-set]"), ("hitta/", "a, button"), ("varumarken/", "#brandList")]:
        pg.goto(B + url, wait_until="load")
        pg.wait_for_timeout(500)
        check(pg.locator(sel).count() > 0, f"{name}: {url} ska ritas med många glas")
    pg.evaluate("document.querySelector('#concBtn').click()")
    pg.wait_for_timeout(300)
    pg.fill("#concIn", "fyra vinglas under 400 kr per glas")
    pg.press("#concIn", "Enter")
    pg.wait_for_timeout(1200)
    check(pg.locator("#msgs").inner_text().strip() != "", f"{name}: sommelieren ska svara")
    check("undefined" not in pg.inner_text("#msgs"), f"{name}: sommelieren visar undefined")

    check(not errs, f"{name}: fel i konsolen {errs[:3]}")
    c.close()
    return ms


# Delningsbilden för varje glas finns, är en JPG och har de mått som sidan säger
from PIL import Image
for d in sorted(os.listdir("docs/glas")):
    h = open(f"docs/glas/{d}/index.html", encoding="utf8").read()
    src = re.search(r'og:image" content="[^"]*/assets/([^"]+)"', h).group(1)
    w = int(re.search(r'og:image:width" content="(\d+)"', h).group(1)); hh = int(re.search(r'og:image:height" content="(\d+)"', h).group(1))
    ok = os.path.exists("docs/assets/" + src)
    check(ok and src.endswith(".jpg"), f"glas/{d}/ ska ha en delningsbild i JPG (npm run dela), gav {src}")
    if ok:
        check(Image.open("docs/assets/" + src).size == (w, hh), f"glas/{d}/: delningsbilden ska vara {w}x{hh}")

# Shopifys produktfil med samma 194 glas: märke som leverantör, inga tomma stycken, bilder som finns
import csv, subprocess, json as _j
core = open("src/js/01-core.js", encoding="utf8").read()
end = core.index("\n];", core.index("const P=[")) + 1
# Bygget läser listan P som text, så de nya glasen skrivs in i den
gen_js = "const SH={};" + core[core.index("const P=["):end + 2] + GEN + "process.stdout.write(JSON.stringify(P))"
allp = _j.loads(subprocess.run(["node", "-e", gen_js], capture_output=True, text=True, check=True).stdout)
lit = "const P=" + _j.dumps(allp, ensure_ascii=False).replace("},{", "},\n{")[:-1] + "\n];"
open("tests/out/core-katalog.js", "w", encoding="utf8").write(core[:core.index("const P=[")] + lit + core[end + 2:])
r = subprocess.run(["node", "scripts/shopify-csv.mjs"], capture_output=True, text=True,
                   env={**os.environ, "CORE": "tests/out/core-katalog.js", "OUT": "tests/out/produkter-katalog.csv"})
check(r.returncode == 0, "shopify-csv ska klara 194 glas: " + r.stderr[-300:])
if r.returncode == 0:
    rows = list(csv.DictReader(open("tests/out/produkter-katalog.csv", encoding="utf8")))
    first = {x["Handle"]: x for x in rows if x["Title"]}
    imgs, alts = {}, {}
    for x in rows:
        imgs.setdefault(x["Handle"], []).append(x["Image Src"])
        alts.setdefault(x["Handle"], []).append(x["Image Alt Text"])
    check(len(first) == 197, f"CSV ska ha 194 glas och 3 tillägg, gav {len(first)}")
    check(first["zzba"]["Vendor"] == "Kosta Boda", f"märket ska bli leverantör i Shopify, gav {first['zzba']['Vendor']!r}")
    check("<p></p>" not in first["zzaa"]["Body (HTML)"] and "undefined" not in open("tests/out/produkter-katalog.csv", encoding="utf8").read(), "glas utan beskrivning ska inte ge tomma stycken eller undefined")
    check(not any("dagsljus" in a for a in alts["zzaa"]), "glas med en bild ska inte få en dagsljusbild i Shopify")
    check(len(imgs["zzha"]) == 3, f"extrabilder ska följa med till Shopify, gav {imgs['zzha']}")

with sync_playwright() as p:
    b = p.chromium.launch()
    t1 = run(b, "desk", {"width": 1440, "height": 900})
    t2 = run(b, "mob", {"width": 390, "height": 844})
    b.close()

if fails:
    print(len(fails), "fel med 194 glas")
    sys.exit(1)
print(f"katalog ok: 194 glas, Handla {t1} ms på dator och {t2} ms på mobil")
