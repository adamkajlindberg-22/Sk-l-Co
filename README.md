# SKÅL & CO

Visningsversion av en webbutik för glas, koppar och karaffer. Rätt glas för varje skål.

**Se sajten:** https://adamkajlindberg-22.github.io/Sk-l-Co/

> Visningsversion. Produkter, priser, villkor och företagsuppgifter är exempel. Alla bilder är AI-skapade. Inget kan köpas.

## Vad som finns

- Hjältefilm där glasen skålar, på dator och mobil, mörkt och ljust läge, svenska och engelska
- Handla med filter, megameny, varumärken A till Ö, smart sök
- Glasguiden med flera drycker, stilar och krav, ett glas per dryck
- Glas-swipe, själv eller tillsammans med vänner i en grupp med kod och länk, och spelet Gissa glaset
- Dukningsstudion i 3D med placeringskort och meny (dela och rösta), Färdiga set, Bröllopslistan, Presentguiden och Jämför med glasen i skala
- Drinkboken, där man häller i en drink steg för steg, och Skicka en skål
- Produktsida med Form och storlek, gravyr och Se hemma: glaset på det egna bordet genom mobilens kamera
- Mitt glasskåp med inloggning (Google och e-post), favoriter, listor att dela med gäster och ett skåp med de egna glasen, där kvällens dryck fyller rätt glas
- Glassommelieren som svarar om glas, dryck och köpet, villkor med ångerfunktion, samtyckesruta och förberedd mätning

## Kom igång

```bash
npm install
pip install playwright pillow openpyxl && playwright install chromium
npm run dev       # öppna http://localhost:8765
npm run test:all  # bygg och kör alla tester
```

## Öppna butiken

**Listan över allt som ska göras, i ordning, finns i [LANSERING.md](LANSERING.md).**

Allt om butiken står i `butik.json`: företaget, frakten, löftena och Shopify. Glasen läggs in från Excel, se [glas/README.md](glas/README.md). Shopify beskrivs i [shopify/README.md](shopify/README.md). Ånger och nyhetsbrev tas emot av en egen tjänst, se [mottagare/README.md](mottagare/README.md). `npm run lansering` säger vad som är kvar.

Mer om koden och reglerna finns i [CLAUDE.md](CLAUDE.md).
