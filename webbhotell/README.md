# Flytta sajten till ett eget webbhotell

Visningsversionen ligger på GitHub Pages. Där får den ligga kvar så länge inget säljs. **När butiken öppnar måste sajten flytta.** GitHub skriver i sina villkor att Pages inte får användas som gratis webbhotell för att driva ett företag på nätet eller en butik ([GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)).

Sajten är bara filer i mappen `docs`. Den kan ligga var som helst och behöver varken databas eller PHP. Allt som skiljer mellan värdarna är redan förberett av bygget:

| Fil | Används av | Vad den gör |
| --- | --- | --- |
| `docs/_headers` | Cloudflare Pages, Netlify | Säkerhetsregler, hur länge filer sparas, rätt filtyper för Se hemma |
| `docs/.htaccess` | Hostinger och andra med Apache eller LiteSpeed | Samma sak, och dessutom alltid https, en enda adress och 404-sidan |
| `docs/404.html` | Alla | Gamla eller felskrivna adresser |

Filerna byggs av `scripts/vard.mjs` ur `butik.json`. De är provade mot en riktig Apache och mot Cloudflares egen lokala server (1 jan 2027).

## Så flyttar du

1. **Köp domänen** och skriv den i `butik.json` som `adress`, till exempel `https://www.skalochco.se/`. Välj med eller utan `www` och håll fast vid det.
2. **Skriv värden** i `butik.json`, till exempel `"webbhotell": "Cloudflare Pages"`. Bygget släpper inte igenom en öppen butik utan den.
3. Kör `npm run build` och `npm run test:all`, och publicera till `main` som vanligt.
4. **Lägg upp sajten** på ett av de här sätten:
   - **Cloudflare Pages eller Netlify (enklast).** Skapa ett konto i företagets namn, skapa ett projekt och koppla det till det här repot. Gren: `main`. Byggkommando: tomt. Mapp som publiceras: `docs`. Sedan publiceras varje ändring av sig själv, precis som i dag.
   - **Hostinger eller ett annat vanligt webbhotell.** Ladda upp allt **inuti** `docs` till mappen `public_html`, också de dolda filerna (`.htaccess`). Gör om det varje gång sajten ändras, och ladda upp mappen `assets` först.
5. **Koppla domänen** hos värden och slå på https.
6. **Firebase:** lägg till domänen under Authentication, Settings, Authorized domains. Annars går det inte att logga in.
7. **Shopify:** byt adressen på omdirigeringen i temat (se `shopify/README.md`).
8. Kör `npm run lansering`. Den frågar den nya adressen om sidan svarar och om säkerhetsreglerna är på plats.
9. **Stäng den gamla.** Sätt Pages till None under Settings, Pages i GitHub. Annars finns två likadana butiker.
10. Lägg till adressen i Google Search Console och skicka in `sitemap.xml`.

Den som har lagt den gamla adressen på hemskärmen eller fått en delad länk dit behöver den nya. Det som är sparat i webbläsaren följer inte med till en ny adress, men det som är sparat på ett konto gör det.

## Säkerhetsreglerna

Reglerna (Content Security Policy) säger vilka servrar sajten får prata med och vilka skript som får köra. Om någon skulle lyckas smyga in kod i en sida stoppas den av webbläsaren. `npm run dev` och alla tester kör med samma regler, så ett nytt skript eller en ny tjänst som inte finns med syns direkt som ett fel.

- **Ny tjänst** (till exempel Klaviyo eller en chatt): lägg till adressen i `scripts/vard.mjs`. Shopify, mottagaren och Google Tag Manager läggs till av sig själva när de fylls i i `butik.json`.
- **Nytt litet skript i en sida:** det ska vara exakt likadant på alla sidor och läsa sina uppgifter ur `data-`. Skriv inte `onclick="..."`.
- **Taggar i Google Tag Manager:** GA4 fungerar. En tagg som hämtar skript från en annan server stoppas tills adressen har lagts till.
