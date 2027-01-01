"""Version 66: hela samtal med glassommelieren, som en kund skriver dem. Följdfrågor om antal, drinken man nyss frågade om,
större och mindre, köp med presentinslagning, ta bort ur korgen, och frågor som förr fick fel svar. Svenska och engelska."""
import os, sys
from playwright.sync_api import sync_playwright
B = "http://localhost:8765/"
LAS = "n=>[...document.querySelectorAll('#msgs > *')].slice(n+1).map(e=>e.innerText).join(' ').replace(/[\\s\\u2060]+/g,' ')"
KORG = "()=>JSON.parse(localStorage.getItem('skal-cart')||'[]').map(l=>l.id+':'+l.q+(l.wrap?'+ask':'')).join(',')"
def ask(pg, q):
    n = pg.evaluate("document.querySelectorAll('#msgs > *').length"); pg.fill("#concIn", q); pg.keyboard.press("Enter"); old, lika = "", 0
    for _ in range(50):
        pg.wait_for_timeout(60); t = pg.evaluate(LAS, n); lika = lika + 1 if t and t == old else 0; old = t
        if lika >= 3: break
    return old
VET = "inte säker på att jag förstod"
# (fråga, ord som ska finnas, ord som inte får finnas). Sist: varukorgen efteråt
SV = [
 ([("jag vill ha glas till rött vin", ["Kupa Bourgogne"], []), ("och till bubbel?", ["Pärla", "förslag"], ["Flöjten är smal"]), ("vi blir åtta", ["8 personer", "1 996 kr totalt"], [VET]), ("ta de två första", ["Klart", "Pärla", "Sval Coupe"], []), ("ta bort coupen från korgen", ["borttaget", "Sval Coupe"], []), ("ta bort den från korgen", [], [VET])], "perla:4"),
 ([("present till min pappa som gillar whisky", ["Näsa Provglas"], []), ("jag tar provglaset", ["Klart", "Näsa Provglas"], ["Glencairn"])], "whisky:1"),
 ([("hur gör man en negroni", ["3 cl gin"], []), ("vilket glas ska jag ha", ["Negroni", "Bölja Tumbler"], [VET]), ("för sex personer", ["6 personer", "758 kr totalt"], ["Nora"]), ("vilka glas är störst?", ["Kupa Bourgogne"], ["Negroni"])], ""),
 ([("vi ska ha julmiddag för tio personer", ["Julbord", "1 798 kr totalt"], ["8 990"]), ("vad ska vi dricka till skinka", ["öl och snaps"], [VET]), ("hur många glas behöver vi då", ["10 personer", "Humle"], [])], ""),
 ([("jag behöver nya vinglas", ["Kupa"], []), ("är de sköra", ["i disken", "inte gissa"], [VET]), ("finns det en större variant", ["62 cl"], [VET]), ("något mindre", ["42 cl"], [VET])], ""),
 ([("hon gillar champagne", ["Pärla"], []), ("lägg flöjten i korgen med presentinslagning", ["Klart", "548 kr", "presentinslagning och kort"], [])], "perla:1+ask"),
 ([("hur mycket champagne går det åt till 20 personer", ["7 flaskor"], []), ("och glas?", ["20 personer", "Pärla"], [VET]), ("vad är skillnaden på prosecco och champagne", ["Frankrike", "Italien"], ["Coupen är bred"]), ("hur länge håller en öppnad flaska", ["tre till fem dagar"], [VET])], ""),
 ([("whisky under 600 kr", ["Näsa"], []), ("vi är sex gäster och vi äter fisk", ["fisk och skaldjur", "Kupa Vitvin"], ["Näsa", "600"]), ("vad ska jag välja om jag har 1000 kr", ["ryms i budgeten"], ["6 glas", "12 glas"])], ""),
 ([("hur många cl är ett standardglas vin", ["12 till 15 cl", "12 gram"], []), ("vad är skillnaden på munblåst och maskingjort", ["formas för hand", "blir jämnt"], []), ("kan man ha varmt i dubbelväggade glas", ["Ja.", "Svävar"], []), ("hur högt är det högsta glaset", ["Pärla", "24 cm"], ["Bölja"])], ""),
 ([("glas till mocktails för barnkalas", ["highball"], []), ("12 barn", ["12 glas"], [VET]), ("lägg till tre paket", ["Klart", "Bölja Tumbler", "3 × ", "rekommenderar först"], [VET, "Highball"]), ("ta bort ett paket", ["Klart", "2 × "], ["fläckar"])], "bolja:2"),
 ([("present för 600 kr", ["ryms i budgeten"], []), ("hon älskar champagne", ["ryms i budgeten", "Pärla"], ["Kupa Vitvin"]), ("går det att köpa bara två", ["säljs i förpackningar"], [])], ""),
 ([("när är ni öppna", ["alltid öppen"], [VET]), ("hur ser jag mina beställningar", ["Mina köp"], [VET])], ""),
 ([("hur bjuder jag in vänner att rösta", ["Dela och få röster"], [VET]), ("kan jag få hjälp att välja mellan två glas", ["Kryssa i Jämför"], [VET]), ("glas till punsch", ["kall i små glas"], ["Bål"]), ("jag har redan vinglas, vad saknar jag då?", ["vanligast att sakna", "Bubbel", "Whisky"], ["Kupa"])], ""),
]
EN = [
 ([("i want glasses for gin and tonic", ["Highball"], []), ("how many do i need for ten people", ["Gin and tonic", "10 people"], ["Så här"]), ("add the first one", ["Done", "Highball"], []), ("remove it from my cart", ["Done", "removed"], ["borttaget"])], ""),
 ([("wine glasses for six people", ["6 glasses"], []), ("do you have something larger", ["62 cl"], ["not sure I understood"]), ("are they fragile", ["not guess"], ["not sure I understood"]), ("what does it all cost", ["2,097 kr", "6 people"], []), ("i'll take the first one with gift wrapping", ["Done", "With gift wrapping"], [])], "bourgogne:3+ask"),
 ([("i have six guests and we are having fish", ["fish and seafood"], ["My Glass Cabinet yet"]), ("can i write a menu for my dinner", ["Table Studio"], ["not sure I understood"]), ("i already have wine glasses, what am i missing", ["most often lack"], []), ("how do i invite friends to vote", ["Share and get votes"], ["not sure I understood"]), ("can i see the glass in my kitchen", ["See at home"], [])], ""),
]
fel = []
def kor(b, lang, samtal):
    for S, korg in samtal:
        c = b.new_context(viewport={"width": 1280, "height": 800}, reduced_motion="reduce", service_workers="block"); c.add_init_script(f"localStorage.setItem('skal-lang','{lang}')"); c.route("**/*gstatic*", lambda r: r.abort())
        pg = c.new_page(); err = []; pg.on("pageerror", lambda e: err.append(str(e))); pg.goto(B + "handla/"); pg.wait_for_timeout(500); pg.click(".conc-btn"); pg.wait_for_timeout(300)
        for q, ja, nej in S:
            a = ask(pg, q); sak = [x for x in ja if x not in a]; for_mycket = [x for x in nej if x in a]
            if sak or for_mycket: fel.append(f"{lang} '{q}': saknar {sak}, ska inte ha {for_mycket}. Svar: {a[:220]}")
        k = pg.evaluate(KORG)
        if k != korg: fel.append(f"{lang} '{S[0][0]}': varukorgen är {k!r}, skulle vara {korg!r}")
        if err: fel.append(f"skriptfel {err}")
        c.close(); print("ok" if not fel else "..", lang, S[0][0])
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None); kor(b, "sv", SV); kor(b, "en", EN); b.close()
print("\n".join(["FEL " + f for f in fel]) if fel else "\nSamtalen: allt stämmer"); raise SystemExit(1 if fel else 0)
