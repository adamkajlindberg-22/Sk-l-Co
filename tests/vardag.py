"""Version 49: stavfel, talspråk och vardagsfrågor i sökrutan, hos glassommelieren och i Beskriv middagen, på båda språken."""
import sys
from playwright.sync_api import sync_playwright

B = "http://localhost:8765/"
LAS = "n=>[...document.querySelectorAll('#msgs > *')].slice(n+1).map(e=>e.innerText).join(' ').replace(/\\s+/g,' ')"
VET = "Jag är inte säker"

# (fråga, ord som ska finnas, ord som inte får finnas)
CHAT = {"sv": [
    ("vilket glas till champange?", ["Pärla"], [VET]), ("ja vill ha nåt till wisky", ["Näsa Provglas"], [VET]), ("har ni vinglass?", ["Kupa Bourgogne"], [VET, "Dessert"]),
    ("jag har fått fel glas", ["reklamera"], [VET]), ("kan jag ändra min beställning?", ["ordernumret"], [VET]), ("har ni studentrabatt", ["ingen rabattkod"], []),
    ("är sidan säker?", ["visningsversion"], [VET]), ("kan jag prata med en människa", ["Om oss"], [VET]), ("finns det klimatkompenserad frakt", ["inga verifierade"], ["39 kr"]),
    ("hur vet jag att glasen kommer hela?", ["reklamera"], [VET]), ("finns det glas utan fot", ["Bölja Tumbler"], ["Kupa"]), ("är glasen handgjorda?", ["munblåsta", "Kupa Bourgogne"], ["Humle"]),
    ("hur högt är det högsta glaset", ["24 cm"], [VET]), ("kan man ha varmt i glasen", ["gjort för varm dryck", "Kaffekopp"], []), ("mina glas är grumliga", ["kalk"], ["Du har inga glas"]),
    ("vilka glas är bäst för en liten lägenhet", ["stapla"], []), ("behöver man olika glas för rött och vitt?", ["Nej, det behöver du inte"], []), ("jag ska ha tacos på fredag, vilka glas?", ["Till tacos"], [VET]),
    ("min flickvän fyller 30, vad ska jag köpa?", ["present"], ["Vi börjar med drycken"]), ("vad ska jag välja?", ["Vi börjar med drycken", "Whisky"], []), ("hjälp mig", ["Vi börjar med drycken"], []),
    ("Martin gillar whisky", ["Näsa Provglas"], ["Nora"]), ("norra sverige", ["hela Sverige"], ["Nora"]), ("behöver jag ett konto?", ["Nej, du kan handla"], [VET]), ("hur byter jag lösenord", ["Glömt lösenordet"], [VET]), ("google inloggningen fungerar inte", ["Safari eller Chrome"], [VET]),
    ("skål!", ["Vad har du i glaset"], [VET]), ("mina glas blir dimmiga", ["ättika"], ["bra att börja med"]), ("kan glasen stå i frysen", ["kylskåpet"], [VET]), ("får man micra glas", ["mikro"], ["fläckar"]), ("vad betyder borosilikat", ["värme"], [VET]), ("varför är det exempelglas", ["Glasen är exempel"], [VET]),
    ("när får jag pengarna tillbaka", ["14 dagar", "enligt lag"], [VET]), ("levererar ni till gotland", ["hela Sverige"], [VET]), ("skickar ni till åland", ["avtalen"], [VET]), ("finns ni i stockholm", ["på nätet"], [VET]), ("hur mycket champagne behövs för 20 personer", ["7 flaskor"], [VET]), ("glas till bål", ["Bål"], [VET]), ("glas med is", ["Is tar plats"], [VET]), ("sugrör", ["Det har vi inte"], [VET]), ("små glas", ["minst i sortimentet"], [VET]), ("glas till te", ["Ånga Teglas"], ["Espressoglas"]), ("glas till jul", ["Julbord"], [VET]), ("glas till tequila", ["tulpanformat"], ["kaffet"]), ("glaset hade en spricka när det kom", ["reklamera"], [VET]), ("kommer glasen före nyår?", ["31 december"], [VET]), ("hur gör jag en önskelista", ["Spara i lista"], ["era namn"]), ("kan jag skicka listan till min mamma", ["Dela länk"], ["passar att ge bort"]),
    ("vi är nyinflyttade och har inga glas alls", ["räcker"], [VET]), ("kan man dricka rödvin ur vitvinsglas", ["Ja, det går bra"], [VET]), ("är kristall farligt", ["inte verifierad"], [VET]), ("vilka glas till en vinprovning", ["samma sorts glas"], [VET]), ("hur många cl är ett vinglas", ["12 till 15 cl"], [VET]), ("varför är vissa vinglas så dyra", ["munblåst"], [VET]), ("vad är nytt", ["Nyheter"], [VET]),
    ("jag råkade ta bort en favorit", ["Ångra"], [VET]), ("ser jag mina favoriter på mobilen också", ["samma konto"], [VET]), ("får jag en påminnelse om födelsedagar", ["räknas om varje år", "skickas inte"], ["Här är"]), ("måste vännerna ha konto för att rösta", ["egen röst"], [VET]),
    ("har ni 6-pack?", ["Förpackningarna"], [VET])],
 "en": [("which glass for champange?", ["Pärla"], ["not sure"]), ("i got the wrong glass", ["right glass"], []), ("can i talk to a human", ["About us"], []), ("glasses without a stem", ["Bölja"], ["Kupa"]),
    ("do i need different glasses for red and white?", ["No, you don't need to"], []), ("what is the tallest glass?", ["24 cm"], []), ("can i pour hot drinks in them", ["hot drinks"], []), ("do i need an account?", ["without an account"], ["not sure"]), ("how do i share my list", ["as a link"], ["not sure"]), ("is crystal dangerous", ["lead"], ["not sure"]), ("are these real products", ["examples"], ["not sure"]), ("when do i get my money back", ["14 days"], ["not sure"]), ("where are you located", ["online"], ["not sure"]), ("can i put them in the dishwasher", ["ishwasher"], ["narrow shape"]), ("will the glasses arrive before new year?", ["31 December"], ["not sure"]), ("i forgot my password", ["link by email"], ["not sure"]), ("how do i change my name?", ["Change name"], ["not sure"]), ("google sign in does not work", ["Safari or Chrome"], ["not sure"]), ("i accidentally deleted a favourite", ["Undo"], ["not sure"]), ("do i get a reminder about birthdays?", ["counted again"], ["not sure"]), ("can i see my wish list on my phone too?", ["same account"], ["not sure"]), ("what should i choose?", ["start with the drink"], [])]}
# (sökning, första glaset eller text överst)
SOK = {"sv": [("wiskyglas", "Näsa Provglas"), ("shampanjeglas", "Pärla"), ("glas utan fot", "De här står utan fot"), ("shotglas", "Näsa Provglas"), ("dubbel väggade glas", "Svävar"), ("vinglas 60 cl", "Kupa Bourgogne"), ("plastglas", "inget glas i sortimentet är av plast"), ("champange", "Pärla"), ("wiskey", "Näsa Provglas"), ("vinglass", "Kupa Bourgogne"), ("kupa borgogne", "Kupa Bourgogne"), ("gin tonic", "Bölja Highball"), ("negroni", "Bölja Tumbler"), ("ölsejdel", "Humle"), ("drickglas", "Bölja Tumbler"),
    ("räfflade", "Bölja"), ("billiga glas", "Humle"), ("billiga vinglas", "Kupa Vitvin"), ("stora glas", "Kupa Bourgogne"), ("små glas", "Svävar"), ("höga glas", "Pärla"), ("nora", "Nora Cocktailglas"), ("4-pack", "Bölja Tumbler"),
    ("bröllopslista", "Bröllopslistan"), ("glassommelier", "Glassommelieren"), ("snapps", "Näsa Provglas"), ("bägare", "Bölja Tumbler"), ("jubileum", "Kupa Bourgogne"), ("mitt köp", "Mitt glasskåp"), ("order", "Mitt glasskåp"), ("3d", "Dukningsstudion"), ("6 glas", "Färdiga set"), ("frukt", None), ("norrsken", None)],
 "en": [("cheap wine glasses", "Kupa Vitvin"), ("big glasses", "Kupa Bourgogne"), ("ribbed", "Bölja"), ("wedding list", "Wedding list"), ("my order", "My Glass Cabinet"), ("wisky", "Näsa Provglas")]}


def check(ok, msg):
    if not ok:
        raise AssertionError(msg)


def sida(b, lang):
    c = b.new_context(viewport={"width": 1280, "height": 800}, reduced_motion="reduce", service_workers="block")
    c.add_init_script(f"localStorage.setItem('skal-lang','{lang}');sessionStorage.setItem('skal-nudge','1')")
    pg = c.new_page(); pg.route("**/*gstatic*", lambda r: r.abort()); fel = []; pg.on("pageerror", lambda e: fel.append(str(e)))
    return pg, fel


# Version 55: vanliga frågor som förr fick standardsvaret eller fel svar
MINTE = ["inte säker på att jag förstod"]
CHAT["sv"] += [(q, ska, MINTE) for q, ska in [
    ("vi ska ha kräftskiva för 12, vad behövs?", ["Kräftskiva", "12 personer", "Humle Ölglas", "Öppna bordet"]), ("glas till midsommar, vi blir 9", ["9 personer"]),
    ("kan ni gravera ett namn på whiskyglaset", ["Gravyr väljer du"]), ("farmor har svårt att greppa", ["utan fot", "Bölja Tumbler"]), ("glas som inte välter", ["står stadigast"]),
    ("jag flyttar hemifrån, vad behöver jag först?", ["några få former"]), ("vad är skillnaden på bourgogne och bordeaux", ["Pinot Noir", "Cabernet"]), ("passar bourgogneglaset till barolo", ["Nebbiolo"]),
    ("får man byta storlek", ["14 dagar"]), ("hur många glas får man ut av en flaska champagne", ["sex eller sju glas"]), ("matcha kupa bourgogne med ett vattenglas", ["Bölja Tumbler", "på ett bord"]),
    ("kan jag köpa två olika i samma paket", ["samma beställning"]), ("glasen luktar konstigt", ["ljummet vatten"]), ("till höger eller vänster om tallriken", ["ovanför kniven"]), ("finns det rabatt om jag köper många", ["ingen mängdrabatt"]),
    ("min man fyller 50 och älskar rom", ["Näsa Provglas"]), ("ska vinglas vara tunna", ["Kupa"]), ("hur loggar jag ut", ["under Konto"]), ("vi är 25 på fest vad gör vi", ["För 25 gäster"]), ("Är frakten inte för dyr?", ["Frakten är"])]]
# Version 64
CHAT["sv"] += [(q, ska, MINTE) for q, ska in [
    ("hur mycket gin går det åt till tio gäster?", ["högst 60 cl", "Välj välkomstdrink"]), ("vilket glas tål att tappas?", ["inte i produktdatan", "Bölja Tumbler"]), ("jag vill duka för åtta", ["duka för 8", "Öppna bordet"]),
    ("hur många flaskor vin behöver jag till åtta gäster?", ["4 flaskor till 8"]), ("hur gör jag en qr-kod till inbjudan?", ["Kod till inbjudan"]), ("jag ska gifta mig, kan gästerna se vad som är köpt?", ["Bröllopslistan"]),
    ("kan jag spara mina drinkar?", ["egen länk"]), ("kan ni göra placeringskort?", ["Dukningsstudion", "Skriv placeringskort"]), ("hur högt är vinglaset?", ["23,5 cm hög"]), ("har ni AR?", ["Se hemma"])]]
CHAT["en"] += [(q, ska, ["not sure I understood", "recept", "gäster"]) for q, ska in [
    ("how much gin for ten guests?", ["at most 60 cl"]), ("what drinks can I make without alcohol?", ["alcohol-free"]), ("how many bottles of wine for eight guests?", ["4 bottles for 8"]),
    ("is there a QR code for my invitation?", ["Code for the invitation"]), ("how do I print the place cards?", ["Table Studio"])]]
CHAT["en"] += [(q, ska, ["not sure I understood", "personer", "brukar"]) for q, ska in [
    ("we are having a crayfish party for 12", ["12 people", "Open the table"]), ("my grandmother has a hard time gripping", ["without a stem"]), ("what should I serve first", ["Start light"]),
    ("how many glasses in a bottle of champagne", ["six or seven glasses"]), ("what is the difference between a burgundy and a bordeaux glass", ["Pinot Noir"]), ("can I exchange for another size", ["14 days"]),
    ("who made this site", ["warehouse"]), ("why are your glasses so expensive", ["examples in the demo"])]]


with sync_playwright() as p:
    b = p.chromium.launch()
    for lang in ("sv", "en"):
        pg, fel = sida(b, lang)
        for q, ska, inte in CHAT[lang]:
            pg.goto(B + "om/"); pg.wait_for_timeout(260); pg.evaluate("document.querySelector('#concBtn').click()")
            n = pg.evaluate("document.querySelectorAll('#msgs > *').length"); pg.fill("#concIn", q); pg.keyboard.press("Enter")
            pg.wait_for_function("n=>{const m=[...document.querySelectorAll('#msgs > *')];return m.length>n+1&&!document.querySelector('#msgs .spin')}", arg=n); pg.wait_for_timeout(120)
            a = pg.evaluate(LAS, n)
            for m in ska: check(m.lower() in a.lower(), f"{lang} '{q}' saknar '{m}': {a[:200]}")
            for m in inte: check(m.lower() not in a.lower(), f"{lang} '{q}' ska inte ha '{m}': {a[:200]}")
        # Knapparna i svaret "Vad ska du ha i glaset?" ger glasen, och inga dubbla förslag ligger under
        if lang == "sv":
            pg.goto(B + "om/"); pg.wait_for_timeout(260); pg.evaluate("document.querySelector('#concBtn').click()"); pg.fill("#concIn", "hjälp mig"); pg.keyboard.press("Enter"); pg.wait_for_selector("#msgs [data-cq]")
            pg.wait_for_timeout(100); check(pg.locator("#sugg:visible").count() == 0, "förslagen ska vila när svaret har egna knappar")
            pg.click("#msgs [data-cq]:has-text('Bubbel')"); pg.wait_for_selector("#msgs .mp"); check("Pärla" in pg.inner_text("#msgs .mp >> nth=0"), "Bubbel ska ge flöjten först")
            pg.wait_for_timeout(100); check(pg.locator("#sugg:visible").count() == 1, "förslagen ska komma tillbaka")
        # Knappen Öppna bordet dukar för rätt stund och rätt antal
        if lang == "sv":
            pg.goto(B + "om/"); pg.wait_for_timeout(260); pg.evaluate("document.querySelector('#concBtn').click()"); pg.fill("#concIn", "kräftskiva för 11"); pg.keyboard.press("Enter"); pg.wait_for_selector("#msgs [data-gaster]"); pg.wait_for_timeout(200)
            pg.click("#msgs [data-gaster]"); pg.wait_for_timeout(600); d = pg.inner_text("[data-view=dukning]")
            check("11" in pg.inner_text(".guests") and pg.evaluate("[...document.querySelectorAll('[data-view=dukning] .chip[aria-pressed=true]')].some(x=>x.textContent==='Kräftskiva')"), "Öppna bordet ska ge kräftskiva för 11: " + d[:200])
        pg.goto(B + "om/"); pg.wait_for_timeout(300); pg.click("#searchBtn")
        for q, ska in SOK[lang]:
            pg.fill("#sIn", q); pg.wait_for_timeout(90)
            if ska is None: check(pg.locator("#sRes a.hit").count() == 0, f"{lang} '{q}' ska inte ge träffar"); continue
            t = pg.locator("#sRes a.hit:not([href^='drinkar/'])").first  # receptet på en drink får ligga över glasen
            svar = pg.locator("#sRes .s-ans").first  # utan träffar visas glassommelierens svar
            check(t.count() and ska in t.inner_text() or not t.count() and svar.count() and ska in svar.inner_text(), f"{lang} sök '{q}': väntade {ska}, fick {pg.inner_text('#sRes')[:160]}")
        check(not pg.evaluate("[...(window.__i18nMiss||[])].filter(x=>/förstod|dryck|glasen|Störst|Lägst|Högst/.test(x))"), pg.evaluate("[...(window.__i18nMiss||[])]"))
        check(not fel, fel); print(lang, "ok")
    # Dukningsstudion förstår samma stavfel
    pg, fel = sida(b, "sv"); pg.goto(B + "dukning/"); pg.wait_for_timeout(500)
    avec = "[...document.querySelectorAll('[data-view=dukning] input[type=checkbox]')].filter(x=>x.checked).map(x=>x.dataset.role||x.closest('label,div').innerText.split(':')[0]).join()"
    check("avec" not in pg.evaluate(avec).lower(), pg.evaluate(avec))
    pg.fill("[data-view=dukning] textarea", "tre personer, bara wisky"); pg.click("text=Föreslå dukning"); pg.wait_for_timeout(500)
    check("avec" in pg.evaluate(avec).lower(), "wisky ska ge ett glas till avec: " + pg.evaluate(avec)); check(not fel, fel)
    # Presentsidan: förslagen före datumet. Sidfoten: kredit nämns inte först
    pg.goto(B + "present/"); pg.wait_for_timeout(500)
    check(pg.evaluate("document.querySelector('#gRes').getBoundingClientRect().top<document.querySelector('#dateForm').getBoundingClientRect().top"), "datumet ska ligga efter förslagen")
    check(not pg.evaluate("document.querySelector('footer').innerText.replace(/\\s+/g,' ').includes('Klarna Swish')"), "Klarna ska inte stå först")
    b.close()
print("vardagsspråket: ok")
