"""Version 68: ett realistiskt sortiment med serier, märken, länder och färger, så som riktiga leverantörer har dem.
Frågor och sökningar med namn ("har ni Vinova 11?", "italienska glas", "bruket afors", "vilka färger finns Riva i?"), svenska och engelska,
serierna varvade i Handla, färdiga set och bordet med glas som hör ihop och finns i lager, och raderna på mobil.
Kräver: npm run dev och npm run build (tests/out/site.src.js)."""
import json
import re
import sys
from concurrent.futures import ThreadPoolExecutor
import fragor
from fragor import sida, prova, sok, ok, fel, sync_playwright, B, SRC, M

# Formen: kategori, silhuett, drycker, volym, höjd, bredd, exempelbild, namnets ord
F = {"rb": ("vin", "rott", ["vin", "rott"], 68, 22.5, 10.8, "bourgogne", "Bourgogne"), "rx": ("vin", "rott", ["vin", "rott"], 60, 25, 10, "bourgogne", "Bordeaux"), "vv": ("vin", "vitt", ["vin", "vitt"], 40, 21.5, 8.2, "vitvin", "Vitvin"),
     "al": ("vin", "rott", ["vin", "rott", "vitt"], 48, 22, 9, "bourgogne", "Vinglas"), "fl": ("champagne", "flojt", ["champagne"], 21, 23.5, 6.8, "perla", "Champagneflöjt"), "co": ("champagne", "coupe", ["champagne", "cocktail"], 24, 15, 11, "coupe", "Coupe"),
     "wh": ("whisky", "whisky", ["whisky"], 19, 11.5, 6.6, "whisky", "Whiskyglas"), "tu": ("whisky", "tumbler", ["whisky", "cocktail"], 33, 9.5, 8.4, "bolja", "Tumbler"), "va": ("vatten", "tumbler", ["vatten"], 29, 9, 7.8, "bolja", "Vattenglas"),
     "hi": ("cocktail", "highball", ["cocktail", "vatten"], 36, 14.5, 6.8, "boljahigh", "Highball"), "ma": ("cocktail", "cocktail", ["cocktail"], 17, 17.5, 10, "nora", "Martiniglas"), "ol": ("ol", "ol", ["ol"], 42, 18.5, 8.3, "humle", "Ölglas"),
     "te": ("te", "te", ["te"], 35, 10, 9, "anga", "Teglas"), "es": ("kaffe", "dubbel", ["kaffe"], 8, 6.5, 6, "svavar", "Espressoglas"), "de": ("dessert", "dessert", ["dessert"], 24, 11, 10.5, "svala", "Dessertskål"), "ka": ("karaff", "karaff", ["vin", "vatten"], 130, 28, 19, "karaff", "Karaff")}
# Märke, land, serie, material, stil, pris per glas, disk, former, förpackning, färger
S = [("Glashütte Nord", "Tyskland", "Vinova 11", "Kristallglas", ["klassisk"], 189, "diskmaskin", "rb rx vv al fl va ka", 6, None),
     ("Glashütte Nord", "Tyskland", "Hansa", "Kristallglas", ["modern"], 98, "diskmaskin", "rx vv fl wh tu hi ol", 6, None),
     ("Glashütte Nord", "Tyskland", "Prova", "Kristallglas", ["klassisk"], 118, "diskmaskin", "al wh ol", 2, None),
     ("Cristallerie Saint-Rémy", "Frankrike", "Grand Domaine", "Munblåst kristall", ["lyx", "klassisk"], 690, "handdisk", "rb rx vv fl co va wh ka", 2, None),
     ("Cristallerie Saint-Rémy", "Frankrike", "Étoile", "Munblåst kristall", ["lyx", "vintage"], 540, "handdisk", "co ma tu hi", 2, None),
     ("Bruket Åfors", "Sverige", "Småland", "Klart glas", ["skandinavisk"], 78, "diskmaskin", "va hi ol de ka al", 6, None),
     ("Bruket Åfors", "Sverige", "Skärgård", "Färgat glas", ["skandinavisk", "fargstark"], 99, None, "va hi co de", 4, [["#3f6f8c", "havsblå"], ["#6f9f86", "sjögrön"], ["#dfe6e4", "klar"]]),
     ("Vetreria Lago", "Italien", "Riva", "Färgat glas", ["modern", "fargstark"], 189, "handdisk", "va co hi tu", 2, [["#b9853a", "bärnsten"], ["#6b6560", "rök"], ["#7c8450", "olivgrön"]]),
     ("Vetreria Lago", "Italien", "Notte", "Klart glas", ["modern"], 59, "diskmaskin", "al vv fl va hi ma", 6, None),
     ("O'Neill & Söner", "Skottland", "Classic", "Kristallglas", ["klassisk", "lyx"], 175, "diskmaskin", "wh tu hi ka", 2, None),
     ("O'Neill & Söner", "Skottland", "Peat", "Kristallglas", ["rustik"], 139, "diskmaskin", "wh tu", 1, None),
     ("Terma", "Danmark", "Duo", "Borosilikat", ["modern"], 119, "diskmaskin", "es te", 2, None)]
P = []
for mk, land, ser, mat, stil, kr, disk, former, pack, farg in S:
    for f in former.split():
        cat, sh, dr, vol, h, d, img, ord_ = F[f]; n = len(P); pk = 1 if f == "ka" else pack; per = kr * (5 if f == "ka" else .8 if f == "va" else 1.12 if f in ("rb", "rx") else 1)
        P.append({"id": "g" + chr(97 + n // 26) + chr(97 + n % 26), "name": f"{ser} {ord_}", "brand": mk, "mat": mat, "series": ser, "cat": cat, "shape": sh, "drinks": dr, "occ": ["middag", "fest"], "style": stil,
                  "props": [x for x in ("munblast" if "Munbl" in mat else 0, "kristall" if "ristall" in mat else 0, disk, "fargat" if farg else 0) if x], "vol": vol, "h": h, "d": d, "pack": pk, "price": round(per * pk / 10) * 10 - 1,
                  "img": img, "pop": 5, "sup": "ABC"[n % 3], "origin": land, "weight": vol * 3 if n % 4 else None, "lead": "fritt" if ser == "Vinova 11" and f == "fl" else None,
                  "colors": [x[0] for x in farg] if farg else None, "cnames": [x[1] for x in farg] if farg else None, "avail": False if f"{ser} {ord_}" in ("Vinova 11 Vattenglas", "Étoile Coupe") else None})
P = [{k: v for k, v in p.items() if v is not None} for p in P]
i = SRC.index("const P=["); j = SRC.index("\n];", i) + 3
fragor.SRC = SRC[:i] + "const P=" + json.dumps(P, ensure_ascii=False) + ";" + SRC[j:]
fragor.NAMN = re.compile("|".join(re.escape(x) for x in sorted({p["name"] for p in P} | {p["series"] for p in P} | {p["brand"] for p in P} | {"Kupa", "SKÅL"}, key=len, reverse=True)))
VET = "Jag är inte säker"; VETE = "not sure I understood"

SV = [
    ("har ni Vinova 11?", ["Vinova 11 är en serie med 7 glas", "Se hela serien"], [VET]), ("har ni vinova", ["är en serie med 7 glas"], [VET]), ("vad kostar Hansa?", ["Priset är", " till ", "per glas"], [VET]), ("berätta om Grand Domaine", ["är en serie med 8 glas"], [VET]),
    ("vad är skillnaden mellan Vinova 11 Bourgogne och Hansa Bordeaux?", ["Här är skillnaden", "68 cl", "60 cl"], ["Pinot Noir"]), ("Vinova eller Hansa?", ["Vinova 11 är en serie", "Hansa är en serie", "Tillverkas i Tyskland"], [VET]),
    ("är Grand Domaine handgjort?", ["Ja, hela serien är munblåst"], ["Några av dem"]), ("vilka färger finns Riva i?", ["Finns i bärnsten, rök och olivgrön"], ["Skärgård"]), ("finns Skärgård i rosa?", ["Den färgen finns inte", "havsblå"], []), ("finns Skärgård i grönt", ["Ja, den färgen finns"], []),
    ("har ni blå glas?", ["finns i den färgen", "Skärgård"], ["Riva"]), ("har ni röda glas?", ["Den färgen står inte"], []), ("tål Hansa diskmaskin?", ["Tål diskmaskin enligt tillverkaren"], [VET]), ("tål Skärgård diskmaskin?", ["inte verifierat"], []),
    ("innehåller Vinova bly?", ["1 av 7 glas i serien är blyfria", "För de andra saknas uppgiften"], []), ("var tillverkas Classic?", ["Tillverkas i Skottland"], ["Danmark"]), ("vem tillverkar Grand Domaine?", ["Märket är Cristallerie Saint-Rémy", "Frankrike"], [VET]), ("vem gör Riva Coupe?", ["Vetreria Lago", "Italien"], []),
    ("italienska glas", ["De här tillverkas i Italien", "Se alla i butiken"], [VET, "skickar bara"]), ("glas från Italien", ["De här tillverkas i Italien"], [VET]), ("glas från danmark", ["De här tillverkas i Danmark"], ["skickar bara"]), ("japanska glas", ["Inget glas i butiken tillverkas i Japan"], []), ("whiskyglas från Skottland", ["Classic Whiskyglas"], ["Hansa"]),
    ("skickar ni till Danmark?", ["leverans"], ["De här tillverkas"]), ("italienskt vin, vilket glas passar?", ["förslag"], ["De här tillverkas"]), ("har ni butik i Tyskland?", ["på nätet"], ["De här tillverkas", "skickar bara"]),
    ("finns Étoile Coupe i lager?", ["slut just nu"], []), (">när kommer den in igen?", ["vet vi inte", "Grand Domaine Coupe"], ["Leveranstiden står"]), ("är hela Vinova i lager?", ["Vinova 11 Vattenglas", "Resten är i lager"], []),
    ("hur lång leveranstid har Vinova?", ["hemma senast", "Visningsversion: tiderna är exempel"], []), ("hur lång leveranstid har Peat Tumbler?", ["hemma senast"], ["Låg och stadig"]), ("kan jag köpa ett glas i taget?", ["säljs styckvis", "Peat"], ["Hansa"]), ("jag vill köpa ett enda whiskyglas", ["säljs styckvis", "Peat Whiskyglas"], []), ("finns Peat Whiskyglas som 6-pack?", ["säljs styckvis"], []),
    ("jag har redan Hansa Bordeaux, vad passar till?", ["passar bredvid"], ["Passar till: rött vin"]), ("Hansa till rödvin", ["har det här till rött vin", "Hansa Bordeaux"], ["Vinova"]), ("har Notte ett whiskyglas?", ["Det glaset finns inte i serien"], []), ("liknande glas som Grand Domaine fast billigare", ["liknande stil till lägre pris"], ["Notte"]),
    ("glas i kristall", ["De här är i kristall"], []), ("vilka serier har ni?", ["Bruket Åfors: Skärgård, Småland", "Terma: Duo"], [VET]), ("vilka märken har ni", ["Vetreria Lago", "O'Neill"], [VET]), ("ta två av Hansa Vitvin", ["Klart", "1 × 6-pack"], []),
    ("jag vill prova några vinglas", [], ["Prova är en serie"]), ("ett klassiskt whiskyglas", [], ["Classic är en serie"]),
]
EN = [
    ("do you have Vinova 11?", ["is a series with 7 glasses"], [VETE]), ("what is the difference between Vinova 11 Bourgogne and Hansa Bordeaux?", ["Here is the difference"], ["Pinot Noir"]), ("which colours does Riva come in?", ["amber, smoke and olive green"], [VETE]), ("does Skärgård come in green?", ["that colour is available"], []),
    ("Italian glasses", ["These are made in Italy"], [VETE]), ("which glasses are made in Sweden?", ["These are made in Sweden"], []), ("Japanese glasses", ["No glass in the shop is made in Japan"], []), ("where is Classic made?", ["Made in Scotland"], ["parcel"]), ("who makes Grand Domaine?", ["The brand is", "France"], [VETE]),
    ("how much is Grand Domaine?", ["per glass"], ["is a series with"]), ("does Vinova contain lead?", ["1 of 7 glasses in the series are lead-free"], []), ("is Étoile Coupe in stock?", ["sold out"], []), (">when will it be back?", ["do not know when"], []), ("can I buy a single glass?", ["sold singly", "Peat"], []), ("which series do you have?", ["These are the series"], [VETE]),
    ("two of Hansa Vitvin please", ["Done", "1 × 6-pack"], []), ("is the whole Vinova series in stock?", ["The rest is in stock"], []), ("similar to Grand Domaine but cheaper", ["similar style at a lower price"], []), ("Hansa for red wine", ["has this for red wine"], []), ("do you ship to Denmark?", [], ["These are made"]), ("crystal glasses", ["These are crystal"], []),
]
SSV = [("bruket afors", ["Bruket Åfors", "Småland Vattenglas"], ["Vi hittar inget"]), ("oneill whisky", ["O'Neill", "4 träffar"], ["Hansa"]), ("etoile", ["Étoile", "4 träffar"], ["Visar resultat för"]), ("vinova rödvin", ["Vinova 11 Bourgogne"], ["Hansa"]), ("grand domaine karaff", ["1 träff", "Grand Domaine Karaff"], []),
       ("svenska vattenglas", ["Sverige", "4 träffar", "Småland Vattenglas"], ["Hansa"]), ("italienska glas", ["Italien", "10 träffar"], ["Vi hittar inget"]), ("skottland", ["6 träffar"], []), ("småland blå", ["Skärgård"], ["skickar bara"]), ("havsblå", ["Skärgård Vattenglas", "4 träffar"], ["Riva"]), ("styckvis", ["2 träffar", "Peat"], ["Glasen säljs i förpackningar"]), ("åfors", ["10 träffar"], [])]
SEN = [("italian glasses", ["Italy", "10 results"], []), ("vinova", ["7 results"], []), ("blue", ["Skärgård"], [])]


def svenska():
    with sync_playwright() as pw:
        b, p = sida(pw, "sv"); prova(p, SV, "sv"); sok(p, SSV, "sv")
        # Visa i butiken tar med serien och landet
        p.evaluate("()=>{const i=document.getElementById('sIn');i.value='svenska vattenglas';i.dispatchEvent(new Event('input'))}"); p.click("[data-sall]"); p.wait_for_timeout(500)
        ok("Sverige" in p.inner_text("#activeF") and p.inner_text("#count").startswith("5 "), f"Visa i butiken: {p.inner_text('#activeF')!r} {p.inner_text('#count')}")
        b.close()


def engelska():
    with sync_playwright() as pw:
        b, p = sida(pw, "en"); prova(p, EN, "en"); sok(p, SEN, "en")
        # Serier med siffror i namnet ska inte stoppa översättningen
        p.keyboard.press("Escape"); p.evaluate("id=>{window.__ev('openProduct(\"'+id+'\")');}", next(x["id"] for x in P if x["name"] == "Vinova 11 Bourgogne")); p.wait_for_timeout(900)
        t = p.evaluate("()=>{document.querySelectorAll('#modal details').forEach(d=>d.open=true);return document.getElementById('modal').innerText}")
        ok("Watch the Vinova 11 series" in t and "serien" not in t, "serien på produktsidan: " + str([x for x in t.split(chr(10)) if "erie" in x])); b.close()


def butiken():
    N = {p["name"]: p for p in P}
    with sync_playwright() as pw:
        b, p = sida(pw, "sv", "handla/")
        L = p.evaluate("[...document.querySelectorAll('#products .card h3')].map(x=>x.textContent.trim())"); ser = [N[x]["series"] for x in L if x in N]
        ok(len(ser) > 40 and all(len(set(ser[i:i + 3])) == 3 for i in range(0, 12)), f"serierna ska varvas först i Handla: {L[:12]}")
        ok(L[-2:] and {"Vinova 11 Vattenglas", "Étoile Coupe"} == set(L[-2:]), f"slutsålda sist: {L[-3:]}")
        ok(p.evaluate("[...document.querySelectorAll('#facets [data-fk=land]')].length") == 6, "filtret Tillverkad i ska ha sex länder")
        # Seten: glas som hör ihop, i lager och inte bara de dyraste
        for n, S0 in p.evaluate("()=>window.__ev('SETS.map(x=>[x.name,x.it.map(([id])=>byId[id].name)])')"):
            pr = [N[x]["price"] / N[x]["pack"] for x in S0 if N[x]["cat"] != "karaff"]
            ok(all(N[x].get("avail", True) for x in S0), f"setet {n} har slutsålda glas: {S0}"); ok(max(pr) / min(pr) < 3, f"setet {n} blandar dyrt och billigt: {S0} {pr}"); ok(max(pr) < 400, f"setet {n} har bara de dyraste: {S0}")
        bord = p.evaluate("()=>window.__ev('ROLES.map(r=>T.pick[r[0]]).map(id=>[byId[id].name,inStock(byId[id])])')"); ok(all(x[1] for x in bord), f"bordet börjar med slutsålda glas: {bord}")
        # Lagret kommer först när Shopify har svarat: seten och bordet byter, men inte det kunden själv har valt
        r = p.evaluate("""()=>window.__ev(`(()=>{const v=ROLES.find(r=>r[0]==="vin"),w=ROLES.find(r=>r[0]==="vatten"),eget=v[2].find(id=>id!==T.pick.vin);T.pick.vin=eget;const ut=[byId[T.pick.vatten],byId[eget],byId[SETS[0].it[0][0]]];ut.forEach(p=>p.avail=false);lagerVal();
          const s=[ut[0].id!==T.pick.vatten,T.pick.vin===eget,SETS[0].it.every(([id])=>inStock(byId[id]))];ut.forEach(p=>delete p.avail);return s})()`)"""); ok(r == [True, True, True], f"när lagret kommer: {r}")
        b.close()
        for w in (320, 360, 390):
            b, p = sida(pw, "sv", "handla/"); p.set_viewport_size({"width": w, "height": 780})
            p.goto(B + "handla/vinglas/", wait_until="load"); p.wait_for_timeout(350)
            h = p.evaluate("document.querySelector('.gridbar').getBoundingClientRect().height"); ok(h < 60, f"{w}: filter, antal och sortering ska ligga på en rad, är {h} hög")
            p.goto(B + "varumarken/", wait_until="load"); p.wait_for_timeout(350)
            k = p.evaluate("""()=>[...document.querySelectorAll('#brandList .bcard')].filter(c=>{const a=document.createRange();a.selectNodeContents(c.querySelector('b'));const x=a.getBoundingClientRect(),y=c.querySelector('.small-btn').getBoundingClientRect();return x.right>y.left-4&&x.bottom>y.top&&x.top<y.bottom}).map(c=>c.querySelector('b').textContent)""")
            ok(not k, f"{w}: märkets namn ligger på knappen: {k}"); b.close()


if __name__ == "__main__":
    with ThreadPoolExecutor(3) as ex:
        for f in [ex.submit(x) for x in (svenska, engelska, butiken)]: f.result()
    if fel: print(len(fel), "fel"); sys.exit(1)
    print(f"ok: {len(P)} glas i {len(S)} serier, {len(SV)} svenska frågor, {len(EN)} engelska, {len(SSV) + len(SEN)} sökningar")
