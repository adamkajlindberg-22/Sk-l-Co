# Mottagaren för ånger och nyhetsbrev

När butiken är öppen måste en ånger nå er, och kunden ska få ett kvitto med tidpunkten (distansavtalslagen). Sajten är bara filer och kan inte ta emot något själv. Den här lilla tjänsten gör det, i ert eget Google-konto. Den kostar inget och kräver ingen server.

**Det här gör den**

- Varje ånger blir en rad i ett kalkylark med ärendenummer, tid, namn, order, vilka glas och sista dag att betala tillbaka.
- Kunden får ett kvitto på mejl, på svenska eller engelska. Ni får ett mejl om varje ånger.
- Den som anmäler sig till nyhetsbrevet får ett mejl och är med först när hen har bekräftat. Adresser som inte bekräftas raderas efter 30 dagar.
- Går mejlet inte iväg sparas ångern ändå, och kunden får spara kvittot som fil.

## Så slår du på den (cirka 15 minuter)

1. Skriv in företagets uppgifter i `butik.json` och kör `npm run build`. Då får `mottagare/Kod.gs` rätt namn och adresser.
2. Logga in på butikens Google-konto, inte ditt privata. Skapa ett nytt kalkylark på sheets.new och döp det till Ånger och nyhetsbrev.
3. Välj Tillägg, Apps Script. Ta bort det som står där, klistra in hela `mottagare/Kod.gs` och spara.
4. Under Projektinställningar: kontrollera att tidszonen är Stockholm.
5. Välj `installera` i listan över funktioner och tryck på Kör. Google frågar om lov att läsa arket och skicka mejl. Google varnar för att appen inte är verifierad, eftersom det är er egen. Välj Avancerat och fortsätt. Nu finns två flikar i arket, och du har fått mejlet Mottagaren är klar.
6. Välj Implementera, Ny implementering, typ Webbapp. **Kör som:** Jag. **Vem har åtkomst:** Alla. Tryck på Implementera och kopiera adressen som slutar på `/exec`.
7. Klistra in adressen som `ta_emot_anger` och `ta_emot_nyhetsbrev` i `butik.json`. Samma adress på båda.
8. Kör `npm run lansering`. Den frågar mottagaren om den svarar.
9. Gör en egen ånger på sajten och kontrollera raden, mejlet till dig och mejlet till kunden.

## Bra att veta

- **Dela aldrig arket** med någon som inte behöver det. Där står kunders namn och e-post.
- **Klart:** skriv ett datum i kolumnen Klart när du har betalat tillbaka. Ändra inte de andra kolumnerna.
- **Antal mejl:** ett vanligt Gmailkonto får skicka till 100 mottagare per dag, Google Workspace till 1 500. Varje ånger är två mejl. När det är slut sparas ångern ändå.
- **Ändrad kod:** ändras `Kod.gs` (till exempel ny adress eller nya returvillkor), klistra in den igen och välj Implementera, Hantera implementeringar, Redigera, Ny version. Då behåller adressen sin plats.
- **Nyhetsbrevet:** arket är listan över dem som har sagt ja. Skickar ni från Klaviyo, Shopify eller något annat, flytta över dem med läget Bekräftad. Varje utskick ska ha en länk för att avsluta. I kolumnen Nyckel finns nyckeln till sajtens egen länk: `?brevslut=` och nyckeln.
- **Personuppgiftsbiträde:** godkänn Googles villkor för databehandling i kontots inställningar.

## Vill du använda en annan tjänst?

Det går bra. Sajten skickar en POST med JSON som text (`Content-Type: text/plain`), och räknar bara ett svar med `{"ok": true}` som mottaget.

| Skickas | Fält |
| --- | --- |
| Ånger | `typ: "anger"`, `namn`, `order`, `varor`, `epost` (tom om kunden sparar kvittot själv), `tid`, `sprak`. Svaret får ha `nr` (ärendenummer) och `mejl: false` om kvittot inte gick iväg |
| Anmälan | `typ: "brev"`, `epost`, `sprak` |
| Bekräfta eller avsluta | `typ: "brevsvar"`, `nyckel`, `svar` (`ja` eller `nej`). Svaret `fel: "nyckel"` betyder att länken är för gammal |

`tests/mottagare.py` kör `Kod.gs` mot ett låtsas-Google och provar hela vägen från sajten.
