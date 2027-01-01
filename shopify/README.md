# Shopify

Sajten är förberedd för Shopify som handelsmotor (headless). Allt ställs in i `butik.json` i roten. Så länge `shopify.domain` är tomt gäller priserna i `src/glas.js` och kassan är en visning. När den är ifylld hämtas pris, jämförpris och lagerstatus från Shopify, och kassan är Shopifys egen.

## Vilken sorts butik

- **Utvecklarbutik (dev store):** gratis, med Shopifys testbetalning och obegränsat antal testköp. Den är alltid lösenordsskyddad, kan inte ta riktiga betalningar och kan aldrig göras om till en riktig butik. Använd den till att prova köpet innan företaget finns.
- **Riktig butik:** skapas när företaget finns. Kräver ett abonnemang. Produkterna läggs in på nytt på samma sätt, så inget arbete går förlorat.

## Butiken vi provar mot nu

`m1gd4x-4v.myshopify.com` (Min butik, provperiod, låst med lösenord). Där ligger de 14 exempelglasen, gravyr och presentinslagning, med taggen `exempel` och 20 i lager. Svala Dessertskål har 0, för att prova ett slutsålt glas. Den svarade senast 1 jan 2027 med beskedet att betalning saknas (402), så provperioden är slut och ett abonnemang behövs innan den går att använda. Kanalen Headless gick inte att använda där, och den behövs inte heller: utan lösenord svarar Shopify utan nyckel. Provat ändå: sajtens frågor mot Shopifys schema för 2026-10, hela köpet med butikens riktiga varor och priser, och en beräknad order i butiken.

Att ställa in i den riktiga butiken innan den öppnar:

- **Frakt:** sajten säger 39 kr till paketskåp, 49 kr till ombud, 89 kr hem och fri frakt från 799 kr (`frakt` i `butik.json`). Butiken har i dag Normal 65 kr och Express 99 kr. Kassans priser gäller, så de måste vara lika.
- **Moms:** ingen moms räknas i butiken än. Ställ in svensk moms när företaget är momsregistrerat. Priserna är redan inklusive moms.
- **Betalning, lösenord:** slå på betalning och ta bort lösenordet.
 Ta bort allt med taggen `exempel` innan riktiga glas säljs.

## Prova med en testbutik

1. Logga in på [Dev Dashboard](https://dev.shopify.com/dashboard/). Välj Stores, Create store och typen Dev. Döp den till `skal-co-test` (adressen går inte att byta efteråt) och välj planen Basic.
2. Lägg in exempelglasen: Produkter, Importera, filen `shopify/produkter.csv`. De kommer som utkast. Sätt dem till aktiva.
3. Slå på testbetalningen under Inställningar, Betalningar.
4. En utvecklarbutik har alltid lösenord och svarar därför bara den som har en publik nyckel. Den får du från kanalen Headless: installera den, skapa en storefront, publicera produkterna dit och kopiera den publika token (public access token), aldrig den privata.
5. Fyll i `testbutik` i `butik.json` med adressen och den publika token. Bygg och publicera. `npm run priser -- --test` säger direkt om glasen når fram.
6. Öppna sajten med `?testbutik` sist i adressen. Då gäller testbutikens priser, lager och kassa i den fliken. Vanliga besökare märker inget. `?testbutik=av` stänger av.

## Koppla på den riktiga butiken

1. Skapa butiken och lägg in de riktiga glasen. Metafälten finns under Inställningar, Anpassade data, Produkter, med namnrymden `skal` (volym, hojd, diameter, antal, material med flera). Saknas de hoppar importen över dem.
2. Publicera glasen, gravyren och inslagningen till kanalen Webbshop (Online Store). Välj ett abonnemang och ta bort lösenordet under Webbshop, Inställningar. Kanalen Headless och en nyckel behövs inte. Shopify låter vem som helst läsa produkter och priser och skapa en varukorg i en öppen butik ([Tokenless access](https://shopify.dev/docs/api/storefront/latest#tokenless-access)).
3. Fyll i `shopify` i `butik.json`. Låt `token` vara tom:
   ```json
   "shopify": { "domain": "skal-co.myshopify.com", "token": "", "version": "2026-10" }
   ```
   Shopify ger ut en ny version varje kvartal och stöder varje version i minst ett år. Byt till den senaste ungefär en gång om året.
   Har ni ändå en publik Storefront-token går den bra att fylla i. Den är publik och får ligga i koden. Privata token och Admin-nycklar får aldrig ligga i det här repot.
   Ett glas som inte är publicerat till Webbshop visas som "Slut just nu" och går inte att köpa.
4. **Skicka besökare rätt.** Shopify har en egen webbshop på `...myshopify.com`, och den syns också för Google. Lägg in det här i temat (Webbshop, Teman, Redigera kod, `layout/theme.liquid`), direkt efter `<head>`, med er adress. Kassan, kvitton och villkoren i kassan påverkas inte:
   ```liquid
   {% unless request.design_mode or request.path contains '/policies/' or request.path contains '/account' %}
   <meta name="robots" content="noindex">
   <script>location.replace("https://www.skalochco.se/{% if product %}glas/{{ product.handle }}/{% endif %}")</script>
   {% endunless %}
   ```
5. Kör `npm run priser`, `npm run build`, `npm run test:all` och `npm run lansering`.
6. När allt under Måste göras är klart: sätt `"lanserad": true` i `butik.json`. Då försvinner allt som säger visningsversion, och bygget stannar om något exempel är kvar.

## Så hänger det ihop

- Produktens handle i Shopify är samma som `id` i `P`, till exempel `bourgogne`.
- Gravyr och presentinslagning säljs som egna produkter med handle `gravyr` och `presentinslagning`. Provlådan heter `provlada`. Gravyrtexten följer med som radattribut.
- Saknas en produkt i Shopify stoppas kassan med ett tydligt meddelande. Varukorgen finns kvar.
- Betalning, moms, frakt och orderbekräftelse sköts av Shopify. Kontrollera vilka betalsätt som finns för Sverige (kort, Klarna, Apple Pay, Google Pay, Swish via app) när butiken skapas.
- Fraktpriserna som sajten visar i varukorgen och som glassommelieren svarar med står under `frakt` i `butik.json`. Sätt dem till samma priser som i Shopify.
- **Priserna på två ställen.** Besökaren ser alltid Shopifys pris, men Google och delade länkar läser sidan som den byggdes. Kör `npm run priser` och `npm run build` när du har ändrat priser eller lager i Shopify. `npm run priser -- --prova` visar bara vad som skiljer. Kommandot säger också till om ett glas saknas i Shopify eller om gravyren kostar olika.
- Efter köpet frågar sajten Shopify om varukorgen är betald. Då töms varukorgen här, och glasen och köpet läggs i Mitt glasskåp. Ordernumret finns bara i Shopifys orderbekräftelse.
- `tests/shopify.py` testar kopplingen mot en låtsasbutik.

## Innan något säljs

Slå på mottagaren för ånger och nyhetsbrev (`mottagare/README.md`). En ånger måste nå er, och kunden ska få ett kvitto.

Exempelglasen ska bytas mot leverantörens verifierade produktdata (`npm run glas`, se `glas/README.md`). Vikt, bly, ursprung och diskmaskinstålighet gissas aldrig. Diskmaskin anges som egenskapen `diskmaskin` (ja) eller `handdisk` (nej). Saknas båda visar sajten att uppgiften saknas.

## EU:s meddelande om reklamationsrätten

Regeringen har föreslagit att butiker ska visa EU:s färdiga meddelande från den 1 maj 2027. Filerna finns hos EU-kommissionen (sök på "EU notice on legal guarantee", vektorfiler). Lägg den svenska som `docs/assets/eu/reklamation-sv.svg` och den engelska som `reklamation-en.svg`, i färg och utan att ändra något. Då visas de av sig själva på produktsidan, i kassan och i villkoren.

## Mejl

Orderbekräftelse, leveransbesked, återbetalning, övergiven kassa, välkomstmejl och utskick finns färdiga i `shopify/mejl/`. Se `shopify/mejl/README.md` för hur de läggs in.
