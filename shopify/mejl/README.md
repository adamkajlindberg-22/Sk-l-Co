# Mejlen från SKÅL & CO

Elva mejl i samma stil som sajten: ljus elfenbensbakgrund, loggan överst, Fraunces i rubrikerna och Hanken Grotesk i texten. Tunna guldlinjer och mycket luft. Knappar för köp är vinröda, alla andra är mörka, precis som på sajten.

**Ändra aldrig filerna här direkt.** De byggs av `scripts/mejl.mjs` (`npm run mejl`, och även vid `npm run build`). Ändra där och bygg om. `SITE=https://din-doman.se/ npm run mejl` byter domänen för länkar och bilder.

Förhandsvisningar med exempeldata ligger i `forhandsvisning/`. Öppna `forhandsvisning/index.html` för att se alla på en gång.

## 1. Mejl som Shopify skickar vid köp

Shopify skickar dem själv. Vi ger dem bara vår kod.

| Avisering i Shopify | Fil | Ämnesrad |
|---|---|---|
| Orderbekräftelse (Order confirmation) | `orderbekraftelse.liquid` | `Tack för din beställning {{ order_name }}` |
| Leveransbekräftelse (Shipping confirmation) | `leveransbesked.liquid` | `Dina glas är på väg` |
| Order avbruten (Order canceled) | `order-avbruten.liquid` | `Din order {{ order_name }} är avbruten` |
| Återbetalning av order (Order refund) | `aterbetalning.liquid` | `Din återbetalning för {{ order_name }}` |
| Övergiven kassa (Abandoned checkout) | `overgiven-kassa.liquid` | `Dina glas väntar på dig` |
| Välkomstmeddelande för kundkonto (Customer account welcome) | `konto-valkommen.liquid` | `Välkommen till SKÅL & CO` |

**Så lägger du in dem:**

1. Shopify admin, **Inställningar**, **Aviseringar**, **Kundaviseringar**.
2. Välj aviseringen i tabellen och tryck **Redigera kod**.
3. Ta bort allt i rutan för HTML och klistra in hela filen.
4. Skriv ämnesraden från tabellen.
5. Spara och tryck **Skicka testmejl**. Kontrollera att namn, glas, priser och länkar blir rätt.

Förhandstexten (raden som syns efter ämnet i inkorgen) ligger redan i filen.

**Kontrollera med testmejlet:** variablerna följer Shopifys standardmallar, men de har inte kunnat provas mot en riktig butik än. Blir något tomt eller fel i testmejlet, jämför med Shopifys egen mall för samma avisering och byt variabeln. Mest troligt gäller det beloppet i återbetalningen (`amount`) och bilderna (`img_url`).

**Övergiven kassa** räknas som marknadsföring. Ställ in i Shopify att den bara skickas till kunder som har sagt ja till utskick. Tio timmar efteråt är en lugn tid.

**Orderbekräftelsen** har rutan Ångra köpet med 14 dagars ångerrätt och länken Ångra avtalet här. Länken öppnar ångerfunktionen på sajten med ordernumret ifyllt (`?angra=`). Ta inte bort rutan, den hör till kraven på information vid distansköp.

**Leverantörerna** ska aldrig mejla kunden. När ett glasbruk har skickat och lämnat spårningsnumret markerar vi ordern som skickad i Shopify, och då går Leveransbekräftelsen ut i vårt namn. Ett paket, ett mejl.

## 2. Utskick: nyhetsbrev och flöden

| Mejl | Fil | Ämnesrad | Skickas |
|---|---|---|---|
| Välkommen till nyhetsbrevet | `valkommen-nyhetsbrev.html` | Välkommen. Ett glas i veckan börjar här. | Direkt när någon anmäler sig |
| Ett glas i veckan | `ett-glas-i-veckan.html` | Veckans glas: [glaset] | Varje vecka |
| Nytt glas | `nytt-glas.html` | Nytt hos oss: [glaset] | När ett glas läggs till |
| Komplettera din serie | `komplettera-serien.html` | Ett nytt glas i serien [serien] | När en serie man har får ett nytt glas |
| Bevakning: lägre pris | `bevakning-pris.html` | Lägre pris på [glaset] | När priset sänks på en bevakad serie |

Glas, bilder, priser och texter i utskicken är exempel. Byt dem i `scripts/mejl.mjs` för varje utskick, eller i verktyget.

**Klaviyo** (eller annat verktyg som tar HTML): skapa en mall, välj HTML och klistra in filen. Filerna använder Klaviyos taggar: `{{ first_name }}` för förnamnet, `{% unsubscribe_url %}` och `{% manage_preferences_url %}` för avregistrering, `{{ organization.full_address }}` för adressen.

**Shopify Email:** bygg mejlet med editorns block (bild, text, knapp) och använd texterna och bilderna härifrån. Ställ in färgerna i editorn: bakgrund `#efe8dd`, ytan `#fbf8f2`, text `#22201d`, guld `#765c2f`, knapp för köp `#7c1e2c`. Shopify Email lägger själv till avregistreringen.

**Komplettera din serie och Bevakning** kräver att sajten skickar vad kunden har i Mitt glasskåp och vilka serier som bevakas till verktyget. Det byggs när butiken och verktyget finns. Först då ändras texterna på sajten som i dag säger att inga notiser skickas.

## Regler

- **Samtycke:** utskick bara till den som aktivt har sagt ja (en ruta som inte är förkryssad). Befintliga kunder får mejl om liknande glas från oss om de fick säga nej vid köpet. Mejlen om köpet kräver inget samtycke.
- **Avregistrering** finns i varje utskick och ska fungera med ett klick.
- **Tidigare pris** visas alltid som lägsta pris de 30 dagarna före sänkningen.
- **Inga löften** som inte finns i avtalen: ingen krossgaranti, inget öppet köp, inga leveranstider.
- **Inga tankstreck** och samma enkla svenska som på sajten. `tests/mejl.py` kontrollerar det.

## Bilder

Loggan (`logo.png`, `mark.png`) och bilderna i utskicken ligger i `docs/assets/mejl/` och hämtas från sajten. JPG och PNG, eftersom Outlook inte visar WebP. Loggan kommer från `brand/logo/png/`. Vid lansering kan bilderna ligga kvar på den egna domänen eller laddas upp under Shopify, Innehåll, Filer.

## Innan första riktiga mejlet

1. Bygg om med den egna domänen: `SITE=https://din-doman.se/ npm run build`.
2. Skicka testmejl av varje avisering till Gmail, Apple Mail och Outlook, på dator och telefon.
3. Lägg in riktiga företagsuppgifter i Shopify (Inställningar, Butiksinformation). Sidfoten hämtar namn, adress och e-post därifrån.
