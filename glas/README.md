# Lägga in riktiga glas

Alla glas läggs in från en Excelfil. Skriptet kontrollerar varje uppgift och säger vad som är fel, med rad och kolumn. Är något fel ändras ingenting på sajten.

## Så gör du

1. Öppna [mall.xlsx](mall.xlsx) i Excel, Numbers eller Google Kalkylark. Rubriker på rött måste fyllas i, de andra får vara tomma. Under rubriken står vad som ska skrivas, och flera kolumner har en lista att välja ur. Bladet Exempel visar två ifyllda glas.
2. Fyll i ett glas per rad på bladet Glas, under förklaringarna.
3. Spara som `glas/glas.xlsx`. Det går också bra med en CSV-fil (`glas/glas.csv`).
4. Lägg leverantörens bilder i `glas/bilder/` och skriv filnamnet i kolumnen Bild.
5. Kör `npm run glas -- --prova`. Rätta det som skrivs ut tills allt stämmer.
6. Kör `npm run glas`. Glasen skrivs till `src/glas.js` och bilderna görs i sajtens storlekar.
7. Kör `npm run dela` (bygger sajten och gör delningsbilderna), `npm run dev` och titta igenom sajten.

Har du leverantörens egen prislista? Be Claude Code att göra om den till kolumnerna i mallen. Uppgifter som inte står i listan lämnas tomma och gissas aldrig. Kolumnerna får stå i vilken ordning som helst, det får finnas fler blad och en rubrik ovanför, och kolumner som vi inte känner igen hoppas över.

`npm run glas:mall` gör en ny mall, till exempel när leveransdagarna i `butik.json` har ändrats.

## Bra att veta

- **Filen och bilderna följer inte med till GitHub** (de står i `.gitignore`), eftersom repot är publikt. Kolumner som inte finns i mallen, till exempel inköpspris, används inte och hamnar aldrig på sajten.
- **Adressen** till ett glas görs av namnet. Den ändras inte när du läser in filen igen, om EAN, artikelnummer eller märke och namn är samma. Då fungerar gamla länkar och sparade glasskåp.
- **Vit bakgrund:** leverantörens bilder brukar ha vit eller genomskinlig botten. Skriptet ställer glaset lika stort som de andra och lägger det mot en varm elfenbenston.
- **Tillverkare** krävs. Enligt EU:s regler om produktsäkerhet ska den som säljer på nätet visa tillverkarens namn, postadress och e-post eller webbadress. Finns tillverkaren utanför EU krävs också en ansvarig i EU.
- **Vikt, bly och ursprung** visas bara när de är ifyllda. Annars säger sajten att uppgiften saknas.
- **Färger** skrivs med namn, färgkod eller båda, till exempel `havsblå #3f6f8c, bärnsten`. Namnet visas på produktsidan och går att söka på ("har ni blå glas?"), och koden färgar glaset på bordet i 3D. Skriv bara färger som ingår eller går att köpa.
- **Serie, märke och ursprung** gör att kunden hittar rätt: "har ni Vinova?", "italienska glas" och filtren Märke och Tillverkad i. Skriv serien likadant på alla glas som hör ihop.
- **Lägsta pris 30 dagar** fylls bara i vid ett sänkt pris.
- **Shopify:** `shopify/produkter.csv` görs om av bygget med samma glas, artikelnummer, EAN och vikt. När Shopify är påslaget gäller priset och lagret där. Kör då `npm run priser` efter `npm run glas`.
