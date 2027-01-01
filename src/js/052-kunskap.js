
/* ---------- Glassommelierens kunskapsbank ----------
   Svar på frågor om sajten och verktygen (s:1) och allmän kunskap om glas och dryck (s:0).
   n är tydliga namn och ämnen som räcker själva. k är svagare ord som bara gäller när det är en fråga.
   Allmän kunskap är allmän kunskap, aldrig produktfakta. Fakta om ett visst glas kommer bara ur P.
   g är en guide i Journalen, d en dryck vars glas visas under svaret, l länkar [adress, text]. */
const KB=[
 /* Sajten och verktygen */
 {s:1,n:/glassommelier|vem är du|vad kan du|vad gör du|är du en (?:ai|robot|människa)/,
  p:["Jag är glassommelieren. Jag föreslår glas ur sortimentet utifrån vad du ska dricka, hur många ni är och vad du vill lägga, och förklarar varför formen spelar roll.","Jag hjälper dig också med sajtens verktyg och frågor om köpet. Fakta om glasen hämtar jag ur sortimentet och gissar aldrig."],
  l:[["hitta/","Se alla verktyg"]]},
 {s:1,n:/visningsversion|på riktigt|riktig butik|kan jag köpa|går det att köpa|säljer ni på riktigt|är det här en riktig/,
  p:["[[v:Det här är en visningsversion. Glasen och priserna är exempel, och inget säljs eller skickas än.|Ja, butiken är öppen. Glasen skickas direkt från glasbruken, och du handlar av oss.]]","[[v:Du kan prova allt, även kassan, men ingen betalning tas.|Du har 14 dagars ångerrätt enligt lag.]]"]},
 {s:1,n:/glasguiden|glasguide/,
  p:["Glasguiden frågar vad du dricker, när, vilken stil du gillar och vad som är viktigt, till exempel diskmaskin.","Du får ett glas per dryck med skälen utskrivna, och samma glas om det räcker till flera drycker. Du ser glasen i skala mot varandra, kan byta ett glas och kan dela förslagen med en länk. Svaren sparas i Mitt glasskåp."],
  l:[["glasguiden/","Starta Glasguiden"]]},
 {s:1,n:/glas-?swipe|swipea|swipe/,
  p:["I Glas-swipe drar du höger på glas du gillar, vänster på dem du inte gillar och uppåt för att spara. Tryck på ett glas för att vända det och läsa vad det passar till.","I rundan Det här eller det där väljer du ett av två glas i taget. Efter en runda får du ett namn på din stil, glasen du gillade och tre förslag, och stilen sparas i Mitt glasskåp. Varje runda blandas om.","Under Tillsammans bjuder du in familj eller vänner med en kod och ser vilka glas alla gillar."],
  l:[["upptack/","Öppna Glas-swipe"]]},
 {s:1,n:/swipea tillsammans|tillsammans med (?:vänner|familj)|bjuda in|gruppkod/,k:/grupp|tillsammans/,
  p:["Under Tillsammans i Glas-swipe skapar du en grupp och delar koden eller länken. Alla swipear på samma glas, och de glas som alla gillar blir en matchning.","Grupper kräver att du är inloggad."],
  l:[["upptack/","Öppna Glas-swipe"]]},
 {s:1,n:/dukningsstudio/,k:/dukning|duka bordet|duka upp/,
  p:["I Dukningsstudion väljer du tillfälle, stil och antal gäster, går runt bordet i 3D och trycker på ett glas för att byta det.","Du kan byta glas för varje roll, beskriva middagen med egna ord och lägga allt i varukorgen med ett klick. Glas du redan har räknas bort. Spara dukningen, skicka den som länk eller bild, eller låt andra rösta."],
  l:[["dukning/","Öppna Dukningsstudion"]]},
 {s:1,n:/jämför(?:a|else)?(?:$|[^a-zåäö])/,
  p:["Kryssa i Jämför på två till fyra glas, på korten i butiken eller på glasets sida.","Då ser du måtten sida vid sida och glasen i skala mot en hand, en vinflaska eller en mobil."],
  l:[["handla/","Till butiken"]]},
 {s:1,n:/bröllopslista|önskelista/,k:/bröllop/,
  p:["Under Bröllopslistan skriver ni era namn och datumet. Lägg till glas eller hela set och dela länken.","Gästerna behöver inget konto för att se listan och bocka av det de köper. Listan syns också i Mitt glasskåp."],
  l:[["brollop/","Öppna Bröllopslistan"]]},
 {s:1,n:/färdiga set|färdigt set|veckans set/,k:/(?:^|[^a-zåäö])set(?:et|en)?(?:$|[^a-zåäö])/,
  p:["Färdiga set är glas som hör ihop för en stund, till exempel en vinkväll, julbordet eller hemmabaren.","Ställ in antalet gäster, så räknas förpackningarna om. Lägg hela setet i varukorgen, öppna det i Dukningsstudion eller spara det som en lista. Setet kostar lika mycket som förpackningarna."],
  l:[["set/","Se Färdiga set"]]},
 {s:1,n:/gissa glaset|(?:^|[^a-zåäö])spel(?:et)?(?:$|[^a-zåäö])|quiz/,
  p:["Gissa glaset är ett spel på en minut. Du får fem frågor om vilket glas som hör till drycken, vad ett glas är gjort för och vilket som är störst eller högst.","Efter svaret ser du glasets namn och varför formen passar. När du är klar kan du utmana en vän. Spelet finns under Hitta ditt glas."],
  l:[["hitta/","Till Hitta ditt glas"]]},
 {s:1,n:/presentguide/,k:/ge bort/,
  p:["Presentguiden frågar om mottagaren, tillfället och budgeten och väljer bland glasen vi har.","Spara datumet, så står det i Mitt glasskåp med dagar kvar."],
  l:[["present/","Öppna Presentguiden"]]},
 {s:1,n:/hitta ditt glas|vilka verktyg|era verktyg|alla verktyg/,
  p:["Hitta ditt glas samlar alla verktyg. Välj om du vet vad du ska dricka, ska ha middag eller fest, eller ska ge bort glas.","Där finns också Glas-swipe, Jämför, spelet Gissa glaset och jag."],
  l:[["hitta/","Till Hitta ditt glas"]]},
 {s:1,n:/i ?kväll-?kortet|funktionen i ?kväll/,k:/i ?kväll/,
  p:["Öppna Mitt glasskåp och välj vad du ska dricka. Då fylls rätt glas på hyllan, och du ser hur mycket du häller upp och varför.","Lägg först in glasen du har hemma."],
  l:[["glasskap/","Öppna Mitt glasskåp"]]},
 {s:1,n:/logga in|inloggning|skapa (?:ett )?konto|mitt konto|glömt lösenord|logga ut/,k:/konto/,
  p:["Tryck på Mitt glasskåp i menyraden och logga in med Google eller e-post. Då finns det du sparar kvar på alla dina enheter.","Allt på sajten fungerar också utan konto. Välj Fortsätt utan konto, så sparas det i webbläsaren."],
  l:[["glasskap/","Öppna Mitt glasskåp"]]},
 {s:1,n:/vad är (?:mitt )?glasskåp(?:et)?|hur fungerar (?:mitt )?glasskåp(?:et)?|vad finns i mitt glasskåp|vad kan jag göra i mitt glasskåp/,
  p:["Mitt glasskåp samlar allt du sparar: favoriter, listor, svaren från Glasguiden, din stil från Glas-swipe, glasen du har hemma och dina köp.","Glasen du har hemma står på hyllor. Välj vad ni ska dricka, så fylls rätt glas. Tryck på ett glas för hällning och skötsel."],
  l:[["glasskap/","Öppna Mitt glasskåp"]]},
 {s:1,n:/lägga in (?:mina|mitt|egna)|glasen jag har hemma|mina egna glas/,
  p:["Öppna Mina glas i Mitt glasskåp och tryck på formen som liknar ditt glas, en gång för varje glas. Glas som du har köpt här väljer du i listan. Tryck sedan på glaset i skåpet om du vill ge det ett namn."],
  l:[["glasskap/","Öppna Mitt glasskåp"]]},
 {s:1,n:/spara (?:i )?(?:en )?lista|dela (?:en |min )?lista|delad lista|mina listor/,k:/listor|lista/,
  p:["Spara ett glas i en lista under Mer med glaset på glasets sida. Listorna finns under Sparat i Mitt glasskåp och kan delas som en länk.","Den som får länken kan bocka av glas som köpts, utan konto."],
  l:[["glasskap/","Öppna Mitt glasskåp"]]},
 {s:1,n:/bevaka/,
  p:["Bevaka en serie på glasets sida, eller ett märke under Varumärken. Bevakningen sparas under Sparat i Mitt glasskåp.","[[v:I visningsversionen skickas inga notiser.|Vi skickar inga notiser. Öppna Sparat, så ser du om priset har sänkts.]]"]},
 {s:1,n:/favorit|hjärtat|spara ett glas/,
  p:["Tryck på hjärtat på ett glas, så sparas det som favorit i Mitt glasskåp. Antalet favoriter syns på knappen Mitt glasskåp i menyraden."]},
 {s:1,n:/glasjournal|journalen/,k:/guider|artiklar|läsa om/,
  p:[()=>`Glasjournalen har ${ART.length} korta guider om glas, dryck, dukning och skötsel.`,"Välj ett ämne överst, så blir listan kortare."],
  l:[["journal/","Öppna Glasjournalen"]]},
 {s:1,n:/varumärken|vilka märken|vilka glasbruk|märken säljer|märken har ni/,
  p:[()=>{const m=[...new Set(P.map(p=>p.brand).filter(Boolean))];return m.length?"Vi har glas från: "+listJoin(m.map(qn))+".":"Under Varumärken ser du märkena i bokstavsordning. Glasen kommer från europeiska glasbruk."},"Ett märke som inte finns i sortimentet än kan du bevaka, så sparas det i Mitt glasskåp."],
  l:[["varumarken/","Öppna Varumärken"]]},
 {s:1,n:/nyheter|nya glas|något nytt|nyinkommet/,
  p:[()=>P.some(p=>p.isNew)?"Det här är nytt hos oss:":"Inga nya glas just nu."],
  x:()=>P.filter(p=>p.isNew).slice(0,3).map(p=>prodMini(p)).join(""),
  l:[["handla/nyheter/","Se nyheter"]]},
 {s:1,n:/erbjudande|(?:^|[^a-zåäö])rea(?:$|[^a-zåäö])|rabatt|kampanj|rabattkod|på rea|nedsatt/,
  p:[()=>{const r=P.filter(p=>p.was);return r.length?"Just nu är de här glasen nedsatta:":"Inga glas är nedsatta just nu."}],
  x:()=>P.filter(p=>p.was).slice(0,3).map(p=>prodMini(p)).join(""),
  n2:"[[v:Priserna är exempel i visningsversionen.|]]",
  l:[["handla/erbjudanden/","Se erbjudanden"],["handla/nyheter/","Se nyheter"]]},
 {s:1,n:/poäng|bonus|medlemsprogram|lojalitet/,
  p:["Vi har inget poängprogram än."]},
 {s:1,n:/provlåda|prova hemma|provglas hem/,
  p:["Provlådan är pausad. Jämför och Form och storlek visar glasen i skala, så att du ser storleken innan du köper."],
  l:[["handla/","Till butiken"]]},
 {s:1,n:/(?:^|[^a-zåäö])app(?:en)?(?:$|[^a-zåäö])|hemskärm|ladda ner|installera/,
  p:["Sajten fungerar som en app. På iPhone öppnar du sajten i Safari, trycker på Dela och väljer Lägg till på hemskärmen.","I Chrome och Edge trycker du på Hämta appen i sidfoten eller menyn. Sidor du redan har öppnat fungerar sedan utan nät. Någon app i App Store eller Google Play finns inte än."]},
 {s:1,n:/engelska|english|byta språk|språket/,
  p:["Tryck på EN i menyraden, mobilmenyn eller sidfoten, så visas sajten på engelska. SV byter tillbaka."]},
 {s:1,n:/ljust läge|mörkt läge|ljusare|mörkare tema/,
  p:["Knappen med månen i menyraden byter mellan mörkt och ljust läge. På mobil ligger den i menyn."]},
 {s:1,n:/kontakt|kundtjänst|kundservice|ringa er|mejla|telefon|vilka är ni|vad är ni|(?:^|[^a-zåäö])om er(?:$|[^a-zåäö])|om företaget/,
  p:["Om oss berättar vilka vi är, och där finns kontaktuppgifterna.[[v: I visningsversionen är de exempel.|]]","Jag svarar gärna direkt här, dygnet runt."],
  l:[["om/","Läs Om oss"]]},
 {s:1,n:/sökrutan|söka efter|hur söker/,
  p:["Sökrutan i menyraden hittar glas, guider och märken. Skriv en dryck, ett glas eller en form, till exempel coupe."]},
 {s:1,n:/cookie|personuppgift|integritet|gdpr|mina uppgifter/,
  p:["Vi mäter bara hur sajten används om du säger ja, [[stat:och inget används till annonser.|och än så länge är ingen statistik påslagen.]][[v: E-post och adress från kassan sparas inte i visningsversionen.|]]"],
  l:[["villkor/","Läs om integritet","l-integritet"]]},
 {s:1,n:/förpackning|hur många (?:glas )?ingår|säljs (?:de|glasen) (?:i|styck)/,
  p:["Glasen säljs i förpackningar. Hur många som ingår står vid priset på varje glas, tillsammans med priset per glas."],
  l:[["handla/","Till butiken"]]},

 {s:1,n:/^\s*(?:hej|hejsan|hallå|tjena|god (?:kväll|morgon|dag))[\s!.]*$/,
  p:["Hej! Vad vill du dricka, eller vem ska få glasen? Berätta, så letar jag."],
  l:[["hitta/", "Till Hitta ditt glas"]]},
 {s:1,n:/^\s*(?:stort |tusen )?tack(?: så (?:mycket|jättemycket)| för hjälpen)?(?:,? (?:hej ?då|hejdå|ha det(?: så)? bra|vi ses))?[\s!.]*$|^\s*(?:hej ?då|vi ses)[\s!.]*$/,
  p:["Varsågod! Säg till om du undrar något mer. Skål!"]},
 {s:1,n:/nybörjare|var börjar jag|vet inte vad jag (?:ska|vill)|vad ska jag börja med|kan inget om (?:glas|vin)/,
  p:["Börja med det du dricker oftast. Ett bra glas till den drycken gör störst skillnad.", "Dricker du lite av varje räcker ett vinglas runt 45 cl, en tumbler och ett glas till bubbel långt. Glasguiden ställer sex frågor och föreslår resten."],
  g:"fem-glas-hemma",
  l:[["glasguiden/", "Starta Glasguiden"]]},
 {s:1,n:/till (?:min|mitt|mina|en) (?:mamma|pappa|mormor|farmor|morfar|farfar|fru|man|sambo|flickvän|pojkvän|syster|bror|vän|kompis|chef|kollega)|fyller \d+|som har allt|inflyttning|gåbortpresent|gå bort-present|värdinnepresent/,
  p:["Glas är en present som används. De här brukar passa att ge bort:"],
  x:()=>P.filter(p=>p.occ.includes("present")&&p.cat!=="karaff").sort((a,b)=>b.pop-a.pop).slice(0,3).map(p=>prodMini(p)).join(""),
  n2:"Berätta vad mottagaren gillar att dricka, så blir förslaget mer träffsäkert.",
  l:[["present/","Öppna Presentguiden"]]},
 {s:1,n:/presentkort|gåvokort/,
  p:["Presentkort har vi inte än.", "Vill du ge bort glas väljer Presentguiden åt dig. Du kan också dela en önskelista, så att mottagaren får precis det hen vill ha."],
  l:[["present/", "Öppna Presentguiden"]]},
 {s:1,n:/instagram|facebook|tiktok|sociala medier|pinterest/,
  p:["Sajten länkar inte till några sociala medier än. Nyheter får du i nyhetsbrevet längst ner på sidan."]},
 {s:1,n:/fysisk butik|besöka er|komma förbi|har ni öppet(?! köp)|öppettid|när öppnar|var ligger ni|(?:har|finns) ni (?:en )?(?:butik )?i (?!lager|butik)[a-zåäö]+[?!. ]*$/,
  p:["Vi finns bara här på nätet, dygnet runt. I Jämför ser du glasen i skala mot en hand, en flaska eller en mobil, så att du får en känsla för storleken."],
  l:[["handla/", "Till butiken"]]},
 {s:1,n:/gravyr|gravera|graverat|inskription/,
  p:["Gravyr väljer du på glasets sida, för de glas där det går. Priset står bredvid valet.", "Ett graverat glas görs bara till dig, så kontrollera texten noga innan du beställer."],
  n2:"[[v:Gravyren är ett exempel i visningsversionen.|]]",
  l:[["present/", "Öppna Presentguiden"]]},
 {s:1,n:/störst(?:a)?(?: glas(?:et|en)?)?|rymmer mest/,
  p:["De här rymmer mest i sortimentet:"],
  x:()=>P.filter(p=>p.cat!=="karaff").sort((a,b)=>b.vol-a.vol).slice(0,3).map(p=>prodMini(p)).join("")},
 {s:1,n:/^(?:riktigt |väldigt )?små glas[?!. ]*$|minsta glas(?:et|en)?|glas(?:en|et)? är minst/,
  p:["De här är minst i sortimentet:"],
  x:()=>[...P].sort((a,b)=>a.vol-b.vol).slice(0,3).map(p=>prodMini(p)).join("")},
 {n:/(?:^|[^a-zåäö])ugn(?:en)?(?:$|[^a-zåäö])|mikro(?:n|vågsugn(?:en)?)?(?:$|[^a-zåäö])/,
  p:["Vanliga dricksglas är inte gjorda för ugn eller mikro. Stora och snabba skillnader i värme kan få glas att spricka.", "Vad ett visst glas tål bestämmer tillverkaren. Saknas uppgiften på glasets sida vet vi inte, och då säger vi det."]},
 {n:/återvinn|sopsorter|slänga (?:ett |mitt )?(?:trasigt )?glas/,
  p:["Dricksglas och kristall ska inte i glasåtervinningen, som bara är till för flaskor och burkar. De har en annan sammansättning och smälter vid en annan temperatur.", "Slå in skärvorna i papper och lägg dem i restavfallet, eller lämna glaset på återvinningscentralen."]},
 {n:/irish coffee|varm choklad/,
  p:["Välj ett glas eller en kopp som är gjord för varma drycker, gärna med öra eller fot så att du slipper bränna dig. 20 till 25 cl är lagom, med plats för grädden.", "Värm glaset med varmt vatten först, så håller sig drycken varm längre."],
  g:"glas-till-kaffe",
  d:"te"},
 {n:/tequila|mezcal/,
  p:["En lagrad tequila eller mezcal får ut mest av ett litet tulpanformat glas, precis som whisky. Doften samlas och spriten sticker mindre.", "I en Margarita passar ett glas på fot eller en coupe."],
  g:"whiskyglas",
  d:"whisky"},
 {n:/(?:^|[^a-zåäö])snaps(?:en|glas)?|nubbe|akvavit|brännvin/,
  p:["Snaps serveras kall och i små mängder, 3 till 4 cl. Ett litet glas på fot är klassiskt till julbord och kräftskiva.", "Är det en lagrad akvavit är ett tulpanformat provglas roligare, för då känner du kryddorna."],
  g:"glas-till-dessertvin",
  d:"whisky"},
 {n:/(?:^|[^a-zåäö])sake(?:$|[^a-zåäö])/,
  p:["Kall sake är god i ett litet vitvinsglas, där doften får plats. Varm sake serveras i små koppar av keramik."],
  g:"glas-till-vitt-vin",
  d:"vitt"},
 {n:/julmust|(?:^|[^a-zåäö])must(?:$|[^a-zåäö])|läsk|(?:glas (?:till|för)|dricka|dricker) (?:saft|juice)|(?:^|[^a-zåäö])(?:juice|(?:coca[ -]?)?cola)(?:$|[^a-zåäö])/,
  p:["Must och läsk trivs i ett högt glas med plats för is, så håller bubblorna längre. Vill du att det ska kännas som fest häller du upp i ett vinglas."],
  g:"glas-till-alkoholfritt",
  fo:"highball",d:"vatten"},
 {n:/glas till barn(?:en)?|barnglas|(?:till|för) barn(?:en)?(?:$|[^a-zåäö])/,
  p:["Till barn passar ett lågt, stadigt glas som ligger bra i små händer och gärna tål diskmaskin. Räfflat glas är lättare att hålla i.", "Vill barnen skåla med de vuxna kan de få lite must i ett vattenglas på fot."],
  g:"glas-till-alkoholfritt",
  d:"vatten"},
 /* Allmän kunskap om glas och dryck */
 {n:/olika glas till olika|varför.{0,30}olika (?:vin)?glas|varför (?:finns det |har man )?olika (?:vin)?glas|spelar (?:glasets )?form(?:en)? (?:någon )?roll|påverkar glaset smaken|smakar (?:det|vinet) (?:olika|annorlunda)/,
  p:["Formen styr hur doften samlas och hur drycken når munnen. En stor, bred kupa ger fylliga röda viner luft, och en mindre kupa håller vitt vin svalt och doften samlad.","En smal flöjt bevarar bubblorna. Två eller tre former räcker långt hemma."],
  g:"vinglas-till-vilka-viner"},
 {n:/hålla\b.{0,16}glas|håller man (?:ett |i )?(?:vin)?glas|varför har (?:vin)?glas(?:et)? (?:en )?fot|varför (?:har man )?(?:en )?(?:fot|stjälk)/,
  p:["Håll i foten eller stjälken. Då blir drycken inte varm av handen, och kupan blir fri från fingeravtryck.","Ett glas utan fot håller du längst ner."]},
 {n:/temperatur|hur (?:varmt|kallt)|grader|serveringstemperatur|kyla vinet|rumstemperatur/,
  p:["Fylliga röda viner mår bäst vid 16 till 18 grader, och lätta röda lite svalare. Vita viner och rosé passar vid 8 till 12 grader, och mousserande vid 6 till 8 grader.","Glasets storlek spelar också roll: en mindre kupa håller vitt vin svalt längre."],
  g:"vinglas-till-vilka-viner"},
 {n:/dekanter|lufta(?:s|r|d)?(?:$|[^a-zåäö])|luftning|andas(?:$|[^a-zåäö])|(?:varför|när|hur länge|behöver|måste|ska|vad är|vad gör|nytta|poäng).{0,30}karaff|karaff(?:en)?[?!. ]*$/,
  p:["Unga, fylliga röda viner blir ofta mjukare av en stund i karaff, gärna en halvtimme eller mer.","Gamla viner dekanteras mest för att skilja vinet från fällningen, och då strax före servering. Lätta röda och de flesta vita behöver ingen luftning."],
  g:"karaff-och-luftning",d:"karaff"},
 {n:/hur mycket (?:vin |ska man |ska jag )?häll|hälla upp|hur fullt|hur mycket i glaset|fylla (?:vin)?glaset/,
  p:["Häll till kupans bredaste del. För rött vin blir det ofta ungefär en tredjedel av glaset, så att vinet får luft och doften stannar kvar.","Mousserande fylls till ungefär två tredjedelar. På varje glas sida visar Form och storlek var du häller upp till."],
  g:"hallningen"},
 {n:/flöjt eller coupe|coupe eller flöjt|champagneglas (?:smala|höga)|varför (?:är )?(?:champagne|bubbel)glas|bubblorna|skillnad(?:en)? (?:på|mellan) (?:en )?flöjt/,k:/champagne|bubbel|mousserande|prosecco|cava/,
  p:["Flöjten är smal och hög. Den bevarar bubblorna länge och visar hur de stiger. Coupen är bred och grund och känns festlig, men bubblorna försvinner snabbare.","Till en bra champagne ger ett tulpanformat glas, eller ett vitvinsglas, mer doft."],
  g:"flojt-eller-coupe",d:"champagne"},
 {n:/vad är kristall|skillnad.{0,30}kristall|kristall.{0,30}skillnad|munblås|maskinblås|handblås/,k:/kristall/,
  p:["Kristall innehåller mineraler som gör glaset klarare och starkare, så det kan blåsas tunnare. Vanligt glas är tåligare i vardagen och billigare.","Munblåst glas formas för hand och blir ofta tunnare och lättare. Vad ett visst glas är gjort av står på glasets sida."],
  g:"kristall-eller-glas"},
 {n:/tunn(?:a)? kant|tunt glas|tunna glas|varför tunna/,
  p:["En tunn kant gör att drycken flyter jämnt in i munnen utan en tjock glaskant emellan. Därför känns tunna glas lättare och mer eleganta.","Tjockare glas tål mer i vardagen."]},
 {n:/glencairn|provglas|nosing|whisky ?glas|whiskey ?glas|glas till whisk/,k:/whisk/,
  p:["Ett tulpanformat provglas samlar doften och är bäst när du vill känna whiskyn. Glencairn är ett välkänt glas av den sorten.","En tumbler passar whisky med is och drinkar. Några droppar vatten kan öppna doften, och is kyler men dämpar den."],
  g:"whiskyglas",d:"whisky"},
 {n:/whisky eller whiskey|whiskey eller whisky|stavas whisk|whisky stavas/,
  p:["Skotsk och japansk whisky stavas oftast utan e. Irländsk och amerikansk whiskey stavas oftast med e. Glasen är desamma."],
  g:"whiskyglas",d:"whisky"},
 {n:/(?:^|[^a-zåäö])is i (?:whisky|whiskey|vinet)|vatten i whisky|whisky med is/,
  p:["Några droppar vatten kan öppna doften i whisky. Is kyler och dämpar doften, och då passar en tumbler med plats för isen."],
  g:"whiskyglas",d:"whisky"},
 {n:/glas till öl|ölglas|öl ?glas|glas för öl/,k:/(?:^|[^a-zåäö])öl(?:$|[^a-zåäö])|ipa|lager/,
  p:["Formen spelar roll även för öl. Ett tulpanglas samlar doften i IPA och belgisk öl, och ett högt, smalt glas visar färgen och bubblorna i ljus lager och veteöl.","Ett rakt glas fungerar för det mesta i vardagen."],
  g:"glas-till-ol",d:"ol"},
 {n:/cocktailglas|glas till (?:en )?(?:drink|cocktail)|martiniglas|highball/,k:/cocktail|drink/,
  p:["Drinkar utan is serveras i en coupe eller ett cocktailglas med fot, så att handen inte värmer drinken. Drinkar med mycket is och tonic passar i ett högt highballglas.","Kortare drinkar med is, som en Old Fashioned, passar i en tumbler."],
  g:"glas-till-cocktails",d:"cocktail"},
 {n:/dubbelvägg|latteglas|glas till (?:kaffe|te|latte)(?![a-zåäö])|kaffeglas|teglas/,k:/kaffe|latte|cappuccino|(?:^|[^a-zåäö])te(?:et)?(?:$|[^a-zåäö])/,
  p:["Ett dubbelväggat glas håller kaffet eller teet varmt och känns svalt utanpå. Latte serveras ofta i ett högt glas, så att lagren syns."],
  g:"glas-till-kaffe",d:"kaffe"},
 {n:/glögg/,
  p:["Glögg serveras varm i små glas eller muggar. Välj ett glas som tål värme och som går att hålla i när det är varmt."],
  g:"glas-till-glogg"},
 {n:/portvin|madeira|sherry|port wine/,
  p:["Portvin, sherry och madeira serveras i små mängder. Ett litet tulpanformat glas samlar den täta doften."],
  g:"glas-till-dessertvin",d:"whisky"},
 {n:/dessertvin|avec|(?:^|[^a-zåäö])likör/,
  p:["Söta viner, portvin och avec serveras i mindre mängd, så ett mindre glas med smal öppning passar. Det samlar den täta doften."],
  g:"glas-till-dessertvin",d:"vitt"},
 {n:/alkoholfri|dricker inte alkohol|utan alkohol|nykterist/,
  p:["Alkoholfria viner och drinkar blir godare i samma glas som originalet. Formen gör samma nytta för doften."],
  g:"glas-till-alkoholfritt"},
 {n:/vattenglas|glas till vatten/,
  p:["Till vatten vid middagen passar en tumbler eller ett glas med låg fot. Ett vattenglas vid varje kuvert gör bordet komplett."],
  g:"glas-till-vatten",d:"vatten"},
 {n:/hur många glas|vilka glas (?:ska|bör|behöver) (?:jag|man) ha|grundsortiment|bas ?uppsättning|börja med för glas|glasservis/,
  p:["Hemma räcker det långt med några få former: ett vinglas för både rött och vitt, ett glas för bubbel, en tumbler och ett vattenglas.","Till fest räknar du med ett glas per gäst och dryck, och gärna några extra."],
  g:"hur-manga-glas"},
 {n:/handdisk|tvätta glas|rengöra glas|hur diskar|diska (?:glas|kristall|vinglas)|sköt(?:er|a|s) (?:jag |man |du )?(?:mina |min |mitt |ett |en )?\S*glas|sköta kristall/,k:/diska|diskmaskin/,
  p:["Glas som tål diskmaskin diskar du på ett skonsamt program och ställer så att de inte slår i varandra. Finare kristall och munblåst glas mår bäst av handdisk i ljummet vatten med lite diskmedel.","Torka med en luddfri handduk av linne eller mikrofiber. Om ett visst glas tål diskmaskin står på glasets sida."],
  g:"skota-glas"},
 {n:/tål kristall(?:glas)? diskmaskin|kristall i diskmaskin(?:en)?|diska kristall/,
  p:["Mycket kristall tål diskmaskin i dag, men tunna och munblåsta glas mår bäst av handdisk. Följ alltid tillverkarens råd.","Om ett visst glas tål diskmaskin står på glasets sida. Saknas uppgiften säger vi det."],
  g:"tal-kristall-diskmaskin"},
 {n:/fläck|grumlig|beläggning|kalk|matta glas|vita ränder/,
  p:["Vita fläckar är oftast kalk och går bort med lite ättika i vattnet.","Blir ett rent glas grumligt kan ytan vara etsad av diskmaskinen, och då går det inte att få bort. Handdisk skyddar finare glas."],
  g:"flackar-pa-glas"},
 {n:/polera|putsa glas|blanka glas/,
  p:["Polera med en luddfri duk av linne eller mikrofiber. Håll glaset över ånga från varmt vatten först, så går fläckarna lättare bort.","Håll i kupan, inte i foten, när du polerar."],
  g:"skota-glas"},
 {n:/förvara|ställa glasen|upp och ner|i skåpet/,
  p:["Ställ glasen upprätt. Kanten är den tunnaste delen, och står glaset upp och ner kan den skadas och glaset ta lukt från hyllan."],
  g:"skota-glas"},
 {n:/(?:^|[^a-zåäö])skåla(?!r)|klinga|skål(?:a)? (?:rätt|med glas)/,
  p:["Skåla kupa mot kupa, inte med de tunna kanterna, så håller glasen längre. Håll i foten och titta varandra i ögonen."]},
 {n:/duka|dukning|var står glasen|placera glasen/,
  p:["Glasen står ovanför kniven till höger om tallriken, i den ordning de används. Ett vattenglas vid varje kuvert gör bordet komplett.","I Dukningsstudion kan du prova dukningen innan du köper."],
  g:"duka-middagsbord",l:[["dukning/","Öppna Dukningsstudion"]]},
 {n:/tulpan ?glas|tulpanform|vad är (?:ett |en )?tulpan/,
  p:["Ett tulpanglas har en rundad kupa som smalnar av upptill. Formen samlar doften, och därför används den till vin, bubbel, whisky och öl med mycket doft."],
  g:"vinglas-till-vilka-viner"},
 {n:/vad är (?:en |ett )?tumbler|tumbler(?:n)? (?:till|för)/,
  p:["En tumbler är ett lågt, rakt glas utan fot. Den passar vatten, whisky med is och korta drinkar, och tål ofta mer i vardagen."],
  g:"fem-glas-hemma",d:"vatten"},
 {n:/vad är (?:en |ett )?(?:coupe|champagneskål)|vad är en flöjt|vad är (?:ett )?highball/,
  p:["En coupe är en bred och grund skål på fot, för bubbel och drinkar utan is. En flöjt är smal och hög och bevarar bubblorna.","Ett highballglas är högt och rakt, för drinkar med mycket is och tonic."],
  g:"glas-till-cocktails"},
 {n:/ballongglas|ballong ?glas|copaglas/,
  p:["Ett ballongglas har en stor, rund kupa. Det används till fylliga röda viner och till gin och tonic med mycket is, eftersom doften samlas i kupan."],
  g:"glas-till-gin-och-tonic"},
 {n:/doften|aromen|varför (?:smal|smalnar)|kupan smalnar/,
  p:["En kupa som smalnar av upptill samlar doften, så att du känner den när du dricker. Därför har bra vinglas och provglas för whisky den formen."],
  g:"vinglas-till-vilka-viner"}
];
const KBQ=/\?|vad är|vad betyder|hur (?:gör|fungerar|funkar|använder|hittar|lägger|loggar|skapar|delar|spelar|ska|mycket|länge|varmt|kallt|håller|diskar|tar|får|vet|många)|var (?:hittar|finns|ligger)|varför|skillnad|kan (?:jag|man|ni)|ska (?:jag|man)|bör (?:jag|man)|måste|finns det|har ni|berätta|förklara|tips|vad (?:finns|innebär|menas)/;
/* Bästa svaret: längsta träffen vinner, så att ett tydligt namn går före ett allmänt ord */
function kbFind(t,raw,siteOnly){
  const q=KBQ.test(t)||KBQ.test(String(raw||"").toLowerCase());let best=null,bs=0;
  KB.forEach(e=>{if(siteOnly&&!e.s)return;const m=t.match(e.n),w=e.k&&q?t.match(e.k):null,s=Math.max(m?m[0].length+4:0,w?w[0].length:0);if(s>bs){bs=s;best=e}});
  return best;
}
function kbAnswer(t,raw,siteOnly){
  const e=kbFind(t,raw,siteOnly);return e?kbHtml(e,t):"";
}
function kbHtml(e,t){
  const txt=x=>typeof x==="function"?x(t):x;
  let h=e.p.map(txt).filter(Boolean).map(x=>`<p>${esc(x)}</p>`).join("");
  if(e.x)h+=e.x();
  if(e.n2)h+=`<p class="note">${esc(e.n2)}</p>`;
  /* Mat med en dryck i frågan ("pizza och öl"): glaset till just den drycken */
  const dk=e.m&&drinkKeys(t).length===1?drinkKeys(t)[0]:e.d;
  if(dk){const L=P.filter(p=>inStock(p)&&(p.drinks.includes(dk)||p.cat===dk)).sort((a,b)=>(b.shape===e.fo)-(a.shape===e.fo)||a.drinks.indexOf(dk)-b.drinks.indexOf(dk)).slice(0,2);
    if(L.length)h+=`<p class="note" style="margin-top:10px">Hos oss passar:</p>`+L.map(p=>prodMini(p)).join("")}
  const a=e.g?artOf(e.g):null,links=(e.l||[]).map(x=>lnk(x[0],x[1],x[2]));
  if(a)links.push(lnk("journal/"+a[5]+"/","<span>Läs guiden:</span> <span>"+esc(a[2])+"</span>"));
  return h+(links.length?`<p style="margin-top:8px">${links.join(" ")}</p>`:"");
}
/* Vanliga kundfrågor som kräver en titt i produktdatan: jämförelser, tunnast, stapla, ett glas till allt,
   hinner det fram till fredag, lyxigt men inte för dyrt. Allt som sägs om ett glas kommer ur P. */
const guestsIn=t=>{
  {const f=folkI(utanTal(t));/* "Något till mina svärföräldrar" är en gåva, inte två gäster */
   const far=/(?:till|åt) (?:min|mina|mitt|vår|våra|en|ett|my|our) (?!middag|fest|lunch|bord|bröllop|kalas)/.test(t)&&!/\d|(?:^|\s)(?:vi|bjud\S*|middag\S*|lunch|duka\S*|kommer|gäster|fest|jag och|och jag|hos oss|äta|äter)(?![a-zåäö])/.test(t.replace(/\d[\d ]*(?:kr|kronor|:-)/g," "));
   if(f.tal&&f.n>1&&!far&&!/present|(?:^|\s)ge bort/.test(t))return f.n}
  /* "6 vuxna och 4 barn" är tio vid bordet */
  {const N="(\\d{1,3}|"+Object.keys(NUMSV).join("|")+")",s=t.match(new RegExp("(?:^|[^a-zåäö\\d])"+N+"\\s*(?:st\\s)?(?:vuxna|personer|pers|gäster)?\\s*(?:och|\\+|plus|samt)\\s*"+N+"\\s*(?:barn|ungar|småbarn)(?![a-zåäö])"));if(s)return (+s[1]||NUMSV[s[1]])+(+s[2]||NUMSV[s[2]])}
  const N="(\\d{1,3}|"+Object.keys(NUMSV).join("|")+")",m=t.match(new RegExp("(?:^|[^a-zåäö\\d])"+N+"\\s*(?:st\\s)?(?:gäst|person|kuvert|vuxna|vänner|kompisar|pers"+Z+")"))||t.match(new RegExp("(?:^|\\s)vi (?:är|blir|ska bli|blir nog|är nog)(?: ungefär| cirka| ca| runt)? "+N+"(?: st| stycken)?(?=[.,!?]|$| (?:som|till|på|i|och|ikväll|och))"));if(m)return +m[1]||NUMSV[m[1]]||0;
  /* "En provning för 8, vad behöver jag?": ett ensamt antal sist i en sats, aldrig ett belopp */
  const e=t.match(new RegExp("(?:provning|middag|fest|kalas|bjudning|kväll|glas|kräftskiva|julbord|bröllop|vin|rött|vitt|öl|whisky|bubbel|champagne|drinkar|kaffe|te) (?:för|till) "+N+"(?=[.,!?]|$)")),x=e?+e[1]||NUMSV[e[1]]||0:0;return x>1&&x<=GMAX?x:0};
const VDAG=["söndag","måndag","tisdag","onsdag","torsdag","fredag","lördag"];
/* Glas som nämns med namn. Längsta namnet först, så att "Serie Bistro" inte också räknas som "Serie" */
/* Ett glas kan också nämnas med första ordet: "Tål Nora diskmaskin?". Bara om ordet är ensamt om sitt namn, och inte är ett vanligt ord i våra texter
   (Svala, Humle). Ett vanligt ord räknas när det är skrivet med stor bokstav inne i meningen */
let NICK=null;
function nicks(){if(NICK&&NICK.n===P.length)return NICK;
  const w=x=>x.toLowerCase().split(/[^a-zåäöé]+/).filter(Boolean),c={},m=new Map(),common=new Set([...ART.flatMap(a=>w(a[2]+" "+a[3]+" "+a[4].join(" "))),...P.flatMap(p=>w((p.why||"")+" "+(p.mat||"")))]);
  P.forEach(p=>{const f=w(p.name)[0]||"";c[f]=(c[f]||0)+1});
  P.forEach(p=>{const f=w(p.name)[0]||"";if(f.length>3&&c[f]===1&&!VOCAB.some(([,,r])=>r.test(f))&&!Object.values(SHNAME).some(s=>s.toLowerCase().includes(f)))m.set(f,[p,common.has(f)])});
  return NICK={n:P.length,m}}
function namedIn(t,raw){let s=" "+t+" ";const f=new Set();
  [...P].sort((a,b)=>b.name.length-a.name.length).forEach(p=>{const n=p.name.toLowerCase();if(!s.includes(n))return;
    const re=new RegExp("(^|[^a-zåäöé0-9])"+n.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"(?=(?:et|en|t|n|s|ets|ens)?(?:$|[^a-zåäöé0-9]))","g");if(re.test(s)){f.add(p);s=s.replace(re,"$1 | ")}});
  /* "vinova bordeaux" är Vinova 11 Bordeaux: alla ord i namnet finns med, men inte siffran */
  {const W=new Set(s.split(/[^a-zåäöéü]+/));P.forEach(p=>{const n=p.name.toLowerCase().split(/[^a-zåäöéü]+/).filter(w=>w.length>2);if(!f.has(p)&&n.length>1&&/\d/.test(p.name)&&n.every(w=>W.has(w)))f.add(p)})}
  nicks().m.forEach(([p,common],n)=>{if(f.has(p))return;const re=new RegExp("(?:^|[^a-zåäöé0-9])"+n+"(?:s|n|t)?(?:$|[^a-zåäöé0-9])");
    if(re.test(s)&&(!common||new RegExp("(?:^|\\s)(?:är|väger|kostar|paket|förpackning(?:ar)?|st|stycken|tål|klarar|rymmer|köpa|köp|lägg|beställ|ta|tar|i|pack|\\d{1,2}|"+Object.keys(NUMSV).join("|")+") "+n+"(?![a-zåäö])(?! (?:glas|vin|dryck|öl|och))").test(s)&&!/med mycket|smak|doft/.test(s)||new RegExp("[a-zåäö,] "+n[0].toUpperCase()+n.slice(1)+"(?![a-zåäö])").test(String(raw||""))))f.add(p)});
  return P.filter(p=>f.has(p))}
/* "Bourgogne eller vitvin?": glasen nämns med ett ord ur namnet som bara det glaset har. Används bara när något jämförs, och aldrig när orden
   bara är former ("flöjt eller coupe"), för då vill man veta skillnaden mellan formerna */
function jmfNamn(t,raw){
  if(/bourgogne.{0,18}bordeaux|bordeaux.{0,18}bourgogne/.test(t)||!/(?:^|\s)(?:eller|jämför|och|mot|än|mellan)(?![a-zåäö])/.test(t)||!/eller|skillnad|jämför|bäst|bättre|högst|störst|minst|lägst/.test(t))return [];
  const w=x=>x.toLowerCase().split(/[^a-zåäöé]+/).filter(y=>y.length>3),c={};P.forEach(p=>new Set(w(p.name)).forEach(x=>c[x]=(c[x]||0)+1));
  const F=new Set(Object.values(SHNAME).flatMap(w).concat("flöjt","coupe","tumbler","highball","champagneflöjt")),T=new Set(w(t).map(x=>x.replace(/s$/,""))),L=new Map();
  P.forEach(p=>w(p.name).forEach(x=>{if(c[x]===1&&(T.has(x)||T.has(x+"et")||T.has(x.replace(/s$/,""))))L.set(p,(L.get(p)||false)||!F.has(x))}));
  namedIn(t,raw).forEach(p=>L.set(p,true));
  return L.size>1&&L.size<4&&([...L.values()].some(Boolean)||drNamnd(t)&&/eller/.test(t))?[...L.keys()]:[]}
/* Två eller tre glas mot varandra, med det som står i produktdatan */
function jmfSvar(L){
    const row=p=>`<p><b>${esc(p.name)}</b><br><span>${cl(p.vol)}</span>, <span>${cm(p.h)} hög</span>, <span>${cm(p.d)} bred</span>. <span>${p.cat==="karaff"?kr(p.price):kr(per(p))+" per glas"}</span>.</p>${p.why?`<p>${esc(p.why)}</p>`:""}<p class="note"><span>Passar till:</span> ${drinkList(p).map(d=>`<span>${esc(d)}</span>`).join(", ")}. <span>${careTxt(p)}</span></p>${prodMini(p)}`;
    return `<p>Här är skillnaden:</p>`+L.slice(0,3).map(row).join("")}
function smartAnswer(t,raw){
  const L=namedIn(t,raw),cup=p=>p.cat!=="karaff";
  if(L.length>1)return jmfSvar(L);
  if(/tunnast|tunnare än|hur tunn|väggtjocklek/.test(t)){
    const m=stockFirst(P.filter(p=>cup(p)&&p.props.includes("munblast"))).slice(0,3);
    return `<p>Hur tunna glasen är står inte i produktdatan än, så jag vill inte peka ut det tunnaste.</p>`+(m.length?`<p>De här är munblåsta, och munblåst glas är ofta tunnare än maskingjort:</p>`+m.map(p=>prodMini(p)).join(""):"")}
  if(/stapl|stapelbar|litet kök|liten plats|lite plats|ont om plats|liten lägenhet|små skåp|trångt/.test(t)){
    const m=stockFirst(P.filter(p=>p.props.includes("stapelbart")));
    return m.length?`<p>De här går att stapla:</p>`+m.slice(0,3).map(p=>prodMini(p)).join("")+`<p class="note">Glas på fot staplar man inte. Ställ dem upprätt i skåpet.</p>`:`<p>Inget glas i sortimentet är märkt som stapelbart än.</p>`}
  if(/(?:ett|en|samma) (?:enda )?(?:sorts )?(?:glas|sort)(?: som)?(?: (?:kan |ska )?(?:funkar?|fungerar?|passar?|räcker?|duger?|användas?|klarar?))?(?: bra)?(?: (?:till|för))? (?:nästan |typ )?(?:allt(?! öl| vin| te)|alla (?:drycker|sorters drycker|dryckerna|tillfällen)|det mesta)(?![a-zåäö])|allroundglas|universalglas/.test(t)){
    const v=stockFirst(P.filter(p=>p.cat==="vin")).sort((a,b)=>b.drinks.length-a.drinks.length)[0],w=stockFirst(P.filter(p=>p.cat==="vatten"))[0];
    return `<p>Ett vinglas med rundad kupa som smalnar av upptill klarar rött, vitt och bubbel. Det är det närmaste man kommer ett glas till allt.</p>`+(v?prodMini(v):"")+(w?`<p style="margin-top:8px">Vill du lägga till ett enda glas till, ta ett lågt glas till vatten och drinkar:</p>`+prodMini(w):"")}
  const dag=t.match(/(söndag|måndag|tisdag|onsdag|torsdag|fredag|lördag|helgen|i ?morgon)/);
  /* "Till 14 februari" och "före påsk" räknas mot kalendern, som en veckodag */
  const MAN=["januari","februari","mars","april","maj","juni","juli","augusti","september","oktober","november","december"],dm=!dag&&t.match(new RegExp("(\\d{1,2})(?::?e|:a)? ("+MAN.join("|")+")"))||!dag&&t.match(/(?:till|den|före|innan|senast) (\d{1,2})\/(\d{1,2})(?!\d)/),
    datum=dm&&(MAN.indexOf(dm[2])>=0||(+dm[2]>0&&+dm[2]<13))&&+dm[1]>0&&+dm[1]<32?y=>new Date(y,MAN.indexOf(dm[2])>=0?MAN.indexOf(dm[2]):+dm[2]-1,+dm[1]):null;
  /* "Kommer glasen före nyår?": samma räkning mot nyårsafton, julafton eller midsommarafton */
  const hogtid=!dag&&/hinn|levere|leverans|framme|fram till|hemma innan|kommer (?:de|den|det|glasen|paketet|beställningen)|få (?:glasen|dem|det|hem)/.test(t)&&t.match(/(?:före|innan|till|i tid till)\s+(nyår|jul|midsommar|påsk|alla hjärtans dag)/);
  const dryck=VOCAB.some(([k,,r])=>k==="drink"&&r.test(t));
  /* Redan beställt, ångrat, öppettider och erbjudanden är andra frågor, även när en veckodag nämns */
  const annat=/i (?:sön|mån|tis|ons|tors|fre|lör)dags|beställde|ångra|retur|lämna tillbaka|öppet|öppettid|förbi|besök|erbjudand|(?:^|\s)rea(?![a-zåäö])/.test(t);
  if(!annat&&(hogtid||datum&&!/bröllop|gifter|fyller|skål|duka/.test(t)&&/hinn|levere|leverans|skicka|vill ha|behöver|få |kommer|framme|hemma/.test(t)||dag&&(/hinn|levere|leverans|skicka|fram till/.test(t)||(!dryck&&/(?:till|innan|före|senast)\s+(?:på\s+)?(?:söndag|måndag|tisdag|onsdag|torsdag|fredag|lördag|helgen|i ?morgon)|få (?:glas|dem|det|hem|paket)|kommer (?:de|den|det|glasen|paketet) (?:på|till|i)/.test(t))))){
    const goal=new Date();goal.setHours(0,0,0,0);
    if(hogtid){const h=hogtid[1],sa=y=>{if(h==="nyår")return new Date(y,11,31);if(h==="jul")return new Date(y,11,24);if(h==="alla hjärtans dag")return new Date(y,1,14);if(h==="påsk"){const L=[...holidays(y)].map(x=>new Date(x)).filter(x=>x.getDay()===5&&x.getMonth()>1&&x.getMonth()<4);return L[0]||new Date(y,3,1)}const d=new Date(y,5,19);while(d.getDay()!==5)d.setDate(d.getDate()+1);return d};
      const i=+goal;goal.setTime(+sa(goal.getFullYear()));if(+goal<=i)goal.setTime(+sa(goal.getFullYear()+1))}
    else if(datum){const i=+goal;goal.setTime(+datum(goal.getFullYear()));if(+goal<=i)goal.setTime(+datum(goal.getFullYear()+1))}
    else if(/morgon/.test(dag[1]))goal.setDate(goal.getDate()+1);else{const w=dag[1]==="helgen"?6:VDAG.indexOf(dag[1]);do goal.setDate(goal.getDate()+1);while(goal.getDay()!==w);if(/nästa vecka/.test(t)&&(goal-new Date())/864e5<(8-(new Date().getDay()||7)))goal.setDate(goal.getDate()+7)}
    /* Räknar med den längre leveranstiden, så att svaret håller. En vardag är inte en röd dag */
    let n=0;const d=new Date();d.setHours(0,0,0,0);while(d<goal){d.setDate(d.getDate()+1);if(workday(d))n++}
    const B=CH.hinn&&CH.hinn.length?CH.hinn:null,m=B?B.filter(p=>inStock(p)&&SUP[p.sup][1]<=n):stockFirst(P.filter(p=>cup(p)&&inStock(p)&&SUP[p.sup][1]<=n)).sort((a,b)=>b.pop-a.pop),nar=goal.toLocaleDateString("sv-SE",{weekday:"long",day:"numeric",month:"long"});
    return (m.length?`<p>Beställer du i dag hinner de här fram till ${nar}:</p>`+m.slice(0,3).map(p=>prodMini(p)).join(""):B?`<p>Nej, glasen vi pratar om hinner inte säkert fram till ${nar}. De är framme senast ${deliveryDate(Math.min(...B.map(p=>SUP[p.sup][1])))}.</p>`:`<p>Nej, inget glas hinner säkert fram till ${nar}. Snabbast går det till ${deliveryDate(Math.min(...P.map(p=>SUP[p.sup][1])))}.</p>`)+`<p>Leveranstiden står på varje glas sida, under köpknappen.</p>[[v:<p class="note">Visningsversion: tiderna är exempel och inget skickas än.</p>|]]`}
  const dr=dryck,lyx=/lyx|exklusiv|festlig|flott/.test(t),pris=/inte (?:för|så|alltför) dyr|prisvär|rimlig|överkomlig/.test(t);
  if(!dr&&(lyx||pris)&&!/\d{2,}|present|bröllop|frakt|leverans|förpackning|inslag|diska|tvätta|sköt|rengör|butik|kvalitet på/.test(t)){
    let m=P.filter(p=>cup(p)&&(!lyx||p.style.includes("lyx")));m.sort((a,b)=>pris?per(a)-per(b):b.pop-a.pop);m=stockFirst(m).slice(0,3);
    if(m.length)return `<p>${lyx&&pris?"Lyxig stil, med lägst pris per glas först:":lyx?"De här har en lyxig stil:":"Lägst pris per glas i sortimentet:"}</p>`+m.map(p=>prodMini(p)).join("")+`<p class="note">Berätta vad du ska dricka, så blir förslaget mer träffsäkert.</p>`}
  return ""}
/* Mat: vilken dryck man brukar välja, och glaset till den. Allmän kunskap, inga produktfakta */
KB.push(
 {n:/sushi|sashimi|maki(?:rullar)?/,p:["Till sushi passar friskt vitt vin, bubbel, en lätt öl eller sake. Ett vinglas med smal kupa klarar alla fyra."],d:"vitt",g:"vinglas-till-vilka-viner"},
 {n:/skaldjur|ostron|räkor|hummer|musslor|(?:till|ät(?:a|er)|med|serverar?|bjud(?:a|er) på|har|blir det|for|with) fisk|lax(?:en)?(?![a-zåäö])/,p:["Till fisk och skaldjur är friskt vitt vin eller bubbel vanligast. Då passar ett smalare vinglas eller en flöjt, som håller drycken sval."],d:"vitt",g:"vinglas-till-vilka-viner"},
 {n:/kräft(?:or|orna|a)(?![a-zåäö])/,p:["Till kräftor är öl och snaps vanligast. Ett friskt vitt vin eller bubbel fungerar också."],d:"ol",g:"glas-till-ol"},
 {n:/(?:till|äta|med|for|with) (?:kött|biff|lamm|vilt|gryta|grillat)|biff|entrecote|lammstek/,p:["Till kött och grytor väljer många ett fylligt rött vin. Det mår bra av en bred kupa, som ger vinet luft."],d:"rott",g:"vinglas-till-vilka-viner"},
 {n:/ostbricka|(?:till|äta|med|for|with) ost(?:ar|en)?(?![a-zåäö])/,p:["Till ost passar både rött vin, vitt vin, portvin och öl. Till portvin tar du ett litet vinglas som smalnar av upptill."],d:"vitt",g:"vinglas-till-vilka-viner"},
 {n:/(?:till|äta|med|for|with) pasta|pastarätt|spagetti|spaghetti|köttbullar/,p:["Till pasta passar ett rött vin, eller ett friskt vitt om såsen är ljus. Välj glasen efter drycken, så blir vardagsmaten lite mer middag."],d:"rott"}
);
/* Samma kunskap för glassommelieren när den drivs av Claude */
/* Svar som räknar på en viss fråga (t=>...) hör inte hemma i listan */
const kbText=()=>KB.map(e=>({om:e.s?"sajten":"glas och dryck",svar:e.p.map(x=>typeof x==="function"?(x.length?"":x()):x).filter(Boolean).join(" "),guide:e.g||null})).filter(x=>x.svar);
