"""Sajten när butiken är öppen: riktiga glas ur en Excelfil, riktiga företagsuppgifter, Shopify och "lanserad": true i butik.json.
Bygger en egen kopia i tests/out/lanserad och går igenom allt som en kund: varje sida på svenska och engelska, frågor till
glassommelieren, köpet till Shopifys kassa, ångern och nyhetsbrevet. Ingen text får säga visningsversion eller exempel.
Provar också att fel i filen stoppas med tydliga besked, och att butiken inte går att öppna med exempeluppgifter kvar."""
import csv, json, openpyxl, os, re, shutil, subprocess, sys, threading
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

ROT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KROSS = os.environ.get("KROSS") == "1"  # KROSS=1 provar en butik som lovar krossgaranti, öppet köp och fri retur
K = os.path.join(ROT, "tests/out/lanserad" + ("-kross" if KROSS else ""))
FOTO = os.environ.get("FOTO")
fel = []


def ok(v, t):
    if not v:
        fel.append(t); print("FEL", t)


# ---------- En egen kopia, så att inget i repot ändras ----------
shutil.rmtree(K, ignore_errors=True); os.makedirs(K)
for d in ("src", "scripts", "i18n", "shopify"):
    shutil.copytree(os.path.join(ROT, d), os.path.join(K, d))
shutil.copytree(os.path.join(ROT, "docs"), os.path.join(K, "docs"), ignore=shutil.ignore_patterns("glas", "ar", "hero*.mp4"))
os.makedirs(K + "/docs/glas"); os.makedirs(K + "/glas/bilder"); os.makedirs(K + "/tests")
for f in ("package.json", "butik.json"):
    shutil.copy(os.path.join(ROT, f), K)
os.path.isdir(os.path.join(ROT, "node_modules")) and os.symlink(os.path.join(ROT, "node_modules"), K + "/node_modules")
# Utgå från exempelsortimentet, vad som än ligger i src/glas.js
shutil.copy(os.path.join(ROT, "tests/exempel/glas.js"), K + "/src/glas.js")


def kor(*a, **e):
    return subprocess.run(a, cwd=K, capture_output=True, text=True, env={**os.environ, **e})


# ---------- Glasen: så som en leverantörs lista ser ut ----------
RUB = subprocess.run(["node", "scripts/glas.mjs", "--mall"], cwd=K, capture_output=True, text=True) and [c.value for c in openpyxl.load_workbook(K + "/glas/mall.xlsx")["Glas"][1]]  # kräver pip install openpyxl
MAK = "Glashütte Nord GmbH, Musterstrasse 1, 94227 Zwiesel, Tyskland, service@glashuette-nord.test"


def ean(n):
    s = f"73{n:010d}"; k = (10 - sum(int(c) * (3 if i % 2 else 1) for i, c in enumerate(s)) % 10) % 10
    return s + str(k)


def g(namn, marke, kat, form, dr, vol, h, d, pack, pris, **x):
    r = {"Namn": namn, "Märke": marke, "Kategori": kat, "Form": form, "Drycker": dr, "Volym cl": vol, "Höjd cm": h, "Diameter cm": d, "Antal i förpackningen": pack, "Pris": pris,
         "Material": "Kristallglas", "Leveranstid": "A", "Tillverkare": MAK, "Bild": re.sub("[^a-z]", "", namn.lower()) + ".jpg", "Tillfällen": "middag, fest", "Stil": "klassisk"}
    r.update({k.replace("_", " "): v for k, v in x.items()}); return r


GLAS = [
    g("Vinova 11 Bordeaux", "Glashütte Nord", "vin", "rödvinsglas", "rött vin", "61", "23,5", "10,2", "6", "1 194", Serie="Vinova 11", EAN=ean(1), Artikelnummer="GN-1101", Vikt_g="165", Bly="blyfritt", Tillverkningsland="Tyskland", Diskmaskin="ja", Tillverkning="munblåst", Favorit="10", Nyhet="ja", **{"Varför formen fungerar": "Hög kupa som ger ett kraftigt rött vin luft."}),
    g("Vinova 11 Vitvin", "Glashütte Nord", "vin", "vitvinsglas", "vitt vin", "38", "21", "8,2", "6", "1 074", Serie="Vinova 11", EAN=ean(2), Artikelnummer="GN-1102", Vikt_g="140", Bly="blyfritt", Tillverkningsland="Tyskland", Diskmaskin="ja"),
    g("Vinova 11 Flöjt", "Glashütte Nord", "champagne", "flöjt", "bubbel", "22,5", "24", "7", "6", "1 074", Serie="Vinova 11", EAN=ean(3), Vikt_g="128", Bly="blyfritt", Tillverkningsland="Tyskland", Diskmaskin="ja", **{"Lägsta pris 30 dagar": "1 199"}),
    g("Vinova 11 Karaff", "Glashütte Nord", "karaff", "karaff", "rött vin, vatten", "120", "26", "18", "1", "895", Serie="Vinova 11", Diskmaskin="nej", Vikt_g="820", Tillverkningsland="Tyskland"),
    g("Classic Whisky", "O'Neill & Söner", "whisky", "whiskyglas", "whisky", "19", "11,5", "6,6", "2", "329", Serie="Classic", Diskmaskin="ja", Tillverkningsland="Skottland", Stil="klassisk, lyx", Vikt_g="150"),
    g("Classic Tumbler", "O'Neill & Söner", "whisky", "tumbler", "whisky, cocktail", "32", "9,5", "8,4", "2", "349", Serie="Classic", Diskmaskin="ja", Tillverkningsland="Skottland", Vikt_g="310", Bly="innehåller bly"),
    g("Småland Vattenglas", "Bruket Åfors", "vatten", "tumbler", "vatten", "28", "9", "7,8", "6", "354", Serie="Småland", Material="Klart glas", Diskmaskin="ja", Stapelbart="ja", Tillverkningsland="Sverige", Stil="skandinavisk", Tillfällen="vardag, frukost", Favorit="9", Bly="blyfritt", Vikt_g="190"),
    g("Småland Färgat Vattenglas", "Bruket Åfors", "vatten", "tumbler", "vatten", "28", "9", "7,8", "6", "414", Serie="Småland", Material="Färgat glas", Färger="havsblå #3f6f8c, bärnsten", Tillverkningsland="Sverige", Stil="skandinavisk, färgstark", Tillfällen="vardag"),
    g("Småland Highball", "Bruket Åfors", "cocktail", "highball", "cocktail, vatten", "36", "14,5", "6,8", "6", "414", Serie="Småland", Material="Klart glas", Diskmaskin="ja", Tillverkningsland="Sverige", Stil="skandinavisk"),
    g("Martini på hög fot med ett ovanligt långt namn", "Bruket Åfors", "cocktail", "cocktailglas", "cocktail", "16", "17,5", "9,5", "2", "298", Leveranstid="C"),
    g("Pilsnerglas", "Bruket Åfors", "öl", "ölglas", "öl", "42", "19", "7,9", "1", "79", Material="Klart glas", Diskmaskin="ja", Leveranstid="B", Stil=""),
    g("Dubbelväggat Kaffeglas", "Terma", "kaffe", "dubbelväggat", "kaffe, te", "25", "9,5", "8,5", "2", "239", Material="Borosilikat", Diskmaskin="ja", Tillfällen="frukost, vardag", Stil="modern", Vikt_g="135"),
    g("Teglas med handtag", "Terma", "te", "teglas", "te", "35", "10", "9", "2", "219", Material="Borosilikat", Tillfällen="frukost", Stil="modern"),
    g("Dessertskål", "Terma", "dessert", "dessertglas", "dessert", "24", "11", "10,5", "4", "316", Material="Klart glas", Diskmaskin="ja", Stil="vintage"),
]
for i, r in enumerate(GLAS):  # Leverantörens foton: vit botten, ibland genomskinlig, ibland liggande
    W, H = [(1600, 1600), (1400, 2100), (2000, 1500)][i % 3]
    im = Image.new("RGBA", (W, H), (255, 255, 255, 0 if i % 4 == 0 else 255)); dr = ImageDraw.Draw(im); b = H * .28; x = W / 2
    dr.ellipse((x - b / 2, H * .15, x + b / 2, H * .6), outline=(120, 128, 134, 255), width=9, fill=(236, 239, 241, 255)); dr.rectangle((x - 7, H * .6, x + 7, H * .86), fill=(170, 178, 184, 255)); dr.ellipse((x - b * .4, H * .84, x + b * .4, H * .9), outline=(120, 128, 134, 255), width=8)
    namn = r["Bild"].replace(".jpg", ".png" if i % 4 == 0 else ".jpg"); r["Bild"] = namn; im.convert("RGBA" if namn.endswith("png") else "RGB").save(K + "/glas/bilder/" + namn)


def skriv(rader, namn="glas.csv", extra=()):
    with open(f"{K}/glas/{namn}", "w", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f, delimiter=";"); w.writerow(RUB + list(extra)); [w.writerow([r.get(k, "") for k in RUB + list(extra)]) for r in rader]


# ---------- Fel i filen stoppas, och ingenting ändras ----------
fore = open(K + "/src/glas.js", encoding="utf8").read()
D = [dict(r) for r in GLAS[:7]]
D[0]["Kategori"] = "vinnglas"; D[1]["Volym cl"] = "380"; D[2]["EAN"] = "7300000000009"; D[3]["Pris"] = "åttahundra"; D[4]["Tillverkare"] = "O'Neill, Skottland"; D[5]["Lägsta pris 30 dagar"] = "299"; D[6]["Bild"] = "finns-inte.jpg"; D[5]["Färger"] = "mossig"; D[6]["Diskmaskin"] = "kanske"
skriv(D, "fel.csv"); r = kor("node", "scripts/glas.mjs", "glas/fel.csv"); ut = r.stdout + r.stderr
ok(r.returncode == 1, "en fil med fel ska stoppas")
for t in ('Rad 2, Kategori: förstår inte "vinnglas"', "Rad 3, Volym cl", "Rad 4, EAN", "Rad 5, Pris", "Rad 6, Tillverkare", "Rad 7, Lägsta pris 30 dagar", "Rad 7, Färger", "Rad 8, Bild: hittar inte glas/bilder/finns-inte.jpg", "Rad 8, Diskmaskin"):
    ok(t in ut, f"importen ska säga: {t}\n{ut[-900:]}")
ok(open(K + "/src/glas.js", encoding="utf8").read() == fore, "en fil med fel får inte ändra sortimentet")
ok("saknas: " in kor("node", "scripts/glas.mjs", "butik.json").stderr, "en fil utan rätt rubriker ska få ett besked")

# ---------- Riktig fil ----------
GLAS[0]["Inköpspris"] = "612"; skriv(GLAS, extra=["Inköpspris"])
r = kor("node", "scripts/glas.mjs", "--prova"); ok(r.returncode == 0 and "14 glas är redo" in r.stdout and open(K + "/src/glas.js", encoding="utf8").read() == fore, "--prova ska bara kontrollera: " + r.stdout[-300:] + r.stderr[-600:])
ok("Inköpspris" in r.stdout, "okända kolumner ska nämnas")
r = kor("node", "scripts/glas.mjs"); ok(r.returncode == 0, "importen: " + r.stderr[-800:])
js = open(K + "/src/glas.js", encoding="utf8").read(); ok('colors:["#3f6f8c","#b9853a"],cnames:["havsblå","bärnsten"]' in js, "färgernas namn ska följa med"); ok("612" not in js, "inköpspriset får aldrig hamna på sajten")
IDS = re.findall(r'\{id:"([a-z]+)"', js); ok(len(IDS) == 14 and len(set(IDS)) == 14, f"14 glas med egna id, gav {IDS}")
r = kor("node", "scripts/glas.mjs"); ok(re.findall(r'\{id:"([a-z]+)"', open(K + "/src/glas.js", encoding="utf8").read()) == IDS, "id:n ska vara desamma när filen läses in igen")
IMGS = re.findall(r'img:"([a-z0-9-]+)"', open(K + "/src/glas.js", encoding="utf8").read()); im = Image.open(f"{K}/docs/assets/p-{IMGS[0]}-1200.webp"); hor = im.getpixel((5, 5)); ok(im.size == (1200, 1500) and 200 < hor[0] < 250 and hor[0] > hor[2] + 8, f"vit botten ska bli varm elfenben, gav {hor}")

# En utbytt bild får ett nytt namn, annars visar den som har varit här förut den gamla. Samma bild behåller sitt
bf = K + "/glas/bilder/" + GLAS[2]["Bild"]; forr = open(bf, "rb").read(); Image.new("RGB", (1500, 1500), (240, 240, 240)).save(bf); r = kor("node", "scripts/glas.mjs"); nya = re.findall(r'img:"([a-z0-9-]+)"', open(K + "/src/glas.js", encoding="utf8").read())
ok([a == b for a, b in zip(IMGS, nya)] == [i != 2 for i in range(14)] and "1 bilder gjorda" in r.stdout and os.path.exists(f"{K}/docs/assets/p-{nya[2]}-640.webp") and not os.path.exists(f"{K}/docs/assets/p-{IMGS[2]}-640.webp"), f"en utbytt bild ska få ett nytt namn: {IMGS[2]} {nya[2]} {r.stdout[-300:]}")
open(bf, "wb").write(forr); kor("node", "scripts/glas.mjs"); ok(re.findall(r'img:"([a-z0-9-]+)"', open(K + "/src/glas.js", encoding="utf8").read()) == IMGS, "samma bild ska få samma namn")
os.rename(bf, bf + ".bort"); r = kor("node", "scripts/glas.mjs"); ok(r.returncode == 0 and re.findall(r'img:"([a-z0-9-]+)"', open(K + "/src/glas.js", encoding="utf8").read()) == IMGS, "originalet behövs inte när bilden redan är gjord: " + r.stderr[-300:]); os.rename(bf + ".bort", bf)

# Samma glas direkt ur en Excelfil (.xlsx), som leverantörer skickar dem: tal som tal, en rubrik ovanför tabellen, ett extra blad och en tom rad
wb = openpyxl.Workbook(); ws = wb.active; ws.title = "Läs mig"; ws["A1"] = "Prislista 2027"; ws = wb.create_sheet("Artiklar"); ws["A1"] = "Glas till Skålbutiken"; ws.append([]); ws.append(RUB + ["Inköpspris"]); TAL = ("Volym cl", "Höjd cm", "Diameter cm", "Antal i förpackningen", "Pris", "EAN", "Vikt g")
for i, g0 in enumerate(GLAS):
    ws.append([(float(g0[k].replace(" ", "").replace(",", ".")) if k in TAL and g0.get(k) else g0.get(k) or None) for k in RUB] + [612])
    if i == 4: ws.append([])
wb.save(K + "/glas/glas.xlsx"); csvjs = open(K + "/src/glas.js", encoding="utf8").read()
r = kor("node", "scripts/glas.mjs"); ok(r.returncode == 0 and open(K + "/src/glas.js", encoding="utf8").read() == csvjs, "Excelfilen ska ge exakt samma glas som CSV-filen: " + r.stdout[-300:] + r.stderr[-500:])
ws["F7"] = "vinnglas"; wb.save(K + "/glas/fel.xlsx"); r = kor("node", "scripts/glas.mjs", "glas/fel.xlsx"); ok(r.returncode == 1 and 'Rad 7, Kategori: förstår inte "vinnglas"' in r.stderr, "felet ska ha Excels radnummer: " + r.stderr[-300:])
open(K + "/glas/gammal.xls", "wb").write(bytes.fromhex("d0cf11e0a1b11ae1") + bytes(600)); r = kor("node", "scripts/glas.mjs", "glas/gammal.xls"); ok(r.returncode == 1 and "spara som Excel-arbetsbok" in r.stderr, "gamla xls ska få ett besked: " + r.stderr[-300:])
r = kor("node", "scripts/glas.mjs", "--mall"); m = openpyxl.load_workbook(K + "/glas/mall.xlsx"); ok(r.returncode == 0 and m.sheetnames == ["Glas", "Exempel"] and [c.value for c in m["Glas"][1]] == RUB and len(m["Glas"].data_validations.dataValidation) == 8, "mallen ska ha alla kolumner och listor att välja ur")
E0 = m["Exempel"]; ok(E0.max_row == 3, "två exempel"); shutil.copy(K + "/glas/mall.xlsx", K + "/glas/tom.xlsx"); r = kor("node", "scripts/glas.mjs", "glas/tom.xlsx"); ok(r.returncode == 1 and "Filen har inga glas" in r.stderr, "en tom mall ska få ett besked, och exemplen får inte läsas in: " + r.stderr[-300:])
for f in ("glas.xlsx", "fel.xlsx", "tom.xlsx", "mall.xlsx", "gammal.xls"): os.remove(f"{K}/glas/{f}")
ok(open(K + "/src/glas.js", encoding="utf8").read() == csvjs, "sortimentet ska vara orört")

# ---------- Butiken går inte att öppna med exempel kvar ----------
bj = json.load(open(K + "/butik.json", encoding="utf8")); bj["lanserad"] = True; json.dump(bj, open(K + "/butik.json", "w", encoding="utf8"))
r = kor("node", "scripts/build.mjs"); ok(r.returncode == 1 and "Organisationsnumret är ett exempel" in r.stderr and "Ångerfunktionen når er inte" in r.stderr, "bygget ska stoppa en lansering med exempel kvar: " + r.stderr[-300:])
ok("Sajten ligger på GitHub Pages" in r.stderr, "bygget ska säga att butiken inte får ligga på GitHub Pages")
bj.update(adress="https://skalbutiken.test/", webbhotell="Cloudflare Pages", ta_emot_anger="https://tjanst.test/anger", ta_emot_nyhetsbrev="https://tjanst.test/brev", shopify={"domain": "test.myshopify.com", "token": "", "version": "2026-10"}, betalsatt=["Kort", "Swish", "Apple Pay"])
bj["foretag"] = {"namn": "Skålbutiken Sverige AB", "orgnr": "556677-8899", "moms": "SE556677889901", "gata": "Glasvägen 12", "ort": "361 30 Emmaboda", "epost": "kund@skalbutiken.test", "telefon": "0471-123 45", "oppettider": "Vardagar 10 till 16"}
# Allt annat klart, men glasen är fortfarande exempelglasen
ok("Glas utan märke (14)" in kor("node", "scripts/build.mjs", GLAS=os.path.join(ROT, "tests/exempel/glas.js")).stderr, "bygget ska stoppa en lansering med exempelglasen kvar")
bj["loften"] = {"krossgaranti": KROSS, "oppetKopDagar": 30 if KROSS else 0, "returavgift": 79, "returFriFran": 1500 if KROSS else 0}
if KROSS: bj["google_tag_manager"] = "GTM-PROV12"  # och en butik som mäter besöken
json.dump(bj, open(K + "/butik.json", "w", encoding="utf8"), ensure_ascii=False)
# EU:s meddelande om reklamationsrätten: finns filerna visas de av sig själva (här en låtsasbild)
ok("eu-rek" not in open(K + "/docs/villkor/index.html", encoding="utf8").read(), "utan EU:s fil ska ingen tom ruta visas")
ok("EU:s meddelande" in kor("node", "scripts/lansering.mjs").stdout, "npm run lansering ska säga att EU:s meddelande saknas")
os.makedirs(K + "/docs/assets/eu", exist_ok=True)
for s in ("sv", "en"): open(K + f"/docs/assets/eu/reklamation-{s}.svg", "w").write("<svg xmlns='http://www.w3.org/2000/svg' width='210' height='297'><rect width='210' height='297' fill='#039'/></svg>")
r = kor("node", "scripts/build.mjs"); ok(r.returncode == 0, "bygget av den öppna butiken: " + r.stderr[-900:])
if r.returncode: sys.exit(1)

DOCS = K + "/docs/"
for f in ["index.html", "villkor/index.html", "om/index.html", "llms.txt", "sitemap.xml", "handla/index.html", f"glas/{IDS[0]}/index.html", "assets/site.js"]:
    t = open(DOCS + f, encoding="utf8").read(); ok("{{" not in re.sub(r"\$\{\{", "", t) or f.endswith(".js"), f"{f}: ofyllda uppgifter"); ok("github.io" not in t, f"{f}: gammal adress"); ok("skalochco" not in t and "559000" not in t and "Exempelgatan" not in t, f"{f}: exempeluppgifter")
    ok(not re.search(r"\[\[(v|kross|oppet|retur|returfri|brev|shop|stat|eu):", t), f"{f}: en växel blev kvar")
h = open(DOCS + f"glas/{IDS[0]}/index.html", encoding="utf8").read(); ok('"gtin":"' + ean(1) + '"' in h and '"name":"Glashütte Nord"' in h and '"countryOfOrigin":"Tyskland"' in h, "strukturerad data ska ha EAN, märke och land")
c = list(csv.DictReader(open(K + "/shopify/produkter.csv", encoding="utf8"))); f0 = next(x for x in c if x["Handle"] == IDS[0])
ok(f0["Vendor"] == "Glashütte Nord" and f0["Variant Barcode"] == ean(1) and f0["Variant SKU"] == "GN-1101" and f0["Variant Grams"] == "990" and "xempel" not in f0["Body (HTML)"] + f0["Tags"], f"Shopifys fil: {f0['Vendor']} {f0['Variant Barcode']} {f0['Variant SKU']} {f0['Variant Grams']} {f0['Tags']}")

# ---------- Sajten ----------
# Samma säkerhetsregler som på webbhotellet, byggda för den öppna butiken
import atexit, socket, time, urllib.request
with socket.socket() as so: so.bind(("127.0.0.1", 0)); PORT = so.getsockname()[1]
srv = subprocess.Popen([sys.executable, K + "/scripts/server.py", str(PORT), DOCS, "--strikt"], stdout=subprocess.DEVNULL); atexit.register(srv.kill)
REG = open(DOCS + "_headers", encoding="utf8").read(); HTA = open(DOCS + ".htaccess", encoding="utf8").read()
ok("connect-src" in REG and all(x in REG for x in ("https://test.myshopify.com", "https://tjanst.test")) and ("googletagmanager" in REG) == KROSS, "reglerna ska släppa in Shopify, mottagaren och bara den statistik som är påslagen")
ok("^skalbutiken\\.test$" not in HTA and "https://skalbutiken.test%{REQUEST_URI}" in HTA and "ErrorDocument 404 /404.html" in HTA, "en enda adress, alltid https")
for _ in range(40):
    try: urllib.request.urlopen(f"http://127.0.0.1:{PORT}/"); break
    except OSError: time.sleep(.1)
B = f"http://localhost:{PORT}/"
PRIS = {i: float(m) for i, m in re.findall(r'\{id:"([a-z]+)".*?price:(\d+)', js)}
skickat = []


def api(route):
    q = json.loads(route.request.post_data)
    if "cartCreate" in q["query"]:
        L = q["variables"]["input"]["lines"]; skickat.append(("kassa", L))
        d = {"cartCreate": {"cart": {"id": "gid://shopify/Cart/a", "checkoutUrl": "https://test.myshopify.com/cart/c/a", "lines": {"nodes": [{"quantity": l["quantity"], "merchandise": {"id": l["merchandiseId"]}} for l in L]}}, "userErrors": []}}
    elif "cart(id:" in q["query"]: d = {"cart": {"id": "x"}}
    else:
        d = {"products": {"pageInfo": {"hasNextPage": False, "endCursor": None}, "nodes": [{"handle": i, "availableForSale": i != IDS[9], "variants": {"nodes": [{"id": "v/" + i, "availableForSale": i != IDS[9], "price": {"amount": str(p), "currencyCode": "SEK"}, "compareAtPrice": {"amount": "1199"} if i == IDS[2] else None}]}} for i, p in {**PRIS, "presentinslagning": 49}.items()]}}
    route.fulfill(status=200, content_type="application/json", body=json.dumps({"data": d}))


def ta(route):
    skickat.append((route.request.url.rsplit("/", 1)[1], json.loads(route.request.post_data))); route.fulfill(status=200, headers={"access-control-allow-origin": "*"}, body='{"ok": true, "nr": "A-0001", "mejl": true}')


DOLT = re.compile(r"visningsversion|demo version|(?<!till )(?<!Till )\bexempel(?!vis)|(?<!for )(?<!For )\bexample\b|\{\{|\[\[|undefined|\bNaN\b|\bnull\b", re.I)
SIDOR = sorted({os.path.relpath(d, DOCS) + "/" for d, _, F in os.walk(DOCS) if "index.html" in F and "assets" not in d} - {"./"}) + [""]
SIDOR = [s for s in SIDOR if s != "provladan/"]
fa = lambda pre, n: [s for s in SIDOR if s.startswith(pre) and s != pre][n:]
SIDOR = [s for s in SIDOR if s not in fa("drinkar/", 4) and s not in fa("journal/", 5)]


def ny(b, lang="sv", samtycke=True, **o):
    c = b.new_context(viewport=o.pop("viewport", {"width": 1366, "height": 800}), reduced_motion="reduce", service_workers="block", **o)
    c.route("https://test.myshopify.com/api/**", api); c.route("https://tjanst.test/**", ta)
    c.route("https://test.myshopify.com/cart/**", lambda r: r.fulfill(status=200, content_type="text/html", body="<title>Shopify kassa</title>"))
    c.route(re.compile(r"https://(www\.gstatic|.*firebase|.*google).*"), lambda r: r.abort())
    c.add_init_script(f"try{{localStorage.setItem('skal-lang','{lang}');sessionStorage.setItem('skal-splash','1');{"localStorage.getItem('skal-consent')||localStorage.setItem('skal-consent','no')" if KROSS and samtycke else ""}}}catch(e){{}}")
    pg = c.new_page(); pg.fel = []; pg.set_default_timeout(9000); pg.on("pageerror", lambda e: pg.fel.append(str(e)[:200])); return c, pg


def rensa(pg):
    return pg.evaluate("""()=>{const L=[];const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const e=n.parentElement;if(!n.data.trim()||e.closest('script,style,noscript,[hidden],template'))continue;L.push(n.data.trim())}
      document.querySelectorAll('[title],[aria-label],[placeholder],[alt]').forEach(e=>{if(!e.closest('[hidden]'))['title','aria-label','placeholder','alt'].forEach(a=>e.getAttribute(a)&&L.push(e.getAttribute(a)))});return L}""")


FRAGOR = """Är det här en riktig butik?|Är sajten säker?|Vad kostar frakten?|Hur ångrar jag ett köp?|Mitt glas gick sönder|Paketet kom trasigt|Är glasen blyfria?|Vad väger glasen?|Hur mycket väger Pilsnerglas?|Var tillverkas glasen?|Har ni svenska glas?|När är ni öppna?|Kan jag prata med en människa?
Vad är nytt?|Har ni rea?|Finns glasen i lager?|Hur kan jag betala?|Skickar ni till Norge?|Kan jag få namn på glaset?|Var är mitt paket?|Hur hög är Småland Highball?|Skillnad mellan Classic Whisky och Classic Tumbler|Fyra vinglas under 1000 kr|Vilka är ni?|Vilka märken har ni?|Har ni Riedel?|Har ni Terma?|Sparar ni mina uppgifter?|Får jag kvitto?|Kan jag byta glas?|Påminner ni om födelsedagar?|Hur är glasen packade?|Ett glas till allt|Vilket glas är högst?|Kan jag köpa ett enda glas?|Vad är krossgarantin?|Hur länge har jag öppet köp?|Vad kostar returen?|Är glasen riktiga?|Hinner det fram till fredag?""".replace("\n", "|").split("|")


def spara(pg, namn):
    if FOTO: pg.screenshot(path=os.path.join(FOTO, namn + ".png"))


def start(p):
    return p.chromium.launch(executable_path=os.environ.get("CHROME") or None)


def sidor(lang):
    with sync_playwright() as p:
        b = start(p)
        c, pg = ny(b, lang)
        for s in SIDOR:
            pg.goto(B + s, wait_until="load"); pg.wait_for_timeout(420 if s.count("/") < 2 or s.startswith("glas") else 160)
            for t in rensa(pg):
                if DOLT.search(t) and "@ex" not in t and not re.search("prova ett exempel|try an example", t): ok(False, f"{lang} {s or 'start'}: {t[:150]}")
            if s.startswith("glas/") and s[5:-1] in IDS: ok("glashuette-nord.test" in pg.inner_text("#modal .spectable"), f"{lang} {s}: tillverkaren ska stå på sidan")
        miss = pg.evaluate("window.__i18nMiss?[...window.__i18nMiss]:[]") if lang == "en" else []
        miss = [m for m in miss if re.search(r"[a-zåäöé]{2,}", m) and not re.search(r"Glashütte|kraftigt rött vin luft|^(?:Bruket Åfors|French|Terma|Journal$|Filter$)", m)]
        ok(not miss, f"en: texter utan engelska: {miss}")
        ok(not pg.fel, f"{lang}: fel i webbläsaren {pg.fel[:3]}")
        c.close()
        b.close()


def kund():
    with sync_playwright() as p:
        b = start(p)
        c, pg = ny(b)
        pg.goto(B + "villkor/", wait_until="load"); t = pg.inner_text(".legal-body")
        for x in ("Skålbutiken Sverige AB", "556677-8899", "Glasvägen 12, 361 30 Emmaboda", "kund@skalbutiken.test", "0471-123 45", "SE556677889901", "Kort, Swish och Apple Pay", "Shopifys kassa"): ok(x in t, "villkoren ska ha " + x)
        ok(("30 dagars öppet köp" in t) == KROSS and ("rossgaranti" in t) == KROSS, "villkoren ska bara lova det som står i butik.json")
        ok("Returen kostar 0 kr när ordern var över 1 500 kr, annars 79 kr." in t.replace("\u00a0", " ") if KROSS else "Returen kostar 79 kr." in t.replace("\u00a0", " "), "returpriset i villkoren")
        ok(pg.locator("#l-reklamation .eu-rek img.eu-sv").evaluate("i=>{i.scrollIntoView();return i.decode().then(()=>i.naturalWidth)}") == 210, "EU:s meddelande i villkoren")
        pg.goto(B + f"glas/{IDS[0]}/", wait_until="load"); pg.wait_for_selector(".pdp:not(.ny) .eu-rek"); pg.click(".pdp .eu-rek summary"); [pg.wait_for_timeout(50) for _ in range(160) if pg.evaluate("document.querySelector('.pdp .eu-rek .eu-sv').naturalWidth") != 210]; ok(pg.locator(".pdp .eu-rek a:visible").count() == 1 and pg.locator(".pdp .eu-rek .eu-en:visible").count() == 0, "EU:s meddelande på produktsidan, bara på svenska"); spara(pg, "eu")
        pg.goto(B + "om/", wait_until="load"); ok(pg.locator('a[href="mailto:kund@skalbutiken.test"]').count() >= 1 and pg.locator('a[href="tel:047112345"]').count() >= 1, "mejl och telefon ska vara länkar"); spara(pg, "om")
        pg.goto(B, wait_until="load"); t = pg.inner_text(".trust"); ok(("rossgaranti" in t) == KROSS and "14 dagars ångerrätt" in t or KROSS, "löftena på startsidan: " + t.replace("\n", " "))
        pg.goto(B + "varumarken/", wait_until="load"); t = pg.inner_text("#brandList"); ok("Glashütte Nord" in t and "O'Neill & Söner" in t and "Baccarat" not in t, "bara märken som säljs: " + t[:200])
        pg.click('#brandList a:has-text("Se glasen (4)") >> nth=0'); pg.wait_for_timeout(500); ok(pg.locator("#products .card").count() == 4 and "/handla/" in pg.url, "Se glasen ska visa märkets fyra glas"); spara(pg, "marke")

        # Produktsidan
        pg.goto(B + f"glas/{IDS[0]}/", wait_until="networkidle"); t = pg.inner_text("#modal").replace("\u00a0", " ")
        for x in ("165 g per glas", "Blyfritt enligt tillverkaren", "Tyskland", ean(1), "GN-1101", "1 194 kr", "Glashütte Nord"): ok(x in t, "produktsidan ska visa " + x)
        ok("Gravyr" not in t, "gravyr finns inte i Shopify och ska inte erbjudas"); spara(pg, "produkt")
        pg.click("#pAdd"); pg.wait_for_timeout(400); pg.click("#checkout"); pg.wait_for_url("https://test.myshopify.com/cart/**"); ok(skickat[-1][0] == "kassa" and skickat[-1][1][0]["merchandiseId"] == "v/" + IDS[0], "köpet ska gå till Shopifys kassa")
        pg.goto(B + f"glas/{IDS[9]}/", wait_until="networkidle"); ok("Slut just nu" in pg.inner_text("#modal") and pg.is_disabled("#pAdd"), "slut i Shopify")
        pg.goto(B + f"glas/{IDS[10]}/", wait_until="networkidle"); t = pg.inner_text("#modal"); ok("En karaff" not in t and "Uppgift saknas" in t, "ett glas som säljs styckvis är ingen karaff")

        # Glassommelieren
        pg.goto(B, wait_until="load"); pg.wait_for_timeout(500); pg.evaluate("document.querySelector('[data-ask],#concBtn,.conc-btn').click()"); pg.wait_for_timeout(500)
        svar = {}
        for q in FRAGOR:
            n = pg.locator("#msgs .msg:not(.me)").count() if pg.locator("#msgs").count() else pg.locator(".msg:not(.me)").count()
            pg.fill(".conc form input, .conc form textarea", q); pg.keyboard.press("Enter"); [pg.wait_for_timeout(50) for _ in range(160) if not pg.evaluate("n=>{const m=document.querySelectorAll('.msg:not(.me)');return m.length>n&&!m[m.length-1].querySelector('.spin')}", n)]
            t = pg.locator(".msg:not(.me)").last.inner_text().replace("\u00a0", " "); svar[q] = t
            if DOLT.search(t): ok(False, f"svaret på {q!r}: {t[:200]}")
        if os.environ.get("VISA"): [print("?", q, "\n ", t.replace("\n", " ")[:420]) for q, t in svar.items()]
        for q, x in (("Vad väger glasen?", "enligt tillverkaren"), ("Hur mycket väger Pilsnerglas?", "inte verifierad"), ("Har ni svenska glas?", "Småland"), ("Var tillverkas glasen?", "Tyskland"), ("Är glasen blyfria?", "blyfria"), ("Hur kan jag betala?", "Swish"), ("Skickar ni till Norge?", "Sverige"), ("Är sajten säker?", "Shopify"), ("Är glasen riktiga?", "Ja"), ("Vilka märken har ni?", "Terma"), ("Har ni Terma?", "Dubbelväggat"), ("Vad kostar returen?", "79 kr"), ("Hur är glasen packade?", "reklamera"), ("Vad är krossgarantin?", "reklamera" if not KROSS else "kärvorna"), ("Hur länge har jag öppet köp?", "14 dagar")): ok(x in svar[q], f"{q} ska svara med {x!r}, gav {svar[q][:200]!r}")

        # Ångern och nyhetsbrevet
        pg.goto(B + "villkor/", wait_until="load"); pg.wait_for_timeout(400); pg.click(".anger-box [data-anger]"); pg.fill("#aName", "Maja Ek"); pg.fill("#aOrderTxt", "#1042"); pg.fill("#aMail", "maja@test.se"); pg.click("#angerForm button"); pg.click("#aYes"); pg.wait_for_timeout(500)
        ok(skickat[-1][0] == "anger" and skickat[-1][1]["order"] == "#1042" and "mottagen" in pg.inner_text("#mbody"), "ångern ska skickas till tjänsten"); pg.keyboard.press("Escape"); pg.wait_for_timeout(300)
        pg.fill("#footMail", "maja@test.se"); pg.click(".foot-news button"); pg.wait_for_timeout(400); ok(skickat[-1] == ("brev", {"typ": "brev", "epost": "maja@test.se", "sprak": "sv"}) and "bekräfta" in pg.inner_text("#toast"), "nyhetsbrevet ska skickas till tjänsten")
        ok(not pg.fel, f"fel i webbläsaren: {pg.fel[:3]}"); c.close()
        b.close()


def statistik():
    """Med Google Tag Manager: rutan frågar först, inget mäts utan ja, och ett fel i webbläsaren räknas utan kunddata"""
    if not KROSS: return
    with sync_playwright() as p:
        b = start(p)
        for svar in ("nej", "ja"):
            c, pg = ny(b, samtycke=False); gtm = []; pg.on("request", lambda r: "googletagmanager" in r.url and gtm.append(r.url))
            pg.goto(B + "handla/", wait_until="load"); pg.wait_for_selector("#consent:not([hidden])"); pg.fill("#newsMail", "hemlig@kund.test") if pg.locator("#newsMail").count() else None
            pg.evaluate("setTimeout(()=>{throw new Error('prov ett')},0)"); pg.wait_for_timeout(150)
            ok(not gtm and not pg.evaluate("(window.dataLayer||[]).length"), "inget får mätas innan kunden har svarat")
            pg.click("#consent .btn:has-text('Tillåt statistik')" if svar == "ja" else "#consent .btn:has-text('Bara nödvändiga')"); pg.wait_for_timeout(200)
            pg.goto(B + f"glas/{IDS[0]}/", wait_until="load"); pg.evaluate("setTimeout(()=>{throw new Error('prov två')},0)"); pg.wait_for_timeout(250)
            L = pg.evaluate("(window.dataLayer||[]).map(x=>x.event||(x[0]?[...x].slice(0,3):x))"); D = pg.evaluate("JSON.stringify(window.dataLayer||[])")
            if svar == "nej": ok(not gtm and not L, f"efter nej får inget mätas: {gtm} {L}")
            else: ok(len(gtm) >= 1 and "GTM-PROV12" in gtm[0] and "view_item" in L and "exception" in L and "prov två" in D and "hemlig@" not in D and '"ad_storage":"denied"' in D, f"efter ja: {gtm} {L}")
            ok(pg.locator("#consent:visible").count() == 0, "rutan ska inte komma tillbaka")
        pg.goto(B + "villkor/", wait_until="load"); ok("Google Analytics" in pg.inner_text("#l-cookies") and pg.locator("#l-cookies [data-consent-open]:visible").count() == 1, "villkoren ska beskriva statistiken"); b.close()


def mobil():
    with sync_playwright() as p:
        b = start(p)
        # Verktygen med det riktiga sortimentet, på mobil
        c, pg = ny(b, viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
        for s in ("glasguiden/", "dukning/", "set/", "present/", "upptack/", "drinkar/negroni/", "handla/"):
            pg.goto(B + s, wait_until="load"); pg.wait_for_timeout(600); ok(pg.evaluate("document.documentElement.scrollWidth<=innerWidth+1"), f"mobil {s}: sidan är bredare än skärmen"); spara(pg, "mobil-" + s.replace("/", "-"))
        ok(not pg.fel, f"mobil: fel i webbläsaren {pg.fel[:3]}"); b.close()


# Fyra kunder samtidigt, så att testet blir klart på en minut
def kor_del(f, *a):
    try: f(*a)
    except Exception as e: ok(False, f"{f.__name__} {a}: {str(e)[:300]}")


T = [threading.Thread(target=kor_del, args=x) for x in ((sidor, "sv"), (sidor, "en"), (kund,), (mobil,), (statistik,))]
[t.start() for t in T]; [t.join() for t in T]
srv.kill()
# ---------- Riktig AI påslagen (radgivare/): villkoren, chatten, säkerhetsreglerna och faktafilen ändras av sig själva ----------
bj["radgivare"] = "https://ai.skalbutiken.test/"; json.dump(bj, open(K + "/butik.json", "w", encoding="utf8"), ensure_ascii=False)
r = kor("node", "scripts/build.mjs"); ok(r.returncode == 0, "bygget med AI: " + r.stderr[-300:])
las = lambda f: open(K + "/docs/" + f, encoding="utf8").read()
ok("connect-src" in las("_headers") and "https://ai.skalbutiken.test" in las("_headers") and "https://ai.skalbutiken.test" in las(".htaccess"), "säkerhetsreglerna släpper inte fram rådgivaren")
v = las("villkor/index.html"); ok("Claude från Anthropic i USA" in v and "inget skickas vidare" not in v, "villkoren säger inte att AI svarar"); ok("skrivs av AI" in las("index.html"), "chatten säger inte att AI svarar")
sy = json.loads(las("assets/radgivare.json"))["system"]; ok("Butiken är öppen" in sy and not re.search("visningsversion|exempel, inget|Visningsversion", sy) and "blyfritt" in sy and "Glashütte Nord" in sy, "faktafilen till AI:n stämmer inte med den öppna butiken: " + str(re.findall(".{60}isningsversion.{30}", sy)[:3]))
print("KLART" if not fel else f"{len(fel)} FEL"); sys.exit(bool(fel))
