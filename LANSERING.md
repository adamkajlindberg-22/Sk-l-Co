# Så öppnar du butiken

Sajten är byggd och provad. Det som är kvar är sådant som bara den som äger butiken kan göra: företaget, avtalen, kontona och de riktiga glasen. Gör det i den här ordningen. Varje steg låser upp nästa.

`npm run lansering` läser `butik.json` och glasen och säger vad som saknas just nu. Bygget vägrar öppna butiken så länge något är kvar, så det går inte att råka öppna för tidigt.

## 1. Företaget

- [ ] Registrera företaget, godkänn det för F-skatt och moms.
- [ ] Skaffa ett företagskonto i banken, en e-postadress som någon läser varje dag och ett telefonnummer.
- [ ] Köp domänen. Välj med eller utan `www` och håll fast vid det.
- [ ] Fyll i `foretag` och `adress` i `butik.json`.

## 2. Leverantören

Fråga om det här innan ni skriver på. Svaren bestämmer vad sajten får lova.

- [ ] Skickar de direkt till kunden? Hur många vardagar tar det, och vad kostar det? (`leveransdagar`, `frakt`)
- [ ] Vem betalar när ett glas kommer trasigt, och när det går sönder hemma? (`loften.krossgaranti`)
- [ ] Hur lång retur går de med på, och vad kostar den? (`loften.oppetKopDagar`, `returavgift`, `returFriFran`)
- [ ] Hur får ni veta vad som finns i lager?
- [ ] Får ni använda deras bilder? Be om stora bilder, ett glas per bild.
- [ ] Be om en Excelfil med allt i `glas/mall.xlsx`. Viktigast: namn, märke, förpackning, pris, volym, höjd, diameter, material, diskmaskin, tillverkare med adress och EAN.
- [ ] Be om intyg för kontakt med livsmedel för varje glas.
- [ ] Vem är producent för förpackningarna enligt EU:s förpackningsförordning? Är det ni ska ni ansluta er till en producentansvarsorganisation och anmäla er till Naturvårdsverket före första försäljningen.
- [ ] Tar ni själva in glas från ett land utanför EU (också Norge, Schweiz och Storbritannien) ska ni anmäla er till kommunen först.

## 3. Glasen

- [ ] Lägg in dem med `npm run glas`. Guiden står i [glas/README.md](glas/README.md). Kommandot kontrollerar varje uppgift och säger vilken rad i Excel som är fel.
- [ ] Kör `npm run dela` (bilder för delade länkar).

## 4. Shopify

Guiden står i [shopify/README.md](shopify/README.md). Ingen nyckel och inte kanalen Headless behövs.

- [ ] Välj ett abonnemang. Provperioden för Min butik är slut (1 januari 2027).
- [ ] Ta bort exempelglasen (taggen `exempel`), importera `shopify/produkter.csv` och publicera till Webbshop.
- [ ] Gravyr och presentinslagning som egna produkter, samma pris som i `butik.json`.
- [ ] Frakt: samma priser som i `butik.json`. Moms: svensk moms.
- [ ] Betalning: kort eller Swish först. Betala senare får inte ligga först eller vara förvalt.
- [ ] Spåra lager på varje glas.
- [ ] Mejlen: klistra in mallarna enligt [shopify/mejl/README.md](shopify/mejl/README.md).
- [ ] Ta bort lösenordet, lägg in omdirigeringen i temat och fyll i `shopify.domain` i `butik.json`.

## 5. Mottagaren för ånger och nyhetsbrev

- [ ] Cirka 15 minuter i butikens Google-konto, steg för steg i [mottagare/README.md](mottagare/README.md). Utan den får butiken inte öppna, eftersom kunden ska kunna ångra sitt köp på sajten.

## 6. Kundkonton (Firebase, projektet skal-co)

- [ ] Authentication, Sign-in method: slå på Email/Password. Den 1 januari 2027 var bara Google påslaget, så ingen kan skapa konto med e-post.
- [ ] Authentication, Settings, Authorized domains: lägg till er domän.
- [ ] Realtime Database, Rules: klistra in `firebase/database.rules.json`.

## 7. Flytta sajten

- [ ] GitHub Pages får inte användas för en butik. Flytta till ett webbhotell enligt [webbhotell/README.md](webbhotell/README.md) och fyll i `webbhotell` i `butik.json`.

## 8. Juristen

Låt en jurist läsa det här med de riktiga uppgifterna ifyllda:

- [ ] Villkoren, integriteten och ångern (`villkor/`).
- [ ] Att ett graverat glas inte har ångerrätt.
- [ ] Sidorna om drinkar. De får inte läsas som reklam för alkohol.
- [ ] Slår ni på riktig AI i chatten: raden om det under integritet, och avtalen med Anthropic och Cloudflare om personuppgifter.

## 9. Prova på riktigt

Allt är provat i Chrome och i Safaris motor, men inte på en telefon i handen.

- [ ] Ett riktigt köp med ett riktigt kort, på en iPhone och en Android. Kom kvittot, stämmer summan och frakten?
- [ ] En ånger av samma köp. Kom raden i arket och mejlen?
- [ ] Skapa konto med e-post och med Google, och logga in på en annan enhet.
- [ ] Se hemma (glaset på bordet genom kameran) och Skicka en skål.
- [ ] Lägg appen på hemskärmen.

## 10. Öppna

- [ ] `npm run lansering` säger att inget är kvar utom det som görs för hand.
- [ ] Sätt `"lanserad": true` i `butik.json`. Då försvinner allt som säger visningsversion och exempel.
- [ ] `npm run test:all`, och publicera till `main`.
- [ ] Stäng GitHub Pages (Settings, Pages, None).
- [ ] Lägg till sajten i Google Search Console och skicka in `sitemap.xml`.

## Kan vänta, men gör störst skillnad

- [ ] Riktig AI bakom glassommelieren. Cirka 20 minuter, steg för steg i [radgivare/README.md](radgivare/README.md). Utan den svarar chatten med skrivna regler, som klarar de vanligaste frågorna men missar en del när kunden skriver på ett nytt sätt.

## Efter öppningen

| När | Vad |
| --- | --- |
| Varje dag | Läs e-posten och arket med ångrade köp. Betala tillbaka inom 14 dagar. |
| När priser eller lager ändras i Shopify | `npm run priser`, `npm run build` och publicera. Besökaren ser alltid Shopifys pris, men Google läser sidan. |
| När en vara sätts ned | Det tidigare priset ska vara det lägsta under de 30 dagarna före. |
| När ni börjar mäta besök | Fyll i `google_tag_manager`. Samtyckesrutan kommer av sig själv. |
| Före 1 maj 2027 | EU:s meddelande om reklamationsrätten, se [shopify/README.md](shopify/README.md). |
| En gång om året | Byt `shopify.version` till den senaste, läs igenom villkoren. |
