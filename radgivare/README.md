# Riktig AI bakom glassommelieren

Glassommelieren svarar i dag med regler som vi har skrivit. De klarar de vanligaste frågorna och köpen, men kunder hittar alltid nya sätt att säga saker. Med den här tjänsten skriver en riktig AI svaren i stället, med samma sortiment och samma regler.

Den är byggd och provad men inte påslagen. Utan den fungerar chatten som vanligt.

**Det här gör den**

- Sajten skickar kundens fråga till en liten server hos Cloudflare. Servern frågar Claude hos Anthropic och skickar tillbaka svaret.
- Nyckeln till AI-tjänsten ligger bara på servern, aldrig på sajten eller i repot.
- AI:n får bara säga det som står om glasen. Saknas en uppgift säger den det.
- Kunden kan köpa, ändra antal och ta bort i chatten. Servern och sajten kontrollerar varje ändring, och kunden kan alltid trycka på Ångra.
- Svarar AI:n inte tar de skrivna svaren över direkt. Frågor om olyckor går aldrig till AI:n, eftersom de svaren är skrivna i förväg.
- Nya glas och priser följer med av sig själva. Servern läser dem från sajten (`assets/radgivare.json`, byggs av `npm run build`).

## Så slår du på den (cirka 20 minuter)

1. **Anthropic.** Skapa ett konto på [platform.claude.com](https://platform.claude.com), helst i företagets namn. Fyll på med pengar under [Billing](https://platform.claude.com/spending/billing) och låt Auto-reload vara av, så kan det aldrig kosta mer än det du har fyllt på. Sätt också ett tak per månad under [Spend limits](https://platform.claude.com/spending/spend-limits). När pengarna eller taket är slut svarar sajten med de skrivna svaren.
   - Har du Claude Max, Ultra eller Team ingår pengar till API:t varje månad. Hämta dem på claude.ai under Settings, Billing, API credits ([så fungerar det](https://platform.claude.com/docs/en/about-claude/api-credits-for-subscribers)). Kopplingen mellan abonnemanget och kontot kan du inte ändra själv efteråt.
2. Skapa en nyckel under [API keys](https://platform.claude.com/keys/api-keys), Create key. Frågar den var du ska använda den väljer du Somewhere else.
   - **Expires:** så länge som möjligt. När nyckeln går ut svarar chatten med de skrivna svaren, och du behöver en ny.
   - **Linked account:** ditt eget namn.
   - **Scope:** arbetsytan Default. Inte Organization, då fungerar den inte här.
   - Nyckeln visas bara en gång. Skriv den inte i ett mejl, i repot eller i en chatt. Den ska bara klistras in i steg 4.
3. **Cloudflare.** Logga in på [dash.cloudflare.com](https://dash.cloudflare.com), gärna samma konto som sajten. Välj Workers & Pages, Create application, GitHub, och välj det här repot.
   - Namn: `skal-radgivare` (samma som i `wrangler.jsonc`, annars stannar det)
   - Root directory: `radgivare`
   - Build command: tomt
   - Deploy command: `npx wrangler deploy`
   - Tryck på Save and Deploy
4. Öppna den nya tjänsten, Settings, Variables and Secrets, och lägg till:

   | Typ | Namn | Värde |
   | --- | --- | --- |
   | Secret | `ANTHROPIC_API_KEY` | Nyckeln från steg 2 |
   | Text | `MODELL` | Modellens namn, från [Anthropics lista](https://platform.claude.com/docs/en/about-claude/models/overview) |
   | Text | `SAJT` | Samma adress som `adress` i `butik.json`, med / sist |

   Tryck på Deploy.
5. Kopiera tjänstens adress (slutar på `.workers.dev`) och klistra in den som `radgivare` i `butik.json`. Kör `npm run build` och publicera. Då ändras också texten i chatten, raden i villkoren och säkerhetsreglerna av sig själva.
6. Kör `npm run lansering`. Den frågar servern om allt är ifyllt.
7. Ställ tio frågor själv, köp något i chatten och ångra det.

Vill du inte koppla repot kan du skapa en tom Worker, välja Edit code och klistra in hela `worker.js`. Då gäller bara gränserna i själva koden.

## Stänga av

Gör `radgivare` i `butik.json` tom och publicera. Chatten svarar med de skrivna svaren igen.

## Bra att veta

- **Kostnad:** varje svar kostar lite. I Cloudflares logg (Logs) står hur mycket text varje svar läste och skrev: `in` är ny text, `lasta` är sparad text som är mycket billigare och `ut` är svaret. Priset per modell står hos Anthropic. Börja med ett lågt tak och höj det när du vet vad en vanlig vecka kostar.
- **Gränser:** en besökare får ställa 8 frågor i minuten och 60 i timmen. Bara frågor från er egen adress besvaras.
- **Integritet:** frågan, de senaste replikerna, varukorgen och vilka av våra glas kunden har hemma skickas. Namn och e-post skickas aldrig, och loggen innehåller varken frågan eller kundens adress. Det står i villkoren. Låt juristen läsa raden, och godkänn avtalen om personuppgifter hos både Anthropic och Cloudflare.
- **Kunden ska veta att det är en AI.** Det står överst i chatten. Ta inte bort det.
- **Snabbare eller noggrannare:** lägg till en text `ANSTRANGNING` med `low`, `medium` eller `high`. `low` gäller annars och räcker för en chatt.
- **Ändra vad AI:n får veta:** i `scripts/radgivare.mjs`. Servern hämtar det nya inom fem minuter efter att sajten är publicerad.
- **Ändra servern:** i `src/radgivare.js`, sedan `npm run radgivare`. Ändra aldrig `worker.js` för hand.

`tests/radgivare.py` provar servern mot en låtsas-AI och hela vägen från chatten. Den riktiga AI:n är inte provad än, eftersom det kräver en nyckel.
