"""AI-vägen: glassommelieren, sökningen, Beskriv middagen och foto av eget glas när en AI-tjänst finns (window.claude).
En låtsas-AI kör samma verktyg som den riktiga gör. Provar också fel, trasiga svar och elak text: då gäller reserven."""
import base64, os
from playwright.sync_api import sync_playwright

B = os.environ.get("BAS", "http://localhost:8765/")
FEJK = """
window.__ai={fraga:[],svar:null,json:null,fel:null};
const sample=async(m,o)=>{const A=window.__ai;A.fraga.push(m);if(A.fel)throw Object.assign(new Error(A.fel),{code:A.fel});
  const T=Object.fromEntries((o.tools||[]).map(t=>[t.name,t]));const kor=async(n,i)=>T[n].execute(i);
  const text=await A.svar(kor,T,m);if(o.onText)o.onText({text:text.slice(0,20)});return {text}};
sample.json=async(q,o)=>{const A=window.__ai;A.fraga.push(q);if(A.fel)throw Object.assign(new Error(A.fel),{code:A.fel});return A.json};
sample.limits=async()=>({images:true});
window.claude={use:n=>n==="sample"?Promise.resolve(sample):Promise.reject(new Error("saknas"))};
"""
PNG = base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==")
fel = []


def ok(v, t):
    if not v:
        fel.append(t); print("FEL", t)


def fraga(g, q, svar):
    n = g.locator("#msgs .msg.bot").count()
    g.evaluate("s=>{window.__ai.svar=(0,eval)('('+s+')')}", svar)
    g.fill("#concIn", q); g.keyboard.press("Enter")
    g.wait_for_function("n=>{const b=[...document.querySelectorAll('#msgs .msg.bot')];return b.length>n&&!b[b.length-1].querySelector('.spin')}", arg=n)
    g.wait_for_timeout(60)
    return g.locator("#msgs .msg.bot").last


with sync_playwright() as p:
    b = p.chromium.launch()
    c = b.new_context(viewport={"width": 1366, "height": 768}, service_workers="block", reduced_motion="reduce")
    c.add_init_script(FEJK)
    c.route("**/*", lambda r: r.continue_() if "localhost" in r.request.url or r.request.url.startswith(("data:", "blob:")) else r.abort())
    g = c.new_page(); g.set_default_timeout(6000); js = []; g.on("pageerror", lambda e: js.append(str(e)))
    g.goto(B + "om/"); g.click("#concBtn"); g.wait_for_timeout(200)
    ok("Claude" in g.inner_text("#concMode"), "det ska stå att svaren kommer från Claude")

    # Verktygen ger bara det som finns i sortimentet
    m = fraga(g, "Vilket glas till whisky?", """async(kor)=>{const r=await kor('search_products',{drink:'whisky'});window.__r=r;return 'Det här passar.\\n\\n[['+r.produkter[0].id+']]\\n\\n**Tål disk.** [[finns-inte]]'}""")
    r = g.evaluate("window.__r")
    ok(r["antal"] >= 1 and all("Whisky" in x["passar_till"] for x in r["produkter"]), "search_products ska bara ge glas till whisky")
    ok(all(k in r["produkter"][0] for k in ("pris_kr", "forpackning", "i_lager", "diskmaskin", "vikt", "bly")), f"fakta om glaset: {r['produkter'][0]}")
    ok(m.locator(".mp").count() == 1 and "[[" not in m.inner_text() and "**" not in m.inner_text(), "produkten ska visas som ett kort, okända id hoppas över: " + m.inner_text())
    ok("Du är Glassommelieren" in g.evaluate("JSON.stringify(window.__ai.fraga[0])"), "reglerna ska skickas med")
    m = fraga(g, "Lägg två förpackningar i varukorgen", "async(kor)=>{const r=await kor('add_to_cart',{id:'bourgogne',qty:2});return r.lagt_till}")
    ok(g.evaluate("JSON.parse(localStorage.getItem('skal-cart')||'[]').find(l=>l.id==='bourgogne')?.q") == 2 or "2" in g.inner_text("#badge"), "add_to_cart ska lägga i varukorgen")
    fraga(g, "Hitta på", "async(kor)=>{let ut='';for(const [n,i] of [['get_product',{id:'finnsinte'}],['add_to_cart',{id:null}]]){try{await kor(n,i);ut+='gick '}catch(e){ut+='stopp '}}window.__s=ut;window.__info=await kor('site_info',{});window.__skap=await kor('my_glasskap',{});return 'klart'}")
    ok(g.evaluate("window.__s") == "stopp stopp ", "okända glas ska stoppas i verktygen")
    ok(len(str(g.evaluate("JSON.stringify(window.__info)"))) > 3000 and "glas_hemma" in g.evaluate("JSON.stringify(window.__skap)"), "site_info och my_glasskap ska ge svar")
    info = g.evaluate("window.__info||[]"); ok(all(isinstance(x["svar"], str) and "undefined" not in x["svar"] and "NaN" not in x["svar"] for x in info) and len(info) > 100, f"site_info: {len(info)} svar")

    # Elak text blir aldrig kod, ett tomt svar säger vad man gör
    m = fraga(g, "Vad är det här?", "async()=>'<img src=x onerror=\"window.__hack=1\"><script>window.__hack=2</'+'script> hej'")
    ok(g.evaluate("window.__hack") is None and m.locator("img,script").count() == 0, "svaret får aldrig köras som kod")
    ok("Prova att fråga igen" in fraga(g, "Tomt?", "async()=>''").inner_text(), "tomt svar ska säga vad man gör")

    # Många frågor, sedan nej till AI: reserven svarar
    g.evaluate("window.__ai.fel='rate_limited'"); m = fraga(g, "Vad kostar frakten?", "null"); ok("snabbt svar" in m.inner_text() and "Frakten är" in m.inner_text(), "reserv vid många frågor: " + m.inner_text())
    g.evaluate("window.__ai.fel='not_granted'"); m = fraga(g, "Vilket glas till bubbel?", "null"); ok(m.locator(".mp").count() >= 1, "reserv utan AI")
    ok("Claude" not in g.inner_text("#concMode"), "utan AI ska det inte stå Claude")

    # Sökningen: bara kända värden blir filter
    g.goto(B + "om/"); g.evaluate("window.__ai.json={drink:['vin','<b>x</b>'],prop:['diskmaskin'],style:'fel',maxPerGlass:330}")
    g.click("#searchBtn"); g.fill("#sIn", "något tåligt till lammsteken på lördag"); g.wait_for_function("document.querySelector('#sRes').innerText.includes('Tolkad av Claude')")
    t = g.inner_text("#sRes"); ok("Kupa Vitvin" in t and "Kupa Bourgogne" not in t and "<b>" not in t, "sökningen ska följa filtren: " + t[:200])
    for skräp in ("null", "'hej'", "{drink:'vin'}", "{maxPerGlass:'gratis'}"):
        g.evaluate("window.__ai.json=" + skräp); g.fill("#sIn", "glas till vin " + str(len(skräp))); g.wait_for_timeout(1100)
        ok(g.locator("#sRes .spin").count() == 0 and g.locator("#sRes a.hit").count() >= 1, f"trasigt svar {skräp} ska ge vanliga träffar")
    g.keyboard.press("Escape")

    # Beskriv middagen: orimliga svar rättas, trasiga ger reserven
    g.goto(B + "dukning/")
    for svar, gast in (("{guests:900,roles:['vin','ufo'],style:'neon',why:'<i>Fint</i>'}", "40"), ("{guests:'fyra'}", "8"), ("null", "8")):
        g.evaluate("window.__ai.json=" + svar); g.fill("#menuIn", "Åtta personer, lamm och rödvin"); g.click("#menuGo"); g.wait_for_function("!document.querySelector('#menuGo').disabled")
        ok(g.inner_text(".guests b, .guests output, #gN").strip().startswith(gast), f"antal gäster för {svar}: {g.inner_text('.guests')}")
        ok(g.locator("[data-tr=vin]:checked, [data-tr=vin][aria-pressed=true]").count() == 1, f"vinglaset ska vara valt för {svar}")

    # Foto av eget glas
    g.goto(B + "glasskap/"); g.evaluate("document.querySelector('[data-guest],#gkGuest')?.click()"); g.wait_for_timeout(200)
    g.evaluate("window.__ai.json={shape:'whisky',name:'Mormors <b>glas</b>',note:'Ett litet glas.'}")
    g.evaluate("document.querySelector('#gk [data-gtab=glas]').click()"); g.wait_for_timeout(200)
    g.set_input_files("#photoIn", {"name": "glas.png", "mimeType": "image/png", "buffer": PNG}); g.wait_for_selector("[data-photoadd]")
    t = g.inner_text("#photoOut"); ok("Det ser ut som" in t and "Mormors <b>glas</b>" in t, "fotot ska kännas igen: " + t[:200])
    g.click("[data-photoadd]"); g.wait_for_timeout(200); ok(g.evaluate("JSON.parse(localStorage.getItem('skal-glasskap-v1')).owned.some(o=>o.shape==='whisky')"), "glaset ska läggas in")
    ok(not js, f"fel i skriptet: {js}")
    b.close()
print("KLART" if not fel else f"{len(fel)} FEL"); raise SystemExit(bool(fel))
