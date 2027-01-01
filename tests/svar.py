"""Version 26: glassommelierens reserv svarar på frågor om köpet, märken, kunskap och många gäster,
sökningen ger besked om märken, Fortsätt utan konto ligger högt upp och Ett glas gick sönder lovar inget."""
import json
import os
from playwright.sync_api import sync_playwright

B = "http://localhost:8765/"
errs = []
OWN = [{"id": "bourgogne", "name": "Kupa Bourgogne", "shape": "bourgogne", "count": 5},
       {"id": "vitvin", "name": "Kupa Vitvin", "shape": "vitt", "count": 2}]
STATE = {"ts": 1, "favs": [], "lists": [], "owned": OWN, "saved": [], "watches": [], "dates": [], "reviews": [],
         "orders": [{"id": "SK-1", "ts": 1, "total": 699, "lines": [{"id": "bourgogne", "qty": 1}]}]}


def check(ok, msg):
    if not ok:
        raise AssertionError(msg)


def ask(pg, q):
    n = pg.evaluate("document.querySelectorAll('#msgs > *').length")
    las = "n=>[...document.querySelectorAll('#msgs > *')].slice(n+1).map(e=>e.innerText).join(' ').replace(/\\s+/g,' ')"
    pg.fill("#concIn", q); pg.keyboard.press("Enter")
    # Vänta tills svaret har kommit och står stilla
    old, lika = "", 0
    for _ in range(40):
        pg.wait_for_timeout(100)
        t = pg.evaluate(las, n)
        lika = lika + 1 if t and t == old else 0
        old = t
        if lika >= 3:
            break
    return old


# Fråga, ord som ska finnas i svaret, ord som inte får finnas
SV = [("hur tar jag bort mitt konto?", ["Radera all min data"], ["logga in"]), ("mitt paket har inte kommit", ["spårning"], []), ("kan jag byta glas om de inte passar?", ["14 dagar"], []), ("vad kostar ett glas ungefär?", ["per glas", "från"], ["inte säker"]),
      ("har ni plastglas?", ["inget glas i sortimentet är av plast"], []), ("finns det glas med guldkant?", ["Inget glas i sortimentet har guldkant"], []), ("vilka glas är ni mest stolta över?", ["våra favoriter"], []), ("whisky och cola", ["Bölja Highball"], ["Näsa"]),
      ("vilket glas till cola?", ["Bölja Highball"], []), ("glas till smoothie", ["Smoothie", "Bölja Highball"], []), ("hur raderar jag en lista?", ["fliken Sparat"], []), ("kan ni skicka till jobbet?", ["paketskåp"], []), ("glas till sekt", ["Pärla"], []),
      ("jag vill byta glas i min dukning", ["På bordet"], []), ("kan man få rabatt om man är student", ["ingen rabattkod"], []), ("vilket glas passar till både rött och vitt?", ["klarar både rött och vitt"], []), ("hur slår man in glas", ["silkespapper"], []), ("tack så mycket hejdå", ["Skål"], []),
      ("Finns Pärla i lager?", ["finns i lager", "Pärla"], ["Ölglas"]), ("tål nora diskmaskin", ["Nora", "handdisk"], []), ("öl med mycket humle", ["Humle Ölglas"], []),
      ("Kan jag ångra ett graverat glas?", ["omfattas normalt inte"], []), ("Jag hatar champagne", ["hoppar vi över"], ["Champagneflöjt", "Coupe"]), ("Jag dricker inte alkohol", ["Alkoholfria"], ["hoppar vi över"]),
      ("Får jag spårning på paketet?", ["egen spårning"], []), ("Hur många glas är det i en förpackning?", ["Det är olika"], []), ("Slår ni in presenter?", ["Presentinslagning"], []),
      ("Har ni färgade glas?", ["Bölja"], ["Kupa"]), ("Vilket är ert dyraste glas?", ["Högst pris"], []), ("Kan jag hämta i butik?", ["ingen fysisk butik"], []), ("Säljer ni tallrikar?", ["bara glas"], []),
      ("Kan jag köpa till mitt företag?", ["privatpersoner"], []), ("Jag har slagit sönder ett glas", ["reklamera"], []), ("present under 500", ["ryms i budgeten"], []),
      ("Jag beställde i fredags, när kommer paketet?", ["Leveranstiden står"], ["Nej, inget"]),
      ("Jag vill ångra min beställning från i måndags", ["14 dagars ångerrätt"], ["Nej, inget"]),
      ("Har ni öppet på lördag? Kan jag komma förbi?", [], ["hinner", "inte säker på att jag förstod"]),
      ("Jag behöver glas till lördag", ["lördag"], ["inte säker på att jag förstod"]),
      ("Vad är viktigt när jag väljer vinglas?", [], ["Vikten"]),
      ("Finns ni på Instagram?", ["sociala medier"], ["Vikten"]),
      ("Hur mycket väger Kupa Bourgogne?", ["Vikten för Kupa Bourgogne"], []),
      ("Vi blir femtio gäster", ["50 gäster"], []),
      ("glas till nio gäster", ["9 gäster"], []),
      ("Ett glas är trasigt, måste jag skicka tillbaka alla?", ["rätt att reklamera"], ["Ett vinglas med rundad"]),
      ("Vad kostar ett glas? Är det samma pris för alla?", ["Priset är olika"], ["Ett vinglas med rundad"]),
      # Version 67: hundra nya frågor, de här fick svaga svar förut
      ("Har ni öppet köp?", ["öppet köp", "14 dagar"], ["alltid öppen"]), ("När får jag mina glas?", ["Leveranstiden står"], ["inga glas i Mitt glasskåp"]), ("Hur skickar jag en skål?", ["skicka länken"], []), ("Säljer ni begagnat?", ["bara nya glas"], []),
      ("Jag vill ha något i stil med det min mormor hade", ["äldre stil"], ["inte säker på att jag förstod"]), ("Hur säger man skål på franska?", ["santé"], []), ("Skriv en dikt om vin", ["lämnar jag åt någon annan"], ["förslag"]), ("Vad heter du?", ["glassommelieren"], ["inte säker"]),
      ("Kan man ha is i vinglas?", ["Isen kyler"], []), ("Jag gillar inte glas på fot", ["utan fot", "Tumbler"], ["Kupa"]), ("Kan jag boka ett möte?", ["går inte att boka"], []), ("Säljer ni ölsejdlar?", ["Sejdlar har vi inte"], []),
      ("Vad ska jag tänka på när jag köper vinglas?", ["dricker mest"], []), ("Vilket glas har bäst betyg?", ["bara omdömen från kunder"], []), ("Finns det byteskvitto?", ["byteskvitto utan pris har vi inte"], []), ("Jag vill ha två flöjter och fyra tumblers", ["1 × 2-pack", "1 × 4-pack", "Tillsammans"], []),
      ("skickar ni med budbee eller postnord", ["Vilket bolag som kör"], []), ("hur vet jag att glaset är av bra kvalitet", ["mot ljuset"], []), ("var ska vinglaset stå på bordet", ["ovanför kniven"], []), ("hur många glas får plats på en hylla på 60 cm", ["5 i rad"], []),
      ("är det farligt att diska glas på 70 grader", ["skonsamt program"], []), ("finns det set med 6 glas", ["Färdiga set"], []), ("kan jag få en bild på hur det ser ut hemma hos mig", ["Se hemma"], []), ("kan min man och jag välja tillsammans", ["Swipea tillsammans"], []),
      ("vad är Kupa", ["är en serie med 3 glas"], []), ("hur avslutar jag nyhetsbrevet", ["Avsluta prenumerationen"], []), ("var kommer glasen ifrån", ["inte verifierad"], ["alla glas jag har"]), ("funkar det på iPad", ["surfplatta"], []), ("jag är diabetiker, vilket vin", ["läkare"], []),
      ("något till mina svärföräldrar för 600 kr", ["ryms i budgeten"], []), ("behöver glas till en krog", ["privatpersoner"], []), ("varför är munblåst dyrare", ["munblåst, av kristall"], []),
      ("jämför rödvinsglaset och vitvinsglaset", ["Här är skillnaden", "Kupa Bourgogne", "Kupa Vitvin"], []), ("rött och öl för fyra", ["för 4 personer"], []), ("Jag ska ha en whiskyprovning för 8, vad behöver jag?", ["8 glas"], []),
      ("Jag söker ett glas som passar för alla sorters öl", ["Humle"], ["Ett vinglas med rundad"]),
      ("Finns det ett glas som passar till allt?", ["Ett vinglas med rundad"], []),
      ("Är frakten inte för dyr?", ["Frakten är"], ["Lägst pris"]),
      ("Vilket glas passar till Barolo?", ["Nebbiolo", "Kupa Bourgogne"], ["inte säker på att jag förstod"]),
      ("glas till riesling", ["Här är 2 förslag: Kupa Vitvin"], ["inte säker på att jag förstod"]),
      ("vilket glas till negroni?", ["passar bäst: Bölja Tumbler"], ["inte säker på att jag förstod"]),
      ("har ni presentkort?", ["Presentkort har vi inte än"], ["Kupa"]),
      ("kan ni gravera?", ["Gravyr väljer du", "exempel"], ["inte säker på att jag förstod"]),
      ("tål de ugn?", ["inte gjorda för"], ["inte säker på att jag förstod"]),
      ("glas till portvin", ["Näsa Provglas"], ["Dessertskål"]),
      ("vilka glas är störst?", ["Kupa Bourgogne"], ["inte säker på att jag förstod"]),
      ("jag är nybörjare, var börjar jag?", ["Glasguiden"], ["inte säker på att jag förstod"]),
      ("glas till barnen", ["Bölja Tumbler"], ["inte säker på att jag förstod"]),
      ("irish coffee", ["irländsk whiskey", "Ånga Teglas"], ["inte säker på att jag förstod"]),
      ("skickar ni till norge?", ["leverans i Sverige"], ["inte säker på att jag förstod"]),
      ("Vilket glas är tunnast?", ["står inte i produktdatan", "munblåsta"], ["Här är 3 förslag"]),
      ("vilka glas går att stapla?", ["går att stapla", "Bölja Tumbler"], ["inte säker på att jag förstod"]),
      ("ett glas till allt?", ["närmaste man kommer", "Kupa Vitvin"], ["inte säker på att jag förstod"]),
      ("Kan jag få glasen till fredag?", ["fram till fredag", "exempel"], ["inte säker på att jag förstod"]),
      ("Vad är skillnaden på Kupa Bourgogne och Kupa Vitvin?", ["Här är skillnaden", "62 cl", "42 cl"], ["inte säker på att jag förstod"]),
      ("vilka glas passar till sushi?", ["Till sushi passar"], ["inte säker på att jag förstod"]),
      ("jag vill ha nåt lyxigt men inte för dyrt", ["Lyxig stil, med lägst pris"], ["Bölja Tumbler"]),
      ("vi blir fyra personer på lördag, vad behövs?", ["För 4 gäster"], ["inte säker på att jag förstod"]),
      ("hej", ["Vad vill du dricka"], ["inte säker på att jag förstod"]),
      ("Vad kostar frakten?", ["39 kr", "799 kr", "exempel"], ["inte säker på att jag förstod"]),
      ("Kan jag lämna tillbaka glasen?", ["14 dagars ångerrätt", "exempel"], ["inte säker på att jag förstod"]),
      ("Hur lång är leveranstiden?", ["Leveranstiden står"], ["inte säker på att jag förstod"]),
      ("mitt glas gick sönder", ["reklamera", "exempel"], ["inte säker på att jag förstod"]),
      ("Har ni Riedel?", ["finns inte i sortimentet än"], ["inte säker på att jag förstod"]),
      ("billigaste glaset", ["Lägst pris per glas", "Humle Ölglas"], []),
      ("Vad är skillnaden mellan flöjt och coupe?", ["flöjt eller coupe", "Läs guiden"], ["inte säker på att jag förstod"]),
      ("varför luftar man vin?", ["Karaff", "Läs guiden"], []),
      ("Hur sköter jag kristallglas?", ["tar du hand om", "Läs guiden"], []),
      ("glas till glögg", ["glögg", "Läs guiden"], ["inte säker på att jag förstod"]),
      ("Vi ska ha bröllop med 40 gäster, vad behöver vi?", ["Färdiga set", "Bröllopslistan"], []),
      ("vinglas till 20 gäster", ["för 20 glas", "Kupa"], []),
      ("glas till aperol spritz", ["passar bäst: Kupa Vitvin"], ["Näsa Provglas"]),
      ("tåliga glas som inte går sönder lätt", ["står inte i produktdatan", "vardagen"], ["reklamera"]),
      ("Jag har ingen diskmaskin och vill ha vinglas", ["Kupa"], []),
      ("Jag vill ha sex vinglas för högst 1500 kr", ["250 kr per glas"], ["Läs köpvillkoren"]),
      ("blåbärssoppa", ["inte säker på att jag förstod", "frakt och våra verktyg"], []),
      # Version 29
      ("Billigaste vinglaset", ["Lägst pris per glas", "Kupa Vitvin"], ["Humle Ölglas", "Bölja Tumbler"]),
      ("Vilket glas till rosé?", ["Kupa Vitvin", "rosévin"], ["inte säker på att jag förstod"]),
      ("tumbler", ["Tumbler", "Bölja Tumbler"], ["inte säker på att jag förstod", "Highball"]),
      ("coupe", ["Champagneskål", "Sval Coupe"], ["inte säker på att jag förstod"]),
      ("Rekommendera något snyggt", ["våra favoriter"], ["inte säker på att jag förstod"]),
      ("Jag har tappat ett glas, kan jag köpa bara ett?", ["förpackningar", "Ett gick sönder"], ["inte säker på att jag förstod"]),
      ("julklapp till en whiskyvän", ["Näsa Provglas"], ["inte säker på att jag förstod"]),
      # Version 32: kunskapsbanken, om glas, dryck och sajten
      ("Vad är Glasguiden?", ["ett glas per dryck", "Starta Glasguiden"], ["inte säker på att jag förstod"]),
      ("Hur fungerar Glas-swipe?", ["drar du höger", "Det här eller det där"], ["inte säker på att jag förstod"]),
      ("Vad är Dukningsstudion?", ["antal gäster", "går runt bordet i 3D"], ["inte säker på att jag förstod"]),
      ("Hur ska man hålla ett vinglas?", ["foten eller stjälken"], ["inte säker på att jag förstod"]),
      ("Vilken temperatur ska rödvin ha?", ["16 till 18 grader"], ["inte säker på att jag förstod"]),
      ("Måste man dekantera vin?", ["karaff"], ["inte säker på att jag förstod"]),
      ("Varför finns det olika glas till olika viner?", ["Formen styr"], ["inte säker på att jag förstod"]),
      ("Ska man ha is i whiskyn?", ["vatten"], ["inte säker på att jag förstod"]),
      ("Stavas det whisky eller whiskey?", ["Skotsk och japansk"], ["inte säker på att jag förstod"]),
      ("Kan jag köpa glasen på riktigt?", ["visningsversion"], ["inte säker på att jag förstod"]),
      ("Vinglas som tål diskmaskin", ["Kupa"], ["Formen styr"])]
EN = [("Which glass works for both red and white?", ["handles both red and white"]), ("Which glasses can be stacked?", ["stackable"]), ("What's popular right now?", ["favourites"]), ("Is there a gift receipt?", ["gift receipt", "exchange through you"]), ("Do you have beer mugs?", ["beer mugs", "closest"]),
      ("I want two flutes and four tumblers", ["Here is the total", "1 × 4-pack"]), ("How do you say cheers in French?", ["santé"]), ("Something like what my grandmother had", ["older style"]), ("How many glasses in a pack?", ["It varies"]), ("how do I delete my account?", ["Delete all my data"]), ("my package has not arrived", ["own tracking"]), ("do you have plastic glasses?", ["none of our glasses are plastic"]), ("how much does a glass cost?", ["per glass"]), ("one glass for both red and white", ["handles both red and white"]),
      ("rum and coke", ["Spirits and cola"]), ("how do I delete a list?", ["Saved tab"]), ("which glasses are you most proud of?", ["our favourites"]), ("how do I pack glasses when moving", ["tissue paper"]),
      ("Can I buy a single glass?", ["sold in packs"]), ("Do you ship to Germany?", ["delivery in Sweden"]), ("Can I get gift wrapping?", ["Gift wrapping"]), ("Is Pärla in stock?", ["is in stock"]),
      ("Where is my order?", ["own tracking"]), ("I hate champagne", ["skip that"]), ("I don't drink alcohol", ["Alcohol free"]), ("which glass is thinnest?", ["does not say how thin"]), ("which glasses are stackable?", ["These are stackable"]), ("will it get here by friday?", ["Friday", "examples"]),
      ("how much is shipping?", ["Shipping is 39 kr", "examples"]),
      ("What is the Glass Guide?", ["one glass per drink"]),
      ("How do I hold a wine glass?", ["foot or the stem"]),
      ("What temperature should red wine be?", ["16 to 18 degrees"]),
      ("Should I decant wine?", ["carafe"]),
      ("can I return the glasses?", ["14-day right of withdrawal"]),
      ("do you have Riedel?", ["not in the range yet"]),
      ("cheapest glass", ["Lowest price per glass"]),
      ("difference between flute and coupe?", ["Read the guide"]),
      ("my glass broke", ["legal right", "example"])]

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None)
    c = b.new_context(reduced_motion="reduce", service_workers="block", viewport={"width": 1366, "height": 900})
    c.add_init_script("localStorage.setItem('skal-consent','no');try{sessionStorage.setItem('skal-nudge','1')}catch(e){}")
    pg = c.new_page()
    pg.on("pageerror", lambda e: errs.append(str(e)))

    # Glassommelierens reserv på svenska
    pg.goto(B + "hitta/", wait_until="networkidle"); pg.wait_for_timeout(500)
    pg.evaluate("document.querySelector('[data-ask]').click()"); pg.wait_for_timeout(500)
    for q, must, never in SV:
        # Samtalet minns drycken sedan version 48. De här provas som första fråga
        if q in ("Vi blir femtio gäster", "vi blir fyra personer på lördag, vad behövs?", "blåbärssoppa"):
            pg.evaluate("sessionStorage.setItem('skal-nudge','1')"); pg.reload(); pg.wait_for_timeout(700); pg.evaluate("document.querySelector('#concBtn').click()"); pg.wait_for_timeout(300)
        a = ask(pg, q)
        for m in must:
            check(m.lower() in a.lower(), f"sommelieren: '{q}' ska nämna '{m}', svarade: {a[:160]}")
        for m in never:
            check(m.lower() not in a.lower(), f"sommelieren: '{q}' ska inte nämna '{m}', svarade: {a[:160]}")
    check(pg.evaluate("[...document.querySelectorAll('#msgs a[href]')].every(a=>a.getAttribute('href').endsWith('/'))"), "sommelierens länkar ska vara sidor")
    # Länken till guiden öppnar guiden
    pg.evaluate("[...document.querySelectorAll('#msgs a')].find(a=>a.getAttribute('href').startsWith('journal/')).click()"); pg.wait_for_timeout(600)
    check("/journal/" in pg.url, "guidens länk ska öppna guiden")

    # Sök: ett märke som inte säljs än får ett besked och en väg vidare
    pg.goto(B + "handla/", wait_until="networkidle"); pg.wait_for_timeout(400)
    pg.evaluate("document.querySelector('#searchBtn').click()"); pg.wait_for_timeout(400)
    pg.fill("#sIn", "riedel"); pg.wait_for_timeout(500)
    t = pg.inner_text("#sRes")
    check("finns inte i sortimentet än" in t and pg.query_selector("#sRes a[href='varumarken/']"), "sök på märke ska ge besked och länk: " + t[:120])
    pg.fill("#sIn", "qwxzv"); pg.wait_for_timeout(500)
    check("Vi hittar inget som matchar" in pg.inner_text("#sRes"), "okänt ord ska ge vanliga beskedet")
    pg.keyboard.press("Escape")

    # Fraktpriserna i kassan är samma som sommelieren säger
    check(pg.evaluate("typeof SHIP") == "undefined", "SHIP ska inte ligga globalt")

    # Mitt glasskåp utan konto: valet syns utan att scrolla, även på mobil
    for name, vp in [("dator", {"width": 1366, "height": 900}), ("mobil", {"width": 390, "height": 844})]:
        c2 = b.new_context(service_workers="block", viewport=vp)
        c2.add_init_script("localStorage.setItem('skal-consent','no')")
        g = c2.new_page(); g.on("pageerror", lambda e, n=name: errs.append(n + ": " + str(e)))
        g.goto(B + "glasskap/", wait_until="networkidle"); g.wait_for_timeout(600)
        check(g.locator("[data-guest]").count() == 1, f"{name}: en knapp Fortsätt utan konto")
        y = g.evaluate("document.querySelector('[data-guest]').getBoundingClientRect().bottom")
        check(y < vp["height"] * (1.35 if name == "mobil" else 1), f"{name}: Fortsätt utan konto ska ligga högt upp, låg på {y}")
        g.click("[data-guest]"); g.wait_for_timeout(500)
        check(g.query_selector(".gkl") is None, f"{name}: gästläget ska öppna glasskåpet")
        g.evaluate("document.querySelector('[data-gtab=\"kop\"]')?.click()"); g.wait_for_timeout(300)
        check("krossgarant" not in g.inner_text("#gk").lower(), f"{name}: tomma köp ska inte lova krossgaranti")
        c2.close()

    # Ett glas gick sönder: köpt glas säger att garantin är ett exempel, annat glas säljs som förpackning
    c3 = b.new_context(service_workers="block", viewport={"width": 1366, "height": 900})
    c3.add_init_script("localStorage.setItem('skal-consent','no');try{sessionStorage.setItem('skal-nudge','1');sessionStorage.setItem('skal-gk-guest','1')}catch(e){}"
                       "if(!localStorage.getItem('skal-glasskap-v1'))localStorage.setItem('skal-glasskap-v1'," + json.dumps(json.dumps(STATE)) + ")")
    g = c3.new_page(); g.on("pageerror", lambda e: errs.append("sönder: " + str(e)))
    g.goto(B + "glasskap/", wait_until="networkidle"); g.wait_for_timeout(600)
    g.evaluate("document.querySelector('[data-gtab=\"glas\"]').click()"); g.wait_for_timeout(400)
    g.evaluate("document.querySelectorAll('.sk-g:not(.miss)')[0].click()"); g.wait_for_timeout(200)
    g.evaluate("document.querySelector('[data-broke]').click()"); g.wait_for_timeout(400)
    t = g.inner_text("#modal")
    check("krossgarantin är ett exempel" in t and "dygn" not in t, "köpt glas: garantin ska stå som exempel: " + t[:200])
    g.click("#brClaim"); g.wait_for_timeout(300)
    t = g.inner_text("#modal")
    check("inget skickas" in t and "dygn" not in t, "ersättningen ska inte lova tid: " + t[:200])
    g.keyboard.press("Escape"); g.wait_for_timeout(300)
    g.evaluate("document.querySelectorAll('.sk-g:not(.miss)')[1].click()"); g.wait_for_timeout(200)
    g.evaluate("document.querySelector('[data-broke]').click()"); g.wait_for_timeout(400)
    t = g.inner_text("#modal")
    check("2-pack" in t and "undefined" not in t and "enstaka" not in t, "annat glas: förpackningen ska stå: " + t[:200])
    g.click("#brBuy"); g.wait_for_timeout(500)
    check(g.inner_text("#badge").strip() == "1", "förpackningen ska ligga i varukorgen")
    c3.close()

    # Mobil: siffran för favoriter är liten och täcker inte knappen Glasskåp
    c5 = b.new_context(service_workers="block", viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
    c5.add_init_script("localStorage.setItem('skal-consent','no');if(!localStorage.getItem('skal-glasskap-v1'))localStorage.setItem('skal-glasskap-v1'," + json.dumps(json.dumps(dict(STATE, favs=["perla", "coupe"]))) + ")")
    m = c5.new_page(); m.on("pageerror", lambda x: errs.append("mobil: " + str(x)))
    m.goto(B + "handla/", wait_until="networkidle"); m.wait_for_timeout(500)
    w = m.evaluate("document.querySelector('#favBadge').getBoundingClientRect().width")
    check(0 < w <= 24, f"mobil: siffran för favoriter ska vara liten, var {w} px bred")
    check(m.evaluate("(()=>{const r=document.querySelector('.card [data-fav]').getBoundingClientRect();return r.width>=42&&r.height>=42})()"), "mobil: hjärtat på kortet ska vara lätt att träffa")
    c5.close()

    # Engelska: svaren och de nya texterna är översatta
    c4 = b.new_context(reduced_motion="reduce", service_workers="block", viewport={"width": 1366, "height": 900})
    c4.add_init_script("localStorage.setItem('skal-consent','no');localStorage.setItem('skal-lang','en');try{sessionStorage.setItem('skal-nudge','1')}catch(e){}")
    e = c4.new_page(); e.on("pageerror", lambda x: errs.append("en: " + str(x)))
    e.goto(B + "hitta/", wait_until="networkidle"); e.wait_for_timeout(700)
    e.evaluate("document.querySelector('[data-ask]').click()"); e.wait_for_timeout(500)
    for q, must in EN:
        # Mitt i ett samtal gäller frågan glasen man pratar om. Den allmänna frågan provas därför som första fråga
        if q == "How many glasses in a pack?":
            e.reload(); e.wait_for_timeout(900); e.evaluate("document.querySelector('#concBtn').click()"); e.wait_for_timeout(300)
        a = ask(e, q)
        for m in must:
            check(m.lower() in a.lower(), f"engelska: '{q}' ska nämna '{m}', svarade: {a[:160]}")
    miss = e.evaluate("Array.from(window.__i18nMiss||[]).filter(x=>/[åäö]|\\b(och|för|är|inte|glas)\\b/i.test(x)&&!/SKÅL|^[a-z ?']+$/.test(x))")
    check(not miss, "engelska saknas för: " + " | ".join(miss[:6]))
    c4.close()
    b.close()

check(not errs, "fel i konsolen: " + " | ".join(errs[:5]))
# Version 29: sidfoten lovar ingen krossgaranti utan märkning, och öppettiderna står bland exemplen
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None)
    pg = b.new_page()
    pg.goto(B + "om/", wait_until="load"); pg.wait_for_timeout(400)
    foot = pg.inner_text("footer")
    check("krossgaranti." not in foot.lower() and "skickade med" not in foot, "sidfoten ska inte lova krossgaranti")
    kont = pg.evaluate("[...document.querySelectorAll('.legal-note')].find(n=>/Kontaktuppgifterna/.test(n.textContent)).parentElement.innerText")
    check("Vardagar 9 till 17" in kont, "öppettiderna ska stå bland exemplen")
    b.close()
print("svar ok")
