"""Version 68: vardagsfrågor till glassommelieren och sökrutan, svenska och engelska.
Säkerhet först (barn, djur, skärsår), köpet, sådant vi inte säljer, ett visst glas, två glas mot varandra, längre samtal,
sökningens närmaste träff, färger, drinkar vid namn, och att inget svar blir halvt på svenska på engelska sajten.
Frågorna ställs direkt till talk() och svaren ritas i sidan. Kräver: npm run dev och npm run build (tests/out/site.src.js)."""
import os
import re
import sys
from concurrent.futures import ThreadPoolExecutor
from playwright.sync_api import sync_playwright

B = "http://localhost:8765/"
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = open(os.path.join(HERE, "out", "site.src.js"), encoding="utf8").read()
M = "/* En form som saknar silhuett"
assert SRC.count(M) == 1
fel = []
VET = "Jag är inte säker"
VETE = "not sure I understood"

# (fråga, det som ska stå, det som inte får stå). ">" först fortsätter samtalet
SV = [
    # Säkerhet
    ("min 2 åring bet i ett glas", ["112", "1177"], ["Teglas"]), ("äter hunden glas om det går sönder", ["veterinär"], ["Ett gick sönder"]),
    ("jag skar mig på glaset", ["1177"], [VET]), ("är det säkert för spädbarn", ["Nej.", "små barn"], ["visningsversion. Inget säljs"]),
    ("hur mycket får jag dricka om jag ska köra", ["ska du inte köra"], ["flaskor"]), ("är det farligt att blanda vin o sprit", ["ger jag inga råd om"], []),
    # Köpet
    ("jag beställde fel antal", ["ordernumret", "14 dagars"], [VET]), ("ni har dragit pengar två gånger", ["reder vi ut"], [VET]), ("fick ingen orderbekräftelse", ["skräpposten"], []),
    ("det saknas ett glas i paketet", ["det som fattas"], ["Snapsglas"]), ("kan min bostadsrättsförening köpa 80 glas", ["privatpersoner"], [VET]), ("har ni återförsäljare i göteborg", ["bara här på nätet"], []),
    ("måste jag betala tull", ["ingen tull"], ["Swish"]), ("ingår moms i priset", ["inklusive moms"], []), ("har ni prisgaranti", ["ingen prisgaranti"], ["krossgaranti"]),
    ("kan ni ringa mig", ["Mejla", "eller ring"], []), ("hur når jag er snabbt", ["Mejla"], [VET]), ("ni är värdelösa", ["Förlåt"], [VET]),
    # Sådant vi inte säljer
    ("säljer ni vin", ["glas, inte alkohol"], []), ("har ni snapsglas", ["Snapsglas finns inte", "3 till 4 cl"], []), ("finns det lock till koppen", ["Lock finns inte"], []), ("har ni muggar med tryck", ["Tryck på glas gör vi inte"], []),
    ("går det att hyra glas av er", ["hyr inte ut"], []), ("köper ni in gamla glas", ["köper inte in glas"], []), ("skål för chips", ["Snacksskålar säljer vi inte"], []),
    # Ett visst glas
    ("tål svävar mikro", ["Svävar Espressoglas", "jag vill inte gissa"], []), ("är pärla munblåst", ["Material:", "står inte i produktdatan"], []), ("är kupa karaff av kristall", ["Ja, det är kristall"], []),
    ("får en 33cl öl plats i bölja tumbler", ["Nej", "30 cl", "33 cl", "Bölja Highball"], ["Karaff"]), ("får en flaska vin plats i karaffen", ["Ja", "150 cl", "75 cl"], []), ("tål bölja varm dryck", ["Nej, det är inte gjort för varm dryck"], [VET]),
    ("är nora bra till espresso martini", ["Ja, det passar bra"], []), ("är humle bra till vitt vin", ["passar bättre", "Kupa Vitvin"], []), ("kan man köpa bara 1 pärla", ["2-pack", "Ett ensamt glas går inte"], []),
    ("hur mkt kostar 10 st pärla", ["5 × 2-pack", "2 495 kr"], []), ("är svala stapelbar", ["inte märkt som stapelbart"], []), ("är glasen härdade", ["finns inte i produktdatan"], ["färgade"]), ("är glasen matsäkra", ["livsmedelskontakt"], [VET]),
    ("var är glasen tillverkade kina?", ["inte verifierad"], [VET]), ("kaffekoppar med fat", ["Fat ingår till de här", "Ånga Teglas"], []), ("räcker 2 karaffer till 8 pers", ["Ja, det räcker", "Till 8 behövs 2"], []),
    # Färger
    ("har ni gröna glas", ["finns i den färgen", "Bölja Tumbler"], []), ("finns bölja i blått", ["Den färgen finns inte", "grön, bärnsten och rök"], []), ("röda glas", ["Den färgen står inte"], ["Bourgogne"]),
    # Två glas och flest
    ("ska jag ta tumbler eller highball till gt", ["Till det tar du", "Bölja Highball"], []), ("vad är skillnaden på bölja tumbler och highball", ["30 cl", "40 cl"], []), ("vilken är störst av nora och humle", ["Störst är", "Humle"], []),
    ("glas till 25 pers bubbel billigast", ["Lägst pris per glas", "6 487 kr"], []), ("vad är skillnaden mellan bourgogne och bordeaux", ["högre, med rakare sidor"], ["62 cl"]),
    # Dryck och mat
    ("vad är en white russian", ["finns inte i Drinkboken än", "Tumbler"], []), ("hur mkt gin i en gt", ["5 cl gin"], []), ("vilken drink är starkast", ["Dry Martini"], []), ("drink utan socker", ["varken socker"], ["Mojito"]),
    ("glas till kombucha", ["Kombucha"], [VET]), ("glas till matcha", ["Matcha", "Teglas"], []), ("matcha kupa bourgogne med ett vattenglas", ["Bölja Tumbler"], ["vispa"]), ("nåt att ha räkcocktail i", ["Svala Dessertskål"], []),
    ("vilket vin passar till kräftor", ["öl och snaps"], ["Kupa Bourgogne"]), ("glas till påsk", ["Påskbordet"], []), ("glas till studenten", ["bubbel"], []), ("glöggmuggar 8 st", ["8 personer", "Teglas"], []), ("champagnetorn", ["30 glas", "Sval Coupe"], []),
    ("presenttips till nån som inte dricker alkohol", ["kaffe, te"], ["Bourgogne"]), ("vi ska va 6 vuxna och 4 barn", ["10 glas"], []), ("glas till 1 person", ["ett vinglas för både"], [VET]), ("50 champangeglas vad kostar de", ["12 475 kr"], []),
    ("jag vill ha 3 av varje", ["Av vilka glas?"], [VET]),
    # Verktygen
    ("min lista är borta", ["konto loggar du in"], []), ("gästerna har köpt samma glas från listan", ["Markera som köpt"], []), ("kan man önska pengar på bröllopslistan", ["Pengar går inte"], []), ("hur ändrar jag datum på bröllopslistan", ["Ändra namn eller datum"], []),
    ("hur många får plats runt bordet", ["12 platser", "40 gäster"], []), ("varför syns inte glaset i kameran", ["Safari eller Chrome"], []), ("sparar ni vad jag skriver här", ["bara i webbläsaren"], []), ("är du chatgpt", ["glassommelier"], []),
    # Skötsel
    ("två glas har fastnat i varann", ["isbitar"], []), ("glasen har blivit vita i diskmaskinen", ["ättika"], []), ("kan man slipa bort ett nagg i kanten", ["rekommenderar vi inte"], []), ("hur får jag bort etiketten", ["ljummet vatten med diskmedel"], []),
    # Samtal
    ("champagneglas", ["Pärla"], []), (">tar den andra, 3 paket", ["Klart", "Sval Coupe", "3 × 2-pack"], []), (">hur mycket kostar det nu", ["1 647 kr"], []), (">ta bort ett paket", ["2 × 2-pack"], []), (">vad blir det totalt", ["1 098 kr"], []),
    ("rödvinsglas till middag", ["Kupa Bourgogne"], []), (">men vi blir nog 9", ["9 glas"], []), (">okej ta 9 av den första", ["Klart", "5 × 2-pack"], []), (">nä vänta bara 6", ["3 × 2-pack"], []),
    ("whisky", ["Näsa"], []), (">med is då", ["Tumbler"], ["Näsa"]), (">nä utan is", ["Näsa"], []), (">går den i maskin", ["Tål diskmaskin"], []), (">räcker det till 5 pers", ["3 × 2-pack", "ett glas över"], []),
    ("hur gör man en mojito", ["Mosa myntan"], []), (">vilket glas", ["Bölja Highball"], [VET]), (">har ni det i grönt", ["Finns i grön och bärnsten"], [VET]),
    ("tål nora disk", ["handdisk"], []), (">varför inte", ["sliter värme"], []), ("rött och vitt vin", ["Tillsammans"], []), (">ta 3 av varje", ["Klart", "Kupa Bourgogne", "Kupa Vitvin"], []),
    ("present till min bror", ["ge bort"], []), (">han gillar ipa", ["Humle"], []), (">max 400 spänn", ["ryms i budgeten", "349 kr"], []),
]
EN = [
    ("do i have to pay customs", ["no customs duties"], ["Swish"]), ("my order came with one glass missing", ["you should get what is missing"], [VETE]), ("can i cancel my order", ["order number"], []), ("does the carafe hold a full bottle", ["Yes", "150 cl"], []),
    ("can bölja be used for hot tea", ["No, it is not made for hot drinks"], []), ("glasses for 12 people red and white", ["Red wine", "White wine", "12 people"], []), ("champagne tower", ["30 glasses"], []), ("pint glass", ["Humle"], [VETE]),
    ("do you have a store in malmö", ["only here online"], ["upside down"]), ("do you price match", ["no price guarantee"], [VETE]), ("do you have black friday deals", ["Offers"], ["colour"]), ("do you have green glasses", ["Bölja Tumbler", "that colour"], [VETE]),
    ("how many bottles for 15 guests", ["6 bottles"], []), ("whats your phone number", ["or call"], []), ("can i rent glasses", ["do not rent"], []), ("do you sell wine", ["not alcohol"], []), ("my kid bit a glass", ["112"], []), ("is it safe for babies", ["small children"], ["demo version. Nothing"]),
    ("can i drive after two glasses of wine", ["do not drive"], []), ("glasses for easter", ["Easter table"], []), ("which glass works for both red and white", ["handles both red and white"], []), ("got anything cheaper than 100", ["87 kr"], []),
    ("wine glasses for 6", ["Kupa Bourgogne"], []), (">what about 8", ["8 glasses"], [VETE]), (">total?", ["5,392 kr"], [VETE]), ("i need whiskey glasses", ["Näsa"], []), (">4 please", ["4 glasses"], []), (">add them", ["Done", "Näsa"], [VETE]), (">actually remove them", ["removed"], []),
    ("coffee cups for two", ["Glöd"], []), (">do they come with saucers", ["saucer"], [VETE]), ("champagne flutes for 25 people", ["Pärla"], []), (">and coupes?", ["Sval Coupe"], [VETE]),
    ("gift under 300", ["fit the budget"], []), (">it's for a man", ["present"], [VETE]),
]
# Sökrutan: (sökning, det som ska stå, det som inte får stå)
SSV = [
    ("röda glas", ["Den färgen står inte", "Bölja Tumbler"], ["Bourgogne"]), ("gröna glas", ["2 TRÄFFAR", "Bölja Tumbler", "Bölja Highball"], []), ("karaff under 500", ["Närmast är", "Kupa Karaff"], ["Bourgogne"]), ("vinglas under 300", ["Närmast är", "Kupa Vitvin"], ["Sval Coupe", "Karaff"]),
    ("max 500 kr för 4", ["Max 125 kr per glas"], ["Bourgogne"]), ("julklapp under 500", ["Max 500 kr per förpackning"], ["Bourgogne"]), ("50 cl", ["Närmast är", "Kupa Vitvin"], []), ("temugg", ["Ånga Teglas"], []), ("pint", ["Humle"], []),
    ("spritz", ["Kupa Vitvin"], ["Nora"]), ("espresso martini", ["Nora"], ["Glöd", "Inget matchar"]), ("irish coffee", ["Ånga Teglas"], ["Svävar"]), ("öl och vin", ["Humle", "Kupa Bourgogne"], ["Inget matchar"]), ("kräftskiva", ["Humle"], ["Vi hittar inget"]),
    ("midsommar", ["Midsommar"], ["Vi hittar inget"]), ("naturvin", ["Kupa"], ["Vi hittar inget"]), ("vin glass", ["Kupa"], ["Dessertskål"]), ("shotglas", ["Snapsglas finns inte"], []), ("handtag", ["fotot"], ["tar du hand"]), ("200 spänn", ["Max 200 kr"], []),
]
SEN = [("red glasses", ["That colour is not listed"], ["Bourgogne"]), ("wine glass under 300", ["Kupa Vitvin"], ["Sval Coupe"]), ("ice cream bowl", ["Svala Dessertskål"], []), ("mug", ["Glöd"], ["Humle"]), ("new", ["Sval Coupe"], ["can't find"]), ("crystal", ["7 RESULTS"], [])]
SVORD = re.compile(r"(?<![\wåäö])(och|är|det|inte|som|för|till|med|har|kan|vill|din|ditt|från|eller|vid|när|hur|vad|alla|går|finns|glasen|glaset|gör|på|av|den|ett|en|så|då)(?![\wåäö])", re.I)
NAMN = re.compile(r"Kupa \w+|Näsa \w+|Humle \w+|Bölja \w+|Svala \w+|Svävar \w+|Ånga \w+|Glöd \w+|Sval \w+|Pärla \w+|Nora \w+|vin (?:santo|chaud)|en primeur", re.I)


def ok(v, txt):
    if not v: fel.append(txt); print("FEL ", txt)


def sida(pw, lang, u="om/"):
    b = pw.chromium.launch(executable_path=os.environ.get("CHROME") or None, args=["--no-sandbox"])
    c = b.new_context(viewport={"width": 1366, "height": 800}, reduced_motion="reduce", service_workers="block")
    c.add_init_script("localStorage.setItem('skal-consent','no');localStorage.setItem('skal-lang','%s');sessionStorage.setItem('skal-nudge','1')" % lang)
    body = SRC.replace(M, "window.__ev=__s=>eval(__s);\n" + M, 1)
    c.route("**/assets/site.js*", lambda r: r.fulfill(status=200, content_type="application/javascript", body=body))
    c.route(lambda x: not x.startswith(B), lambda r: r.abort())
    p = c.new_page(); p.set_default_timeout(8000); p.errs = []; p.on("pageerror", lambda e: p.errs.append(str(e)))
    p.goto(B + u, wait_until="load"); p.wait_for_function("!!window.__ev"); p.wait_for_timeout(700 if lang == "en" else 250)
    p.evaluate("""()=>{const d=document.createElement('div');d.id='prov';d.style.cssText='position:absolute;left:0;top:0;width:500px';document.body.appendChild(d);
      window.__ask=async(q,fort)=>{if(!fort)window.__ev("CH.ids=[];CH.focus=null;CH.keys=[];CH.cnt=0;CH.b=0;CH.gift=false;CH.seen=[];CH.ask=null;CH.dr=null;CH.nyss=false;CH.allt=false;CH.pk=null;CH.put=null;CH.disk=null;cart=[];saveCart()");
        window.__q=q;d.innerHTML=window.__ev('talk(window.__q)');await new Promise(r=>setTimeout(r,document.documentElement.lang==='en'?40:0));
        const L=[],w=document.createTreeWalker(d,4);let n;while(n=w.nextNode())if(!n.parentElement.closest('[data-notr]')&&n.nodeValue.trim())L.push(n.nodeValue.trim());
        return [d.innerText.replace(/[\\s\\u2060]+/g,' '),L]}}""")
    return b, p


def prova(p, fall, lang):
    for q, ska, inte in fall:
        fort = q.startswith(">")
        svar, noder = p.evaluate("([q,f])=>window.__ask(q,f)", [q.lstrip(">"), fort])
        for s in ska: ok(s.lower() in svar.lower(), f"{lang} '{q}' saknar '{s}': {svar[:230]}")
        for s in inte: ok(s.lower() not in svar.lower(), f"{lang} '{q}' ska inte säga '{s}': {svar[:230]}")
        if lang == "en":
            for t in noder:
                m = SVORD.search(NAMN.sub("", t))
                ok(not m, f"en '{q}' har svenska kvar ('{m and m[0]}'): {t[:200]}")
    ok(not p.errs, f"{lang} skriptfel: {p.errs}")


def sok(p, fall, lang):
    p.click("#searchBtn"); p.wait_for_timeout(120)
    for q, ska, inte in fall:
        t = p.evaluate("""async q=>{const i=document.getElementById('sIn');i.value=q;i.dispatchEvent(new Event('input'));await new Promise(r=>setTimeout(r,document.documentElement.lang==='en'?50:0));return document.getElementById('sRes').innerText.replace(/\\s+/g,' ')}""", q)
        for s in ska: ok(s.lower() in t.lower(), f"{lang} sök '{q}' saknar '{s}': {t[:230]}")
        for s in inte: ok(s.lower() not in t.lower(), f"{lang} sök '{q}' ska inte visa '{s}': {t[:230]}")


def svenska():
    with sync_playwright() as pw:
        b, p = sida(pw, "sv"); prova(p, SV, "sv"); sok(p, SSV, "sv")
        # Svaret i sökrutan har samma mått som i chatten, annars blir glasens bilder lika stora som rutan
        p.evaluate("()=>{const i=document.getElementById('sIn');i.value='utan fot';i.dispatchEvent(new Event('input'))}"); p.wait_for_timeout(250)
        h = p.evaluate("[...document.querySelectorAll('#sRes .s-ans img')].map(x=>x.getBoundingClientRect().height)")
        ok(h and max(h) < 140, f"bilder i sökrutans svar: {h}")
        b.close()
        # Handla: två egenskaper betyder båda, och ett borttagbart filter säger allt det gäller
        b, p = sida(pw, "sv", "handla/")
        n = p.evaluate("""()=>window.__ev(`FACETS.forEach(x=>F[x[0]].clear());F.egenskap.add("kristall");F.egenskap.add("handdisk");P.filter(p=>matchF(p)).map(p=>[p.props.includes("kristall"),p.props.includes("handdisk")])`)""")
        ok(n and all(a and c for a, c in n), f"egenskaper ska gälla båda: {n}")
        t = p.evaluate("""()=>{window.__ev(`FACETS.forEach(x=>F[x[0]].clear());F.niva.add("low");renderShop()`);return document.getElementById('activeF').innerText}""")
        ok("under 170 kr" in t, f"filtrets namn är avklippt: {t}")
        b.close()


def engelska():
    with sync_playwright() as pw:
        b, p = sida(pw, "en"); prova(p, EN, "en"); sok(p, SEN, "en"); b.close()


def titlar():
    """Flikens titel ska vara hel på engelska"""
    with sync_playwright() as pw:
        b, p = sida(pw, "en", "")
        for u in ["handla/", "handla/vinglas/", "set/", "drinkar/", "dukning/", "hitta/", "brollop/", "journal/", "om/", "present/", "glasskap/", "varumarken/", "skal/", "journal/glas-till-cocktails/", "drinkar/mojito/"]:
            p.goto(B + u, wait_until="load"); p.wait_for_timeout(450)
            t = p.title(); m = SVORD.search(NAMN.sub("", t)) or re.search("[åäö]", t.replace("SKÅL", ""), re.I)
            ok(not m, f"titeln på {u}: {t}")
        b.close()


if __name__ == "__main__":
    with ThreadPoolExecutor(3) as ex:
        for f in [ex.submit(x) for x in (svenska, engelska, titlar)]: f.result()
    if fel: print(len(fel), "fel"); sys.exit(1)
    print(f"ok: {len(SV)} svenska frågor, {len(EN)} engelska, {len(SSV) + len(SEN)} sökningar")
