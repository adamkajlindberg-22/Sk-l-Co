/* ---------- Frågor som ska ha ett rakt svar (version 68) ----------
   fragaForst() går före allt annat i samtalet: hälsa och säkerhet, köpet, sådant vi inte säljer. fragaGlas() svarar om ett
   visst glas (eller karaffen) med det som står i P, och säger rakt ut när uppgiften saknas. Bara det som står på sajten,
   i produktdatan eller är allmän kunskap. */
const FP=(...x)=>x.map(s=>`<p>${s}</p>`).join("");
const VISN=`[[v:<p class="note">Visningsversion: inget skickas än.</p>|]]`;
const kontakt=()=>`<p><span>Mejla</span> <span data-notr>{{epost}}</span> <span>eller ring</span> <span data-notr>{{telefon}}</span>.</p><p>{{oppettider}}</p>[[v:<p class="note">Kontaktuppgifterna är exempel i visningsversionen.</p>|]]`+lnk("om/","Kontakta oss");
const ALKN="vin|rödvin|vitvin|öl|sprit|whisky|gin|rom|vodka|tequila|champagne|bubbel|prosecco|cava|alkohol|snaps|likör|cider|rosé";
const glasTill=(k,n)=>{const L=poolOf([k]).filter(p=>inStock(p)&&(k==="karaff"||p.cat!=="karaff"));if(k==="champagne")L.sort((a,b)=>(b.shape==="flojt")-(a.shape==="flojt"));return L.slice(0,n||2)};
/* Drinkar som många frågar efter men som inte finns i Drinkboken, och formen de brukar serveras i */
const DRUTAN=[["Pornstar Martini","pornstar",["coupe","cocktail"]],["White Russian","vit ryss|white russian",["tumbler"]],["Black Russian","black russian|svart ryss",["tumbler"]],["Piña Colada","pi[nñ]a colada",["highball"]],["Long Island Iced Tea","long island",["highball"]],["Mai Tai","mai tai",["tumbler"]],["Bloody Mary","bloody mary",["highball"]],["Tom Collins","tom collins|john collins",["highball"]],["Tequila Sunrise","tequila sunrise",["highball"]],["Dark and Stormy","dark ?(?:and|och|&|n|'n'?)? ?stormy",["highball"]],["Caipirinha","caipirinha",["tumbler"]],["Sidecar","sidecar",["coupe","cocktail"]],["Gimlet","gimlet",["coupe","cocktail"]],["Boulevardier","boulevardier",["tumbler"]],["Amaretto Sour","amaretto sour",["tumbler"]],["Pisco Sour","pisco sour",["coupe","cocktail"]],["Bellini","bellini",["flojt"]],["Hugo","(?:^|\\s)hugo(?! boss)",["vitt","highball"]],["Mint Julep","mint julep",["tumbler","highball"]],["Vesper Martini","vesper",["cocktail","coupe"]],["Sazerac","sazerac",["tumbler"]],["Aviation","aviation",["coupe","cocktail"]],["White Lady","white lady",["coupe","cocktail"]]];
/* Drinkar som bara är sprit, vermouth och bitter */
const DRSTARK=["dry-martini","manhattan","old-fashioned","negroni"];

function fragaForst(t,raw){
  if(/handtag|(?:med|utan|har) (?:ett )?ör(?:a|on)(?![a-zåäö])/.test(t)&&!/väska|kasse/.test(t)&&namedIn(t).length<2)return FP("Om koppen har handtag ser du på fotot. Det står inte i produktdatan än.")+minis(glasTill("kaffe",3));
  if(/(?:stora|serverings|uppläggnings) ?fat(?![a-zåäö])/.test(t))return FP("Det har vi inte. Vi säljer bara glas, koppar och karaffer.")+lnk("handla/","Se alla glas");
  /* Hälsa och säkerhet: korta, fasta svar. Vi säljer glas och ger inga råd om kroppen */
  if(/(?:^|\s)(?:bet|bitit|biter|svalt|svalde|sväljt|svälja|tuggat|tuggade) .{0,20}(?:glas|skärv)|(?:^|\s)(?:åt|ätit|äter) (?:\S+ )?(?:glas(?:bit\S*)?|skärv\S*)(?![a-zåäö])|(?:^|\s)(?:skar|skurit|skär) (?:mig|sig|oss|mej|fingret|handen|foten)|(?:^|\s)blöder|glas(?:bit|skärva)?(?:ar|or)? i (?:foten|handen|ögat|fingret|munnen|maten)/.test(t))
    return /hund|katt|djur|valp/.test(t)?FP("Ring en veterinär direkt. Spara glaset, så att de kan se om något saknas."):FP("Ring 112 om det är akut. Annars får du råd på 1177.","Spara glaset, så att vården kan se om något saknas.");
  if(/spädbarn|bebis(?:en|ar)?(?![a-zåäö])|nyfödd|nappflask/.test(t)&&!/present|dop/.test(t))return FP("Nej. Vanliga dricksglas kan gå sönder, och vi har inga glas som är gjorda för så små barn.");
  const forare=/(?:till|åt|för) (?:den|dem|de|någon|chauffören|föraren)/.test(t);
  if(!forare&&/(?:^|\s)(?:köra?|kört) bil(?![a-zåäö])|rattfull|(?:^|\s)promille|(?:druckit|dricka|dricker|glas vin|glas öl|en öl|drink\S*) .{0,40}(?:^|\s)(?:köra?|kör)(?=[?!. ]*$| hem| bil)|(?:ska|måste) (?:jag |man )?köra(?=[?!. ]*$| hem| bil)/.test(t))
    return FP("Har du druckit ska du inte köra. Hur fort alkohol går ur kroppen är olika, så det räknar jag inte på.","Till den som kör finns drinkar utan alkohol i Drinkboken.")+lnk("drinkar/","Öppna Drinkboken");
  if(/(?:farlig|skadlig|ohälsosam|hälsosam|nyttig|bra för (?:hjärtat|hälsan|kroppen)).{0,34}(?:alkohol|sprit|(?:^|\s)vin(?![a-zåäö])|(?:^|\s)öl(?![a-zåäö])|dricka)|(?:alkohol|sprit|(?:^|\s)vin(?![a-zåäö])|(?:^|\s)öl(?![a-zåäö])).{0,24}(?:farlig|skadlig|hälsosam|nyttig)|hur mycket (?:alkohol |vin |öl |sprit )?(?:kan|får|bör|ska|tål|klarar) (?:jag|man|en).{0,14}(?:dricka|tåla)|baksmäll|bakfull|(?:^|\s)bakis|(?:blir|bli) (?:man |jag )?(?:full|berusad)(?![a-zåäö])/.test(t)&&!/kristall|(?:^|\s)bly|(?:^|\s)ur |sprick|nagg/.test(t))
    return FP("Det ger jag inga råd om. Vi säljer glas, inte alkohol.","Undrar du något om alkohol och hälsa finns svar på 1177.");
  if(/kalori|(?:^|\s)kcal|näringsvärde/.test(t))return FP("Kalorier räknar vi inte på. I Drinkboken ser du hur mycket av varje ingrediens drinken har.")+lnk("drinkar/","Öppna Drinkboken");

  /* Flaskan säljer vi inte, men glaset */
  if(!/recept|hemma|hur (?:gör|blandar)/.test(t)){
    const kop=new RegExp("(?:säljer|har|levererar|skickar|finns det|köpa|köper) (?:man |ni |er )?(?:(?:också|även|något|någon|själva|bra|gott) )*(?:"+ALKN+")(?:er|et|en)?(?: (?:hos er|här|också|av er|till glasen))*[?!. ]*$").test(t),
      pris=/(?:vad|hur mycket) kostar (?:en |ett )?(?:bra |billig )?(?:flask|box|liter|burk)/.test(t)&&!/glasflask/.test(t),
      val=new RegExp("(?:vilke[tn]|vilka|tips på|rekommendera(?:r du)?|föreslå|bästa) (?:[a-zåäö]+ )?(?:"+ALKN+"|viner|ölsort)(?:et|en|er)?(?![a-zåäö]).{0,30}(?:köpa|välja|(?:^|\\s)ta(?![a-zåäö])|smakar|godast|gott|(?:^|\\s)god|bäst|prisvärd|handla|present)").test(t)&&!/glas/.test(t);
    if(kop||pris||val){const k=drinkKeys(t)[0],L=k?glasTill(k):[];
      return FP(kop?"Nej, vi säljer glas, inte alkohol.":"Vi säljer glas, inte alkohol. Flaskan får du välja själv.")+(L.length?FP("Det här är glasen till det:")+L.map(p=>prodMini(p)).join(""):lnk("handla/","Se alla glas"))}
    if(/(?:vilke[tn]|vilka|vad för) (?:slags |sorts )?(?:vin(?:er)?|öl|dryck(?:er)?)(?![a-zåäö]) (?:som )?(?:passar|ska|är bäst|till)/.test(t)&&!/glas|kupa/.test(t)&&!namedIn(t,raw).length&&!kbAnswer(t,raw,false)){
      const k=drinkKeys(t)[0]||"vin";return FP("Vad som passar till just den maten vet jag inte säkert. Fråga i butiken där du köper drycken.","Glaset kan jag hjälpa till med:")+glasTill(k).map(p=>prodMini(p)).join("")}}

  /* Drinkar som inte finns i Drinkboken */
  {const d=DRUTAN.find(x=>new RegExp(x[1]).test(t));
    if(d&&!priceIn(t)){const p=d[2].map(s=>stockFirst(P.filter(x=>x.shape===s))[0]).filter(Boolean)[0],n=guestsIn(t)||countIn(t)||0;
      return `<p><span data-notr>${d[0]}</span> <span>finns inte i Drinkboken än.</span></p>`+(p?FP("Så här brukar den serveras:")+minis([p],n):"")+lnk("drinkar/","Se alla drinkar")}}
  if(/drink|cocktail/.test(t)&&/starkast|mest (?:alkohol|sprit)/.test(t))return FP("Starkast är drinkar som bara är sprit, vermouth och bitter. Inget späder dem:")+drRader(DRSTARK.map(drOf).filter(Boolean))+FP(`Vill du ha något lättare finns ${DRINKAR.filter(d=>d.bas.includes("utan")).length} drinkar utan alkohol.`)+lnk("drinkar/","Öppna Drinkboken");
  if(/(?:utan|inget|mindre|lite) (?:tillsatt )?socker|sockerfri/.test(t)&&/drink|cocktail/.test(t))return FP("De här har varken socker, sockerlag, likör eller läsk i receptet:")+drRader(["dry-martini","manhattan","negroni"].map(drOf).filter(Boolean))+`<p class="note">Vermouth och bitter innehåller lite socker.</p>`+lnk("drinkar/","Öppna Drinkboken");

  /* Leveransen */
  if(/kosta\S*.{0,18}(?:skicka|leverera|frakta|få hem|hem till mig|hemkör)/.test(t)&&!/tillbaka|retur/.test(t))return serviceAnswer("frakt");
  if(/(?:lämna|ställa|ställer|lämnar).{0,24}(?:utanför|dörr|trapp)|(?:måste|behöver) .{0,12}(?:vara )?hemma|(?:är|vara) (?:jag |man )?inte hemma|välja (?:vilken |själv )?(?:dag|tid)|(?:vilken|en viss|bestämd) (?:dag|tid)(?![a-zåäö]).{0,24}(?:kommer|levereras|leverans)/.test(t)&&/paket|kommer|leverans|leverera|lämna|ställa|dörr|hemma|beställ/.test(t)&&!/glas .{0,10}hemma|ha hemma/.test(t))
    return FP("Med paketskåp eller ombud hämtar du när det passar dig, och behöver inte vara hemma.","Hemleverans sker på kvällen. Om dagen går att ändra, eller om paketet kan stå utanför dörren, bestämmer fraktbolaget. Det ser du i spårningen.")+VISN+lnk("villkor/","Läs köpvillkoren","l-kop");
  if(/(?:allt|alla|glasen|sakerna|varorna|beställningen) .{0,14}(?:samma|ett|ett enda) (?:paket|leverans|låda)|(?:flera|hur många) (?:olika )?(?:paket|leveranser)(?![a-zåäö]).{0,20}(?:kommer|skickas|får|blir)/.test(t)&&!/hur många paket .{0,20}(?:behöver|ska|köpa)/.test(t))
    return FP("Inte alltid. Glasen skickas direkt från glasbruken, så olika sorter kan komma i olika paket.","Du ser det i varukorgen innan du betalar, och varje paket får egen spårning.")+VISN+lnk("villkor/","Läs köpvillkoren","l-kop");
  if(/väntat .{0,24}(?:dag|veck|månad|länge|paket|på (?:mina |mitt |min )?(?:glas|beställning))|(?:paket|leverans|beställning|order)(?:et|en)? (?:är |har )?(?:borta|försvunn|tappats|kommit bort)|tappat bort .{0,14}(?:paket|beställning)|var (?:\S+ ){1,3}är (?:mitt|mina|vårt|våra|min) (?:paket|glas|beställning|order)/.test(t))
    return FP("Det ska inte ta så lång tid. Titta på spårningen i mejlet först, och hör sedan av dig med ordernumret. Då letar vi upp paketet.")+VISN+kontakt();
  if(/(?:^|\s)tull(?:en|avgift)?(?![a-zåäö])/.test(t))return FP("[[v:Sajten är gjord för leverans inom Sverige, så det blir ingen tull.|Vi skickar bara inom Sverige, så det blir ingen tull.]]");
  if(/skicka(?:s|r)? .{0,14}(?:till|hem till) (?:min|mina|en|någon|vår|våra) .{0,24}(?:direkt|åt mig)|skicka (?:den|det|dem|dom|glasen|presenten) (?:direkt )?till (?:min|mina|en|någon)/.test(t)&&!/lista|länk/.test(t))return kbAnswer("skicka direkt till någon","?",false);
  if(/(?:skriva|skriv|lägga|få|skicka) .{0,8}(?:med )?(?:ett |en )?(?:kort|hälsning)(?![a-zåäö]).{0,24}(?:present|paket|gåva|glasen|köpet)|(?:kort|hälsning) (?:till|i|med|på) (?:presenten|paketet|gåvan)/.test(t))return serviceAnswer("presentinslagning");

  /* Något blev fel med köpet */
  if(/dragit .{0,12}(?:pengar|betalt|två)|dubbel(?:t)? ?(?:debiter|betal|drag)|betalat (?:två|2) gånger|(?:två|2) gånger.{0,24}(?:pengar|betal|dra)|(?:pengar|betal|dra).{0,24}(?:två|2) gånger/.test(t))
    return FP("Hör av dig med ordernumret och datumet, så reder vi ut det.","Ibland är den ena summan bara reserverad. Då släpper banken den efter några dagar.")+`[[v:<p class="note">Visningsversion: ingen betalning tas.</p>|]]`+kontakt();
  if(/(?:ingen|inte|aldrig|saknar|inget).{0,24}(?:orderbekräftelse|bekräftelse på (?:köpet|ordern|beställningen)|ordernummer|kvitto(?:t)?(?![a-zåäö]))|orderbekräftelse\S* .{0,24}(?:inte|saknas|aldrig|borta)/.test(t)&&!/utan pris/.test(t))
    return FP("Titta i skräpposten först. Köpet ligger också i Mitt glasskåp, under Mina köp.","Saknas det där också hör du av dig med ditt namn och datumet för köpet.")+lnk("glasskap/","Öppna Mitt glasskåp")+lnk("om/","Kontakta oss");
  if(/(?:saknas|fattas|saknade|fattades) .{0,24}(?:kartong|paket|låda|leverans|förpackning|beställning|order)|(?:kartong|paket|låda|leverans|förpackning)\S* .{0,16}(?:saknas|fattas|saknade)|(?:fick|kom) bara (?:ett|en|två|tre|fyra|fem|\d+)(?![a-zåäö])/.test(t))
    return FP("Då ska du få det som fattas. Hör av dig med ordernumret och gärna en bild av paketet.","Glasen skickas från olika glasbruk, så det som saknas kan också vara på väg i ett eget paket.","Du har rätt att reklamera enligt lag.")+VISN+lnk("om/","Kontakta oss")+lnk("villkor/","Läs om reklamation","l-reklamation");
  if(/(?:avbryt|avboka|annuller|stoppa|ta tillbaka|makulera).{0,20}(?:beställning|(?:^|\s)order|köp)|(?:beställning|(?:^|\s)order|köp)\S* .{0,16}(?:avbryt|annuller|makuler)|(?:beställde|köpte|beställt|köpt|klickade) .{0,18}(?:fel|för många|för få|dubbelt)/.test(t)&&!/samma glas/.test(t))return vardagKop("ändra beställning");
  if(/(?:fick|fått|får).{0,24}(?:present|gåva|julklapp).{0,44}(?:tillbaka|retur|byta|ångra)|(?:tillbaka|byta|retur|ångra).{0,30}(?:present|gåva|julklapp)/.test(t)&&!/kvitto/.test(t))
    return FP("Ångerrätten gäller den som köpte glasen, i 14 dagar från leveransen. Be den personen ångra köpet, så går pengarna tillbaka dit.","Är det fel på glaset går det alltid att reklamera.")+lnk("villkor/","Läs om ångerrätten","l-anger");
  if(/hur (?:skickar|lämnar|returnerar|gör) .{0,18}(?:tillbaka|(?:en |min )?retur)|hur (?:ska|kan) (?:jag|man) (?:skicka|lämna) .{0,14}tillbaka/.test(t))
    return FP("Tryck på Ångra avtalet här i sidfoten, eller vid köpet i Mitt glasskåp. Skicka sedan tillbaka glasen inom 14 dagar.","Packa dem gärna som de kom.")+vardagKop("vad kostar returen");
  if(/chefen(?! \d| fyller| som)(?=[?!. ]*$)|klaga(?![a-zåäö])|klagomål|(?:^|\s)(?:ni|du|er|det här) (?:är|suger).{0,14}(?:värdelös|dålig|usel|skit|suger|sämst|dum(?:t|ma)?(?![a-zåäö]))|(?:^|\s)ni suger/.test(t)&&!/present|till chefen|fyller/.test(t))
    return FP("Förlåt, så ska det inte kännas. Berätta vad som har hänt och skriv med ordernumret, så tar vi hand om det.")+kontakt();
  if(/(?:hur|var|kan|går det att)(?: .{0,14})? (?:når|nå(?![a-zåäö])|kontaktar?|ringa|ringer|mejla|mejlar|få tag|får tag|får kontakt).{0,20}|(?:kan|vill|ska) (?:ni|jag|någon) ringa|ring(?:er|a)? (?:ni |upp )?mig|svarar (?:ni|någon)|(?:mejl|mail|telefon).{0,20}(?:helg|öppet|svar)|telefon ?nummer|mejladress|e-postadress/.test(t)&&!/(?:mejl|mail).{0,20}(?:konto|lösenord|bekräft)|bröllopslist|dela|lista/.test(t))
    return kontakt();

  /* Priser och regler */
  if(/(?:^|\s)moms(?:en)?(?![a-zåäö])/.test(t)&&!/utan moms|företag/.test(t))return FP("Ja. Alla priser är i svenska kronor och inklusive moms.")+lnk("villkor/","Läs köpvillkoren","l-kop");
  if(/(?:rabatt|kampanj)kod/.test(t))return vardagKop("rabattkod");
  if(/rabatt.{0,44}nyhetsbrev|nyhetsbrev.{0,34}rabatt/.test(t))return FP("Nej, någon rabatt följer inte med nyhetsbrevet. Glas som är nedsatta just nu ligger under Erbjudanden.")+lnk("handla/erbjudanden/","Se erbjudanden");
  if(/black ?(?:friday|week)|cyber ?monday|mellandagsrea/.test(t))return FP("Om det blir någon kampanj då vet vi inte än. Glas som är nedsatta just nu ligger under Erbjudanden.")+lnk("handla/erbjudanden/","Se erbjudanden");
  if(/prismatch|prisgaranti|matchar ni|(?:ikea|jula|lidl|amazon|temu|andra butiker|en annan butik|någon annanstans)\S* .{0,16}billig|billigare .{0,12}(?:ikea|jula|lidl|amazon|temu|andra butiker|annan butik|annanstans)/.test(t))
    return FP("Vi har ingen prisgaranti. Jämför material, volym och hur många glas som ingår, så ser du vad du får för pengarna.","Lägst pris per glas hos oss:")+stockFirst(P.filter(p=>p.cat!=="karaff").sort((a,b)=>per(a)-per(b))).slice(0,2).map(p=>prodMini(p)).join("");
  if(/(?:^|\s)hyr(?:a|er)?(?![a-zåäö])|uthyrning|låna (?:glas|er)/.test(t))return FP("Vi hyr inte ut glas. Behöver du många till en kväll är de här billigast per glas:")+stockFirst(P.filter(p=>p.cat!=="karaff").sort((a,b)=>per(a)-per(b))).slice(0,3).map(p=>prodMini(p)).join("");
  if(/köper ni (?:in |upp )?(?:gamla|begagnade|mina|glas)|sälja .{0,14}(?:till er|(?:mina|gamla) glas)|(?:^|\s)inbyte/.test(t))return FP("Nej, vi köper inte in glas. Vi säljer bara nya, direkt från glasbruken.");
  if(/återförsälj|finns ni i (?:andra |någon )?(?:butik|affär)/.test(t))return FP("Nej, vi säljer bara här på nätet.")+lnk("handla/","Se alla glas");
  if(/(?:förening|(?:^|\s)brf|bostadsrätt|(?:^|\s)skola|församling|klubb)\S* .{0,20}(?:köpa|beställa|handla)|(?:köpa|beställa|handla) .{0,20}(?:förening|(?:^|\s)brf|skola|församling|klubb)/.test(t))return serviceAnswer("till ett företag");
  if(/(?:^|\s)gratis(?![a-zåäö])(?!.{0,14}(?:frakt|retur|leverans|konto))|glas för (?:0|noll) ?kr/.test(t)&&!/frakt|retur|leverans|konto|app/.test(t))return FP("Nej, inga glas är gratis. Lägst pris per glas i sortimentet:")+stockFirst(P.filter(p=>p.cat!=="karaff").sort((a,b)=>per(a)-per(b))).slice(0,2).map(p=>prodMini(p)).join("");

  /* Sajten och verktygen */
  if(/(?:slipp|(?:blir|bli) .{0,10}av med).{0,20}(?:nyhetsbrev|mejl|utskick)/.test(t))return kbAnswer("avsluta nyhetsbrevet","?",false);
  if(/(?:(?:min|mina|våra|vår|alla) )?(?:list(?:a|an|or|orna)|favorit(?:er|erna)|mina glas|glasskåp(?:et)?|allt jag sparat) .{0,10}(?:borta|försvunn|försvann|tömd|tomt|tom(?![a-zåäö]))/.test(t))
    return FP("Har du ett konto loggar du in, så kommer allt tillbaka.","Utan konto finns det bara i webbläsaren där du gjorde det. Öppna sajten i samma webbläsare, på samma mobil eller dator.")+lnk("glasskap/","Öppna Mitt glasskåp");
  if(/list(?:a|an).{0,34}(?:utan|behöver|måste|krävs|ladda).{0,14}(?:(?:^|\s)app(?:en)?(?![a-zåäö])|konto)|(?:utan|behöver).{0,10}(?:(?:^|\s)app(?:en)?(?![a-zåäö])|konto).{0,34}list(?:a|an)/.test(t))return FP("Ja. Den som får länken öppnar listan i en vanlig webbläsare. Varken app eller konto behövs.")+lnk("brollop/","Öppna Bröllopslistan");
  if(/(?:köpt|köper|köpte).{0,14}samma (?:glas|sak|present)|samma (?:glas|present).{0,20}(?:två gånger|dubbelt|köpt)/.test(t))return FP("Be den ena ångra sitt köp. Det går inom 14 dagar från leveransen.","Den som köper från en lista trycker på Markera som köpt. Då ser alla andra att glaset redan är taget.")+lnk("villkor/","Läs om ångerrätten","l-anger");
  if(/önska (?:oss |sig )?(?:pengar|swish|bidrag|en resa)|(?:pengar|bidrag) (?:på|i|till) .{0,14}list/.test(t))return FP("Nej, på listan önskar ni glas. Pengar går inte att samla in där.")+lnk("brollop/","Öppna Bröllopslistan");
  if(/(?:ändra|byta|byter|ändrar|fel) .{0,16}(?:datum|namn)\S* .{0,24}list|list\S* .{0,20}(?:ändra|byta|fel) .{0,12}(?:datum|namn)/.test(t))return FP("Öppna Bröllopslistan och tryck på Ändra namn eller datum. Länken ni har delat är densamma.")+lnk("brollop/","Öppna Bröllopslistan");
  if(/skriv(?:a|er)? .{0,14}(?:^|\s)ut .{0,16}(?:meny|placeringskort|kort)|(?:meny|kort)\S* .{0,14}skriva? ut/.test(t))return verktygSvar("göra en meny");
  if(/spara(?:r|s)? .{0,16}(?:dukning|bordet)/.test(t))return FP("Ja. Tryck på Spara dukning i Dukningsstudion, så ligger bordet i Mitt glasskåp. Du kan också skicka det som en länk.")+lnk("dukning/","Öppna Dukningsstudion");
  if(/(?:hur många .{0,24}(?:plats|får plats|sitta|ryms)|plats för hur många).{0,16}(?:bord|dukning)/.test(t))return FP(`Bordet i 3D visar upp till ${GBORD} platser. Glasen räknar vi för upp till ${GMAX} gäster.`)+lnk("dukning/","Öppna Dukningsstudion");
  if(/(?:se|ser|visa|prova|testa|ställa) .{0,16}glas\S* .{0,20}(?:mitt kök|hemma hos|mitt bord|mitt eget|i verkligheten|i rummet)|kamera(?:n)?(?![a-zåäö])|(?:^|\s)ar(?:-| )?(?:läge|funktion|vy)?(?![a-zåäö])/.test(t))
    return FP("Tryck på Se hemma på glasets bild. Då ställer mobilens kamera glaset på ditt eget bord, i verklig storlek.","Syns det inte? Öppna sidan i Safari eller Chrome, inte inne i en annan app, och rikta kameran mot bordet i bra ljus.")+lnk("handla/","Välj ett glas");
  if(/i dagsljus|ljusa bilder/.test(t))return FP("Ja. Byt till ljust läge i menyraden, så visas glasen i dagsljus. På mobil ligger knappen i menyn.");
  if(/(?:sparar|sparas|lagrar|loggar|läser|ser) .{0,16}(?:vad jag skriver|det jag skriver|chatten|mina frågor|samtalet|konversation)/.test(t))return FP("Nej. Det du skriver här ligger bara i webbläsaren, och försvinner när du stänger sidan.")+lnk("villkor/","Läs om integritet","l-integritet");
  if(/chat ?gpt|openai|gemini|(?:är|ä) (?:du|det) .{0,14}(?:(?:^|\s)ai(?![a-zåäö])|robot|(?:^|\s)bot(?![a-zåäö])|datorstyrd)/.test(t))return avSvar("manniska");

  return ""}
/* Stunder, mat och dryck som inte har en egen kategori. Sökrutan använder bara fragaForst */
function fragaMat(t,raw){
  /* Stunder utan ett eget bord i Dukningsstudion */
  if(!drinkKeys(t).length&&!priceIn(t)&&!/hinn|leverera|leverans|öppet|present|gåva|julklapp|länge|när /.test(t)){
    const n=guestsIn(t)||countIn(t)||0,bord=s=>`<p style="margin-top:8px"><a class="small-btn" href="dukning/" data-season="middag" data-gaster="${n>1&&n<=GMAX?n:6}">Öppna bordet</a></p>`;
    if(/påsk(?:bord|lunch|middag|en)?(?![a-zåäö])/.test(t))return FP("Påskbordet liknar julbordet: öl eller must till maten, vatten vid varje kuvert och vin för den som vill.")+minis([glasTill("ol",1)[0],glasTill("vatten",1)[0]].filter(Boolean),n)+bord();
    if(/(?:studenten|examen|studentskiva|disputation)(?![a-zåäö])/.test(t))return FP("Till en student eller examen skålar man ofta i bubbel, med eller utan alkohol. Ställ fram vattenglas också.")+minis([glasTill("champagne",1)[0],glasTill("vatten",1)[0]].filter(Boolean),n)+lnk("set/","Se färdiga set");
    if(/baby ?shower|(?:^|\s)dop(?:et|kalas|fika)?(?![a-zåäö])|konfirmation|namnfest/.test(t))return FP("Alkoholfritt bubbel i en flöjt eller coupe är fint, så att alla kan skåla.")+minis(glasTill("champagne"),n);
    if(/fredagsmys|myskväll|(?:^|\s)tv-?kväll/.test(t))return FP("Till fredagsmyset räcker ett glas var till det ni dricker. Vad blir det?")+valjDryck();
    if(!n&&/(?:ska ha|har|planerar|fixar|ordnar|blir) .{0,12}(?:fest|middag|kalas|bjudning|cocktailparty)(?![a-zåäö])/.test(t)&&!/\?|hur |vad |vilk|duka|(?:^|\s)glas/.test(t))return FP("Roligt! Vad ska ni dricka, och hur många kommer?")+valjDryck()}

  if(/champagne ?(?:torn|pyramid)|glastorn|glaspyramid/.test(t)){const p=stockFirst(P.filter(x=>x.shape==="coupe"&&x.cat!=="dessert"))[0];
    return FP("Ett champagnetorn byggs av coupeglas i samma storlek. Fyra våningar blir 30 glas: 16 längst ner, sedan 9, 4 och 1.","Ställ glasen kant mot kant på ett stadigt bord. Häll sakta i det översta, så rinner det vidare neråt.")+(p?minis([p],30):"")}
  /* En present till den som inte dricker alkohol */
  if(/present|julklapp|gåva|ge bort/.test(t)&&/dricker inte|inte dricker|nykter|alkoholfri|utan alkohol/.test(t)&&!priceIn(t))return FP("Då passar glas till kaffe, te, vatten eller en god dessert:")+minis([...new Set([glasTill("te",1)[0],glasTill("vatten",1)[0],glasTill("dessert",1)[0]].filter(Boolean))])+lnk("present/","Öppna Presentguiden");
  /* Varma drycker och drinkar till flera: så många glas */
  {const n=guestsIn(t)||countIn(t)||+(t.match(/(?:till|för) (\d{1,2})(?!\d| ?kr| ?cl)[?!. ]*$/)||[])[1]||0,d=drNamnd(t),v=/glögg|varm choklad/.test(t);
    if(n>1&&!priceIn(t)&&(v||d&&/glas|mugg|kopp/.test(t))&&!/recept|hur gör/.test(t)){const p=d?drGlas(d,true):glasTill("te",1)[0];if(p)return FP(`Så här många glas behövs till ${n} personer:`)+minis([p],n)+(d?lnk(`drinkar/${d.id}/?antal=${Math.min(24,n)}`,"Se receptet i Drinkboken"):guideRad("glas-till-glogg"))}}
  /* Mat och dryck som inte är en egen kategori */
  if(/(?:snaps|shot|nubbe)s?glas|(?:^|\s)shots?(?![a-zåäö])/.test(t)&&!P.some(p=>/snaps|shot|nubbe/i.test(p.name))){
    const n=guestsIn(t)||countIn(t)||0,L=stockFirst(P.filter(p=>p.cat==="whisky"||p.drinks.includes("whisky"))).slice(0,1);
    return FP("Snapsglas finns inte i sortimentet än."+(L.length?" Närmast är ett litet glas som smalnar av upptill:":""))+minis(L,n)+(L.length?`<p class="note">Det rymmer mer än en snaps, så häll upp 3 till 4 cl.</p>`:"")}
  const annat=/kombucha/.test(t)?["Kombucha är syrlig och har kolsyra. Ett vinglas samlar doften, och en flöjt håller bubblorna längre.","champagne"]:/(?:till|för|dricka|servera|grön) (?:\S+ )?matcha(?! \S+ (?:med|till))|matcha ?(?:latte|te(?![a-zåäö])|skål|kopp)|^matcha[?!. ]*$/.test(t)?["Matcha dricks ur en rund kopp, så att det går att vispa. En matcha latte vill ha ett glas som tål värme.","te"]:/räkcocktail|mousse|panna ?cotta|tiramisu|fruktsallad|chokladpudding|parfait/.test(t)?["Välj en låg skål på fot, så syns lagren och skeden når ner.","dessert"]:/(?:chips|nötter|snacks|godis|oliver|dipp)(?![a-zåäö])/.test(t)&&/skål|glas|servera/.test(t)?["Snacksskålar säljer vi inte. Skålarna vi har är gjorda för dessert, men de går bra till nötter och godis.","dessert"]:/(?:bubbel|kolsyrat |mineral|sodas?)vatten/.test(t)&&/glas/.test(t)?["Bubbelvatten håller kolsyran längst i ett högt och smalt glas.","vatten","highball"]:null;
  if(annat&&!priceIn(t)&&!/recept|hur (?:gör|lagar)/.test(t)){const n=guestsIn(t)||countIn(t)||0,L=glasTill(annat[1],4).sort((a,b)=>(b.shape===annat[2])-(a.shape===annat[2])).slice(0,2);return FP(annat[0])+minis(L,n)}
  return ""}

/* Det här vet vi inte om glasen förrän tillverkaren har sagt det */
const OKAND=/härda|nickel|(?:^|\s)vegan(?:sk|ska)?(?![a-zåäö])(?!.{0,8}(?:mat|middag|rätt|meny))|animalisk|allergi|glasyr|glasur|bpa|kadmium|(?:äkta|målad|sprejad|genomfärgad)(?![a-zåäö]).{0,20}(?:färg|glas)|färg\S* .{0,24}(?:äkta|målad|sprejad|släpper|går bort|genomfärgad)|designa|formgiv|formgett|återvunn(?:et|en|a) (?:glas|material)|(?:gjord|tillverkad)\S* av återvunn/;
/* Rätt glas ur frågan också när glaset bara nämns som "karaffen" och vi har en enda */
const enKaraff=(t,L)=>L.length===1?L[0]:!L.length&&/karaff(?:en)?(?![a-zåäö]*er)/.test(t)&&P.filter(p=>p.cat==="karaff").length===1?P.find(p=>p.cat==="karaff"):null;
/* Färger står i texten om glaset ("Finns i grön och rök."), i namnet eller i materialet. Listan colors är bara till för 3D-bordet */
const FARGORD="blå|rosa|gul|turkos|lila|svart|orange|grön|röd|vit|brun|bärnsten|rök|grå|guld";
const fargLista=x=>(x.cnames||[]).length?listJoin(x.cnames):(((x.why||"")+" "+(x.story||"")).match(/[Ff]inns i ([^.]+)\./)||[])[1]||"";
/* "blå" finns i havsblå. I namnet och materialet ska ordet vara en färg, inte början på något annat ("vit" i Vitvin) */
const fargHar=(x,ord)=>fargLista(x).toLowerCase().includes(ord)||new RegExp("(?:^|[^a-zåäö])[a-zåäö]*?"+ord+"(?:a|t|tt)?(?![a-zåäö])","i").test(x.name+" "+x.mat);
function fargOrd(t){
  {const e=fargEgna().find(f=>new RegExp("(?:^|[^a-zåäö])"+f+"(?:a|t)?(?![a-zåäö])").test(t));if(e)return e}
  if(/porslin|tallrik|servis|duk(?![a-zåäö]*ning)|(?:^|\s)te(?![a-zåäö])|vin(?!glas)|rödvin|vitvin/.test(t)||!(KULOR.test(t)||/bärnsten|rökfärg|rökgrå|(?:^|\s)i rök(?![a-zåäö])|^rök$/.test(t)||/(?:röda|vita|bruna|grå|svarta) (?:\S+ )?(?:glas|koppar|muggar)|(?:glas|koppar|muggar)(?:en|et)? (?:finns )?i (?:rött|vitt|brunt|grått|rök|bärnsten)(?![a-zåäö])/.test(t)))return "";
  const m=t.match(new RegExp("(?:^|\\s)("+FARGORD+")"))||t.match(/(?:^|\s)(rött|vitt)/);return m?({rött:"röd",vitt:"vit"}[m[1]]||m[1]):""}
/* Färgerna i sortimentet med sina egna namn ("havsblå"), utan de vanliga orden som fargOrd redan kan */
let FEGNA=null;
function fargEgna(){if(!FEGNA||FEGNA.n!==P.length)FEGNA={n:P.length,L:[...new Set(P.flatMap(x=>x.cnames||[]))].map(x=>x.toLowerCase()).filter(x=>x!=="klar"&&!new RegExp("^(?:"+FARGORD+")$").test(x))};return FEGNA.L}
const fargAlla=F=>listJoin([...new Set(F.flatMap(x=>fargLista(x).split(/, | och /).filter(Boolean)))]);
function fargSvar(t){
  const ord=fargOrd(t),F=P.filter(x=>x.props.includes("fargat")),alla=fargAlla(F),n=countIn(t)||0;if(!ord||!F.length)return "";
  const med=P.filter(x=>fargHar(x,ord)),fo=/highball|högt?a? glas/.test(t)?"highball":/tumbler|låga? glas/.test(t)?"tumbler":formTill(t)?formTill(t)[0]:"";if(fo)med.sort((a,b)=>(b.shape===fo)-(a.shape===fo));
  return med.length?FP("De här finns i den färgen:")+minis(stockFirst(med).slice(0,3),n):FP("Den färgen står inte på något av glasen."+(alla?` I färg har vi glas i <span>${esc(alla)}</span>:`:" De här finns i färg:"))+minis(stockFirst(F).slice(0,2),n)}
function fragaGlas(t,raw,L){
  /* "Tål Bölja varm dryck?": hela serien, när svaret är detsamma för alla glas i den */
  const varmt=x=>x.drinks.some(d=>d==="kaffe"||d==="te"),serie=L.length?[]:P.filter(x=>x.series&&x.series.length>3&&new RegExp("(?:^|[^a-zåäöé])"+x.series.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"s?(?![a-zåäöé])").test(t)),
    hel=serie.length&&/varm|het(?:t|a)?(?![a-zåäö])|kokande|disk|maskin|stapl|ugn|mikro|härda|munblås|glasyr|matsäk/.test(t)&&serie.every(x=>sameSer(x,serie[0])&&varmt(x)===varmt(serie[0])&&dish(x)===dish(serie[0])&&x.props.includes("stapelbart")===serie[0].props.includes("stapelbart")&&x.props.includes("munblast")===serie[0].props.includes("munblast"))?serie[0]:null;
  const p=enKaraff(t,L)||hel,kar=p&&p.cat==="karaff",nm=p?`<b${p===hel?" data-notr":""}>${esc(p===hel?p.series:p.name)}</b>`:"",ut=(...x)=>(p?`<p>${nm}</p>`:"")+FP(...x)+(p?prodMini(p):"");
  /* Karaffen: hur många, hur mycket, och hur den blir ren */
  if(/karaff/.test(t)){
    const n=guestsIn(t)||+(t.match(/(?:till|för) (\d{1,2})(?!\d| ?kr| ?cl)/)||[])[1]||0,m=t.match(new RegExp("(\\d{1,2}|"+Object.keys(NUMSV).join("|")+"|en|ett) karaff")),har=m?+m[1]||NUMSV[m[1]]||1:0,k=p||glasTill("karaff",1)[0];
    if(n>1&&k&&/räcker|hur många|behöv|behövs/.test(t)){const b=packsFor(k,n);return FP(`${har?har>=b?"Ja, det räcker. ":"Nej, det blir lite få. ":""}Vi räknar en karaff till sex personer. Till ${n} behövs ${b}.`)+minis([k],n)}
    if(/(?:gör|göra) .{0,10}ren|rengör|(?:^|\s)rena(?![a-zåäö])|fläck|invändigt|inuti|insidan|missfärg|hur diskar/.test(t))return FP("Skölj karaffen med ljummet vatten direkt efter middagen. Sitter vinet kvar fyller du den med ljummet vatten och lite ättika, låter den stå en stund och sköljer väl.","Låt den torka med öppningen ner mot en mjuk handduk.")+(k&&dish(k)===0?`<p class="note">Tillverkaren rekommenderar handdisk.</p>`:"")+guideRad("skota-glas")}
  if(OKAND.test(t)&&!/hur (?:vet|ser)/.test(t))return ut("Den uppgiften finns inte i produktdatan än, så jag vill inte gissa.")+(p?"":FP("Fråga oss innan du köper, så tar vi reda på det av tillverkaren.")+lnk("om/","Kontakta oss"));
  if(/matsäk(?:er|r)|livsmedel|(?:^|\s)ce(?:-| )?märk|godkän[dt]a? för (?:mat|dryck)|giftfri/.test(t))return ut("Vi säljer bara glas med dokumentation för livsmedelskontakt. CE-märkning gäller inte vanliga dricksglas.")+(p?"":lnk("om/","Läs om oss"));
  if(/(?:^|\s)lock(?:et)?(?![a-zåäö])/.test(t)&&!/klock/.test(t)&&/glas|kopp|mugg|med|finns|till/.test(t))return ut("Lock finns inte till något av glasen.");
  if(/med tryck(?![a-zåäö])|egen? (?:logga|bild|tryck)|trycka .{0,14}(?:logga|bild|text)/.test(t))return FP("Tryck på glas gör vi inte. Vill du ha en text på glaset väljer du gravyr på glasets sida, för de glas där det går.")+lnk("handla/","Se alla glas");
  if(/(?:med|ingår|följer|kommer|tillhörande|matchande|har)(?: .{0,18})? fat(?:et)?(?![a-zåäö])/.test(t)&&!/tårt|serverings/.test(t)){const har=x=>/(?:^|\s)fat(?:et)?(?![a-zåäö])/i.test((x.why||"")+" "+(x.story||"")),M=P.filter(har);
    return p?ut(har(p)?"Ja, fatet ingår enligt beskrivningen.":"Fat står inte med i beskrivningen, så räkna med att det inte ingår."):M.length?FP("Fat ingår till de här, enligt beskrivningen:")+stockFirst(M).slice(0,3).map(x=>prodMini(x)).join(""):FP("Fat ingår inte till något av glasen, enligt beskrivningarna.")}
  /* Fast i varann, etiketter och vita glas */
  if(/(?:fastnat|sitter fast|sitter ihop|går inte isär)/.test(t)&&/glas|varann|varandra|i ett annat/.test(t))return FP("Ställ det undre glaset i varmt vatten och lägg några isbitar i det övre. Vänta en minut och vrid försiktigt isär dem.","Dra aldrig med våld, för då kan de spricka.")+guideRad("skota-glas");
  if(/etikett|klistermärke|(?:^|\s)lim(?:met|rester)?(?![a-zåäö])/.test(t)&&/bort|få |ta |sitter/.test(t))return FP("Lägg glaset i ljummet vatten med diskmedel en stund, så lossnar etiketten. Sitter limmet kvar gnuggar du med lite matolja och diskar igen.")+guideRad("skota-glas");
  if(/slipa|laga .{0,14}(?:glas|sprucket)|(?:sprucket|sprickan|nagg\S*) .{0,20}(?:laga|limma|fixa|bort)|limma/.test(t)&&/glas|kant|nagg|spri?ck|kopp|karaff/.test(t))return FP("Nej, det rekommenderar vi inte. Ett glas med nagg eller spricka kan gå sönder i handen, så använd det inte till dryck.","Har du glaset i Mitt glasskåp trycker du på det och väljer Ett gick sönder. Då hittar vi ett nytt.")+lnk("glasskap/","Öppna Mitt glasskåp");
  if(/(?:sprack|sprucke|sprick\S*|gick sönder) .{0,30}(?:varm|het|kok|te(?![a-zåäö])|kaffe)|(?:varm|het(?:t|a)|kokande|kaffe) .{0,24}(?:sprack|sprucke|sprick|gick sönder)/.test(t))return FP("Ett vanligt dricksglas kan spricka när det blir varmt fort. Välj ett glas som är gjort för varm dryck.")+minis([...glasTill("te",1),...glasTill("kaffe",1)].filter((x,i,a)=>a.indexOf(x)===i));
  if(/(?:glas(?:en|et)?|de|dom|dem) .{0,22}(?:vita|vitt|mjölkiga)(?![a-zåäö])/.test(t)&&/disk|maskin|blivit|blir/.test(t)&&!/vin/.test(t))return FP("Prova med lite ättika i ljummet vatten. Försvinner det vita var det kalk.","Sitter det kvar har ytan blivit etsad av värme och starkt diskmedel. Det går inte att få bort. Använd mindre medel och ett skonsamt program framöver.")+guideRad("flackar-pa-glas");
  /* En färg utan ett visst glas: "har ni gröna glas", "finns Bölja i blått" */
  if(!p&&!serierI(raw).length){const h=fargSvar(t);if(h)return h}
  if(!p)return "";

  /* Ett visst glas */
  const s=(p.why||"")+" "+(p.story||""),varm=p.drinks.some(d=>d==="kaffe"||d==="te"),L2=(txt,M)=>M.length?FP(txt)+M.slice(0,2).map(x=>prodMini(x)).join(""):"";
  /* Får det plats? */
  const vo=t.match(/(\d{1,3}) ?cl(?![a-zåäö])/),be=vo?+vo[1]:/flaska vin|vinflaska|(?:hel|en) flaska(?! öl)|(?:^|\s)75(?![\d])/.test(t)?75:/(?:hel|en|ett) (?:öl|burk|läsk)|flaska öl|ölburk/.test(t)?33:0;
  if(be&&/ryms|rymmer|plats|gå(?:r)? (?:det |den )?i(?![a-zåäö])|får .{0,14}i|räcker|hela? /.test(t)){const ok=p.vol>=be,St=P.filter(x=>x!==p&&x.vol>=be&&(kar||x.cat!=="karaff")&&(x.cat===p.cat||x.drinks.some(d=>p.drinks.includes(d)))).sort((a,b)=>a.vol-b.vol);
    return ut(`${ok?"Ja":"Nej"}. Glaset rymmer ${cl(p.vol)}, och det du ska hälla i är ${be} cl.`.replace("Glaset",kar?"Karaffen":"Glaset"))+(ok?"":L2("De här rymmer mer:",St))}
  if(/hur många (?:cl|centiliter|dl)|hur mycket (?:går|får|ryms|rymmer)|(?:^|\s)rymmer/.test(t))return ut(`Rymmer ${cl(p.vol)}. ${cm(p.h)} hög och ${cm(p.d)} bred.`)+`[[v:<p class="note">Måtten är exempel i visningsversionen.</p>|]]`;
  /* Färgen: bara det som står om glaset */
  if(/färg|kulör/.test(t)||KULOR.test(t)||/(?:i|på|som) (?:rött|vitt|brunt|brun|röd|vit)(?![a-zåäö])/.test(t)){
    const f=fargLista(p),vill=(t.match(/(?:^|\s)(blå|blått|blåa|rosa|gul|gula|gult|turkos|lila|svart|svarta|orange|röd|röda|rött|vit|vita|vitt|brun|bruna|brunt)(?![a-zåäö])/)||[])[1];
    if(p.props.includes("fargat")||p.colors)return ut(f?`Finns i <span>${esc(f)}</span>.`:"Vilka färger som finns ser du på glasets sida.",...(f&&vill&&!f.includes(vill.slice(0,3))?["Den färgen finns inte."]:[]),...(/alla (?:tre |två |fyra )?färg|blanda|en av varje|välja|välj/.test(t)?["Hur färgerna är fördelade i förpackningen står inte i produktdatan än. Fråga oss innan du köper."]:[]));
    return ut("Det här glaset är inte färgat, enligt produktdatan.")+L2("De här finns i färg:",P.filter(x=>x!==p&&x.props.includes("fargat")))}
  /* Värme */
  if(/ugn|mi[ck]ro|micra|mikra/.test(t))return ut("Om det tål ugn eller mikro står inte i produktdatan än, så jag vill inte gissa. Vanliga dricksglas är inte gjorda för det.");
  if(/(?:varm|het|kok)(?:t|a|ande|het)?(?![a-zåäö])|(?:glögg|kaffe|(?:^|\s)te|latte|choklad)(?![a-zåäö])/.test(t)&&/tål|klarar|kan |går det|funkar|fungerar|passar|använda|ha /.test(t)&&!/disk|frys/.test(t))return varm?ut("Ja, det är gjort för varm dryck.",...(/kok|het/.test(t)?["Låt vattnet vila en minut först, och häll aldrig hett vatten i ett iskallt glas."]:[])):ut("Nej, det är inte gjort för varm dryck. Hett vatten kan få ett vanligt glas att spricka.")+L2("De här är det:",[...glasTill("te",1),...glasTill("kaffe",2)].filter((x,i,a)=>a.indexOf(x)===i));
  /* Disken */
  if(/varför.{0,30}(?:disk|maskin)/.test(t))return dish(p)===0?ut("Tillverkaren rekommenderar handdisk. I maskinen sliter värme, starkt diskmedel och glas som slår i varandra."):ut(careTxt(p));
  if(/disk|(?:i|klarar|tål) maskin/.test(t)&&!/diskborste|liknande/.test(t))return ut(careTxt(p));
  if(/diskborste|(?:ner|in) med handen|(?:trång|smal) (?:för|att) /.test(t))return ut(`Glaset är ${cm(p.d)} brett och ${cm(p.h)} högt. Hur stor öppningen är står inte i produktdatan än.`,careTxt(p));
  if(/frys/.test(t))return "";
  /* Material och hur glaset är gjort */
  if(/munblås|handgjo|blåst för hand|handblås/.test(t))return ut(p.props.includes("munblast")?"Ja, det är munblåst enligt produktdatan.":`<span>Material:</span> <span>${esc(p.mat)}</span>. <span>Om det är munblåst står inte i produktdatan.</span>`);
  if(/tunn(?:t|a)?(?![a-zåäö])/.test(t))return ut(/tunn/i.test(s)?"Ja, det är tunt enligt beskrivningen.":"Hur tunt glaset är står inte i produktdatan än.",...(p.why?[esc(p.why)]:[]));
  if(/stapel|stapla/.test(t))return ut(p.props.includes("stapelbart")?"Ja, det går att stapla.":"Nej, det är inte märkt som stapelbart.");
  if(/kristall(?![a-zåäö]*glas)|material|gjord(?:a|t)? av/.test(t)&&!/bly|sköt|diska/.test(t))return ut(/är .{0,20}kristall/.test(t)?(p.props.includes("kristall")?"Ja, det är kristall enligt produktdatan.":`<span>Nej.</span> <span>Material:</span> <span>${esc(p.mat)}</span>.`):`<span>Material:</span> <span>${esc(p.mat)}</span>.`);
  /* Antal och pris: "vad kostar 3 paket", "10 st", "bara ett" */
  const c=buyCount(t),styck=/(?:bara|köpa|enda?) (?:ett|en|1|enda|styck)(?![a-zåäö])|styckvis|(?:^|\s)1 (?:st|styck)/.test(t);
  if(styck&&!c.packs&&p.pack>1)return ut(`Säljs i ${packTxt(p)}, för ${kr(p.price)}. Ett ensamt glas går inte att köpa.`);
  if(/kosta|pris|blir det|totalt/.test(t)&&(c.packs||c.glas>1)){const q=c.packs||packsFor(p,c.glas);return `<p>${nm}</p><p><span>${q} × ${packTxt(p)}</span>, <span>${kr(q*p.price)}</span></p>`+prodMini(p,Math.min(QMAX,q))}
  /* "Är Nora bra till espresso martini?" */
  if(/(?:är|funkar|fungerar|passar|duger|går det|kan (?:man|jag)).{0,50}(?:till|för|i|som|använda|ha) /.test(t)&&!/skillnad|liknande|bredvid|ihop|matcha|barn|present|varför|vad passar|vilk/.test(t)){
    const d=drNamnd(t),rest=t.split(/\s+/).filter(w=>!p.name.toLowerCase().split(" ").includes(w.replace(/[?!.,]/g,""))).join(" ");
    if(d){const ok=d.g.includes(p.shape)&&p.vol*.96>=drRum(d),b=drGlas(d,true);return ok?ut("Ja, det passar bra. Formen är rätt och hela drinken får plats.")+lnk(`drinkar/${d.id}/`,"Se receptet i Drinkboken"):ut(d.g.includes(p.shape)?"Formen är rätt, men hela drinken får inte plats.":"Det går, men en annan form är vanligare till den drinken.")+(b&&b!==p?L2("Det här passar bättre:",[b]):"")+lnk(`drinkar/${d.id}/`,"Se receptet i Drinkboken")}
    const ks=drinkKeys(rest).filter(k=>k!=="karaff");
    if(ks.length===1){const k=ks[0],ok=p.drinks.includes(k)||p.cat===k||(k==="vin"&&p.cat==="vin");return ok?ut("Ja, det passar bra.",...(p.why?[esc(p.why)]:[])):ut("Det är inte gjort för det, men det går.")+L2("De här passar bättre:",glasTill(k))}}
  return ""}
const guideRad=k=>{const a=artOf(k);return a?lnk("journal/"+a[5]+"/","<span>Läs guiden:</span> <span>"+esc(a[2])+"</span>"):""};

const jmf=(t,raw,names)=>{const J=names.length>1?names:jmfNamn(t,raw);return jmfFraga(t,J)||(names.length<2&&J.length>1?jmfSvar(J):"")};
/* Två namngivna glas mot varandra med ett rakt svar först: vilket är högst, bäst till prosecco, bäst om man bara tar ett */
function jmfFraga(t,L){
  if(L.length<2||L.length>3)return "";
  const top=(f)=>[...L].sort((a,b)=>f(b)-f(a))[0],rad=(p,x)=>`<p><b>${esc(p.name)}</b><br><span>${x}</span></p>`;
  let h="";
  if(/högst(?! pris)|längst/.test(t)){const p=top(x=>x.h);h=FP("Högst är:")+rad(p,cm(p.h))}
  else if(/lägst(?! pris)/.test(t)){const p=top(x=>-x.h);h=FP("Lägst är:")+rad(p,cm(p.h))}
  else if(/störst|rymmer mest/.test(t)){const p=top(x=>x.vol);h=FP("Störst är:")+rad(p,cl(p.vol))}
  else if(/minst/.test(t)){const p=top(x=>-x.vol);h=FP("Minst är:")+rad(p,cl(p.vol))}
  else if(/billigast|lägst pris/.test(t)){const p=top(x=>-per(x));h=FP("Lägst pris per glas har:")+rad(p,kr(per(p)))}
  else if(/bäst|bättre|ska jag (?:ta|välja|köpa)|välja|bara .{0,12}(?:ett|en|1)(?![a-zåäö])/.test(t)){
    let r=t;L.forEach(p=>p.name.toLowerCase().split(" ").forEach(w=>{if(w.length>3)r=r.replace(w," ")}));
    const d=drNamnd(r),ks=d?[]:drinkKeys(r),fo=formTill(r),esp=/espresso/.test(r)&&!d;
    if(d||ks.length){const k=ks[0],pt=p=>(d?d.g.includes(p.shape)?9-d.g.indexOf(p.shape):0:(p.drinks.includes(k)?5-p.drinks.indexOf(k):0)+(p.cat===k?1:0)+(fo&&fo.includes(p.shape)?2:0))+(esp&&(/espresso/i.test(p.name)||p.vol<=12)?6:0)+(k==="champagne"&&p.shape==="flojt"?1:0),p=top(pt);
      if(pt(p)>0)h=FP("Till det tar du:")+rad(p,esc(p.why||""))}
    else if(/bara/.test(t)){const p=top(x=>x.drinks.length);h=FP("Ska du bara ha en sort tar du den som passar till mest:")+rad(p,drinkList(p).map(x=>`<span>${esc(x)}</span>`).join(", "))}}
  return h?h+L.map(p=>prodMini(p)).join(""):""}
