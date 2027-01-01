"""Version 69: köpet i samtalet och kundernas egna ord. Kör talk() direkt i sidan, så att hundratals repliker tar några sekunder.
Varje samtal är (replik, ord som ska finnas, ord som inte får finnas), och sist varukorgen efteråt. Frågorna kommer från testkunder
som inte hade sett koden. Ett nytt fel: lägg repliken här, rätta och kör om."""
import os, re, sys
from playwright.sync_api import sync_playwright
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + "/"; M = "/* En form som saknar silhuett"
src = open(R + "tests/out/site.src.js", encoding="utf8").read(); assert M in src
src = src.replace(M, "window.__ev=__s=>eval(__s);\n" + M, 1)
VET = "inte säker på att jag förstod"; VETE = "not sure I understood"
# --- Samtal: köp, ändra antal, hoppa över, summan, töm
SV = [
 # --- Testkunden i version 69: tråden i samtalet (0539-trad.js)
 ([("hej, jag behöver nya rödvinsglas", ["Bourgogne", "Vitvin"], []), ("vad kostar de", ["699 kr", "649 kr"], []), ("ta 3 paket", ["Klart", "Kupa Bourgogne", "rekommenderar först"], ["Vitvin"]), ("hur mycket blir det totalt", ["2 097 kr"], ["1 947 kr"]), ("ta bort ett paket", ["2 × 2-pack", "1 398 kr"], ["låter vi bli"])], "bourgogne:2"),
 # Två likvärdiga vinglas: då frågar chatten, säger båda priserna och köper inget förrän kunden har valt
 ([("vad har ni för vinglas", ["Bourgogne", "Vitvin"], []), ("ta 3 paket", ["Vilket av dem?"], ["Klart"]), ("hur mycket blir det totalt", ["beror på", "2 097 kr", "1 947 kr"], ["Klart"]), ("den första", ["Klart"], [])], "bourgogne:3"),
 ([("vilket glas passar till ipa", ["Humle"], []), ("vi är 6 personer", ["2 × 4-pack"], []), ("ok lägg i så det räcker", ["Klart"], []), ("och frakten?", ["39 kr"], [])], "humle:2"),
 ([("ska ha middag för 8 på lördag", ["Vad ska ni dricka"], []), ("rött till maten och bubbel innan", ["Bourgogne", "Pärla"], []), ("vad kostar allt", ["4 792 kr"], []), ("för dyrt, finns det nåt billigare", ["2 596 kr", "Skölj det emellan"], []), ("lägg bubbelglasen i korgen", ["Klart"], ["Vilket av dem"])], "vitvin:4"),
 ([("whiskyglas", ["Näsa"], []), ("nej då tar jag två såna", ["Klart"], []), ("ändra till en", ["det minsta du kan köpa"], []), ("vad är summan", ["399 kr"], [])], "whisky:1"),
 ([("har ni kaffekoppar", ["Glöd"], []), ("vilka färger finns", ["Finns i en färg"], [VET]), ("tål de mikro", ["Glöd", "vill inte gissa"], []), ("lägg till en förpackning", ["Vilket av dem?"], []), ("lägg till två teglas också", ["Klart", "Ånga"], [])], "anga:1"),
 ([("vad är det för skillnad på highball och tumbler", ["låg och bred"], []), ("vilken är bäst till gin och tonic", ["Jag hade tagit Bölja Highball"], []), ("jag tar den", ["Klart"], []), ("i grönt tack", ["finns i den färgen", "Skriv den till oss"], ["Klart"]), ("hur många glas blir det", ["4-pack"], [])], "boljahigh:1"),
 ([("köp 2 kupa vitvin", ["Klart"], []), ("och 1 kupa bourgogne", ["1 348 kr"], []), ("nej förresten ta bort bourgogne", ["borttaget", "Kupa Vitvin"], []), ("vad har jag i korgen", ["649 kr"], ["699"])], "vitvin:1"),
 ([("hur lång är leveranstiden", ["senast"], []), ("vad kostar det", ["39 kr", "89 kr"], ["Bourgogne"])], ""),
 ([("vi ska gifta oss i juni, 60 gäster", ["60"], []), ("vi vill ha bubbel till skålen", ["30 × 2-pack"], []), ("vad kostar det", ["14 970 kr", "60 personer"], []), ("kan gästerna köpa glasen till oss istället", ["Bröllopslistan", "markerar"], [VET])], ""),
 ([("jag vill ha dessertskålar", ["Svala"], []), ("fyra räcker", ["399 kr"], []), ("och en karaff", ["Kupa Karaff"], []), ("hur mycket blir allt", ["1 298 kr"], []), ("är det fri frakt då", ["Ja.", "1 298 kr"], [])], ""),
 ([("vilket glas till negroni", ["Bölja Tumbler"], []), ("och till martini", ["Nora"], []), ("vilken av dem tål diskmaskin", ["Tål diskmaskin", "handdisk"], []), ("då tar jag den", ["Klart"], [])], "bolja:1"),
 ([("min man är kaffenörd", ["Glöd"], []), ("vad är bäst till espresso", ["Svävar"], []), ("finns det större", ["Glöd", "Ånga"], []), ("ta två av de första", ["Klart", "Svävar"], [])], "svavar:1"),
 ([("jag dricker mest vitt vin", ["Vitvin"], []), ("finns det nåt under 300", ["Inget glas till den drycken", "649 kr"], ["Humle", "Bölja"]), ("ok vad är billigast då", ["Kupa Vitvin", "649 kr"], ["Humle"])], ""),
 ([("lägg 4 champagneflöjter i varukorgen", ["2 × 2-pack"], []), ("jag menade 4 paket", ["4 × 2-pack"], []), ("nej vänta, jag vill ha coupe istället", ["Sval Coupe", "4 × 2-pack"], ["Pärla"]), ("hur många har jag nu", ["Sval Coupe"], [])], "coupe:4"),
 ([("är glasen blyfria", ["vill inte gissa"], []), ("hur vet jag det", ["frågar vi tillverkaren"], [VET]), ("min fru är gravid så det är viktigt", ["inte är av kristall", "1177"], []), ("finns det något utan kristall", ["inte av kristall", "Svävar"], ["Nora"])], ""),
 ([("jag vill duka för sex", ["6"], []), ("vi äter oxfilé och dricker rött", ["Bourgogne"], []), ("och vatten", ["Bourgogne", "Bölja"], []), ("välj det billigaste", ["Kupa Vitvin", "2 705 kr"], []), ("lägg allt i korgen", ["Klart"], [])], "vitvin:3,bolja:2"),
 ([("bölja tumbler", ["Bölja"], []), ("finns den i blått", ["grön, bärnsten och rök"], []), ("okej grön då", ["finns i den färgen"], ["Klart"]), ("två förpackningar", ["Klart"], []), ("ta en till", ["3 × 4-pack"], [])], "bolja:3"),
 ([("ölglas tack", ["Humle"], []), ("ta 2", ["Klart"], []), ("och något till min fru som dricker rosé", ["Vitvin"], []), ("lägg i det med", ["Klart", "Kupa Vitvin"], []), ("ta bort ölen", ["borttaget", "Humle"], []), ("vad är kvar", ["Kupa Vitvin"], ["Humle"])], "vitvin:1"),
 ([("mitt glas gick sönder", ["Ett gick sönder"], []), ("det var ett kupa bourgogne", ["2-pack", "699 kr", "reklamera"], []), ("kan jag köpa ett löst", ["går inte att köpa"], ["Klart"]), ("okej köp ett paket", ["Klart"], [])], "bourgogne:1"),
 ([("vad kostar nora", ["459 kr"], []), ("och näsa", ["399 kr"], []), ("vilken är billigast", ["Näsa", "399 kr"], []), ("ta båda", ["Klart"], []), ("hur mycket sparar jag om jag bara tar den ena", ["399 kr mindre", "459 kr mindre"], [])], "nora:1,whisky:1"),
 ([("jag vill ha något färgglatt", ["Bölja"], []), ("inte grönt", ["bärnsten"], ["grön "]), ("finns det till kaffe", ["inget i färg"], []), ("ok strunta i kaffe, visa nåt till drinkar", ["Nora"], ["Glöd"]), ("under 400", ["Bölja Tumbler"], ["Glöd"])], ""),
 ([("tre viner, ett vitt och två röda", ["Bourgogne", "Vitvin"], []), ("räcker ett glas var?", ["ett vinglas per person räcker"], []), ("lägg till karaffen också", ["Karaff"], [])], "karaff:1"),
 ([("ska fylla skåpet i första lägenheten med glas för under 1500 kr, vad tar jag", ["1 377 kr", "Vitvin", "Bölja", "Humle"], []), ("ta allt", ["Klart"], [])], "vitvin:1,bolja:1,humle:1"),
 # --- Granskaren i version 69: meningar som förr la glas i varukorgen utan att någon bett om det
 *[([("berätta om kupa bourgogne", ["Bourgogne"], []), (q, [], ["Klart."])], "") for q in ("jag vill ha ett större glas", "vi ska ha 12 gäster", "vi behöver 6 st", "jag behöver glas till 6 personer", "köper jag för 800 kr får jag fri frakt då", "beställer jag idag, när kommer de?", "det jag undrar är om den tål maskin", "den jag har hemma är högre", "alla jag känner dricker bubbel", "jag vill ha något mindre", "köp inte 4 humle", "jag har tappat ett av mina två, kan jag köpa ett nytt", "ska jag ta den?", "vad tar ni i frakt", "jag tar hellre något i färg om det finns")],
 ([("köp två näsa", ["Klart"], []), ("och vi är 8 som dricker öl", ["8 glas", "Humle"], ["Klart."])], "whisky:1"),
 ([("rött, vatten och bubbel för sex", ["6 personer"], []), ("vad är skillnaden på bourgogne och vitvin", ["skillnaden"], []), ("jag tar båda", ["Klart"], [])], "bourgogne:3,vitvin:3"),
 ([("köp två bourgogne", ["Klart"], []), ("glas till öl", ["Humle"], []), ("jag tar två paket", ["Humle", "2 × 4-pack"], [])], "bourgogne:1,humle:2"),
 ([("rött, vitt och bubbel för sex", ["6 personer"], []), ("ta allt", ["Klart"], []), ("ta bort den andra", ["borttaget", "Vitvin"], [])], "bourgogne:3,perla:3"),
 ([("rött, vitt och bubbel för sex", ["6 personer"], []), ("ta allt", ["Klart"], []), ("ta bort det billigaste", ["borttaget", "Pärla"], []), ("ta bort den", ["redan borta"], [])], "bourgogne:3,vitvin:3"),
 ([("ta två bourgogne", ["Klart"], []), ("töm varukorgen", ["tom"], []), ("ta två vitvin", ["Klart"], []), ("ångra", ["borttaget igen"], [])], ""),
 ([("köp 4 bourgogne och 4 vitvinsglas", ["Klart", "Bourgogne", "Vitvin"], [])], "bourgogne:2,vitvin:2"),
 ([("köp 8 humle", ["Klart"], []), ("ta bort 4 humle", ["1 × 4-pack"], [])], "humle:1"),
 ([("berätta om kupa bourgogne", ["Bourgogne"], []), ("jag tar den utan inslagning", ["Klart"], ["presentinslagning"])], "bourgogne:1"),
 ([("ta 47 paket humle", ["Klart"], []), ("ta 5 paket humle till", ["högst 48"], []), ("ångra", [], [])], "humle:47"),
 ([("jag behöver champagneglas till 12 personer", ["12 glas", "6 × 2-pack"], []), ("finns det billigare", ["Lägre pris än så"], []), ("ok jag tar dom", ["Klart"], [VET])], "perla:6"),
 ([("har ni nåt till whisky", ["Näsa"], []), ("lägg ett paket i varukorgen", ["1 × 2-pack, 399 kr"], []), ("jo och slå in det också", ["Med presentinslagning"], [])], "whisky:1+ask"),
 ([("Vi ska ha middag för 8, rött vin och vatten", ["8 personer", "Bourgogne", "Bölja"], []), ("går vattenglasen att få i grönt?", ["Bölja Tumbler"], []), ("hur mycket blir allt", ["3 554 kr", "8 personer"], [VET]), ("köp allt", ["Klart"], [])], "bourgogne:4,bolja:2"),
 ([("present till pappa, han dricker öl", ["Humle"], []), ("max 400 kr", ["Humle"], []), ("hur många glas är det i", ["4-pack"], ["Hemma räcker"]), ("bra, jag tar en sån", ["Klart"], ["Läs guiden"])], "humle:1"),
 ([("vilket glas till martini", ["Nora"], []), ("nej det andra", ["Sval Coupe"], []), ("hur högt är det", ["16 cm"], []), ("ta två såna", ["Klart", "1 × 2-pack"], [])], "coupe:1"),
 ([("berätta om kupa vitvin", ["Kupa Vitvin"], []), ("finns den större", ["Bourgogne"], []), ("vad skiljer dom", ["42 cl", "62 cl"], ["Glasguiden"]), ("jag tar den större, 6 glas", ["Klart"], [])], "bourgogne:3"),
 ([("behöver glas till gin och tonic", ["Highball"], []), ("vi är 10 st", ["10 personer"], []), ("vad kostar det", ["1 347 kr"], []), ("lägg i korgen", ["Klart"], []), ("gör det till 14 istället", ["4 × 4-pack"], [])], "boljahigh:4"),
 ([("till min syster, en present", ["förslag"], []), ("hon gillar te", ["Ånga"], []), ("runt 350", ["Ånga Teglas", "ryms i budgeten"], [VET, "Glöd"])], ""),
 ([("har ni ölglas", ["Humle"], []), ("får en 50 cl öl plats", ["Nej", "40 cl"], []), ("men en 33:a då", ["Ja", "33 cl"], [VET]), ("då tar jag 8 st", ["Klart"], [])], "humle:2"),
 ([("Vilket är det dyraste ni har", ["Bourgogne"], []), ("och det billigaste", ["Humle", "87 kr"], []), ("ta ett av varje", ["Klart"], []), ("vad blir summan", ["1 048 kr"], [])], "bourgogne:1,humle:1"),
 ([("jag har 1500 kr och vill ha vinglas", ["ryms i budgeten"], []), ("rött och vitt", ["1 348 kr"], []), ("hur många får jag för pengarna", ["1 500 kr", "1 348 kr"], ["Det är olika"]), ("köp det", ["Klart"], [])], "bourgogne:1,vitvin:1"),
 ([("vilket glas till champagne", ["Pärla"], []), ("okej, ge mig 4 glas", ["Vilket av dem?"], []), ("och 4 vitvinsglas också", ["Kupa Vitvin", "Och vilket av de här"], []), ("den första", ["Pärla"], [])], "vitvin:2,perla:2"),
 ([("bölja tumbler", ["Bölja"], []), ("jag tar 3 paket", ["3 × 4-pack"], []), ("nej förresten ta bara 2", ["2 × 4-pack"], [])], "bolja:2"),
 ([("vad kostar frakten", ["39 kr"], []), ("och om jag handlar för 900", ["fri"], ["Läs guiden"]), ("och om jag handlar för 300", ["39 kr", "799 kr"], []), ("hur lång tid tar det", ["vardagar", "senast"], [])], ""),
 ([("vad behöver jag till en kräftskiva för 15", ["15 personer"], []), ("hur många snapsglas", ["finns inte"], []), ("har ni inga?", ["Nej"], [VET]), ("ok bara ölglasen då", ["15 glas", "4 × 4-pack"], [])], ""),
 ([("vilket glas till espresso", ["Svävar"], []), ("håller det värmen", ["dubbelväggat"], []), ("ta 4", ["Klart"], []), ("och 4 stora kaffekoppar", ["Glöd"], []), ("vad kostar allt ihop", ["1 496 kr"], [])], "svavar:2,kaffe:2"),
 ([("jag vill ha cocktailglas", ["Nora"], []), ("inte nora", ["Sval Coupe"], ["Nora"]), ("nåt för handen utan fot", ["Bölja"], ["Sval"]), ("den första, ett paket", ["Klart"], [])], "boljahigh:1"),
 ([("ett glas gick sönder när paketet kom", ["reklamera"], []), ("det var ett bourgogneglas", ["ordernumret"], ["förslag"]), ("vad gör jag", ["reklamera"], [VET])], ""),
 ([("nora cocktailglas", ["Nora"], []), ("måste den handdiskas", ["handdisk"], []), ("finns det nåt liknande som tål maskin", ["Sval Coupe"], ["Nora Cocktailglas 230"]), ("ta det, två paket", ["Klart"], [])], "coupe:2"),
 ([("vi gifter oss i juni", ["Grattis", "Bröllopslistan"], [VET]), ("100 gäster", ["100"], []), ("bubbel och rödvin", ["50 × 2-pack", "högst 48"], []), ("vad kostar det", ["59 900 kr", "100 personer"], [])], ""),
 ([("dessertskålar till 6", ["Svala", "798 kr"], ["Skåla kupa"]), ("vad kan man ha i dom", ["Svala"], [VET]), ("hur många blir över", ["2 glas över"], ["Det är olika"]), ("köp", ["Klart"], [])], "svala:2"),
 ([("hur gör man en daiquiri", ["6 cl ljus rom"], []), ("vilket glas då", ["Sval Coupe"], [VET]), ("ta två", ["Klart"], []), ("vad har jag i varukorgen", ["Sval Coupe", "549 kr"], [VET])], "coupe:1"),
 ([("teglas", ["Ånga"], []), ("vad heter det", ["Ånga Teglas"], [VET]), ("den första", ["Ånga"], []), ("lägg i 3 paket", ["3 × 2-pack"], []), ("töm varukorgen", ["tom"], [VET])], ""),
 ([("glas till rom", ["Näsa"], []), ("han dricker den utan is", ["Utan is", "Näsa"], [VET]), ("nåt under 500", ["Näsa"], ["Glöd", "Nora"]), ("ta den med gravyr", ["Klart", "Gravyren"], [])], "whisky:1"),
 ([("Jag vill duka för 6", ["6"], []), ("rött vitt vatten och bubbel", ["6 personer", "Pärla"], []), ("hoppa över bubblet", ["Bourgogne"], ["Pärla", "Sval"]), ("vad kostar resten", ["4 802 kr"], []), ("lägg allt i korgen", ["Klart"], [])], "bourgogne:3,vitvin:3,bolja:2"),
 ([("vinglas till vitt vin", ["Kupa Vitvin"], []), ("jag vill ha den första", ["Klart"], []), ("4 glas blir bra", ["2 × 2-pack"], [VET]), ("eller förresten, 6", ["3 × 2-pack"], [VET]), ("och slå in dom", ["presentinslagning"], [])], "vitvin:3+ask"),
 ([("champagneglas till tolv", ["12 glas"], []), ("köp flöjterna", ["6 × 2-pack"], []), ("en förpackning till", ["7 × 2-pack"], []), ("ta bort en", ["6 × 2-pack"], [])], "perla:6"),
 ([("duka för 10 med rött, öl och vatten", ["10 personer", "Humle"], []), ("skippa ölet", ["Bourgogne"], ["Humle"]), ("lägg till kaffe", ["Svävar"], []), ("vad landar allt på", ["6 127 kr"], []), ("beställ allt", ["Klart"], [])], "bourgogne:5,bolja:3,svavar:5"),
 ([("vad kostar bourgogne", ["699 kr"], ["Kupa Vitvin"]), ("jag tar två paket", ["2 × 2-pack"], []), ("nej ett räcker", ["1 × 2-pack"], [])], "bourgogne:1"),
 ([("rödvin och vitvin till 4", ["4 personer"], []), ("bara rödvinsglas", ["Bourgogne"], ["Kupa Vitvin"]), ("okej köp", ["Klart"], []), ("ok beställ", ["ligger i varukorgen"], [])], "bourgogne:2"),
 ([("vilket är det största vinglaset", ["Bourgogne"], []), ("och det minsta", ["Kupa Vitvin"], ["Humle"]), ("båda tack", ["Klart"], [VET])], "bourgogne:1,vitvin:1"),
 ([("jag vill ha 3 bourgogne och 2 humle", ["Bourgogne", "Humle"], []), ("nej 6 bourgogne", ["3 × 2-pack"], []), ("vad blir det", ["2 446 kr"], [])], "humle:1,bourgogne:3"),
 ([("jag behöver dricksglas till 8", ["8 glas"], []), ("dom är fina, jag tar den första", ["Klart"], ["Läs guiden"]), ("byt till 12", ["3 × 4-pack"], [VET]), ("töm korgen", ["tom"], []), ("ångra", ["Bölja"], ["ångerrätt"])], "bolja:3"),
 ([("vad säger du om nora", ["Nora"], []), ("för litet", ["rymmer mer", "Sval"], [VET])], ""),
 ([("en karaff", ["Kupa Karaff"], []), ("ja tack", ["varukorgen?"], []), ("ta bort karaffen", ["låter vi bli"], ["Klart"])], ""),
 ([("present till mamma", ["förslag"], []), ("hon gillar kaffe", ["Glöd"], []), ("max 300", ["Svävar"], ["Glöd"]), ("kör på den första", ["Klart"], []), ("med presentinslagning", ["348 kr"], [])], "svavar:1+ask"),
 # Testkund 2: peka, byta, ta resten och småprata utan att chatten glömmer glaset (05395-grund.js)
 ([("hej behöver rödvinsglas", ["Kupa Bourgogne"], []), ("ok vi är sex st", ["3 × 2-pack"], []), ("ta det", ["Klart", "Kupa Bourgogne", "rekommenderar först"], ["Vitvin"]), ("vad blir allt", ["2 097 kr"], ["4 044"])], "bourgogne:3"),
 ([("visa vinglas", ["Kupa"], []), ("ta dem", ["Vilket av dem?"], ["Klart"]), ("vad blir allt", ["beror på"], ["Klart"])], ""),
 ([("jag vill ha två champagneglas", ["Pärla"], []), ("de höga", ["24 cm hög"], []), ("lägg i korgen", ["Klart", "Pärla"], []), ("nej förresten ta de låga istället", ["Klart", "Sval Coupe"], ["Pärla"])], "coupe:1"),
 ([("vad kostar karaffen", ["899 kr"], []), ("oj dyrt", ["Lägre pris"], ["Kristall eller vanligt"]), ("nä då kör vi på den ändå", ["Klart", "Kupa Karaff"], [VET])], "karaff:1"),
 ([("ta 12 ölglas", ["3 × 4-pack"], []), ("och 8 vattenglas", ["2 × 4-pack"], []), ("ta bort allt utom ölglasen", ["Humle"], ["Bölja"])], "humle:3"),
 ([("vilka glas till martini", ["Nora"], []), ("får det plats", ["Nora", "17 cm"], ["Bourgogne"]), ("ta fyra glas", ["Klart", "Nora"], [])], "nora:2"),
 ([("har ni flöjter", ["Pärla"], []), ("vad är skillnaden mot de andra champagneglasen", ["Coupen"], []), ("vilken skulle du ta", ["Sval Coupe"], []), ("ok den", ["Ska jag lägga", "Sval Coupe"], ["Klart"]), ("vi är 6", ["3 × 2-pack", "Sval Coupe"], ["Pärla"]), ("nej 8", ["4 × 2-pack"], [VET]), ("ja tack", ["Klart"], [])], "coupe:4"),
 ([("bröllop 60 gäster", ["60 gäster"], []), ("bubbel rött och vitt", ["55 410 kr"], []), ("oj vad mycket pengar", ["billigare", "Tillsammans"], [VET]), ("bara bubbel då", ["Pärla", "14 970 kr"], ["Vitvin"])], ""),
 ([("glas till kaffe", ["Glöd"], []), ("hur fort kommer de", ["framme senast"], [VET]), ("jag behöver dom på fredag", ["fredag"], [VET]), ("annars får det va", ["låter vi det vara"], [VET])], ""),
 ([("vad är bäst av kupa vitvin och coupe till prosecco", ["Sval Coupe"], []), ("hur hög är den", ["16 cm"], []), ("hmm får inte plats, den andra då", ["Kupa Vitvin", "22 cm"], ["Bourgogne"]), ("ok då tar jag den", ["Klart", "Kupa Vitvin"], [])], "vitvin:1"),
 ([("finns det nåt set", ["Färdiga set"], []), ("hemmabar", ["Hemmabaren", "4 092 kr"], []), ("vad ingår", ["Näsa Provglas", "Kupa Karaff"], ["Förpackningarna i butiken"]), ("kan man byta ut nåt", ["Dukningsstudion"], ["ångra"]), ("vad kostar det", ["4 092 kr"], ["Frakten är"]), ("lägg allt i korgen", ["Klart"], [])], "whisky:2,nora:2,coupe:2,bolja:1,karaff:1"),
 ([("jag har redan 4 bourgogne hemma", ["du har 4"], []), ("fylla på till 6", ["behöver 2 till", "1 × 2-pack"], []), ("lägg i det", ["Klart"], [])], "bourgogne:1"),
 ([("min tjej gillar cocktails", ["Nora"], []), ("den i mitten verkar fin", ["Bölja Highball"], [VET, "Klart"]), ("vad är det för material", ["Färgat glas"], ["Nora"]), ("ta den och slå in", ["Klart", "presentinslagning"], [])], "boljahigh:1+ask"),
 ([("ta två", ["Vilket glas"], []), ("av ölglasen", ["Klart", "Humle"], []), ("två paket alltså", ["2 × 4-pack"], []), ("nej två glas", ["1 × 4-pack"], []), ("går inte det?", ["säljs i förpackningar"], ["kortnumret"]), ("ok ett paket då", ["1 × 4-pack"], [])], "humle:1"),
 ([("vad ska man ha till rosé", ["Kupa Vitvin"], []), ("och till rött", ["Kupa Bourgogne"], []), ("jag tar de för rött då", ["Klart", "Kupa Bourgogne"], ["Vilket av dem"]), ("tre paket", ["3 × 2-pack"], []), ("gör det till två", ["2 × 2-pack"], [])], "bourgogne:2"),
 ([("lägg i espressoglas", ["Klart"], []), ("hur mycket har jag sparat på rean", ["Du sparar 50 kr"], []), ("hur mycket är det kvar till fri frakt", ["fattas 500 kr"], ["Frakten är 39"])], "svavar:1"),
 ([("middag för 8 med vitt vin och efterrätt", ["Kupa Vitvin", "Svala"], []), ("skippa dessertskålarna", ["Kupa Vitvin"], ["Svala"]), ("lägg i resten", ["Klart", "Kupa Vitvin"], ["Svala"])], "vitvin:4"),
 ([("glas till kaffe", ["Glöd"], []), ("jag behöver dom på fredag", ["fredag"], ["Bourgogne", "Bölja"])], ""),
 ([("behöver nåt till min mormor hon skakar på händerna", ["lågt glas utan fot"], ["Bourgogne"])], ""),
 ([("whiskyglas tack", ["Näsa"], []), ("jag får tänka på det", ["Ingen brådska"], [VET]), ("blorp flimp", ["Vi pratar om", "Näsa Provglas"], ["Vad ska du dricka"])], ""),
 ([("funkar champangeglasen i diskmaskin", ["Tål diskmaskin", "Pärla"], ["förslag"])], ""),
 ([("kan man ha kokande vatten i de gröna glasen", ["inte gjort för varm dryck", "Bölja"], [])], ""),
 ([("hur högt är ölglaset? har bara 17 cm i skåpet", ["18 cm", "får inte plats"], [])], ""),
 ([("vad är billigast av vinglasen", ["Lägst pris per glas", "Kupa Vitvin", "325 kr"], ["Kristall eller"])], ""),
 ([("kaffekopp som rymmer minst 3 dl", ["Inget av dem", "25 cl"], [])], ""),
 ([("ölglas större än 35 cl", ["Humle", "40 cl"], ["Inget av dem"])], ""),
 ([("min man älskar whisky men har redan provglas vad köper jag", ["tumbler", "Bölja"], ["Näsa"])], ""),
 ([("tebjudning för 8", ["Ånga"], ["Färdiga set är enklast"])], ""),
 ([("vad kan man ha i en karaff förutom vin", ["Vatten med citron", "Kupa Karaff"], ["Bourgogne"])], ""),
 # Den tredje testkunden (version 69): sådant som bara går att förstå av det som sades nyss
 ([("hej vilket glas till rödvin", ["Bourgogne"], []), ("ok ta 2 paket", ["2 × 2-pack"], []), ("nej förresten bara ett", ["1 × 2-pack"], []), ("hur mycket blir det med frakt", ["738 kr", "748 kr", "788 kr"], ["Över 799"])], "bourgogne:1"),
 ([("jag ska ha fest för 12 pers, vi dricker öl", ["Humle", "3 × 4-pack"], []), ("lägg i dom", ["3 × 4-pack"], []), ("och 4 till ifall nån går sönder", ["4 × 4-pack", "1 396 kr"], ["reklamera"])], "humle:4"),
 ([("vad har ni för champagneglas", ["Pärla"], []), ("vilken är billigast", ["Pärla"], []), ("jag tar 3 av den", ["2 × 2-pack", "så det blir 4 glas"], [])], "perla:2"),
 ([("behöver present till en kollega runt 400 kr", ["Näsa"], []), ("han gillar whisky", ["Näsa"], []), ("kan ni slå in det", ["49 kr"], []), ("toppen köp", ["Klart", "presentinslagning"], [])], "whisky:1+ask"),
 ([("lägg till bölja highball", ["Klart"], []), ("och bölja tumbler", ["828 kr"], [VET]), ("ta bort den första", ["borttaget"], []), ("vilken färg har de andra", ["grön, bärnsten och rök"], ["Highball"])], "bolja:1"),
 ([("vi är 8 som ska äta middag, rött och vitt", ["4 × 2-pack"], []), ("hur många av varje", ["5 392 kr", "8 personer"], ["Det är olika"]), ("för dyrt, nåt billigare?", ["2 596 kr"], []), ("okej vi kör", ["Klart"], [VET])], "vitvin:4"),
 ([("finns det teglas", ["Ånga"], []), ("är det dubbelväggat", ["Har enkel vägg", "Svävar"], []), ("vilket är det då", ["Svävar"], [VET]), ("lägg 2 av den i korgen", ["1 × 2-pack", "299 kr"], ["Ånga"]), ("kan man ha kaffe i teglaset med", ["Ja, det är gjort för varm dryck"], [VET])], "svavar:1"),
 ([("jag vill ha 6 flöjter", ["3 × 2-pack"], []), ("nej 8", ["4 × 2-pack"], []), ("eller vänta hälften då", ["4 glas", "2 × 2-pack"], [VET]), ("hur mycket blir det", ["998 kr"], [])], ""),
 ([("vilket av nora och sval är bäst till martini", ["Nora"], []), ("hur stora är de", ["Sval Coupe", "Nora Cocktailglas"], []), ("ok jag tar nora", ["Klart"], []), ("och den andra också", ["1 008 kr"], [VET])], "nora:1,coupe:1"),
 ([("har ni vattenglas", ["Bölja"], []), ("finns det i fler färger", ["grön, bärnsten och rök"], []), ("vilka är det", ["Bölja Tumbler"], [VET])], ""),
 ([("hur gör man en negroni", ["Negroni"], []), ("vilket glas ska man ha", ["Bölja Tumbler"], []), ("har ni det", ["Finns i lager"], []), ("hur många paket för 10 pers", ["3 × 4-pack"], []), ("lägg det i korgen", ["3 × 4-pack"], ["10 × 4-pack"])], "bolja:3"),
 ([("jag har redan vinglas men inget till öl", ["Humle"], ["Mitt glasskåp"]), ("hur många cl", ["Rymmer 40 cl"], ["Det är olika"]), ("räcker det till en stor stark", ["40 cl, ibland 50"], [VET]), ("ta ett paket", ["Klart"], []), ("hur höga är de", ["18 cm hög"], [VET])], "humle:1"),
 ([("ta ett paket humle", ["Klart"], []), ("nej glöm det", ["det är ångrat", "tom"], [])], ""),
 ([("lägg till nora", ["Klart"], []), ("lägg till humle", ["Klart"], []), ("§angra", ["det är ångrat", "Nora"], ["Humle"])], "nora:1"),
 ([("jag vill ha nåt fint till min fru", ["present"], []), ("hon dricker mest vitt vin", ["Kupa Vitvin"], []), ("max 700", ["649 kr"], []), ("ja den blir bra, köp", ["Klart", "Kupa Vitvin"], ["Vilket av dem"])], "vitvin:1"),
 ([("beställt men ångrat mig", ["14 dagars"], []), ("hur lång tid har jag", ["14 dagars"], ["Leveranstiden"]), ("tack då", ["Varsågod"], [VET])], ""),
 ([("kupa karaff hur stor är den", ["150 cl"], []), ("lägg i en och två paket rödvinsglas", ["Kupa Karaff", "2 × 2-pack"], [])], "karaff:1,bourgogne:2"),
 ([("kan gästerna köpa glasen åt oss till bröllopet", ["Bröllopslistan"], []), ("hur gör man", ["datumet"], [VET])], ""),
 ([("vad är skillnaden på highball och tumbler", ["Tumbler"], []), ("o whisky då", ["Näsa"], []), ("är den bra till barnen", ["Nej", "Bölja Tumbler"], [])], ""),
 ([("kaffekoppar till 6 personer", ["Glöd"], []), ("och espresso till lika många", ["Glöd", "Svävar", "2 244 kr"], ["Ånga"]), ("skippa espresson", ["Glöd"], ["Svävar"]), ("lägg resten i korgen", ["3 × 2-pack"], ["Svävar", "Ånga"])], "kaffe:3"),
 ([("lägg 2 provglas i varukorgen", ["1 × 2-pack"], []), ("jag menade 2 paket", ["2 × 2-pack"], []), ("byt ut dem mot ölglasen", ["Klart", "Humle"], ["Näsa"])], "humle:1"),
 ([("ta ett paket humle", ["Klart"], []), ("lägg till ett paket noraglas", ["Nora", "808 kr"], ["är en serie"])], "humle:1,nora:1"),
 ([("två paket humle och ett paket nora, tack", ["Klart"], [])], "humle:2,nora:1"),
 # --- Fjärde testkunden i version 69 (05397-vidare.js): utrop, slang, rättelser och köp på två saker
 ([("behöver champagneglas, vi blir 10 pers", ["5 × 2-pack"], []), ("ok vad går det på", ["2 495 kr"], []), ("kör", ["Vilket av dem?"], [VET, "Klart"]), ("den första", ["Klart"], []), ("o en karaff oxå", ["Klart", "Kupa Karaff"], [VET])], "perla:5,karaff:1"),
 ([("Jag ska ha fyra vitvinsglas", ["2 × 2-pack"], []), ("förlåt, sex menade jag", ["3 × 2-pack"], [VET]), ("och lika många för rött", ["Bourgogne", "4 044 kr"], []), ("nej förresten strunt i de röda", ["Kupa Vitvin"], ["Bourgogne", VET]), ("vad landar det på nu?", ["1 947 kr"], ["2 097"])], ""),
 ([("Vi ska ha middag på fredag för 8, först bubbel och sen rött till maten", ["8 personer", "4 × 2-pack"], []), ("Glas till bubblet har vi redan", ["Bourgogne"], ["Pärla", VET]), ("Jaha, då kanske jag behöver en karaff också", ["Karaff"], []), ("går det i en hel flaska i den?", ["Ja.", "150 cl"], []), ("Perfekt, lägg till den och glasen till rödvinet", ["Karaff", "Bourgogne"], [])], "karaff:1,bourgogne:1"),
 ([("Min pappa fyller 60 och älskar rökig whisky, vad ska jag köpa?", ["Näsa"], []), ("Han har ibland en stor iskub i, går det ner i det glaset?", ["6,5 cm bred", "Bölja Tumbler"], [VET]), ("Okej men då tar jag provglasen och något med plats för is", ["Klart"], [])], "whisky:1,bolja:1"),
 ([("Jag dricker nästan bara te, vad har ni för mig?", ["Ånga"], []), ("Blir de varma på utsidan?", ["enkel vägg", "svalt utanpå"], [VET]), ("Hur stora är de? Jag vill ha en ordentlig kopp", ["Glöd", "25 cl"], []), ("Min man dricker kaffe, kan han ha samma?", ["varm dryck"], []), ("Då tar jag ett paket te och ett paket av kaffekopparna", ["Klart"], [])], "anga:1,kaffe:1"),
 ([("Hej vi är 7 på jobbet som lägger hundra var till chefen som slutar", ["700 kr", "ryms i budgeten"], ["7 glas"]), ("men den går ju över, vi har bara 700", ["ryms i budgeten"], [VET]), ("då tar vi vitvinsglasen", ["Klart", "1 × 2-pack"], [])], "vitvin:1"),
 ([("öl till 6 pers", ["Humle"], []), ("ta 2 paket då", ["Klart"], []), ("va kostar det om jag bara tar ett", ["1 × 4-pack", "349 kr"], ["Klart"]), ("nä vi kör på två", ["2 × 4-pack", "698 kr"], ["3 ×"])], "humle:2"),
 ([("lägg till två paket champagneflöjt", ["Klart"], []), ("och ett paket ölglas", ["Klart", "1 347 kr"], []), ("ta bort ölglasen", ["borttaget"], []), ("gör om flöjterna till tre paket", ["3 × 2-pack"], ["5 ×"])], "perla:3"),
 ([("Har ni tumbler", ["Bölja Tumbler"], []), ("och highball?", ["Bölja Highball"], [VET]), ("Då får det bli tumbler, åtta stycken", ["Klart", "2 × 4-pack"], [])], "bolja:2"),
 ([("hur gör man en espresso martini", ["vodka"], []), ("vilket av era glas ska den i", ["Nora"], []), ("går hela drinken i det glaset eller blir det för lite plats", ["Ja", "15 cl"], [VET]), ("vi är fyra som ska dricka", ["2 × 2-pack"], ["Färdiga set"]), ("okej lägg i så det räcker till alla", ["Klart"], [])], "nora:2"),
 ([("ett av glasen var sprucket när jag öppnade paketet", ["reklamera"], []), ("så vad tänker ni göra åt det", ["rätt att få ett nytt"], [VET]), ("jag vill ha pengarna inte ett nytt glas", ["ångra köpet"], [VET])], ""),
 ([("Jag beställde teglas för tre veckor sen, kan jag lämna tillbaka dem?", ["Ångra avtalet här"], ["Ånga"]), ("kartongen är öppnad men de är inte använda", ["Ja, du får öppna"], [VET]), ("vem betalar frakten tillbaka", ["59 kr"], []), ("och hur länge får man vänta på pengarna", ["inom 14 dagar"], [VET])], ""),
 ([("mina vinglas har blivit helt grå och dimmiga, varför blir det så", ["ättika"], []), ("går det bort eller är det kört", ["Är det kalk"], [VET]), ("så helst inte i maskin alltså", ["handdisk"], [])], ""),
 ([("vad är bourgogneglaset gjort av då", ["kristall"], ["Vitvin"]), ("ok en förpackning då men är det nåt fel på dom skickar jag tillbaka skiten", ["Klart"], [])], "bourgogne:1"),
 ([("blir det fri frakt om jag tar två paket tumbler", ["758 kr", "41 kr till fri frakt"], ["Klart"])], ""),
]
EN = [
 ([("red wine glasses for 8", ["8 glasses", "4 × 2-pack"], []), ("i'll take the first one", ["Done"], []), ("make it 6", ["3 × 2-pack"], []), ("and gift wrap it please", ["gift wrapping"], []), ("what's in my cart", ["2,244 kr"], [VETE])], "bourgogne:3+ask"),
 ([("dinner for 6 with red wine, water and bubbly", ["6 people"], []), ("skip the bubbly", ["leave that out"], ["Pärla"]), ("how much is it all", ["In total"], []), ("add everything to my cart", ["Done"], [])], "bourgogne:3,bolja:2"),
 ([("beer glasses", ["Humle"], []), ("how many in a pack", ["4-pack"], []), ("i'll take 2 packs", ["Done"], []), ("no wait, just one", ["1 × 4-pack"], [])], "humle:1"),
 ([("what's the most expensive glass", ["Bourgogne"], []), ("and the cheapest", ["Humle"], []), ("one of each", ["Done"], [])], "bourgogne:1,humle:1"),
 ([("do you have cocktail glasses", ["Nora"], []), ("not nora", ["Then I have these"], ["Nora"]), ("the second one, 2 packs", ["Done"], [])], "coupe:2"),
 ([("my glass arrived broken", ["legal right"], []), ("it was a bourgogne", ["order number"], ["suggestions"]), ("what do i do now", ["claim"], [VETE])], ""),
 ([("we're getting married in june", ["Congratulations", "Wedding List"], []), ("100 guests", ["100"], []), ("bubbly and red wine", ["100 people", "at most 48"], []), ("how much", ["59,900 kr"], [VETE])], ""),
 ([("tea glass", ["Ånga"], []), ("can it take boiling water", ["Yes", "borosilicate"], []), ("what is it called", ["It is called Ånga"], ["whisky"]), ("give me 3 packs", ["Done"], [])], "anga:3"),
 ([("what glass for an espresso martini", ["Nora"], []), ("the other one", ["Sval Coupe"], [VETE]), ("ok ill buy it", ["Done", "Sval Coupe"], [VETE]), ("what else would go with it", ["Goes well with"], [VETE])], "coupe:1"),
 ([("can you show me coffee cups", ["Glöd"], []), ("which one keeps it warmer", ["Svävar"], []), ("ill take that one", ["Done"], []), ("and the other one too", ["Done", "Glöd"], [VETE]), ("take away the first", ["removed", "Svävar"], [])], "kaffe:1"),
 ([("champagne for new years, 12 of us", ["Pärla"], []), ("flutes", ["Pärla"], []), ("whats that in total", ["6 × 2-pack", "2,994 kr"], [VETE]), ("fine the flutes then", ["Shall I add", "Pärla"], []), ("yes", ["Done"], [])], "perla:6"),
 ([("i need beer glasses", ["Humle"], []), ("ill take two packs", ["2 × 4-pack"], []), ("actually make it three", ["3 × 4-pack"], []), ("whats in my cart", ["1,047 kr"], [VETE])], "humle:3"),
 ([("gin and tonic", ["5 cl gin"], []), ("do i need ice first", ["ice"], ["Näsa"]), ("add 4 of those", ["Done", "Bölja Highball"], [])], "boljahigh:1"),
 ([("were having 8 people over for dinner, white wine and dessert", ["Kupa Vitvin", "Svala"], []), ("skip the dessert bowls", ["Kupa Vitvin"], ["Svala"]), ("add the rest to my cart", ["Done", "Kupa Vitvin"], ["Svala"])], "vitvin:4"),
 ([("i bought the decanter last week and it broke", ["legal right"], []), ("can i buy a new one", ["Kupa Karaff", "899 kr"], [])], ""),
 ([("do you have a whisky set", ["Whisky corner"], []), ("add 2 packs of beer glasses", ["Done"], []), ("whats in my cart", ["Humle"], ["Whisky corner"])], "humle:2"),
 ([("show me water glasses", ["Bölja"], []), ("im just looking thanks", ["No rush"], [VETE])], ""),
 ([("are the coupes dishwasher safe", ["Sval Coupe", "Dishwasher safe according"], ["Näsa"]), ("do the green glasses stack", ["Can be stacked", "Bölja"], [])], ""),
 ([("hi im looking for wine glasses", ["Bourgogne", "Vitvin"], []), ("red mostly", ["Kupa Bourgogne"], ["Vitvin"]), ("ill take 3 packs", ["3 × 2-pack"], []), ("actually make it 2", ["2 × 2-pack"], ["Which one"])], "bourgogne:2"),
 ([("do you have something for cocktails", ["Nora"], []), ("whats the difference between them", ["difference"], []), ("which is cheaper", ["Bölja Highball", "112 kr"], ["Bölja Tumbler"]), ("add one of those", ["Done", "Bölja Highball"], [])], "boljahigh:1"),
 ([("i want the carafe", ["Shall I add", "Kupa Karaff"], []), ("ok put it in my basket", ["Done"], []), ("and the red wine glasses too", ["1,598 kr"], ["suggestions"])], "karaff:1,bourgogne:1"),
 ([("champagne flute or coupe", ["flute"], []), ("which one keeps the bubbles longer", ["Pärla"], ["Kupa Vitvin"]), ("ok that one, 6 glasses", ["Shall I add", "3 × 2-pack"], [VETE])], ""),
 ([("what do i need for a dinner for 6 with red wine and water", ["Kupa Bourgogne", "Bölja Tumbler"], []), ("skip the water glasses", ["Kupa Bourgogne"], ["Bölja"]), ("add the rest to basket", ["Done"], ["Bölja"])], "bourgogne:3"),
 ([("are the tumblers stackable", ["Can be stacked"], []), ("and the highball", ["Bölja Highball", "Can be stacked"], ["ice"]), ("which is better for kids", ["Bölja Tumbler", "without a stem"], []), ("give me two packs of the first one", ["2 × 4-pack", "Bölja Tumbler"], ["Highball"])], "bolja:2"),
 ([("add 1 highball and 2 beer", ["Done", "Humle"], ["In total"]), ("swap the beer for tumblers", ["Bölja Tumbler"], ["Humle"]), ("cheaper shipping option?", ["parcel locker"], ["less than before"]), ("thanks bye", ["You are welcome"], [])], "boljahigh:1,bolja:1"),
 ([("add nora", ["Done", "Undo"], []), ("never mind", ["undone"], [])], ""),
 # --- Fjärde testkunden i version 69
 ([("do you ship to Norway?", ["Sweden"], []), ("ok what about Gothenburg then, I'm there until the 14th", ["throughout Sweden", "39 kr"], [VETE])], ""),
 ([("I need two nice glasses for red wine", ["Bourgogne"], []), ("how much is it with shipping", ["738 kr"], [VETE]), ("great, I'll take them", ["Done"], [])], "bourgogne:1"),
 ([("need beer glasses for 8 people asap", ["2 × 4-pack"], []), ("fine add them", ["Done"], [VETE]), ("actually make it 12 people", ["3 × 4-pack"], ["Ready-made"]), ("whats the total now", ["1,047 kr"], [])], "humle:3"),
 ([("I broke one of my Kupa glasses yesterday :(", ["sold in packs"], []), ("the burgundy one", ["Kupa Bourgogne", "699 kr"], ["Vitvin"]), ("can I buy just one?", ["No, the glasses are sold in packs"], ["Done"]), ("ugh ok, one box then", ["Done"], [])], "bourgogne:1"),
 ([("looking for somthing for my dad, he drinks scotch", ["Näsa"], []), ("no ice, just neat", ["narrows"], [VETE]), ("my budget is 50 euros, is that enough", ["Yes, that is enough", "399 kr"], ["Coupe"]), ("cool add one", ["Done"], [])], "whisky:1"),
 ([("What's your return policy?", ["14-day"], []), ("even if I've opened the box?", ["you may open"], []), ("who pays for the return", ["59 kr"], []), ("alright. then I'd like to try the white wine glasses, 4 of them", ["2 × 2-pack"], ["Done"]), ("and if I only keep half can I send the rest back", ["just part of it"], [VETE])], ""),
 ([("need glasses for water and something for schnapps", ["Bölja", "Shot glasses are not"], []), ("no schnapps glasses? seriously", ["Näsa"], [VETE])], ""),
 ([("is the decanter dishwasher safe", ["hand washing"], []), ("how much wine fits in it", ["150 cl"], [VETE]), ("haha ok add it to my cart", ["Done"], [])], "karaff:1"),
]
# --- Enskilda frågor: (fråga, ska finnas, får inte finnas)
SVF = [
 ("vi dricker mest billigt boxvin, spelar det nån roll vilket glas vi har?", ["Ja.", "doften"], ["Humle"]), ("vad serverar man aperol spritz i", ["Spritz", "Kupa Vitvin"], ["Nora"]), ("iskaffe, vilket glas blir snyggast?", ["Highball"], ["Glöd"]),
 ("Hur många förpackningar ölglas till 10 personer", ["3 × 4-pack"], []), ("morsdagspresent runt 400", ["ryms i budgeten"], ["Bourgogne"]), ("inflyttningspresent till grannarna, de har nog redan vinglas", ["Då tar vi något"], ["Bourgogne", "Kupa Vitvin"]),
 ("hur brett är coupeglaset?", ["11,5 cm"], ["Läs guiden"]), ("hur många är det i en förpackning med dessertskålar", ["4-pack"], ["Det är olika"]), ("nora eller sval till martini??", ["Jag hade tagit Nora"], []),
 ("Hur torkar man vinglas utan att det blir ränder", ["luddfri"], []), ("hunden har trampat i glas vad gör jag", ["veterinär"], ["butik"]), ("repa i glaset redan från början, kan jag reklamera?", ["rätt att reklamera"], ["skötsel"]),
 ("ni har glömt ett glas i min beställning", ["ordernumret"], ["spår"]), ("tar ni faktura", ["Klarna"], []), ("går det att köpa presentkort", ["har vi inte än"], ["Inget säljs"]), ("kan företag handla hos er? behöver 80 glas till vår restaurang", ["privatpersoner"], ["Läs guiden"]),
 ("säljer ni min mejladress vidare", ["integritet"], ["Telefon"]), ("kan gästerna se vem som köpt vad", ["inte av vem"], []), ("Hur jämför jag två glas bredvid varann", ["Kryssa i Jämför"], [VET]), ("vet inte vad jag ska köpa i present, har ni nån hjälp?", ["Presentguiden"], []),
 ("vad betyder det att ett glas är munblåst", ["glasblåsare"], []), ("hur ser man om det är äkta kristall", ["ljuset"], []), ("Varför sjunger glaset när man drar fingret runt kanten?", ["Fukta fingret"], [VET]), ("finns det plastglas till båten", ["Nej"], []),
 ("Har ni termosmugg", ["Nej"], [VET]), ("finns det glas för vänsterhänta", ["vänster hand"], []), ("vem vann melodifestivalen", ["kan jag inte svara på"], [VET]), ("är du en robot?", ["Ja"], []), ("Min man älskar rökig islaysprit, vilket glas", ["Näsa"], [VET]),
 ("hur stort glas behövs till en weissbier på 50 cl", ["60 cl", "40 cl"], [VET]), ("vad kostar 100 vinglas", ["50 × 2-pack", "högst 48"], []), ("dessertskålar till 6", ["Svala"], ["Skåla kupa"]), ("vilket vinglas passar till allt", ["Kupa Vitvin"], ["Kupa Bourgogne"]),
 ("tål teglaset kokande vatten", ["Ja", "borosilikat"], []), ("visa varukorgen", ["tom"], []), ("vad kostar det dyraste ni har", ["Bourgogne", "Kupa Karaff"], []),
 ("mormor fyller 80 hon dricker mest kaffe va ska man ge", ["Glöd Kaffekopp"], [VET]), ("säljer ni ishinkar", ["bara glas, koppar och karaffer"], [VET]), ("va e skillnaden på coupe o flöjt", ["Flöjten är smal"], []), ("jag får vita prickar på mina glas efter disken", ["kalk"], ["Du har inga glas"]),
 ("kan jag få faktura till firman", ["Klarna"], []), ("funkar flöjten till prosecco", ["Ja, det passar bra"], []), ("är de tåliga för diskmaskin", ["Nej, inte alla"], []), ("kan man ha glögg i espressoglasen", ["Ja, det är gjort för varm dryck"], []),
 ("vad kostar sex vitvinsglas och hur snabbt kommer dom", ["3 × 2-pack", "1 947 kr", "senast"], [VET]), ("Har ni låga vattenglas och skickar ni till Åland?", ["Bölja", "Sverige"], []), ("min son på 4 år ska dricka ur glas för första gången, vilket tål mest", ["små barn"], ["bubbel till välkomsten"]), ("min 2 åring bet i ett glas", ["112", "1177"], []),
 ("jag har handlat för 2000 kr får man inget rabatt då", ["ingen rabattkod"], [VET]), ("hur många drinkar blir det på en flaska gin", ["14 drinkar"], [VET]), ("får man plats med tre isbitar i tumblern", ["2 till 3 cl"], [VET]), ("varför är ni så dyra jämfört med ikea", ["munblåst"], []), ("699 för TVÅ glas skojar du", ["munblåst"], [VET]),
 ("Har ni något som liknar glasen man får på fina hotellbarer?", ["Bölja Tumbler", "Hemmabaren"], [VET]), ("Hej! Jag är 78 år och har aldrig handlat på nätet förut, kan jag få lite hjälp?", ["en sak i taget"], [VET]), ("ni har ju bara 14 glas kommer det fler??", ["Riktiga glas kommer"], [VET]),
]
ENF = [
 ("I need 8 red wine glasses, how much will that be", ["4 × 2-pack", "2,796 kr"], []), ("12 over for dinner, white wine then red", ["12 people", "4,194 kr", "3,894 kr"], []), ("is it safe to pour boiling water in the tea glass", ["Yes", "borosilicate"], ["Demo version: no payment"]),
 ("my kid broke a glass, how do i clean it up", ["gloves"], ["Glass Cabinet"]), ("my wine glasses came out of the dishwasher cloudy, help", ["vinegar"], ["suggestions"]), ("can I make a wedding registry here", ["Wedding List"], []), ("who won the world cup", ["can't answer"], ["Glöd"]),
 ("difference between the two wine glasses", ["62 cl", "42 cl"], []), ("what colours does the tumbler come in", ["Available in"], []), ("which one is better for martinis, Nora or the coupe", ["I would take Nora"], []), ("how many glasses in a box of the beer ones", ["4-pack"], ["It varies"]),
 ("how long does delivery take", ["working days"], []), ("can I pay with PayPal", ["No"], []), ("I need 6 white wine glasses", ["3 × 2-pack"], []), ("do you have plastic glasses", ["No"], []),
 ("are they dishwasher safe", ["No, not all of them"], []),
]
# --- Sökrutan: (sökning, ska finnas, får inte finnas)
SOK = [
 ("rövinsglas", ["Kupa Bourgogne"], []), ("rövins glas", ["Kupa Bourgogne"], []), ("rodvinsglas", ["Kupa Bourgogne"], []), ("vit vins glas", ["Kupa Vitvin"], []), ("saftglas", ["Bölja Tumbler"], ["Snaps"]), ("mjölkglas", ["Bölja Tumbler"], []),
 ("glas under 300 kr totalt", ["Max 300 kr per förpackning", "Svävar"], ["Bourgogne"]), ("glas under 300 kr", ["Max 300 kr per glas"], []), ("400-500 kr", ["Minst 400 kr per förpackning", "Glöd"], ["Inget matchar"]), ("100-120 kr", ["Minst 100 kr per glas", "Highball"], []), ("runt 400", ["Näsa"], ["Bourgogne"]),
 ("vinglas till 4 under 1500 kr", ["Max 375 kr per glas"], []), ("present mamma 400", ["Max 400 kr per förpackning"], ["Bourgogne"]), ("present till mormor född 1940", ["Present"], ["1 940"]), ("likörglas", ["Näsa", "3 till 5 cl"], ["Kupa Vitvin"]), ("aperol", ["Spritz", "Recept"], []),
 ("genomskinligt", ["klara, utan färg"], []), ("klarglas", ["klara, utan färg"], []), ("student", ["Pärla"], []), ("spegelau", ["Spiegelau", "finns inte"], []), ("ikea", ["finns inte bland våra märken"], []), ("rörstrand", ["finns inte bland våra märken"], []),
 ("grönt glas till gin och tonic", ["Bölja Highball"], ["Tumbler"]), ("beer", ["Humle"], []), ("decanter", ["Karaff"], []), ("green", ["Bölja"], []), ("red", ["I färg har vi glas i"], ["Frederik"]), ("clear glasses", ["Humle"], ["Bölja"]), ("dishwasher safe", ["Tål diskmaskin"], []), ("cheap wine glasses", ["Kupa Vitvin"], []),
 ("under 400 kr", ["Max 400 kr per förpackning"], ["Bourgogne"]), ("vinglas under 500 kr", ["Ingen hel förpackning ryms under 500 kr"], []), ("glas med fot", ["Bourgogne", "Pärla"], ["Humle", "Svala"]), ("vin glas utan fot", ["Utan fot", "Inget matchar allt"], []), ("barnglas plast", ["inget glas i sortimentet är av plast"], []), ("jul", ["Julbordet", "Presentguiden"], ["hittar inget"]),
]
NY = "CH=CH0();cart=[];saveCart();renderCart()"
fel = []; antal = 0
def kor(b, lang, samtal, fragor):
    global antal
    c = b.new_context(service_workers="block", reduced_motion="reduce"); c.add_init_script(f"localStorage.setItem('skal-consent','no');localStorage.setItem('skal-lang','{lang}')")
    c.route("**/assets/site.js*", lambda r: r.fulfill(body=src, content_type="text/javascript")); c.route("**/*.mp4*", lambda r: r.abort())
    g = c.new_page(); err = []; g.on("pageerror", lambda e: err.append(str(e))); g.goto("http://localhost:8765/om/"); g.wait_for_timeout(1000)
    g.evaluate("""([ny,vant])=>{const d=document.createElement('div');d.id='ut';document.body.append(d);window.fr=async(q,n)=>{if(n)__ev(ny);let h;try{h=__ev('talk('+JSON.stringify(q)+')')}catch(e){return 'KRASCH '+e.message}
      d.innerHTML=h;d.querySelectorAll('small,p,b').forEach(x=>x.append(' '));await new Promise(r=>setTimeout(r,vant));return d.innerText.replace(/[\\s\\u2060]+/g,' ')}}""", [NY, 45 if lang == "en" else 0])
    def prov(q, ny, ja, nej, var):
        global antal
        antal += 1; a = g.evaluate("([q,n])=>fr(q,n)", [q, ny]); sak = [x for x in ja if x not in a]; mycket = [x for x in nej if x in a]
        if sak or mycket or "KRASCH" in a: fel.append(f"{lang} {var}'{q}': saknar {sak}, ska inte ha {mycket}. Svar: {a[:260]}")
    for S, korg in samtal:
        for i, (q, ja, nej) in enumerate(S): prov(q, i == 0, ja, nej, "")
        k = g.evaluate("()=>__ev(\"cart.map(l=>l.id+':'+l.q+(l.wrap?'+ask':'')).join(',')\")")
        if k != korg: fel.append(f"{lang} samtalet '{S[0][0]}': varukorgen är {k!r}, skulle vara {korg!r}")
    for q, ja, nej in fragor: prov(q, True, ja, nej, "")
    for q, ja, nej in (SOK if lang == "sv" else []):
        antal += 1; g.evaluate("q=>__ev('sIn.value='+JSON.stringify(q)+';sFilters=parseQuery(sIn.value);renderSearch()')", q); a = g.evaluate("()=>{const r=document.getElementById('sRes');r.querySelectorAll('small,p,b,span').forEach(x=>x.append(' '));return r.textContent.replace(/[\\s\\u2060]+/g,' ')}")
        sak = [x for x in ja if x not in a]; mycket = [x for x in nej if x in a]
        if sak or mycket: fel.append(f"sökningen '{q}': saknar {sak}, ska inte ha {mycket}. Svar: {a[:260]}")
    if lang == "en":
        d = g.evaluate("()=>[...(window.__i18nDel||[])]")
        if d: fel.append(f"bara halvt på engelska: {d[:6]}")
    if err: fel.append(f"skriptfel {err[:3]}")
    c.close()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None); kor(b, "sv", SV, SVF); kor(b, "en", EN, ENF); b.close()
print("\n".join(["FEL " + f for f in fel]) if fel else f"Kundernas egna ord: {antal} repliker och sökningar stämmer"); raise SystemExit(1 if fel else 0)
