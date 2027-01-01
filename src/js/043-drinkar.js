/* ---------- Drinkboken: rätt drink i rätt glas ----------
   Varje drink har en egen sida, drinkar/{id}/. Glaset fylls steg för steg i rätt skala: volymen kommer från glaset i sortimentet och måtten från receptet.
   Klassikerna följer IBA:s officiella recept, omräknade till cl. De utan alkohol är våra egna.
   s: stegen i ordning. ["gin",3,färg] hälls i, ["x",namn,antal,enhet] läggs i, "is" lägger is i glaset, "salt" är salt på kanten,
   "mix" rör om, "mix:Text" rör om med egen text, "skaka" och "ror" görs i en shaker eller ett blandglas och silas sedan ner i glaset.
   g: glasformer, bästa först. is: antal bitar i glaset. c: färgen när allt är blandat. lager: det sista lägger sig ovanpå. auto: blandar sig självt.
   Inga varumärken på flaskorna. Sidan läses också av pages.mjs, så listan får bara innehålla data. */
const DRINKAR=[
{id:"negroni",n:"Negroni",bas:["gin"],g:["tumbler"],is:3,c:"#b0392a",t:"Bitter, söt och stark i lika delar.",s:["is",["gin",3,"#a3b9bf"],["röd vermouth",3,"#7a2622"],["röd aperitifbitter",3,"#d0402e"],"mix"],dek:["apelsin","en halv skiva apelsin"],r:"Rör lugnt. Isen gör drinken både kall och mildare."},
{id:"gin-och-tonic",n:"Gin och tonic",bas:["gin"],g:["highball"],is:4,c:"#a9c2c9",t:"Frisk och lätt bitter, med mycket is.",s:["is",["gin",5,"#93adb5"],["tonic",15,"#b0c9cf"],"mix"],dek:["lime","en klyfta lime"],r:"Häll tonicen längs glasets insida och rör bara en gång. Då blir kolsyran kvar."},
{id:"dry-martini",n:"Dry Martini",bas:["gin"],g:["cocktail","coupe"],is:0,c:"#cfd3b4",t:"Kall, ren och stark.",s:[["gin",6,"#a3b9bf"],["torr vermouth",1,"#d6cf9c"],"ror"],dek:["citronskal","en bit citronskal eller en oliv"],r:"Kyl glaset i kylskåpet först. Foten gör att handen inte värmer drinken."},
{id:"old-fashioned",n:"Old Fashioned",bas:["whisky"],g:["tumbler"],is:2,c:"#b56a28",t:"Whiskey, lite socker och tid.",s:[["x","sockerbit|sockerbitar",1,""],["x","aromatisk bitter",2,"stänk"],["x","vatten",1,"tsk"],"mix:Mosa sockret","is",["bourbon",4.5,"#b8722a"],"mix"],dek:["apelsinskal","en bit apelsinskal"],r:"Stora isbitar smälter långsammare, så smaken håller längre."},
{id:"whiskey-sour",n:"Whiskey Sour",bas:["whisky"],g:["tumbler"],is:3,c:"#d9a54e",t:"Syrlig och rund.",s:[["bourbon",4.5,"#b8722a"],["citronjuice",2.5,"#e3d27a"],["sockerlag",2,"#ddd3b2"],"is","skaka"],dek:["korsbar","ett cocktailkörsbär"],r:"Vill du ha skum på toppen skakar du först med lite äggvita, utan is."},
{id:"manhattan",n:"Manhattan",bas:["whisky"],g:["coupe","cocktail"],is:0,c:"#94411f",t:"Mörk, len och kryddig.",s:[["rågwhiskey",5,"#b06a28"],["röd vermouth",2,"#7a2622"],["x","aromatisk bitter",1,"stänk"],"ror"],dek:["korsbar","ett cocktailkörsbär"],r:"Rör i stället för att skaka. Då blir drinken klar."},
{id:"daiquiri",n:"Daiquiri",bas:["rom"],g:["coupe","cocktail"],is:0,c:"#dcdcb6",t:"Rom, lime och socker. Inget mer.",s:[["ljus rom",6,"#b9c3b4"],["limejuice",2,"#cdd68c"],["x","strösocker",2,"tsk"],"skaka"],r:"Rör tills sockret har löst sig innan du lägger i isen och skakar."},
{id:"mojito",n:"Mojito",bas:["rom"],g:["highball"],is:4,c:"#c6d6b2",t:"Mynta, lime och bubblor.",s:[["x","mynta",6,"kvistar"],["x","strösocker",2,"tsk"],["limejuice",2,"#cdd68c"],"mix:Mosa myntan lätt","is",["ljus rom",4.5,"#b9c3b4"],["sodavatten",8,"#b3cad0"],"mix"],dek:["mynta","mynta och en skiva lime"],r:"Tryck bara lätt på myntan. Går bladen sönder blir smaken besk."},
{id:"espresso-martini",n:"Espresso Martini",bas:["vodka"],g:["cocktail","coupe"],is:0,c:"#3e2417",t:"Kaffe och skum, efter middagen.",s:[["vodka",5,"#a3b9bf"],["kaffelikör",3,"#4b2a18"],["sockerlag",1,"#ddd3b2"],["espresso",3,"#36200f"],"skaka"],dek:["bonor","tre kaffebönor"],r:"Skaka hårt med nygjord espresso. Det är den som ger skummet."},
{id:"moscow-mule",n:"Moscow Mule",bas:["vodka"],g:["highball"],is:3,c:"#d6cda2",t:"Ingefära som värmer och lime som friskar upp.",s:["is",["vodka",4.5,"#a3b9bf"],["ginger beer",12,"#d9cf9c"],["limejuice",1,"#cdd68c"],"mix"],dek:["lime","en skiva lime"],r:"Serveras ofta i en kopparmugg. Ett högt glas håller bubblorna lika bra."},
{id:"cosmopolitan",n:"Cosmopolitan",bas:["vodka"],g:["cocktail","coupe"],is:0,c:"#d4627a",t:"Rosa, frisk och lagom syrlig.",s:[["citronvodka",4,"#c9cfa8"],["apelsinlikör",1.5,"#e0b468"],["limejuice",1.5,"#cdd68c"],["tranbärsjuice",3,"#a81f3c"],"skaka"],dek:["citronskal","en bit citronskal"],r:"Ta en ljus tranbärsjuice utan mycket socker, så blir färgen rosa och inte röd."},
{id:"margarita",n:"Margarita",bas:["tequila"],g:["coupe","cocktail"],is:0,c:"#d8dc98",t:"Syrlig, med salt på halva kanten.",s:["salt",["tequila",5,"#c6cfb8"],["apelsinlikör",2,"#e0b468"],["limejuice",1.5,"#cdd68c"],"skaka"],r:"Salta bara halva kanten, så väljer gästen själv."},
{id:"paloma",n:"Paloma",bas:["tequila"],g:["highball"],is:4,c:"#eba08a",t:"Grapefrukt, lime och en nypa salt.",s:[["tequila",5,"#c6cfb8"],["limejuice",0.5,"#cdd68c"],"is",["x","salt",1,"nypa|nypor"],["rosa grapefruktsoda",10,"#ee9c8c"],"mix"],dek:["lime","en skiva lime"],r:"Rör bara en gång när sodan är i, så blir bubblorna kvar."},
{id:"spritz",n:"Spritz",bas:["bubbel"],g:["vitt","rott"],is:3,c:"#e6813a",t:"Lätt bitter och bubblig, före maten.",s:["is",["prosecco",9,"#dcbc6c"],["orange aperitifbitter",6,"#e2622a"],["sodavatten",2,"#b3cad0"],"mix"],dek:["apelsin","en skiva apelsin"],r:"Ett rymligt vinglas ger plats för isen och samlar doften."},
{id:"french-75",n:"French 75",bas:["bubbel","gin"],g:["flojt"],is:0,c:"#e2cc80",t:"Gin och citron med champagne på toppen.",s:[["gin",3,"#a3b9bf"],["citronjuice",1.5,"#e3d27a"],["sockerlag",1.5,"#ddd3b2"],"skaka",["champagne",6,"#dcbc6c"],"mix"],r:"Häll champagnen sist och långsamt. Den ska aldrig skakas."},
{id:"kir-royale",n:"Kir Royale",bas:["bubbel"],g:["flojt","coupe"],is:0,auto:1,c:"#b23a54",t:"Svarta vinbär och champagne.",s:[["svartvinbärslikör",1,"#5e1530"],["champagne",9,"#dcbc6c"]],r:"Likören först. Bubblorna blandar resten."},
{id:"irish-coffee",n:"Irish Coffee",bas:["whisky"],g:["te","kaffe"],is:0,lager:1,varm:1,c:"#3b2216",t:"Varmt kaffe under kall grädde.",s:[["varmt kaffe",12,"#3b2216"],["irländsk whiskey",5,"#8a4a20"],["x","socker",1,"tsk"],"mix",["lättvispad grädde",5,"#f0e6d6"]],r:"Värm glaset med hett vatten först. Häll grädden över baksidan av en sked, så lägger den sig ovanpå."},
{id:"flader-och-lime",n:"Fläder och lime",bas:["utan"],g:["highball","vitt"],is:3,c:"#dfe0b0",t:"Blommig och frisk, utan alkohol.",s:["is",["koncentrerad flädersaft",3,"#d8cc78"],["limejuice",1.5,"#cdd68c"],["sodavatten",15,"#b3cad0"],"mix"],dek:["mynta","mynta och en skiva lime"],r:"Smaka av med mer lime om saften är söt."},
{id:"mojito-utan-alkohol",n:"Mojito utan alkohol",bas:["utan"],g:["highball"],is:4,c:"#c9d9ba",t:"Samma mynta och lime, utan rom.",s:[["x","mynta",6,"kvistar"],["x","strösocker",2,"tsk"],["limejuice",2,"#cdd68c"],"mix:Mosa myntan lätt","is",["sodavatten",15,"#b3cad0"],"mix"],dek:["mynta","mynta och en skiva lime"],r:"Tryck bara lätt på myntan. Går bladen sönder blir smaken besk."},
{id:"ingefara-och-gurka",n:"Ingefära och gurka",bas:["utan"],g:["tumbler","highball"],is:3,c:"#d9d2a6",t:"Stark ingefära mot sval gurka, utan alkohol.",s:["is",["alkoholfri ginger beer",14,"#d9cf9c"],["limejuice",2,"#cdd68c"],"mix"],dek:["gurka","två skivor gurka"],r:"Välj en ginger beer med mycket ingefära, så känns drinken vuxen."},
{id:"tranbarsbubbel",n:"Tranbärsbubbel",bas:["utan"],g:["flojt","coupe"],is:0,auto:1,c:"#c9425c",t:"Rött bubbel till skålen, utan alkohol.",s:[["tranbärsjuice",5,"#a81f3c"],["alkoholfritt bubbel",9,"#dcbc6c"]],dek:["bar","två tranbär"],r:"Häll juicen först och bubblet långsamt. Då skålar alla med samma sorts glas."},
{id:"iste-med-citron",n:"Iste med citron",bas:["utan"],g:["highball"],is:4,c:"#b9672a",t:"Kallt te med syra och lite sötma, utan alkohol.",s:["is",["starkt kallt te",15,"#a85a22"],["citronjuice",1.5,"#e3d27a"],["sockerlag",2,"#ddd3b2"],"mix"],dek:["citron","en skiva citron"],r:"Brygg teet starkt. Isen späder det."},
{id:"espresso-tonic",n:"Espresso Tonic",bas:["utan"],g:["highball"],is:4,lager:1,c:"#b0c9cf",t:"Kall tonic under en espresso, utan alkohol.",s:["is",["tonic",15,"#b0c9cf"],["espresso",3,"#4a2a16"]],dek:["apelsinskal","en bit apelsinskal"],r:"Häll espresson sist, långsamt över isen. Då stannar den på toppen."},
{id:"varm-appelmust",n:"Varm äppelmust",bas:["utan"],g:["te","kaffe"],is:0,varm:1,c:"#c0812f",t:"Kanel och äpple när det är kallt ute, utan alkohol.",s:[["varm äppelmust",20,"#c0812f"]],dek:["kanel","en kanelstång"],r:"Värm musten långsamt med kanelen. Den ska ånga, inte koka."}
];
const drOf=id=>DRINKAR.find(d=>d.id===id);
const DRBAS=[["alla","Alla"],["gin","Gin"],["whisky","Whisky"],["rom","Rom"],["vodka","Vodka"],["tequila","Tequila"],["bubbel","Bubbel"],["utan","Utan alkohol"]];
const drVat=d=>d.s.filter(x=>Array.isArray(x)&&x[0]!=="x");
const drTot=d=>drVat(d).reduce((a,x)=>a+x[1],0);
/* Valen i listan. glas: ett glas ur sortimentet eller en form, från produktsidan och skåpet */
let drF={bas:"alla",mina:false,glas:"",bar:null};
/* "form:coupe" är ett eget glas i skåpet, där bara formen är känd */
const drForm=()=>{const f=drF.glas.replace(/^form:/,"");return f!==drF.glas&&SHNAME[f]?f:""};
/* En isbit tar plats som ungefär 2 cl */
const DRIS=2;
const drRum=d=>drTot(d)+d.is*DRIS;
/* Shakern ritas som ett glas till, så att den fylls på samma sätt */
SH.shaker="M58 92 L70 270 Q100 278 130 270 L142 92 M58 92 L142 92 M60 116 L140 116";
BOWL.shaker="M58 92 L70 270 Q100 278 130 270 L142 92";BOX.shaker={x:58,y:92,w:84,h:186};
const SHAKVOL=36;

/* Glaset ur sortimentet: första formen som rymmer drinken. Glas i lager först.
   Kom man från ett visst glas ritas och visas drinken i just det. basta: strunta i det, och ge det som passar bäst */
function drGlas(d,basta){const v=!basta&&byId[drF.glas];if(v&&d.g.includes(v.shape)&&v.vol*.96>=drRum(d))return v;
  for(const sh of d.g){const L=stockFirst(P.filter(p=>p.shape===sh&&p.cat!=="karaff"&&+p.vol*.96>=drRum(d)).sort((a,b)=>(b.pop||0)-(a.pop||0)));if(L.length)return L[0]}return null}
/* Glaset man redan har. Egna glas har inga kända mått, så där räcker formen */
const drHar=d=>S.owned.find(o=>d.g.includes(skShape(o))&&(!byId[o.id]||byId[o.id].vol>=drTot(d)));
const drTill=(sh,vol)=>DRINKAR.filter(d=>d.g.includes(sh)&&(!vol||vol*.96>=drRum(d))).sort((a,b)=>(a.g[0]!==sh)-(b.g[0]!==sh));

/* Stegen man går igenom, och hur det ser ut efter n steg */
function drSteg(d){let j=-1;const L=d.s.map(x=>typeof x==="string"?{k:x.split(":")[0],txt:x.split(":")[1]||""}:x[0]==="x"?{k:"x",x}:{k:"v",x,j:++j});if(d.dek)L.push({k:"dek"});return L}
function drLage(d,n){
  const L=drSteg(d),sil=L.findIndex(x=>x.k==="skaka"||x.k==="ror"),done=L.slice(0,n),V=drVat(d);
  const iSh=sil>=0&&n<=sil,sista=L.map(x=>x.k).lastIndexOf("v");
  let mixat=-1;done.forEach((x,i)=>{if(["mix","skaka","ror"].includes(x.k)||(d.auto&&i===sista))mixat=Math.max(-1,...L.slice(0,i+1).filter(y=>y.k==="v").map(y=>y.j))});
  let sum=0;const gl=[],sk=[];
  const p=drGlas(d),vol=p?+p.vol:Math.max(((FORM3[d.g[0]]||{}).vol)||0,drRum(d)*1.25),tot=drTot(d),isN=d.is&&(done.some(x=>x.k==="is"))?d.is:0;
  V.forEach((x,j)=>{const i=L.findIndex(y=>y.j===j),has=i<n;if(has)sum+=x[1];
    const c=j<=mixat?d.c:x[2],inGlas=has&&!(iSh);
    gl.push([inGlas?Math.min(.95,sum/tot*(tot+(d.is?d.is*DRIS:0))/vol):0,c]);
    sk.push([has&&iSh?Math.min(.9,sum/SHAKVOL):0,c])});
  return {gl,sk,is:isN,dek:done.some(x=>x.k==="dek"),salt:done.some(x=>x.k==="salt"),sum,iSh,sil,vol,L,klar:n>=L.length}}

/* ---------- Teckningen ---------- */
/* Skålens bredd på en viss höjd */
function drBredd(k,y){const Q=bowlP(k),x=[];for(let i=1;i<Q.length;i++){const [x0,y0]=Q[i-1],[x1,y1]=Q[i];if((y0-y)*(y1-y)<=0&&y0!==y1)x.push(x0+(x1-x0)*(y-y0)/(y1-y0))}return x.length>1?[Math.min(...x),Math.max(...x)]:[100,100]}
function drIsbitar(k,n){
  const {top,bot}=bowlVol(k),s=18,out=[];let y=bot-5-s;
  while(out.length<n&&y>top+2){const [a,b]=drBredd(k,y),[c,e]=drBredd(k,y+s),x0=Math.max(a,c)+3,x1=Math.min(b,e)-3,m=Math.min(n-out.length,Math.floor((x1-x0)/(s+1)));
    if(m<1){y-=5;continue}
    const g=(x1-x0-m*s)/(m+1);for(let i=0;i<m;i++)out.push([x0+g*(i+1)+s*i,y]);y-=s+2}
  return out.map(([x,yy],i)=>`<g transform="rotate(${[7,-9,12,-5,8][i%5]} ${(x+s/2).toFixed(1)} ${(yy+s/2).toFixed(1)})"><rect x="${x.toFixed(1)}" y="${yy.toFixed(1)}" width="${s}" height="${s}" rx="4" style="--i:${i}"/></g>`).join("")}
/* Garneringen sitter på kanten, eller flyter på ytan (y) */
function drGarn(typ,k,y){
  const n=BOWL[k].match(/-?[\d.]+/g).map(Number),x0=n[0],xr=n[n.length-2],yr=n[n.length-1],hj=(c,i,s)=>`<circle cx="${xr-3}" cy="${yr-3}" r="17" fill="${c}"/><circle cx="${xr-3}" cy="${yr-3}" r="14" fill="${i}"/><path d="${[0,60,120].map(a=>{const q=a*Math.PI/180,u=Math.cos(q)*13,v=Math.sin(q)*13;return `M${(xr-3-u).toFixed(1)} ${(yr-3-v).toFixed(1)}L${(xr-3+u).toFixed(1)} ${(yr-3+v).toFixed(1)}`}).join("")}" stroke="${s}" stroke-width="1.4"/>`,
    blad=(x,yy,a)=>`<path transform="translate(${x} ${yy}) rotate(${a})" d="M0 0C-9 -7 -9 -20 0 -28C9 -20 9 -7 0 0Z" fill="#6f9a52"/><path transform="translate(${x} ${yy}) rotate(${a})" d="M0 -3L0 -23" stroke="#4d7338" stroke-width="1"/>`,
    skal=c=>`<path d="M${xr-22} ${yr+4}C${xr-12} ${yr-24} ${xr+6} ${yr-18} ${xr} ${yr-4}C${xr-6} ${yr+10} ${xr+8} ${yr+18} ${xr+15} ${yr+6}" fill="none" stroke="${c}" stroke-width="5.5" stroke-linecap="round"/>`;
  return {apelsin:()=>hj("#d9772a","#efab58","#f7d9a6"),lime:()=>hj("#6f9a3c","#b9d27a","#e6efc4"),citron:()=>hj("#dcb93a","#f0dd86","#fbf3cf"),gurka:()=>hj("#4f7f3f","#c5dba4","#dfeccb"),
    citronskal:()=>skal("#e6cc4e"),apelsinskal:()=>skal("#e08a32"),
    mynta:()=>hj("#6f9a3c","#b9d27a","#e6efc4")+blad(xr-26,yr+4,-28)+blad(xr-22,yr+4,6)+blad(xr-28,yr+6,-62),
    korsbar:()=>`<path d="M${xr-22} ${y-4}C${xr-20} ${y-24} ${xr-8} ${yr-14} ${xr+4} ${yr-20}" fill="none" stroke="#7d5a3a" stroke-width="1.8"/><circle cx="${xr-23}" cy="${y+1}" r="7" fill="#7c1526"/><circle cx="${xr-25}" cy="${y-1.5}" r="1.8" fill="#d98a96"/>`,
    bonor:()=>[[-11,1,-20],[3,-1,24],[14,2,-4]].map(([a,b,r])=>`<g transform="translate(${100+a} ${y+b}) rotate(${r})"><ellipse rx="6.5" ry="3.8" fill="#24130a"/><path d="M-5 0Q0 -2 5 0" stroke="#7a5436" stroke-width="1" fill="none"/></g>`).join(""),
    bar:()=>`<circle cx="95" cy="${y+2}" r="5" fill="#8f1230"/><circle cx="105" cy="${y}" r="5" fill="#a81f3c"/>`,
    kanel:()=>`<path d="M88 ${y+52}L${xr-8} ${yr-34}" stroke="#7a4524" stroke-width="7" stroke-linecap="round"/><path d="M89 ${y+50}L${xr-9} ${yr-32}" stroke="#a5673a" stroke-width="2"/>`}[typ]?.()||""}
const drSalt=k=>{const n=BOWL[k].match(/-?[\d.]+/g).map(Number),xr=n[n.length-2],yr=n[n.length-1];return `<path class="dr-salt" d="M102 ${yr}L${xr} ${yr}"/>`};
/* fin: färdig drink, till korten. Annars ett lager per ingrediens, som drRita flyttar */
function drSvg(d,fin){
  const st=drLage(d,99),p=drGlas(d),k=p&&SH[p.shape]?p.shape:d.g[0],b=BOX[k],W=b.w+GF_PAD*2,H=b.h+GF_PAD*2,vb=`viewBox="${b.x-GF_PAD} ${b.y-GF_PAD} ${W} ${H}"`,full=liquid(k,fillY(k,1)),low=gfY(k,.004);
  const top=st.gl.length?st.gl[st.gl.length-1][0]:0,ys=b.y+b.h*(1-fillY(k,top));
  let L=st.gl.map(([f,c],j)=>[f,c,j]);if(fin)L=L.filter((x,i)=>i===L.length-1||L[i+1][1]!==x[1]);
  const lager=L.slice().reverse().map(([f,c,j])=>`<svg class="gf-l" data-l="${j}" style="--y:${gfY(k,fin?f:0)};--til:${gfY(k,f)};--low:${low};--c:${c}" ${vb}><path d="${full}"/></svg>`).join("");
  return `<span class="gf dr-g${fin?" gf-in":""}" data-form="${k}" style="--h:${H};aspect-ratio:${W}/${H}" aria-hidden="true">${d.dek&&d.dek[0]==="kanel"?`<svg class="dr-dek${fin?" on":""}" ${vb}>${drGarn("kanel",k,ys)}</svg>`:""}${lager}${d.is?`<svg class="dr-is${fin?" on":""}" ${vb}>${drIsbitar(k,d.is)}</svg>`:""}<svg class="gf-o" ${vb}><path d="${SH[k]}"/></svg>${d.s.includes("salt")?`<svg class="dr-kant${fin?" on":""}" ${vb}>${drSalt(k)}</svg>`:""}${d.dek&&d.dek[0]!=="kanel"?`<svg class="dr-dek${fin?" on":""}" ${vb}>${drGarn(d.dek[0],k,ys)}</svg>`:""}</span>`}
function drShaker(d){const k="shaker",b=BOX[k],W=b.w+GF_PAD*2,H=b.h+GF_PAD*2,vb=`viewBox="${b.x-GF_PAD} ${b.y-GF_PAD} ${W} ${H}"`,full=liquid(k,fillY(k,1));
  return `<span class="gf dr-g dr-shaker" data-form="shaker" style="--h:${H};aspect-ratio:${W}/${H}" aria-hidden="true">${drVat(d).map((x,j)=>j).reverse().map(j=>`<svg class="gf-l" data-l="${j}" style="--y:100%;--c:${drVat(d)[j][2]}" ${vb}><path d="${full}"/></svg>`).join("")}<svg class="gf-o" ${vb}><path d="${SH[k]}"/></svg></span>`}

/* ---------- Vad har du hemma? ----------
   Varje ingrediens i recepten hör till en vara i skåpet. Is, socker, salt och vatten räknar vi med att alla har, och garneringen går att vara utan.
   Bourbon, rågwhiskey och irländsk whiskey räknas som whiskey, champagne och prosecco som bubbel. En ny ingrediens i DRINKAR ska in här, annars stannar testet. */
const DRVAROR=[["Flaskor",["gin","vodka","citronvodka","ljus rom","tequila","whiskey","röd vermouth","torr vermouth","röd aperitifbitter","orange aperitifbitter","apelsinlikör","kaffelikör","svartvinbärslikör","aromatisk bitter","champagne eller prosecco"]],
 ["Att blanda med",["tonic","sodavatten","ginger beer","grapefruktsoda","tranbärsjuice","flädersaft","äppelmust","alkoholfritt bubbel"]],
 ["Från köket",["lime","citron","mynta","kaffe","te","grädde"]]];
const DRALLA=DRVAROR.flatMap(x=>x[1]);
const DRNYCK={bourbon:"whiskey","rågwhiskey":"whiskey","irländsk whiskey":"whiskey",champagne:"champagne eller prosecco",prosecco:"champagne eller prosecco","alkoholfri ginger beer":"ginger beer","rosa grapefruktsoda":"grapefruktsoda","koncentrerad flädersaft":"flädersaft","varm äppelmust":"äppelmust",
  limejuice:"lime",citronjuice:"citron","espresso":"kaffe","varmt kaffe":"kaffe","starkt kallt te":"te","lättvispad grädde":"grädde",
  sockerlag:"","sockerbit|sockerbitar":"","strösocker":"",socker:"",salt:"",vatten:""};
const drVara=n=>DRNYCK[n]!==undefined?DRNYCK[n]:n;
const drBehov=d=>[...new Set(d.s.filter(Array.isArray).map(x=>drVara(x[0]==="x"?x[1]:x[0])).filter(Boolean))];
const drSaknas=(d,B=S.bar)=>drBehov(d).filter(v=>!B.includes(v));
/* Varan som öppnar flest nya drinkar */
function drNasta(L){const n={};L.forEach(d=>{const s=drSaknas(d);if(s.length===1)n[s[0]]=(n[s[0]]||0)+1});return Object.entries(n).sort((a,b)=>b[1]-a[1])[0]||null}
function drBar(L){
  const nu=L.filter(d=>!drSaknas(d).length).length,nx=S.bar.length&&drNasta(L);
  return `<section class="dr-bar" id="drBar"><h2 tabindex="-1">Vad har du hemma?</h2><p class="note">Kryssa i det du har, så ser du vad du kan göra. Is, socker, salt och vatten räknar vi med att du har.</p>
    ${DRVAROR.map(([g,V],i)=>`<div class="dr-bar-g" role="group" aria-labelledby="drB${i}"><span class="mono" id="drB${i}">${g}</span><div class="chips">${V.map(v=>`<button type="button" class="chip" data-drvara="${v}" aria-pressed="${S.bar.includes(v)}">${v}</button>`).join("")}</div></div>`).join("")}
    <p class="dr-bar-s" aria-live="polite">${!S.bar.length?"":`<b>${nu?nu===1?"Du kan göra en drink.":`Du kan göra ${nu} drinkar.`:"Ingen drink går att göra än."}</b>${nx?` <span>${nx[1]===1?"Köp till det här, så blir det en till":`Köp till det här, så blir det ${nx[1]} till`}: </span><button type="button" class="chip" data-drvara="${nx[0]}">${nx[0]}</button>`:""}`}</p>${S.bar.length?`<button type="button" class="small-btn" data-drtom>Rensa valen</button>`:""}</section>`}

/* ---------- Sidan med alla drinkar ---------- */
function drLista(){
  const g=byId[drF.glas],sh=g?g.shape:drForm();
  return DRINKAR.filter(d=>(drF.bas==="alla"||d.bas.includes(drF.bas))&&(!drF.mina||drHar(d))&&(!sh||d.g.includes(sh)&&(!g||g.vol*.96>=drRum(d))))}
const drNamn=d=>{const p=drGlas(d);return p?p.name:SHNAME[d.g[0]]};
const drKort=(d,sak)=>`<a class="dr-card" href="drinkar/${d.id}/"><span class="dr-bild">${drSvg(d,true)}</span><b>${esc(d.n)}</b><small>${esc(drNamn(d))}</small>${sak?`<em class="dr-sak"><span>Saknas: </span><span>${sak}</span></em>`:drHar(d)?`<em>Du har glaset</em>`:""}</a>`;
function renderDrinkar(){
  const L=drLista(),har=S.owned.length&&DRINKAR.some(drHar),g=byId[drF.glas];
  if(!har)drF.mina=false;
  /* Rutan står öppen för den som har kryssat i något förut */
  if(drF.bar===null)drF.bar=S.bar.length>0;
  const n=d=>drSaknas(d).length,del=drF.bar&&S.bar.length?[["Går att göra nu",L.filter(d=>!n(d))],["En sak saknas",L.filter(d=>n(d)===1)],["Fler drinkar",L.filter(d=>n(d)>1).sort((a,b)=>n(a)-n(b))]].filter(x=>x[1].length):null;
  refocus($("#drL"),()=>{$("#drL").innerHTML=`<div class="dr-top"><div class="jtopics" role="group" aria-label="Välj drinkar">${g||drForm()?`<button type="button" class="chip" data-drglasbort aria-pressed="true" aria-label="Visa alla drinkar igen"><span>${esc(g?g.name:SHNAME[drForm()])}</span> <span aria-hidden="true">×</span></button>`:""}${har?`<button type="button" class="chip" data-drmina aria-pressed="${drF.mina}">Till mina glas</button>`:""}${DRBAS.map(([k,l])=>`<button type="button" class="chip" data-drbas="${k}" aria-pressed="${drF.bas===k}">${l}</button>`).join("")}</div><div class="dr-val"><button type="button" class="small-btn" data-drbar aria-expanded="${drF.bar}">Vad har du hemma?</button>${L.length>1?`<button type="button" class="small-btn" data-drslump>Överraska mig</button>`:""}</div></div>
    ${drF.bar?drBar(L):""}${del?del.map(([h,X],i)=>`<section class="dr-del"><h2>${h}</h2><div class="dr-grid">${X.map(d=>drKort(d,i&&n(d)<3||n(d)===1?drSaknas(d).join(", "):"")).join("")}</div></section>`).join(""):`<div class="dr-grid">${L.map(d=>drKort(d)).join("")}</div>`}${L.length?"":`<p class="lead dr-tom">Ingen drink passar det valet. Prova en annan sort.</p>`}`})}
viewHooks.drinkar=renderDrinkar;

/* ---------- En drink ---------- */
let drD=null,drN=0,drA=1,drVak=null,drFore=null;
/* Skärmen hålls tänd medan man blandar, där webbläsaren kan det */
async function drTand(on){try{if(on){if(!drVak&&navigator.wakeLock)drVak=await navigator.wakeLock.request("screen")}else if(drVak){const v=drVak;drVak=null;await v.release()}}catch(e){drVak=null}}
const drMatt=x=>x[0]==="x"?`${String(x[2]*drA)}${x[3]?" "+(x[3].split("|")[x[2]*drA>1?1:0]||x[3].split("|")[0]):""}`:cl(Math.round(x[1]*drA*10)/10);
const drIng=x=>x[0]==="x"?(x[1].split("|")[x[2]*drA>1?1:0]||x[1].split("|")[0]):x[0];
function drText(d,x){return {is:"Lägg is i glaset",salt:"Doppa halva kanten i salt",skaka:"Skaka med is och sila",ror:"Rör med is och sila"}[x.k]||(x.k==="mix"?x.txt||"Rör om":x.k==="dek"?"Lägg på "+d.dek[1]:"")}
function renderDrink(id){
  const d=drOf(id||curSub);if(!d)return;const ny=!drD||drD.id!==d.id;drStopp();drD=d;
  const st=drLage(d,99);if(ny){drN=st.L.length;drA=Array.isArray(VAL.drink)&&VAL.drink[0]===d.id?Math.max(1,Math.min(24,Math.round(+VAL.drink[1])||1)):1;const q=+new URLSearchParams(location.search).get("antal");if(q>0){drA=Math.min(24,Math.round(q)||1);/* Antalet i länken ligger kvar om sidan laddas om */valSpar("drink",[d.id,drA]);history.replaceState(history.state,"",location.pathname+location.hash)}}
  const p=drGlas(d),har=drHar(d),mer=DRINKAR.filter(x=>x!==d).sort((a,b)=>b.g.includes(d.g[0])-a.g.includes(d.g[0])||(b.bas[0]===d.bas[0])-(a.bas[0]===d.bas[0])).slice(0,6);
  $("#drV").innerHTML=`<div class="dr"><header class="dr-h"><nav class="crumbs" aria-label="Brödsmulor"><a href="drinkar/">Drinkboken</a></nav><h1 tabindex="-1">${esc(d.n)}</h1><p class="lead">${esc(d.t)}</p></header>
    <div class="dr-s" id="drS"><div class="dr-scen">${st.sil>=0?drShaker(d):""}${drSvg(d)}</div><p class="dr-cl" id="drCl" aria-live="polite"></p><div class="pdp-actions dr-k"><button type="button" class="btn btn-ink" id="drNext"></button><button type="button" class="small-btn" id="drBack" aria-label="Ett steg tillbaka">Bakåt</button></div></div>
    <div class="dr-r"><div class="dr-ant"><span id="drAl">Antal drinkar</span><div class="guests" role="group" aria-labelledby="drAl"><button type="button" class="round" data-dra="-1" aria-label="Färre drinkar">−</button><output id="drAn"></output><button type="button" class="round" data-dra="1" aria-label="Fler drinkar">+</button></div></div>
      <ol class="dr-l" id="drI"></ol><p class="note" id="drMax" hidden>Skaka högst två drinkar åt gången, så blir alla lika kalla.</p><p class="dr-tips">${esc(d.r)}</p>${S.bar.length?`<p class="note dr-hem">${drSaknas(d).length?`<span>Saknas hemma: </span><span>${drSaknas(d).join(", ")}</span>`:"Du har allt till den här hemma."} <a href="drinkar/" data-drhem>Vad har du hemma?</a></p>`:""}
      <div class="pdp-actions"><button type="button" class="small-btn" id="drShare">Skicka receptet</button><button type="button" class="small-btn" data-drslump>En annan drink</button><a class="small-btn" href="skal/" data-hs="${d.bas.includes("utan")||!d.bas.length?"alkfri":d.g[0]==="flojt"?"bubbel":"drink"}">Skicka en skål</a></div></div>
    <section class="dr-glas"><h2>${har?"Du har redan glaset.":"Glaset till drinken."}</h2>${har?`<p>${skName(har)} står i ditt skåp. <a href="glasskap/" data-gtab="glas">Öppna skåpet</a></p>`:p?`<div class="dr-p"><a href="glas/${p.id}/" data-open="${p.id}" tabindex="-1" aria-hidden="true"><img src="${img(p,true)}" data-pimg="${p.id}" alt="" width="96" height="120"></a><div><b>${plink(p)}</b><p>${esc(p.why||"")}</p><p class="note"><span>${kr(per(p))} per glas</span> · <span>${packTxt(p)}</span></p>${inStock(p)?`<button type="button" class="btn btn-primary btn-sm" data-add="${p.id}">Lägg i varukorg</button>`:`<p class="note">Slut just nu.</p>`}</div></div>`:`<p>${esc(SHNAME[d.g[0]])} är formen som passar. Den finns inte i sortimentet än.</p>`}</section></div>
    ${d.bas[0]==="utan"?"":`<p class="note dr-not">Drinkar med alkohol är för vuxna. Vi säljer glas, inte alkohol.</p>`}
    <section class="story dr-mer"><h2>Fler drinkar</h2><div class="dr-grid">${mer.map(d=>drKort(d)).join("")}</div></section>`;
  document.title=d.n+" · Drinkboken · SKÅL & CO";drRita()}
viewHooks.drink=renderDrink;
/* Flyttar drycken, isen och garneringen till steget man är på. Inget ritas om, så rörelsen blir hel */
function drRita(){
  const d=drD,G=$("#drS");if(!d||!G)return;const st=drLage(d,drN),n=st.L.length,x=st.L[drN];
  const satt=(rot,L)=>rot&&$$("[data-l]",rot).forEach(el=>{const [f,c]=L[+el.dataset.l];el.style.setProperty("--y",gfY(rot.dataset.form,f));el.style.setProperty("--c",c)});
  const glas=$(".dr-g:not(.dr-shaker)",G),shk=$(".dr-shaker",G);satt(glas,st.gl);satt(shk,st.sk);
  G.classList.toggle("skak",!!shk&&st.iSh);
  [[".dr-is",st.is],[".dr-dek",st.dek],[".dr-kant",st.salt]].forEach(([q,on])=>{const el=$(q,glas);if(el)el.classList.toggle("on",!!on)});
  $("#drAn").textContent=drA;$("#drMax").hidden=!(st.L.some(y=>y.k==="skaka")&&drA>2);
  $("#drCl").innerHTML=st.klar?`<b>Klar. Skål!</b>`:st.sum?`<span>${cl(Math.round(st.sum*10)/10)} ${drA>1?"per drink":st.iSh?(st.L[st.sil].k==="ror"?"i blandglaset":"i shakern"):"i glaset"}</span>`:`<span>${st.iSh?"Börja i shakern, inte i glaset.":"Börja med ett tomt glas."}</span>`;
  if(!st.klar&&!st.sum&&st.iSh&&st.L[st.sil].k==="ror")$("#drCl").innerHTML="<span>Börja i ett blandglas, inte i glaset.</span>";
  $("#drNext").innerHTML=st.klar?"Blanda steg för steg":x.k==="v"?`<span>Häll i ${drMatt(x.x)}</span> <span>${esc(drIng(x.x))}</span>`:x.k==="x"?`<span>Lägg i ${drMatt(x.x)}</span> <span>${esc(drIng(x.x))}</span>`:drText(d,x);
  $("#drBack").hidden=!drN||st.klar;
  refocus($("#drI"),()=>{$("#drI").innerHTML=st.L.map((y,i)=>{const on=i<drN,act=!st.klar&&i===drN;return `<li class="${on&&!st.klar?"on":""}${act?" nu":""}"><button type="button" data-drs="${i}"${act?' aria-current="step"':""}>${y.k==="v"?`<i style="background:${y.x[2]}"></i><b>${drMatt(y.x)}</b><span>${esc(drIng(y.x))}</span>`:y.k==="x"?`<i class="x"></i><b>${drMatt(y.x)}</b><span>${esc(drIng(y.x))}</span>`:`<i class="g"></i><span class="hel">${drText(d,y)}</span>`}</button></li>`}).join("")})}
/* Shakern skakar till, eller blandglaset rörs runt, innan drinken silas ner i glaset */
let drSk=0;
const drStopp=()=>{clearTimeout(drSk);drSk=0;const G=$("#drS");if(G)G.classList.remove("skak-nu","ror-nu")};
function drFram(){
  if(drSk)return;const x=drSteg(drD)[drN];
  if((x.k==="skaka"||x.k==="ror")&&!matchMedia("(prefers-reduced-motion:reduce)").matches){$("#drS").classList.add(x.k==="ror"?"ror-nu":"skak-nu");buzz();drSk=setTimeout(()=>drGa(drN+1),720);return}
  drGa(drN+1)}
function drGa(n){drStopp();const L=drLage(drD,0).L.length;drN=Math.max(0,Math.min(L,n));drTand(drN>0&&drN<L);buzz();drRita();if(drN===L)track("tool_complete",{tool:"drinkboken",drink:drD.id})}
/* Har man kryssat i vad som finns hemma väljs en drink som går att göra */
function drSlump(){let L=curView==="drinkar"?drLista():DRINKAR;if(curView==="drinkar"&&drF.bar){const G=L.filter(d=>!drSaknas(d).length);if(G.length)L=G}const M=L.filter(d=>d!==drD);const d=M[Math.floor(Math.random()*M.length)]||L[0];if(d)goto("drinkar/"+d.id)}
document.addEventListener("click",e=>{
  const t=e.target,b=t.closest("[data-drbas]");
  if(b){drF.bas=b.dataset.drbas;renderDrinkar();track("filter_apply",{tool:"drinkboken",value:drF.bas});return}
  if(t.closest("button[data-drmina]")){drF.mina=!drF.mina;renderDrinkar();return}
  const v=t.closest("[data-drvara]");if(v){const k=v.dataset.drvara,on=!S.bar.includes(k);S.bar=on?[...S.bar,k]:S.bar.filter(x=>x!==k);save();buzz();renderDrinkar();if(on&&S.bar.length===1)track("tool_use",{tool:"drinkboken-hemma"});return}
  if(t.closest("[data-drtom]")){const old=S.bar;S.bar=[];save();renderDrinkar();$("#drBar h2").focus({preventScroll:true});toastUndo("Valen är borta.",()=>{S.bar=old;save();renderDrinkar()});return}
  if(t.closest("[data-drbar]")){drF.bar=!drF.bar;renderDrinkar();return}
  if(t.closest("[data-drglasbort]")){drF.glas="";renderDrinkar();return}
  if(t.closest("[data-drslump]")){drSlump();return}
  if(!drD||!t.closest("#drV"))return;
  if(t.closest("#drNext")){const L=drSteg(drD).length;if(drN>=L){drGa(0);track("tool_use",{tool:"drinkboken",drink:drD.id})}else drFram();return}
  if(t.closest("#drBack")){drGa(drN-1);const x=$("#drBack");if(x.hidden)$("#drNext").focus({preventScroll:true});return}
  const s=t.closest("[data-drs]");if(s){const i=+s.dataset.drs,L=drSteg(drD).length;drGa(drN<L&&i===drN-1?i:i+1);return}
  const a=t.closest("[data-dra]");if(a){drA=Math.max(1,Math.min(24,drA+ +a.dataset.dra));valSpar("drink",[drD.id,drA]);drRita();return}
  if(t.closest("#drShare")){const d=drD,L=drSteg(d);shareOut(d.n+" från Drinkboken",`${d.n}\n${drA>1?drA+" drinkar\n":""}`+L.map(x=>x.k==="v"||x.k==="x"?`${drMatt(x.x)} ${drIng(x.x)}`:drText(d,x)).join("\n")+`\n${d.r}`,linkOf("drinkar/"+d.id,{antal:drA>1?drA:""}),"Receptet är kopierat. Länken öppnar samma drink.");return}
});
/* Länkar till Drinkboken från ett glas eller från skåpet. Körs före länkens egen lyssnare */
document.addEventListener("click",e=>{const a=e.target.closest("a[data-drglas],a[data-drmina]");if(!a)return;drF={bas:"alla",mina:"drmina" in a.dataset,glas:a.dataset.drglas||"",bar:false}},true);
document.addEventListener("click",e=>{if(e.target.closest("a[data-drhem]"))drF={bas:"alla",mina:false,glas:"",bar:true}},true);
/* En knapp till drinkarna för ett glas: på produktsidan, i skåpet och på kvittot */
const drLank=(key,sh,vol,cls="small-btn")=>drTill(sh,vol).length?`<a class="${cls}" href="drinkar/" data-drglas="${key}">Drinkar till glaset</a>`:"";

/* ---------- Glassommelieren och sökrutan ---------- */
const DRRE={"gin-och-tonic":"gin (?:&|och|n|and|o) ?tonic|gin ?tonic|g ?& ?t","dry-martini":"(?:dry |gin ?)martini|martini(?!glas)","old-fashioned":"old.?fashioned","whiskey-sour":"whiske?y ?sour","espresso-martini":"espresso ?martini","moscow-mule":"moscow ?mule|(?:^|\\s)mule","french-75":"french ?75","kir-royale":"kir(?: royale?)?(?![a-zåäö])","irish-coffee":"irish ?coffee|irländskt kaffe","spritz":"spritz|(?:^|\\s)aperol(?![a-zåäö])","mojito-utan-alkohol":"(?:virgin|alkoholfri|utan alkohol).{0,14}mojito|mojito.{0,14}(?:utan alkohol|alkoholfri)|nojito","iste-med-citron":"(?:^|\\s)is-?te(?![a-zåäö])","varm-appelmust":"varm äppelmust","espresso-tonic":"espresso ?tonic","flader-och-lime":"fläder(?:drink| och lime)","ingefara-och-gurka":"ingefära och gurka","tranbarsbubbel":"tranbärsbubbel"};
/* Ord som ser ut som en annan vara eller drink tas bort först. Aldrig med lookbehind, det går inte att läsa i Safari före 16.4 (bygget stannar) */
const DRINTE={"dry-martini":/espresso ?martini/g,"röd vermouth":/(?:torr|dry) verm(?:o)?ut?h?/g,"champagne eller prosecco":/alkoholfritt bubbel/g};
const drUtan=(k,t)=>DRINTE[k]?t.replace(DRINTE[k]," "):t;
function drNamnd(t){const F=DRINKAR.filter(d=>new RegExp(DRRE[d.id]||d.n.toLowerCase()).test(drUtan(d.id,t)));
  return F.find(d=>d.id==="mojito-utan-alkohol")||F[0]||null}
const drRader=L=>`<div class="dr-rad">${L.map(d=>`<a href="drinkar/${d.id}/"><b>${esc(d.n)}</b> <small>${esc(d.t)}</small></a>`).join("")}</div>`;
function drRecept(d){const p=drGlas(d,true),L=drSteg(d);const a=drA;drA=1;
  const h=`<p><b>${esc(d.n)}</b></p><p>${esc(d.t)}</p><ul class="dr-re">${L.map(x=>x.k==="v"||x.k==="x"?`<li><span>${drMatt(x.x)}</span> <span>${esc(drIng(x.x))}</span></li>`:`<li>${drText(d,x)}</li>`).join("")}</ul><p>${esc(d.r)}</p>`+lnk(`drinkar/${d.id}/`,"Blanda steg för steg")+(p?prodMini(p):"");drA=a;return h}
/* "Jag har gin, lime och tonic": varorna i en mening. Folk säger ofta märket, så de vanligaste förstås också */
const DRORD={gin:"gin(?![a-zåäö])",vodka:"vodka",citronvodka:"citronvodka","ljus rom":"rom(?![a-zåäö])|vit rom|ljus rom",tequila:"tequila|mezcal",whiskey:"whisk(?:e?y)(?!glas)|bourbon","röd vermouth":"(?:röd |söt )?verm(?:o)?ut?(?:h)?","torr vermouth":"torr vermouth","röd aperitifbitter":"campari|röd aperitif","orange aperitifbitter":"aperol|orange aperitif","apelsinlikör":"apelsinlikör|cointreau|triple ?sec","kaffelikör":"kaffelikör|kahl[uú]a","svartvinbärslikör":"svartvinbärslikör|cassis","aromatisk bitter":"angostura|aromatisk bitter","champagne eller prosecco":"champagne(?!glas)|prosecco|cava(?![a-z])|bubbel|mousserande",
  tonic:"tonic",sodavatten:"soda ?vatten|kolsyrat vatten|club soda|bubbelvatten|soda(?!vatten)","ginger beer":"ginger ?(?:beer|ale)|ingefärs(?:dricka|öl)",grapefruktsoda:"grape(?:frukt)?","tranbärsjuice":"tranbär","flädersaft":"fläder","äppelmust":"äppelmust|äppeljuice","alkoholfritt bubbel":"alkoholfritt bubbel",lime:"lime",citron:"citron(?!vodka|glas)",mynta:"mynta",kaffe:"kaffe(?!likör|kopp|glas)|espresso(?!glas|kopp)",te:"te(?![a-zåäö])","grädde":"grädde"};
const DREN={"citronvodka":"(?:lemon|citron) vodka","ljus rom":"rum(?![a-z])","röd vermouth":"vermouth","torr vermouth":"dry vermouth","orange aperitifbitter":"aperol","apelsinlikör":"orange liqueur|cointreau|triple ?sec","kaffelikör":"coffee liqueur|kahl[uú]a","svartvinbärslikör":"cassis|blackcurrant","aromatisk bitter":"bitters|angostura","champagne eller prosecco":"champagne(?! glass| flute)|prosecco|sparkling wine|bubbly",
  sodavatten:"soda ?water|club soda|sparkling water",grapefruktsoda:"grapefruit","tranbärsjuice":"cranberry","flädersaft":"elderflower","äppelmust":"apple juice|cider",citron:"lemon(?! vodka)",mynta:"mint",kaffe:"coffee(?! liqueur| cup)|espresso(?! glass| cup)",te:"tea(?![a-z])","grädde":"cream"};
const drHarI=(t,en)=>DRALLA.filter(v=>new RegExp("(?:^|[^a-zåäö])(?:"+(en&&DREN[v]||DRORD[v])+")").test(drUtan(v,t)));
function drBlanda(t,en){
  if(en){if(!/(?:i|we)(?: have|'ve)|at home|(?:make|mix|do) .{0,16}(?:with|from)|(?:drink|cocktail).{0,16}with/.test(t)||/glass(?:es)?(?![a-z])|cups?(?![a-z])/.test(t))return ""}else
  if(!/(?:jag|vi) har|har (?:jag|vi)|hemma|(?:göra|gör|blanda|mixa|drink).{0,20}(?:med|av|på)|(?:i have|we have)/.test(t)||/glas(?:en|et)?(?![a-zåäö])|kopp/.test(t))return "";
  /* En enda flaska ("jag har bara vodka"): alla drinkar med den, så att man ser vad som är värt att köpa till */
  const B=drHarI(t,en);if(B.length===1&&DRVAROR[0][1].includes(B[0]))return /(?:^|[^a-zåäö])(?:vin|öl|rött|vitt|wine|beer)(?![a-zåäö])/.test(t)?"":`<p>Prova någon av de här:</p>`+drRader(DRINKAR.filter(d=>drBehov(d).includes(B[0])).slice(0,4))+`<a class="small-btn" href="drinkar/" data-drhem>Vad har du hemma?</a>`;
  if(B.length<2&&!(B.length&&/göra|gör|blanda|mixa|drink|make|mix|cocktail/.test(t)))return "";
  const nu=DRINKAR.filter(d=>!drSaknas(d,B).length),nara=DRINKAR.filter(d=>{const s=drSaknas(d,B);return s.length===1&&drBehov(d).length>1}).slice(0,3);
  if(!nu.length&&!nara.length)return `<p>Till det du har hemma saknas mer än en sak i alla våra recept. Kryssa i allt du har i Drinkboken, så ser du vad som fattas.</p>`+`<a class="small-btn" href="drinkar/" data-drhem>Vad har du hemma?</a>`;
  return (nu.length?`<p>Det här kan du göra av det du har:</p>`+drRader(nu.slice(0,4)):"")+(nara.length?`<p>${nu.length?"Med en sak till blir det också:":"Du behöver bara en sak till:"}</p><div class="dr-rad">${nara.map(d=>`<a href="drinkar/${d.id}/"><b>${esc(d.n)}</b> <small><span>Saknas: </span><span>${drSaknas(d,B)[0]}</span></small></a>`).join("")}</div>`:"")+`<p>Is, socker, salt och vatten räknar vi med att du har.</p>`+`<a class="small-btn" href="drinkar/" data-drhem>Vad har du hemma?</a>`}
const blandaSvar=(t,raw)=>drNamnd(t)?"":isEn()?drBlanda(raw.toLowerCase(),true):drBlanda(t);
/* Drinken själv, inte bara glaset: recept, vad man kan göra av det man har, och tips */
function drinkSvar(t){
  const d=drNamnd(t),rec=/recept|hur (?:gör|blandar|skakar|rör|mixar|lagar)|blanda(?:r)?(?![a-zåäö]* (?:olika|glas))|vad (?:är|ska|finns|har|innehåller|består).{0,14}(?:i en|i ett|en|ett)?|ingrediens|hur mycket .{0,18} i (?:en|ett)|göra en|gör en/.test(t),glas=/glas/.test(t);
  if(d&&!glas&&(rec||t.replace(/[?!.]/g,"").trim().split(/\s+/).length<=4&&!/vilke|billig|köpa|\d/.test(t)))return drRecept(d);
  if(d&&rec&&!/skillnad|vilket glas|vilka glas|glas till|glas för/.test(t))return drRecept(d);
  /* Vilket glas till drinken? Samma glas som i Drinkboken, och ett till om en annan form också fungerar */
  if(d&&glas&&/vilke[tn]a? glas|glas (?:till|för|passar)|passar.{0,20}glas/.test(t)&&!priceIn(t)&&!/\d|billig|diskmaskin|färg/.test(t.replace(/french ?75/,""))){
    const p=drGlas(d,true),q=d.g.slice(1).map(sh=>stockFirst(P.filter(x=>x.shape===sh&&x.vol*.96>=drRum(d)))[0]).filter(x=>x&&x!==p).slice(0,1);
    if(p)return `<p><b>${esc(d.n)}</b></p><p>Det här glaset passar bäst:</p>`+prodMini(p)+(p.why?`<p>${esc(p.why)}</p>`:"")+(q.length?`<p>Det här fungerar också:</p>`+prodMini(q[0]):"")+lnk(`drinkar/${d.id}/`,"Se receptet i Drinkboken")}
  if(!(isEn()?/drinks|a drink|drinktips|drink idea|välkomstdrink|(?:c|m)ocktail|recept/:/drink(?![a-zåäö]*glas)|(?:c|m)ocktail|recept/).test(t)||/drinkglas|cocktailglas|glas/.test(t)&&!/mina glas|mitt glas|glasen jag har/.test(t))return "";
  const utan=/alkoholfri|utan alkohol|mocktail|inte dricker|dricker inte|barnen|gravid|kör bil|nykter/.test(t),bas=utan?"utan":[["gin","gin"],["whisky","whisk|bourbon"],["rom","rom(?![a-zåäö])"],["vodka","vodka"],["tequila","tequila|mezcal"],["bubbel","bubbel|champagne|prosecco|cava|skumpa"]].find(x=>new RegExp("(?:^|[^a-zåäö])(?:"+x[1]+")").test(t))?.[0];
  const sh=Object.keys(SHNAME).find(k=>new RegExp("(?:^|[^a-zåäö])"+({coupe:"coupe|champagneskål",flojt:"flöjt"}[k]||SHNAME[k].toLowerCase())).test(t));
  const mina=/mina glas|glasen jag har|det jag har hemma|mitt skåp/.test(t)&&S.owned.length;
  const vill=/tips|förslag|föreslå|idé|bjud|välkomst|fördrink|vilka|vilken|vad (?:kan|ska)|göra|gör|recept|fredag|helgen|i kväll|enkel|lätt|god|utan|alkoholfri/.test(t);
  if(!vill&&!(bas&&/drink|cocktail/.test(t)))return "";
  let L=DRINKAR.filter(x=>(!bas||x.bas.includes(bas))&&(!sh||x.g.includes(sh))&&(!mina||drHar(x)));
  if(/välkomst|fördrink|före maten|skål/.test(t)&&!bas&&!sh)L=["spritz","kir-royale","french-75","tranbarsbubbel"].map(drOf);
  if(!L.length)L=DRINKAR;
  const M=bas||sh||mina||L.length<5?L.slice(0,4):shuffle(L).slice(0,3);
  return `<p>${mina?"De här går att göra i glasen du har:":utan?"De här är utan alkohol:":sh?`De här serveras i den formen:`:"Prova någon av de här:"}</p>`+drRader(M)+lnk("drinkar/","Öppna Drinkboken")}
