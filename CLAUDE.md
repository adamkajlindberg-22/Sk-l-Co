# SKÅL & CO, instruktioner för Claude Code

Webbutik för glas, koppar och karaffer utan eget lager. Vi säljer andras glas på ett unikt sätt: guidning från dryck och tillfälle till rätt glas, över alla varumärken.

**Status:** visningsversion 37 (19 dec 2026). Sajten ligger på https://adamkajlindberg-22.github.io/Sk-l-Co/ (GitHub Pages från `main`, mappen `docs`). 14 exempelglas med AI-bilder, påhittade priser och betyg. Kassan är inte kopplad och inget säljs. Shopify och Google Tag Manager är förberedda men inte påslagna (tomma `SHOPIFY` och `GTM_ID`). Inloggning, grupper, delade listor och röstning går mot en riktig Firebase-databas. Sajten är också en webbapp som kan läggas på hemskärmen och fungerar utan nät för det man redan har öppnat. Någon app i App Store eller Google Play finns inte än.

## Kom igång (Claude Code)

```bash
git clone https://github.com/adamkajlindberg-22/Sk-l-Co.git && cd Sk-l-Co
npm install                                   # axe-core för tillgänglighetstestet
pip install playwright pillow && playwright install chromium
npm run dev                                   # http://localhost:8765
npm run test:all                              # bygger, startar server om ingen körs, kör alla tester
```

Kräver Node 18 eller senare, Python 3 och ffmpeg (bara för `npm run hero`).

**Arbetssätt:** ändra i `src/js/`, `docs/index.html` och `docs/assets/site.css`. Kör `npm run test:all` innan du pushar. Allt som pushas till `main` publiceras på GitHub Pages inom någon minut. Byt `?v=` på filer i `docs/assets` som byts ut med samma namn, annars visar webbläsare gamla kopior.

**Externa tjänster (ingen nyckel ligger i repot utom Firebase-konfigurationen, som är offentlig):**
- **Firebase**, projekt `skal-co`: inloggning (Google, e-post) och Realtime Database. Reglerna finns längre ner och ska klistras in under Realtime Database, Rules när de ändras. Lägg till nya domäner under Authentication, Settings, Authorized domains.
- **Higgsfield**: alla bilder och filmen. Original för hjältefilmen ligger i `media/` (se `media/README.md`).
- **GitHub Pages**: Settings, Pages, Deploy from branch `main`, mappen `/docs`.
- **Shopify** (förberett): fyll i `SHOPIFY` i `01-core.js`, se `shopify/README.md`. Bara den publika Storefront-token får ligga i repot.
- **Google Tag Manager** (förberett): fyll i `GTM_ID` i `045-legal.js`. Uppdatera då cookietexten i villkoren, som i dag säger att ingen statistiktjänst är kopplad.
- **Molnmiljön `sk-l-co`** (Claude Code på webben) släpper in Higgsfields bildserver `d8j0ntlcm91z4.cloudfront.net`, så att nya bilder går att hämta. Stämningsbilder görs i 1k, hög kvalitet (1,25 krediter).
- **Planeringsdokument** ligger privat i Claude-projektet "Glas", inte här, eftersom repot är publikt.

## Kommandon

```bash
npm run build      # slår ihop src/js/*.js till docs/assets/site.js
npm run check      # bygg och syntaxkontrollera
npm run dev        # bygg och starta lokal server på http://localhost:8765
npm test           # Playwright-tester (kräver: pip install playwright && playwright install chromium)
npm run test:a11y  # axe-granskning av alla sidor (kräver npm install)
npm run test:all   # allt ovan, med egen server
npm run hero       # gör om hjältefilmens filer från media/ (kräver ffmpeg)
npm run shopify:csv  # produktfil för Shopifys import (shopify/produkter.csv, görs också av build)
npm run dela       # delningsbilder per glas (docs/assets/dela/, kräver Pillow), sedan build
```

Testerna kräver att `npm run dev` körs (utom `test:all`, som startar servern själv). `CHROME=/sökväg` väljer en egen webbläsare. `BROWSER=webkit python3 tests/routes.py` kör adresstestet i Safaris motor.

Tester: `turn.py` (produktsidans flikar utan 3D), `routes.py` (adresser), `i18n.py` (engelska), `flows.py`, `legal_and_consent.py`, `group.py` och `shared.py` (låtsas-Firebase), `shopify.py` (låtsasbutik), `tools.py` (Glass Match och Presentguiden), `polish.py` (tom varukorg, frakt i kassan, produktsidans val, glasen i skala i Jämför), `fixes.py` (rättningar från genomgången av alla flöden, dator, mobil och engelska), `motion.py` (Rörelsen på startsidan, dator, mobil och reducerad rörelse), `pwa.py` (appen: service worker, sidor utan nät, Hämta appen på Chrome och iPhone, manifestet), `hitta.py` (Hitta ditt glas, menyn, Bröllopslistan, guider som egna sidor, pausad Provlåda, glasskåpets översikt), `kop.py` (varukorgen ovanpå produkten efter köp, Mer med glaset, snabbmenyn på mobil, kortare startsida, sommelierknappen), `skap.py` (I kväll och glaskorten i Mitt glasskåp, kortet på kvittot, glasen i skala i Jämför, Hemmabaren, flyttade adresser, besked om bevakning), `spel.py` (Gissa glaset, omdömen efter köp, diskmaskin i tre lägen, ämnen i Journalen, hopfällda set på mobil, bokstäverna i Varumärken), `svar.py` (glassommelierens reserv: frakt, ångerrätt, märken, guider, många gäster, engelska; besked om märken i sök, Fortsätt utan konto, Ett glas gick sönder; vinglaset, rosé, former, tips, enstaka glas och sidfotens löfte), `butik.py` (pris utan scroll och fyra kort per rad i Handla, produktbilden som fyller rutan, flikarna i Mitt glasskåp på mobil, de tre löftena, filmen vid varje besök, stillbilden med Minska rörelse), `platta.py` (surfplatta liggande och stående med Minska rörelse: kategorier, Handla, produktrutan, startbilden och tryckytor; notisen vid öppen varukorg, sommelierknappen som ikon, produktrutan i ljust läge, filtret Märke med ett glas som får `brand` i testet), `mejl.py` (mejlen i shopify/mejl: textregler, Liquid-variabler, avregistrering och bilder), `kund.py` (hela köpet som en kund: kategori, produkt, varukorg, högst 24, frakt, kassa, kvitto, Mitt glasskåp, ångra, sök och bakåt, med kontroll av varje belopp, dator, mobil och engelska), `katalog.py` (194 glas från åtta märken med glesa uppgifter: Handla, filtret Märke, sök, produktsidor, verktygen, Shopifys produktfil och delningsbilderna), `utgatt.py` (ett glas som tagits bort ur sortimentet: sparat, varukorg, köp och gamla länkar), `swipe.py` (Glas-swipe: rundorna Svep och Det här eller det där, kort som vänds, blandad kortlek, stilen just nu, glasen du gillade, Jämför från resultatet, engelska och Minska rörelse), `a11y.py` (axe).

Ändra alltid i `src/js/`, aldrig direkt i `docs/assets/site.js`. Kör `npm run build` efter varje ändring.

## Struktur

```
docs/                 Publicerad sajt (GitHub Pages läser härifrån)
  index.html          All markup, en <div class="view" data-view="..."> per sida. Mallen för alla sidor
  handla/, glas/ ...  BYGGDA kopior av index.html, en per adress (scripts/pages.mjs). Redigera inte
  sitemap.xml, robots.txt, llms.txt, 404.html  Byggda
  sw.js               BYGGD från src/sw.js (service worker för appen), redigera inte
  site.webmanifest    Appens namn, ikoner, färger och genvägar
  assets/site.css     All CSS (bas + tillägg per version längst ner)
  assets/site.js      BYGGD fil, redigera inte
  assets/*.webp       Bilder. p-* kvällsljus, d-* dagsljus, -480 för kort, -800 för rutnät. Stämningsbilder, en egen per plats: c-* kategorier, k-* kollektioner, set-* färdiga set, sa-* säsong, m-* Glas-swipe, fin (sista bilden på startsidan, i 4K med `srcset`: fin-800, fin, fin-2560, fin-3840), l-* (vinkväll, långfrukost, hemmabaren), s-ask (så packas det)
  assets/hero*.mp4    Hjältefilmen från 4K-originalet (Higgsfield, gjord direkt i 4K). Väljs efter fysiska pixlar: hero-2560 (2560x1440) från 2200, hero (1920) från 1400, annars hero-1280. Stående skärmar (mobil) får hero-m.mp4, ett stående utsnitt i 1080x1920, och egna stillbilder (hero-start-m, hero-end-m). Alla startbilder tas från filmens första ruta, så att inget zoomar eller hoppar när filmen tonas in. Kodade för uppspelning i slinga (nyckelbild varannan sekund, B-rutor), CRF 20, aq-mode=3 och lätt skärpning. Se scripts/hero.sh
src/sw.js             Mall för service workern. build.mjs fyller i version och förlista och skriver docs/sw.js
src/js/               Källkod, sätts ihop i denna ordning:
  01-core.js          Hjälpfunktioner, glasformer (SH, FILL), produktdata (P), lagring (S), produktkort
  02-pages.js         Sidor och adresser, startsida, Handla med filter, varumärken, megameny, sök
  03-product.js       Produktsida, Form och storlek, varukorg, kassa
  04-tools.js         Glasguiden, Glas-swipe, glasen i skala för Jämför (scaleSvg), Dukningsstudion, Provlådan (pausad), Present, Journal och guidernas sidor (ART), Färdiga set
  045-legal.js        Villkor, samtycke, mätpunkter (track), ångerfunktion
  046-auth.js         Inloggning till Mitt glasskåp (Firebase: Google och e-post)
  047-tillsammans.js  Swipea tillsammans: grupper med kod och länk (#rum-KOD, #tillsammans)
  048-delat.js        Delade listor (#lista-ID), röstning på dukning (#bord-ID), påminnelser i grupper
  049-shopify.js      Shopify Storefront API: priser, lager och kassa när SHOPIFY är ifyllt
  05-account.js       Mitt glasskåp, glassommelieren (AI), tema, meny, hjältefilm, start
  052-kunskap.js      Glassommelierens kunskapsbank (KB): svar om glas, dryck, verktygen och sajten
  055-lux.js          Känslan: sidbyten, bilder som tonar in, produktbilden som glider in, bildvisning, lupp, snabbmeny på mobil, bakåtknappen
  056-motion.js       Rörelsen: scrollstyrda kapitel på startsidan, parallax, lutande kort
  057-app.js          Appen: registrerar service workern, knappen Hämta appen, hjälpruta för iPhone, besked utan nät
  06-i18n.js          Engelska: språkknappen och översättningen av allt som visas. Stänger funktionen som omsluter allt
scripts/build.mjs     Byggskript. Kör också pages.mjs
scripts/pages.mjs     En HTML-fil per sida, kategori och produkt med egen titel, beskrivning, kanonisk adress och strukturerad data. SITE=https://... byter domän
scripts/shopify-csv.mjs  Produktfil för Shopify, alla som utkast och märkta som exempel
scripts/mejl.mjs      Bygger mejlen i shopify/mejl/ (körs av build.mjs)
scripts/delning.py    Delningsbilder per glas, docs/assets/dela/{id}.jpg i 1200x630 (npm run dela)
shopify/              Guide och importfil för Shopify
shopify/mejl/         BYGGDA mejl: Liquid för Shopifys aviseringar, HTML för utskick, forhandsvisning/. Se shopify/mejl/README.md
i18n/en.json          Engelska översättningar, svensk mening som nyckel. delar.txt har delmeningar
scripts/i18n-*.py     Samla texter, göra nycklar, slå ihop översättningar (se Språk nedan)
brand/                Logotypen Rent valv: SVG, PNG, typsnitt och koncept (se brand/README.md). Byggs med scripts/brand.py och scripts/brand-png.py
scripts/hero.sh       Gör om hjältefilmens filer från media/
scripts/test-all.sh   Bygger, startar server och kör alla tester
media/                Original för hjältefilmen (4K-film och startbild), används inte av sajten
tests/                Playwright och axe. Skärmbilder hamnar i tests/out/ (ignoreras av git)
```

## Arkitektur

- **En sida, flera vyer, riktiga adresser.** Varje vy har en adress (`handla/`, `glasskap/`), kategorier `handla/vinglas/` (`CATPAGE` i 02-pages.js) och produkter `glas/bourgogne/`. `route()` läser adressen, `goto(nyckel)` byter sida med `pushState`, `urlFor()` och `keyOf()` översätter. Interna länkar skrivs som `href="handla/"` och fångas av en klicklyssnare, så sidan laddas inte om. `<base>` görs absolut i `<head>` så att `assets/` alltid pekar rätt. Gamla `#handla` och `#p-id` flyttas till den nya adressen. Privata länkar (`#rum-`, `#lista-`, `#bord-`, `#tillsammans`) har kvar `#`. `showView()` visar en vy och kör `viewHooks[vy]`. Produktsidan är en modal.
- **Nya sidor eller kategorier** läggs till i `VIEWS` eller `CATPAGE` och `CATINTRO`. `npm run build` skapar HTML-filen och sitemapen.
- **Språk (svenska och engelska).** Svenska är grundspråket i all kod. Knappen EN/SV (`[data-lang]`, i menyraden, mobilmenyn och sidfoten) sparar valet i `localStorage` (`skal-lang`). På engelska hämtas `docs/assets/i18n-en.json` och `06-i18n.js` byter varje text och attribut (placeholder, aria-label, title, alt) som visas, även sådant som skapas senare (MutationObserver). Originalet sparas så att bytet tillbaka blir exakt. Siffror, glasnamn, veckodagar och månader blir platshållare `{n0}`, `{p0}`, `{d0}`, `{m0}`. Egna namn (listor, varumärken, serier) i notiser märks med `qn(namn)` och blir `{q0}`. Saknas en mening delas den vid " · ", ". " och ": ", och uppräkningar vid ", " och " och ". Delarna i `i18n/delar.txt` (skäl i Glasguiden, stilbeskrivningar, dukningens besked) sätts då ihop, så varje kombination behöver ingen egen rad. Bygget ger ordlistan en ny adress när den ändras. Glassommelieren (AI) svarar på engelska, och reservsvaren och sökningen förstår engelska ord (`svQuery`, `EN2SV`). Element med `data-notr` översätts inte. Inga egna engelska adresser än.
- **Ny text på sajten** ska få engelsk översättning: `npm run dev`, sedan `python3 scripts/i18n-collect.py` och `python3 scripts/i18n-keys.py` (listar saknade i `i18n/nycklar.json`). Skriv `i18n/tr-1.txt` med "radnummer<TAB>engelska", kör `python3 scripts/i18n-merge.py` och ta bort tr-filen. `tests/i18n.py` larmar om svensk text blir kvar. Går fortare: lägg meningen direkt i `i18n/en.json` (svensk mening som nyckel, med platshållarna) eller delen i `i18n/delar.txt` och kör `python3 scripts/i18n-merge.py`. I engelskt läge listar `window.__i18nMiss` det som saknas.
- **Allt i en IIFE**, ingen ramverk, ingen byggkedja utöver sammanslagning. Funktioner anropas mellan filerna, så ordningen i build.mjs spelar roll.
- **Tillstånd:** objektet `S` (favoriter, listor, egna glas, sparade val, ordrar, poäng, profil, sökhistorik) sparas i `localStorage` under `skal-glasskap-v1`. Ändra via `save()`, som också meddelar lyssnare (`onState`).
- **Claude-förmågor:** när sajten körs som Claude-artefakt finns `window.claude.use("db" | "user" | "sample")`. Då synkas Mitt glasskåp till kontot och AI-funktionerna går via Claude. Utanför Claude (GitHub Pages, Hostinger) är `window.claude` odefinierat och allt faller tillbaka: lagring i webbläsaren och regelbaserade svar. **Varje AI-funktion ska ha en reserv.** Inför lansering ersätts `getSample()` med ett eget API.
- **Inloggning (Mitt glasskåp):** Firebase Authentication (Google och e-post med lösenord) laddas från gstatic när `FIREBASE_CONFIG` i `046-auth.js` är ifyllt. Projektet heter `skal-co` och använder Realtime Database (europe-west1, `FIREBASE_DB="rtdb"`). Glasskåpet sparas som JSON under `glasskap/{uid}`, och reglerna släpper bara in ägaren (`auth.uid === $uid`). Koden stödjer även Firestore. Lagt till domäner i Firebase: `adamkajlindberg-22.github.io` (lägg till egen domän vid lansering). Vid utloggning töms webbläsarens kopia. Inne i Claude används `claude.use("db")` i stället.
- **Mitt glasskåp utan inloggning:** `#glasskap` visar en inloggningssida (`gkLanding`) tills man loggar in eller väljer "Fortsätt utan konto" (`gkGuest`, sparas i sessionStorage). Inloggad vy har flikar (`gkTab`: översikt, glas, sparat, köp, konto). Allt på sajten fungerar utan konto. När något sparas utan konto visas en mjuk inloggningsruta en gång per besök (`nudgeLogin`). Knappen "Mitt glasskåp" i menyn är `#userBtn` (`.gk-btn`), och antalet favoriter visas som en siffra på den (`#favBadge`). På mobil ligger sök, favoriter och ljust läge i menyn.
- **Glasguiden** har flerval (drycker, tillfällen, stilar, krav). Resultatet är ett glas per dryck med matchprocent och skäl, knappar för att byta glas och snabbjusteringar. Passar samma glas två drycker visas det en gång (rubriken blir "Två glas för tre drycker."). Svaren, bytena och tillfällena sparas (`occs`, `swap`) och ligger kvar efter omladdning, och ett ändrat svar leder direkt tillbaka till förslagen (`fEdit`). `S.finder` har `drinks[]`, `styles[]`, `must[]`, `picks[]` och `drink` (första drycken) för äldre kod.
- **Swipea tillsammans** (`047-tillsammans.js`): kräver inloggning. `rum/{KOD}` har `meta` (bara skaparen skriver), `folk/{uid}/votes` (var och en sin egen rad) och `paminn/{uid}` (skaparen påminner). Matchning = alla deltagare gillar. Grupperna sparas i `S.rooms`.
- **Delat** (`048-delat.js`): en lista i Mitt glasskåp delas som länk (`listor/{ID}`). Gäster behöver inget konto för att se listan och markera ett glas som köpt, och ett köpt glas kan bara ändras av ägaren. Dukningar delas för röstning (`bord/{ID}`, kräver inloggning). Vid inloggning kollas grupperna och en notis visar påminnelser, "alla är klara" och glas som är kvar. Glassommelieren läser stilen och setet från Glasguiden (`setAdvice`).
- **Test med låtsas-Firebase:** `tests/group.py` och `tests/shared.py` byter ut gstatic-modulerna mot `tests/fake-firebase.js`.
- **Databasreglerna** (Realtime Database, Rules):
  ```json
  {"rules":{
    "glasskap":{"$uid":{".read":"auth != null && auth.uid === $uid",".write":"auth != null && auth.uid === $uid"}},
    "rum":{"$rid":{
      ".read":"auth != null && $rid.matches(/^[A-Z0-9]{6}$/)",
      "meta":{".write":"auth != null && (!data.exists() || data.child('host').val() === auth.uid) && newData.child('host').val() === auth.uid"},
      "folk":{"$uid":{".write":"auth != null && auth.uid === $uid"}},
      "paminn":{"$uid":{".write":"auth != null && root.child('rum').child($rid).child('meta').child('host').val() === auth.uid"}}
    }},
    "listor":{"$lid":{
      ".read":"$lid.matches(/^[A-Za-z0-9]{10}$/)",
      "meta":{".write":"auth != null && (!data.exists() || data.child('owner').val() === auth.uid) && newData.child('owner').val() === auth.uid"},
      "kopt":{"$pid":{
        ".write":"(!data.exists() && newData.exists()) || (auth != null && root.child('listor').child($lid).child('meta').child('owner').val() === auth.uid)",
        ".validate":"$pid.matches(/^[a-z]{2,20}$/) && newData.child('name').isString() && newData.child('name').val().length <= 40 && newData.child('ts').isNumber()"
      }}
    }},
    "bord":{"$bid":{
      ".read":"auth != null && $bid.matches(/^[A-Za-z0-9]{10}$/)",
      "meta":{".write":"auth != null && (!data.exists() || data.child('owner').val() === auth.uid) && newData.child('owner').val() === auth.uid"},
      "rost":{"$uid":{
        ".write":"auth != null && auth.uid === $uid",
        ".validate":"newData.child('v').isNumber() && (!newData.child('c').exists() || (newData.child('c').isString() && newData.child('c').val().length <= 200))"
      }}
    }}
  }}
  ```
- **Menyn och Hitta ditt glas (version 20):** menyraden är Handla (megamenyn, med Hela sortimentet, Färdiga set och Varumärken), Hitta ditt glas, Färdiga set, Bröllopslistan och Journal. Glasguiden nås från Hitta ditt glas, megamenyn och sidfoten. Glasväggen och Barstudion är borta som egna sidor sedan version 24 (se nedan). `hitta/` är ingången till alla verktyg: tre vägar (vet vad jag ska dricka, middag eller fest, ge bort) och Glas-swipe, glassommelieren (`[data-ask]`) och Jämför. I mobilmenyn ligger verktygen under den lilla rubriken Verktyg (`.mm-h`) som en lista i två kolumner (`.mm-sub`), i samma typsnitt som de stora länkarna men mindre. Bara knappar som gör något på sidan (sök, favoriter, ljust läge, språk) har rundade ramar. Sidfotens kolumn heter Hitta ditt glas. Jämför (förr Glass Match) är kryssrutan på kort och produktsidan.
- **Köpflödet och lugnare sidor (version 22):**
  - **Varukorgen öppnas ovanpå produkten.** Ett köp på produktsidan öppnar varukorgen (`openCart(true)`), som ligger över produktrutan (`.drawer` z-index 96). Escape och bakåtknappen stänger varukorgen först och sedan produkten. Till kassan från en produkt sätter adressen till sidan under (`underHref`) och stänger produkten utan att backa i historiken.
  - **Produktsidan** visar pris, tillval, antal, köp och Spara. Se i en dukning, Fråga sommelieren, Jag har detta glas, Bevaka serien, Spara i lista och Jämför ligger under den hopfällda raden Mer med glaset (`details.pdp-more`). Lägg nya knappar där, inte vid köpknappen.
  - **Snabbmenyn på mobil** (`#dock`) är Start, Handla, Hitta, Glasskåp och Varukorg. Varukorg är en knapp (`#dockCart`) med antal (`#dockN`, följer `#badge`). Verktygssidorna markerar Hitta (`DOCKTOOLS`).
  - **Startsidan** är filmen, kategorierna, scenen Från dryck till glas, tre löften (`.vows`), tre vägar till Hitta ditt glas (`#hemHitta`), För dig med Senast visade, kollektionerna, Veckans set, säsongen, tryggheten, guiderna och avslutet. Dagens glas, rutnätet med verktyg, Samma dryck tre upplevelser, frågor och svar och nyhetsbrevet som eget avsnitt är borta (nyhetsbrevet finns i sidfoten, alla frågor på Om oss). Lägg inte till nya avsnitt utan att ta bort ett.
  - **Sommelierknappen** (`.conc-btn`) är dov med guldkant. Vinrött betyder köp. På mobil är knappen gömd, och sommelieren nås från mobilmenyn (Verktyg) och Hitta ditt glas (`[data-ask]`).
- **Efter köpet och färre verktyg (version 24):**
  - **I kväll** (`tonightSec()` i 05-account.js) är Glasguiden baklänges: man väljer dryck (`[data-tn]`, samma drycker som Glasguidens första fråga) och får veta vilket av de egna glasen (`S.owned`) man tar fram, hur mycket man häller upp och varför. Kortet ligger överst på fliken Mina glas och på översikten när man har lagt in glas. Passar inget eget glas sägs det rakt ut, och ett glas ur butiken visas. Ett vinglas som inte är gjort för just den sorten visas med det beskedet (`tnFit` ger 2 för rätt dryck, 1 för allmänt vinglas). Egna glas utan produkt matchas på formen (`shapeDrinks`) och visas utan mått.
  - **Glaskortet** (`useCard(p)`): passar till, häll upp (alla hällningar från `pours`, med strecket i silhuetten från `fillY`), diskmaskin, formen (`why`) och rätt guide (`TN_ART`). Det ligger under varje glas på Mina glas (`details.use-d`) och på kvittot efter köp (`.rc-use`). Allt kommer ur produktdata. Lägg inga nya påståenden där.
  - **Glasväggen ligger i Jämför.** Rutan Jämför visar glasen i skala (`scaleSvg`, `#cmpWall`) mot hand, vinflaska eller mobil (`#cmpRef`) och med hyllans höjd (`#cmpShelf`). Sidan `glasvaggen/` är borta.
  - **Barstudion ligger i Färdiga set.** Setet Hemmabaren (`hemmabaren`) har barens bild. Sparade barkit öppnar setet som motsvarar kitet (`KITSET`).
  - **Flyttade adresser** (`MOVED` i 02-pages.js): `glasvaggen/` leder till `handla/` och `barstudion/` till `set/`, även de gamla `#`-adresserna.
  - **Bevakningar och datum lovar ingen notis.** Texterna säger att de sparas i Mitt glasskåp, och fliken Sparat och kalendern säger att inget skickas i visningsversionen. Lova inga notiser förrän de finns.
- **Sista genomgången före Shopify (version 25):**
  - **Gissa glaset** (sist i 04-tools.js, `openGame`, `[data-game]`): fem frågor i en ruta. Varje fråga är en dryck från Glasguidens första fråga och tre silhuetter (`useSil`). Rätt glas är gjort för drycken (`tnFit` 2) och har en `why`. De två andra är inte gjorda för drycken och har en annan form. Namnen visas först efter svaret, och skälet är glasets egen `why`. Bästa resultat sparas i `localStorage` (`skal-gissa`). Spelet nås från Hitta ditt glas och mobilmenyn (Verktyg). Lägg inga nya påståenden i spelet.
  - **Diskmaskin i tre lägen** (`dish(p)`, `dishTxt(p)` i 01-core.js): `props` med `diskmaskin` betyder ja, `handdisk` betyder nej, och saknas båda står det att uppgiften saknas. Använd alltid `dish(p)`, aldrig `props.includes("diskmaskin")` för att säga nej. Ett riktigt glas som ska diskas för hand får `handdisk`.
  - **Omdömen bara efter köp.** Formuläret på produktsidan visas först när glaset finns i en egen order som inte är ångrad. Annars står det att man kan skriva ett omdöme efter köp.
  - **Kassan och ångerrutan** säger 14 dagars ångerrätt enligt lag och att 60 dagars öppet köp är ett exempel. Trygghetsraden på startsidan har raden `.trust-ex`.
  - **Kortare mobilsidor:** Journalen har ämnen (`JTOPIC`, `[data-jt]`). Färdiga set har listan över glasen i en hopfällbar rad (`details.setc-d`, med bilderna i raden), stängd på mobil och öppen på dator och i Veckans set. Varumärkens bokstäver ligger i en rad på mobil och visar bara bokstäver som har märken.
  - **Stresstest med glesa uppgifter:** ett glas utan `why`, `story`, `series`, betyg och med okänd form gick igenom produktsidan, Jämför, Glasguiden, I kväll, glaskortet, sök och sommelieren utan fel. Prova på samma sätt när riktiga glas läggs in.
- **Andra genomgången före Shopify (version 26):**
  - **Glassommelierens reserv** (`answer()` i 05-account.js) är det svar alla besökare får utanför Claude. Den svarar nu också på frågor om köpet (`serviceAnswer`: frakt, leveranstid, ångerrätt, trasigt glas, betalning, alltid med raden om vad som är exempel), om ett märke (finns inte i sortimentet än, länk till Varumärken), om många gäster (Färdiga set och Bröllopslistan) och på kunskapsfrågor med rätt guide ur Journalen (`guideFor`, som väger ord i rubriken tyngst). Efter förslag på glas visas dryckens guide (`VOCAB_ART`). Glas som är gjorda för drycken kommer först. "Billigaste" sorterar på pris per glas. Tålighet finns inte i produktdatan, och det sägs rakt ut. Nya svar ska bara använda det som redan står på sajten.
  - **Frakten står på ett ställe:** `SHIP` i 01-core.js (`skap`, `ombud`, `hem`, `free`). Varukorgen, kassan och sommelieren läser därifrån.
  - **Sök på ett märke** som inte säljs än ger beskedet att märket inte finns i sortimentet och en länk till Varumärken.
  - **Fortsätt utan konto** ligger direkt under inloggningen på `glasskap/`, inte längst ner.
  - **Ett glas gick sönder** (`breakFlow`): ett köpt glas säger att krossgarantin är ett exempel, och inget löfte om tid ges. Ett annat glas ur butiken läggs i varukorgen som förpackning, med förpackningens pris.
  - **Skälen i Glasguiden** skriver stilen som adjektiv (`STYLEA`: "klassisk och lyxig stil").
- **Butiken först (version 27):**
  - **Handla är tätare.** Fyra kort per rad från 1240 px, kortare sidhuvud, och på mobil ligger filter, antal och sortering på en rad (ordet Sortera är dolt men finns för skärmläsare, `.sortl`). Priset i första raden ska synas utan att scrolla, på dator och mobil. `tests/butik.py` vaktar det.
  - **Korten:** priset står alltid längst ner i kortet (`.card .info` är en kolumn, `.price` har `margin-top:auto`), så priserna i en rad hamnar på samma höjd. På mobil göms diskmaskinsdelen av måttraden (`.sp-x`), så att raden får plats. Uppgiften står kvar på produktsidan.
  - **Produktrutan på dator** (från 1081 px): bilden fyller rutans höjd (`.pdp .gal` är `100dvh - 42px`, `.mstage` har `flex:1`) och texten scrollar bredvid. Rutan är högst 1240 px bred.
  - **Filmen och scenen visas vid varje besök** (sedan version 30). Version 27 visade stillbild och rutnät för den som redan sett filmen, med länken Se filmen igen. Det är borttaget, och de gamla markeringarna (`skal-film`, `skal-film-nu`) raderas vid start. Bara Minska rörelse ger stillbilden. På mobil med Minska rörelse är rutnätet två kolumner utan brödtext.
  - **Tre löften i stället för siffror** (`.vows` i `.facts-b`): ett glas för varje dryck, bara det vi vet, glasen du har räknas. De beskriver hur sajten fungerar och lovar inget om leverans eller villkor. Siffrorna som räknade upp (`data-count`, `data-countof`) är borta.
  - **Flikarna i Mitt glasskåp** ryms på en rad på mobil (`.gkd-tabs`, mindre text under 600 px).
  - **Siffran på Glasskåp i menyraden** (`#favBadge`) har klasserna `badge fav`. Regeln för tryckyta på mobil gäller `.fav:not(.badge)`, annars blir siffran en 42 px stor ruta.
- **Surfplatta och små rättningar (version 28):**
  - **Kategorierna på startsidan** (`.cats`) har fyra kort per rad mellan 641 och 1080 px, de två första dubbelt så breda. Förr blev åtta av tio kort en hel rad breda där, och startsidan blev 18 till 28 skärmar lång på en surfplatta. `tests/platta.py` vaktar det.
  - **Handla på surfplatta:** tre kort per rad från 700 px och fyra från 900 px, när filtren ligger bakom knappen (upp till 1080 px).
  - **Produktrutan på surfplatta** (760 till 1080 px): bild och text bredvid varandra, bilden ligger fast. Pris och köpknapp syns utan att scrolla.
  - **Startbilden på stående surfplatta:** texten ligger längst ner som på mobil (`orientation:portrait`), inte mitt över glasen.
  - **Tryckytor** (`pointer:coarse`): Se filmen igen och krysset på ett valt filter (`.ichip button::after`) är minst 44 px.
  - **Notisen** (`.toast`) ligger till vänster när varukorgen är öppen på dator och surfplatta, så att den inte täcker Till kassan.
  - **Sommelierknappen** visar bara ikonen utanför startsidan (CSS med `:has` på den dolda vyn `hem`), så att den inte täcker pris och lager på korten. Texten finns kvar för skärmläsare och visas vid hovring.
  - **Ljust läge:** raden med flikar och raden med småbilder i produktrutan är ljusa. Själva bildytan och Form och storlek är mörka som förut.
  - **Filtret Märke** (`marke` i `FACETS`, `brandOpts()` i 02-pages.js): alternativen räknas från `brand` i `P` varje gång butiken ritas. Utan märken visas inget filter, så det kommer av sig självt när riktiga glas läggs in. Märkets namn översätts inte (`data-notr`).
- **Snabbare sidor (version 34):** mätt med Lighthouse som mobil. Typsnitten ligger hos oss (`docs/assets/fonts/`, latin och latin-ext, `@font-face` först i site.css) och Fraunces och Hanken Grotesk förladdas, så ingen förfrågan går till Google och inget väntar på en annan server. Nya typsnitt: hämta CSS från Google med en modern webbläsares User-Agent, spara bara latin och latin-ext och byt filnamnet när filen byts (service workern sparar `.woff2` för alltid). Startsidans första text syns direkt (`.band[data-in="0"]{opacity:1}`) i stället för att vänta på skriptet. Filmen hämtas först när sidan har laddat (`loadVideo` väntar på `load`), så att rubrik, bilder och typsnitt kommer först. På alla andra sidor än startsidan har bilderna i den dolda startsidan `loading="lazy"` (pages.mjs), så de hämtas inte. Handla får rubrik och ingress direkt i HTML (samma text som `02-pages.js` skriver) och `#products:empty` håller platsen, så att sidan inte hoppar (CLS gick från 0,79 till 0). Ändras texten i Handla ska den ändras på båda ställena.
- **Regler före lansering (version 35):** ett tidigare pris (`was`) är alltid det lägsta priset under de 30 dagarna före sänkningen (prisinformationslagen). Produktsidan säger det (`.was-note`), kortet har texten för skärmläsare, och villkoren förklarar det. Sätt aldrig `was` till ett annat pris. Köpknappen i kassan säger Köp och betala, så att det är tydligt att köpet kostar (distansavtalslagen). Villkoren har avsnittet Tillgänglighet (`#l-tillg`). Ingen länk får bara heta Läs mer. `tests/legal_and_consent.py` vaktar allt detta.
- **Mejlen (version 36):** `scripts/mejl.mjs` bygger elva mejl i sajtens ljusa stil (elfenben, loggan överst, Fraunces och Hanken Grotesk, vinröd knapp bara för köp). Sex är Liquid för Shopifys aviseringar (orderbekräftelse, leveransbesked, avbruten order, återbetalning, övergiven kassa, välkomst för kundkonto), fem är HTML för utskick med Klaviyos taggar (välkommen till nyhetsbrevet, ett glas i veckan, nytt glas, komplettera din serie, bevakning med lägre pris). Varje mallfunktion skrivs en gång, och `v(liquid, exempel)` ger Liquid-koden i mallen och exempeldata i `forhandsvisning/`. Loggan och bilderna ligger i `docs/assets/mejl/` (PNG och JPG, eftersom Outlook inte visar WebP). Orderbekräftelsen har rutan Ångra köpet, och länken `?angra=%231042` öppnar ångerfunktionen på sajten med ordernumret ifyllt (sist i 045-legal.js). Utskick har alltid avregistrering, och ett tidigare pris står som lägsta pris de 30 dagarna före sänkningen. Leverantörer mejlar aldrig kunden. `tests/mejl.py` vaktar mallarna. Ändra i `scripts/mejl.mjs`, aldrig i `shopify/mejl/`.
- **Redo för riktiga glas (version 37):** allt provas som om butiken vore öppen. `tests/kund.py` gör hela köpet och räknar efter varje belopp. `tests/katalog.py` lägger in 194 glas från åtta märken (utan beskrivning, serie och betyg, en bild, extrabilder, handdisk, okänd form, långa namn, kampanjpris) och provar Handla, filtret Märke, sök, produktsidor, verktygen och Shopifys produktfil. Byt ut glasen i `P`, kör `npm run dela` och `npm run test:all`. `tests/utgatt.py` provar ett glas som tagits bort: det försvinner ur varukorgen, och gamla länkar (`glas/{id}/`, `#p-{id}`) leder till Handla med beskedet att glaset inte finns längre. Högst 24 av samma vara gäller både plusknappen och köpknappen (`addCart`). Varukorgen säger fri frakt till ombud och paketskåp, eftersom hemleverans alltid kostar. Shopifys produktfil (`scripts/shopify-csv.mjs`, körs av bygget) har märket som leverantör, skriver inga tomma stycken, tar bara med dagsljus när glaset har två bilder (`day`) och tar med `gallery`. **Delningsbilder:** varje glas har `docs/assets/dela/{id}.jpg` (1200x630, foto, namn, märke, material och volym, inget pris) som `og:image` med rätt mått och `og:image:alt`. Saknas bilden används fotot. Strukturerad data har `brand` när glaset har märke.
- **Glas-swipe med två rundor (version 33):** överst väljer man runda (`#swRound`, `[data-swround]`, `swRoundK`). **Svep** är kortleken som förut, men den blandas om vid varje start (`buildDeck()`): tio slumpade glas ur `P` (utan karaffen) och de sex stämningsbilderna varannan gång, så att kort fyra alltid är en stämningsbild. **Det här eller det där** (`buildDuel()`, `renderDuel()`, `duelPick()`) visar två glas med olika stil eller form, upp till sju par (sex med dagens tretton glas). Valet räknas som gillar och det andra glaset som lite nej (0,4), Vet inte hoppar över, Ångra går tillbaka, och vänster- och högerpil väljer. Ett tryck på det översta kortet utan att dra (eller Enter) vänder det (`swFlip()`, `.sback`): passar till, mått, diskmaskin (`dishTxt`), pris och glasets `why`, bara produktdata. `#swSay` läser upp baksidan för skärmläsare och har `data-notr`. Efter tre svep står stilen just nu som rubrik. Resultatet visar glasen du gillade (`swLiked()`) med knappen Jämför (lägger upp till fyra i `cmpSet` och öppnar `openMatch()`), vilken stil som lockar minst, Dela min stil (`navigator.share`, annars kopiera), Igen med nya glas och den andra rundan. Telefonen vibrerar kort vid varje val (`buzz()`, inte med Minska rörelse). Under Tillsammans göms rundorna, och gruppernas kortlek är oförändrad.
- **Glassommelierens kunskapsbank (version 32):** `KB` i 052-kunskap.js är korta svar om sajten (varje verktyg, konto, listor, bevakning, nyheter, erbjudanden, app, språk, kontakt, integritet, förpackningar, visningsversionen) och allmän kunskap om glas och dryck (varför olika glas, hålla glaset, temperatur, dekantera, hälla upp, flöjt eller coupe, kristall och munblåst, whisky och whiskey, is och vatten, öl, drinkar, kaffe och te, glögg, dessertvin, alkoholfritt, hur många glas, disk, fläckar, polera, förvara, skåla, duka, formerna). Varje post har `n` (stark regex), `k` (svag, gäller bara frågor, `KBQ`), `p` (stycken), `l` (länkar), `g` (guide i Journalen), `d` (dryck, visar högst två glas ur `P`) och `n2` (märkning). `kbFind` väljer den längsta träffen, och `answer()` frågar banken före den allmänna reserven, men efter budget, antal och "mina glas". Den som frågar efter glas till en dryck får glasen, inte kunskapssvaret. Engelska frågor översätts av `EN2SV` (verktygens namn och vanliga verb först). I Claude finns verktyget `site_info` (`kbText()`), och SYS tillåter allmän kunskap men aldrig påhittade produktfakta. Nya svar: bara allmän kunskap eller det som redan står på sajten, och en rad i `tests/svar.py`.
- **Filmen i slinga (version 31):** filmen spelas av sig själv i en slinga medan texterna följer scrollen, som på Tufsa. Förr styrde scrollen själva filmen. Filmfilerna är hälften så stora, eftersom filmen inte längre behöver en nyckelbild var sjätte ruta.
- **Filmen vid varje besök (version 30):** filmen och scenen Från dryck till glas visas vid varje besök (se version 27), och hjältefilmen är ny: glasen rör sig och skålar en bit in i filmen (se Hjältefilmen nedan).
- **Sista genomgången (version 29):**
  - **Glassommelierens reserv** förstår "vinglaset" och rosé (ordlistan `VOCAB`), sätter rätt vinglas först när frågan säger rött eller vitt, visar en form som nämns ensam ("tumbler", "flöjt", "coupe") ur `SHNAME`, visar de mest sparade glasen när någon ber om tips utan dryck, och svarar på frågan om ett enstaka eller tappat glas med förpackningarna och Ett glas gick sönder. "julklapp" räknas som present i sök och sommelier.
  - **Sidfoten lovar ingen krossgaranti.** Den säger att glasen är valda från Europas glasbruk och förklarade på riktigt. Öppettiderna på Om oss står bland kontaktuppgifterna, som är märkta som exempel.
  - **Startbilden på mobil** visar inte namnet ovanför den sista rubriken, eftersom det redan står i menyraden och hamnade över ett ljust glas. Texterna i filmen har en mjuk skugga.
- **Provlådan är pausad** (`TRIAL_ON=false` i 01-core.js), eftersom tre glas hem och två tillbaka från olika glasbruk blir dyrt utan leverantörsavtal. Sidan `provladan/` finns kvar med ett besked (`#trialPaused`), har `noindex` och ligger inte i sitemapen. Knappen på produktsidan och raden i verktygen är borta. `true` slår på allt igen.
- **Skålpoängen är gömda** (`POINTS_ON=false` i 01-core.js) tills det finns en butik och regler för vad poängen är värda. Då delas inga poäng ut och inget om poäng visas (översikten, kassan, recensioner, delad dukning, frågor och svar). `true` slår på allt igen.
- **Löften utan avtal märks som exempel.** Krossgaranti, 60 dagars öppet köp och returpris står kvar där de förklaras (startsidan, Om oss, villkoren), alltid med raden "Visningsversion: krossgaranti, öppet köp och returpris är exempel". De står inte i sidbeskrivningen, på produktsidan eller bland startsidans siffror. Lova inget nytt (till exempel svarstider) förrän leverantörsavtalen finns.
- **Betyg:** stjärnorna i `P` är påhittade. När `SHOPIFY` är ifyllt tas `rating` och `reviews` bort, så att en riktig butik inte visar falska omdömen.
- **Bröllopslistan** (`brollop/`, i 048-delat.js): skapar en lista av typen `brollop` (namn och datum) i `S.lists`, med knappar för varje glas (`data-wed`), hela set (`data-wedset`) och delning som andra listor (`data-lpub`). Samma lista syns under Sparat i Mitt glasskåp.
- **Glasjournalen:** varje guide har en egen sida `journal/{adress}/` (vyn `artikel`, `#artV`). `ART` i 04-tools.js är `[ämne, lästid, rubrik, ingress, stycken, adress]`. pages.mjs skriver guidens text i HTML med Article och brödsmulor, och lägger den i sitemapen och llms.txt. Nya guider läggs sist (`S.read` sparar platsen). Guiderna "Vilket glas till …" är allmän kunskap, aldrig produktfakta. `showView(vy, under)` bär guidens adress.
- **Mitt glasskåp, översikten:** korten "Ett glas gick sönder?" (öppnar ersättningen, `data-broke`) och "Komplettera din serie" (glas i samma serie som det man har).
- **Färdiga set** (`set/`, `SETS` i 04-tools.js): glas som hör ihop för en stund (vinkväll, julbord, hemmabar). `it` är `[produkt, "gäst"]` (ett per gäst) eller `[produkt, n]` (n per påbörjat sextal gäster). Antal gäster räknar om förpackningarna. Inget eget setpris, summan är förpackningarna. Knapparna lägger allt i varukorgen, öppnar setet i dukningsstudion (`season`) eller sparar det som lista. Veckans set på startsidan väljs efter veckonummer.
- **Bilder upprepas inte.** Ett glas visas alltid med sin egen bild. Stämningsbilder (kategorier, kollektioner, set, säsong, Glas-swipe) har en egen bild per plats och får inte återanvändas på en annan plats. Säsongens bild väljs av `seasonImg()` och är densamma i megamenyn, eftersom det är samma erbjudande. Inga påhittade kundbilder eller allmänna miljöbilder på produktsidan.
- **Aktuellt:** filtret `aktuellt` har `nytt` (`isNew`) och `rea` (`was`). Kategorisidorna `handla/nyheter/` och `handla/erbjudanden/`.
- **Leverans:** produktsidan visar sista beställningsdag för leverans före jul (november till 23 december, vardagar bakåt med `SUP`). Varukorgen föreslår det billigaste glaset som ger fri frakt (799 kr) när det fattas högst 500 kr.
- **Små hjälpare som ska användas:** `refocus(rot,fn)` ritar om en del av sidan och låter tangentbordsfokus ligga kvar. `saveOnce(o,msg)` sparar i Mitt glasskåp utan dubbletter. `focusBack()` lämnar tillbaka fokus när en ruta stängs. `tableBuy()` slår ihop samma glas i två roller i dukningen. `viewTitle()` ger sidans titel (produkter och ensamma kategorier får egen). `html.lock` och `html.lock-m` låser sidans scroll bakom varukorg och meny.
- **Kassan (visning):** namn och e-post krävs, adress vid hemleverans. Frakten räknas på valt leveranssätt och sparas på ordern (`ship`, `del`, `pay`, `pts`). E-post och adress sparas inte. Kvittot leder till fliken Mina köp. Ett ångrat köp tar tillbaka glasen ur Mitt glasskåp och poängen.
- **Sök och glassommelierens reserv:** orden i `VOCAB` gäller hela ord (`V()`, `Z`), antal läses med `countIn`, och engelska ord översätts först (`svQuery`). Reserven svarar på frågor om ett namngivet glas (mått, pris, skötsel), säger rakt ut när vikt, bly eller ursprung inte är verifierat, och visar det som ryms i budgeten först. Budgeten räknas på hela förpackningar. Ryms ingen förpackning men glasen gör det per glas, visas de med just det beskedet. Sökrutan får fokus direkt i trycket (även från mobilmenyn), annars visar iPhone inget tangentbord.
- **Dukningsstudion:** "Beskriv middagen" läser hela ord, förstår "inget vin" och "utan alkohol" och visar högst 12 kuvert. Ett set från Färdiga set öppnas med alla sina glas. Tom dukning går inte att spara eller dela.
- **Glas-swipe:** ett svep i taget (`swBusy`, `swNext`), ångra tar också bort favoriten, och Spara vilar på stämningsbilder. På mobil ryms kortet och knapparna ovanför snabbmenyn.
- **Känslan (055-lux.js):** nya sidor tonar in och lyfter (`viewEnter`, körs av showView). Bilder i kort, kategorier och produktsidan tonar in när de är avkodade (klassen `ok`). Ett klick på ett produktkort låter bilden glida från kortet in i produktsidan (`morphIn`). Produktbilden öppnar en bildvisning i helskärm (`LB`) med nyp, dubbeltryck, hjul, dra, svep åt sidan och ner för att stänga, piltangenter och miniatyrer. Med mus förstoras bilden där pekaren är (lupp). På mobil byter ett svep produktbild, och en snabbmeny (`#dock`) ligger i botten, glider undan när man scrollar ner. På startsidan är den borta över filmen och kommer med filmens sista text och knapparna. Bakåtknappen stänger varukorg, sök, meny, sommelieren, bildvisningen och rutor i stället för att lämna sidan. Tillbaka hamnar på samma scrollplats (`scrolls`). Reducerad rörelse stänger av animationerna.
- **Rörelsen (056-motion.js):** startsidan har en scrollstyrd scen. "Från dryck till glas" (`#show`) visar sex kapitel, ett glas per dryck: avsnittet är högt, scenen ligger fast (sticky), nästa bild dras upp över den förra (`clip-path`) och texten lyfter fram rad för rad (`.show-ch.on`). Knapparna 01 till 06 hoppar mellan kapitlen. Allt står som vanlig HTML i index.html: utan skript eller med reducerad rörelse visas kapitlen som ett stilla rutnät (klassen `show-on` på `<html>` slår på scenen). Dessutom: linjen högst upp som följer scrollen (`.sbar`), rubriker som lyfter ur en mask (`.motion .head.rv`), parallax (`data-plx`), kort som lutar efter pekaren (`.tilt`) och det stora namnet i sidfoten (`.wordmark`). Nya kapitel: lägg en `<article class="show-ch">` och en knapp i `.show-nav` i index.html, höjden räknas från antalet (`--n`). Kategorierna ligger före scenen, så att den som vill handla når butiken direkt. `BROWSER=webkit python3 tests/motion.py` kör testet i Safaris motor. Texterna i kapitlen ska komma från glasets `why`, inga nya påståenden.
- **Varumärken och Glasjournalen** är register i rader (`#brandList`, `#journalGrid`): bokstav eller nummer till vänster, tätt, i stället för rutor.
- **Appen (webbapp):** `site.webmanifest` (appläge utan adressfält, ikoner, genvägar till Glasguiden, Handla och Mitt glasskåp) och en service worker. `docs/sw.js` byggs från `src/sw.js` med en version (hash av site.js, site.css och index.html) och en förlista: startsidan, stil, skript, ikon och korten (`p-*-480`). Sidor, skript, stil och ordlistan hämtas från nätet först och sparas, så att nya versioner syns direkt och det senaste fungerar utan nät. Bilder och typsnitt (våra egna `.woff2`) tas ur lagringen först (högst 220 bilder). Filmen, Firebase, Shopify och andra domäner går alltid direkt till nätet. En sida som aldrig öppnats får startsidans mall med `<base>` omskriven till roten, och sidan ritas efter adressen. Ingen service worker inne i Claude (`window.claude`). Knappen Hämta appen (`[data-install]`, i sidfoten och mobilmenyn) syns bara där appen går att lägga till: Chrome och Edge (`beforeinstallprompt`) och iPhone, där den öppnar hjälprutan `#appHelp` med stegen i Safari. I appläge göms knappen och `<html>` får klassen `app`. **Startbilden** (`#splash`, först i `<body>`) visas när appen startas från hemskärmen, en gång per körning (`sessionStorage` `skal-splash`), och med `?splash` i adressen för att förhandsvisa. Ett litet skript i `<head>` sätter `splash-on` innan något ritas. Valvet ritas från toppen ner längs båda sidor, sedan glaset, drycken fylls upp, namnet tonar fram och en tunn guldlinje växer. Bilden glider undan när drycken är fylld och sidan har laddat, högst efter 4 sekunder, och CSS döljer den själv efter 4,2 sekunder om skriptet aldrig kör. Reducerad rörelse visar den färdiga loggan en kort stund. Utan nät visas ett besked. En riktig app i App Store och Google Play (till exempel Capacitor) görs när företaget och Shopify finns.
- **llms.txt** byggs av pages.mjs: en kort karta över sidor, kategorier och glas för AI-tjänster.
- **Produktsidans bildyta** har två flikar: Foto och Form och storlek (silhuett i skala med häll upp, `fillY` och `PROF`). Fliken 3D är borttagen, och likaså scenen "Gå runt glaset" på startsidan med sina renderade bilder (`SPIN`, `docs/assets/360`, render360-skripten), eftersom fotona räcker och renderingarna såg mindre äkta ut. three.js laddas inte längre.
- **Hjältefilmen "Skålen"** (version 30, gjord direkt i 4K, 8 s: mörk, åtta glasmodeller med dryck svävar och rör sig, en kupa häller ut bubbel på sten, och mitt i filmen skålar rödvinsglaset och champagneflöjten och glider tillbaka). Första och sista rutan är samma bild, så scrollen blir mjuk åt båda hållen. Stående utsnitt för mobil: `crop=1216:2160:1450:0` i `scripts/hero.sh`, valt så att skålen och kupan syns hela. Original och prompt i `media/README.md`. Sedan version 31 spelas filmen som vanlig video i en slinga (`loop`, som i Tufsa), och scrollen styr bara texterna ovanpå och en lätt inzoomning av `.hero-media` (upp till 7 procent). Filmen pausar när den inte syns (`heroIO`). Texterna följer scrollen, och den sista har knapparna. Stående skärmar (`heroPortrait()`) får det stående utsnittet och en kortare sträcka (300svh mot datorns 460vh). Reducerad rörelse (`startStill()`, `html.hero-loop`) visar stillbilden och den sista texten direkt, en skärm hög, på dator och mobil. Sparat data-läge på dator ger stillbild som tonas. Slutbilden (`hero-end`) hämtas bara i stillbildsläget (`endLoad`), och de två stora kategorikorten har `srcset` med `-800`.

## Produktdata (`P` i 01-core.js)

`{id, name, brand?, mat, series?, cat, shape, drinks[], occ[], style[], props[], vol(cl), h(cm), d(cm), pack, price, was?, img, day?, gallery?, tag?, rating?, reviews?, isNew?, pop, sup(A|B|C), colors?, why?, story?}`

Fält med frågetecken får saknas, och då visas ingenting i stället (inga stjärnor utan `rating`, ingen etikett utan `tag`, ingen serierad utan `series`). `brand` visas på kortet och produktsidan. `day:false` betyder att glaset bara har en bild (leverantörens foto, sparad som `p-{img}.webp` och `-480`): då visas samma bild i båda lägena och knappen Kvällsljus/Dagsljus göms. `gallery` är adresser till glasets egna extra bilder, som visas i bildraden (`pShots`) och bildvisningen. En okänd `shape` ritas som tumbler. Diskmaskin anges i `props` som `diskmaskin` (ja) eller `handdisk` (nej). Saknas båda visas att uppgiften saknas. Prova ett nytt glas genom att lägga in det i `P`, bygga och gå igenom alla sidor.

`shape` styr silhuetten (`SH`), profilen för fyllnadsgrad (`PROF`) och familjen (`FAMILY`). `img` är filnamnets stam: `p-{img}.webp`, `d-{img}.webp`, `-480`. Nya kategorier läggs till i `DRINKN`, `CATS`, `FACETS`, `CATINTRO`.

## Regler för all text och kod

- **Enkel svenska.** Kort, vänligt, konkret.
- **Inga tankstreck** (varken långa eller korta med mellanslag). Använd punkt, komma eller "till" i intervall.
- **Inga klyschord:** leverage, seamless, empower, unlock, robust, actionable, data-driven, solutions (och svenska motsvarigheter som "sömlös").
- **Produktfakta gissas aldrig.** Saknas en uppgift (vikt, bly, ursprung, diskmaskin) skriver vi det. Glassommelieren får bara använda fakta från verktygen.
- **Ärlighetsetiketter:** allt som är exempel eller visning ska stå som det. Inga påhittade omdömen. Strukturerad data har inga betyg.
- **Värden från användare, Claude eller lagring** sätts med `textContent` eller går genom `esc()` innan de hamnar i HTML.
- **Tillgänglighet:** stängda paneler har `inert`. Rubriknivåer i ordning (h1 per sida, h2 för avsnitt). Kontrast minst 4,5:1 i båda lägena. Kör `npm run test:a11y` innan du publicerar.
- **Prestanda:** bilder i WebP, kort använder `-480`, rutnät `-800`. Ladda tunga saker först när de behövs.
- **Samtycke:** inget mäts utan ja i samtyckesrutan. Mätpunkter via `track(namn, data)` med GA4-namn (page_view, view_item, view_item_list, add_to_cart, remove_from_cart, begin_checkout, purchase, search, add_to_wishlist, sign_up, refund_request) och egna (compare_items, tool_use, tool_complete, tool_add_all, filter_apply). De hamnar i `window.dataLayer` först efter samtycke. GTM laddas bara efter samtycke, med annonslagring nekad.
- **Ångerfunktionen** ("Ångra avtalet här") krävs enligt distansavtalslagen sedan 19 juni 2026. Den ska finnas i sidfoten och vid varje köp, kräva bekräftelse och ge kvitto med tidpunkt.

## Design

- Mörkt läge är standard, ljust läge via knappen (`data-skin` på `<html>`, inte `data-theme`).
- Mörkt: `--bg #141110`, `--surface #221c18`, `--ink #eee5d6`, `--accent #c49a5e`, `--vin #7c1e2c`.
- Ljust: `--bg #f3eee6`, `--ink #22201d`, `--accent #765c2f` (mörkare än tidigare för kontrastens skull), oliv `#6D7156`.
- Typsnitt: Fraunces (rubriker), Hanken Grotesk (text), IBM Plex Mono (små etiketter). De ligger i `docs/assets/fonts/` (SIL Open Font License), inte hos Google.
- Logotyp: Rent valv (tulpanglas med gyllene dryck i ett valv). I menyraden och sidfoten som enkel ikon (`.logo-mark`, inline SVG) plus namnet. Favicon och appikoner i `docs/assets`. Se `brand/README.md`.
- Känsla: lugn lyx, som ett galleri. Produkterna är färgen, resten är dovt.

## Bilder

AI-skapade i Higgsfield, modell `gpt_image_2_6`, 4:5, 2k, hög kvalitet (2 krediter styck). Samma stil för alla produkter:

- **Kvällsljus (p-):** "Premium editorial product photograph of two [glas] standing on a rough dark slate stone, one filled with [dryck], the other empty. Warm amber smoky backdrop, low-key cinematic lighting with soft rim light, controlled reflections, shallow depth of field. Photorealistic, centered composition, no text, no logos."
- **Dagsljus (d-):** samma glas "on a pale travertine stone block. Warm ivory plaster wall with soft natural window daylight and a diagonal window shadow, airy and calm".

Exportera 880x1100 och 480x600 i WebP (kvalitet cirka 80).

## Nästa steg (i ordning)

Företaget sätts upp först. Det som går utan företag är gjort i version 11: riktiga adresser, kategorisidor, sitemap, Shopify och GTM förberedda, Glass Match, Presentguiden. Version 20 samlade verktygen under Hitta ditt glas, pausade Provlådan och lade till Bröllopslistan och guider som egna sidor. Version 21 märkte löftena som exempel, gömde skålpoängen, kortade menyn och lade till tio guider (26 totalt). Version 22 lät varukorgen öppnas ovanpå produkten, förenklade produktsidan, bytte snabbmenyn på mobil, kortade startsidan och tonade ner sommelierknappen. Version 23 lät filmen följa scrollen även på mobil, med snabbmenyn i slutet av filmen. Version 24 lade till I kväll och glaskorten i Mitt glasskåp, flyttade Glasväggen till Jämför och Barstudion till Färdiga set och tog bort löftena om notiser. Version 25 var sista genomgången före Shopify: spelet Gissa glaset, diskmaskin i tre lägen, omdömen bara efter köp, märkta löften i kassan och kortare mobilsidor. Version 26 var en andra genomgång: glassommelierens reserv svarar på frågor om köpet, märken och kunskap, frakten står på ett ställe och Mitt glasskåp är lättare att komma in i utan konto. Version 27 satte butiken först: tätare Handla med pris utan scroll, produktbild som fyller rutan, kort startsida för den som har sett filmen och tre löften i stället för siffror. Version 28 gick igenom surfplatta och ljust läge: kategorierna, Handla och produktrutan på surfplatta, större tryckytor och filtret Märke som väntar på riktiga glas. Version 29 var en sista genomgång av text, löften och glassommelierens svar. Version 30 visar filmen vid varje besök och har en ny film i 4K där glasen skålar. Version 31 spelar filmen i slinga medan texterna följer scrollen. Version 32 gav glassommelieren en kunskapsbank. Version 33 gav Glas-swipe två rundor, kort som vänds och ett rikare resultat. Version 34 gjorde sidorna snabbare och flyttade typsnitten hem. Version 35 gick igenom reglerna för tidigare pris, köpknappen och tillgänglighet. Version 36 lade till mejlen för Shopify och utskick. Version 37 provade allt som om butiken vore öppen: hela köpet, 194 glas med glesa uppgifter, borttagna glas och delningsbilder per glas. Kvar att överväga: produkten som egen helsida i stället för ruta, när riktiga produkter och Shopify finns.

**Innan lansering:** skriv retur, öppet köp och krossgaranti efter vad leverantörsavtalen faktiskt ger, inte tvärtom. Slå på Provlådan (`TRIAL_ON`) bara om en leverantör går med på prov och returer.

1. Riktiga produkter från leverantör (MYFUSION, Orrefors/Kosta Boda B2B, Barkonsult med flera), med verifierad produktdata. Lägg till märke (brand) i P.
2. Shopify: skapa butiken, importera, fyll i `SHOPIFY` (se `shopify/README.md`). Bygg inte om kassan själv.
3. Eget API för AI-funktionerna och kundkonton (ersätter `claude.use`). Glassommelieren ska söka i katalogen och aldrig hitta på pris, lager, leveranstid eller omdömen.
4. Egen domän: `SITE=https://... npm run build`, lägg till domänen i Firebase och Search Console, skicka in sitemap.xml.
5. Juristgranskning av villkoren, riktiga företagsuppgifter, test i Safari och på iPhone (WebKit kunde inte laddas ner i molnmiljön).
6. Koppla statistik: fyll i `GTM_ID` och uppdatera cookietexten.
7. Senare (kräver backend): leverantörsflöden och lagersynk, orderuppdelning per leverantör, adminpanel, skadeanmälan med bild, flera språk och valutor, AI-agenter med godkännande och logg.

## Dokument

Planeringsdokumenten (research, byggprompt, genomgång och färdplan) ligger privat i Claude-projektet "Glas", inte i det här repot, eftersom repot är publikt.
