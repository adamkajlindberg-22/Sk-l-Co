"""Version 45: produkten under varukorgen, kort med tangentbord, mjukt bildbyte, hällningar, Glasguiden på mobil,
Glas-swipe utan stil, grupper utan dubbletter, och engelska på alla sidor även inloggad."""
import glob,json,os,sys
from playwright.sync_api import sync_playwright
B=os.environ.get("BASE","http://localhost:8765/");HERE=os.path.dirname(os.path.abspath(__file__));DOCS=os.path.join(HERE,"../docs/")
FAKE=open(HERE+"/fake-konto.js",encoding="utf8").read();fel=[]
def ok(c,t):
    print(("ok   " if c else "FEL  ")+t)
    if not c: fel.append(t)
DEL=sys.argv[1:] or ["korg","verktyg","butik","guide","engelska"]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.environ.get("CHROME") or None)
    def ny(w=1280,h=800,ls={},fake=False,rm="no-preference"):
        if "__fuser" in ls: ls={"skal-har-konto":"1",**ls}  # inloggningen hämtas bara vid start för den som har loggat in förut
        c=b.new_context(viewport={"width":w,"height":h},service_workers="block",is_mobile=w<999,has_touch=w<999,reduced_motion=rm)
        c.add_init_script("sessionStorage.setItem('skal-nudge','1');try{Object.defineProperty(navigator,'share',{value:undefined,configurable:true})}catch(e){}"+"".join(f"localStorage.getItem({json.dumps(k)})===null&&localStorage.setItem({json.dumps(k)},{json.dumps(v if isinstance(v,str) else json.dumps(v))});" for k,v in {"skal-consent":"no",**ls}.items()))
        c.route("https://www.gstatic.com/**",(lambda r:r.fulfill(status=200,content_type="application/javascript",body=FAKE)) if fake else (lambda r:r.abort()))
        c.set_default_timeout(6000);p=c.new_page();p.errs=[];p.on("pageerror",lambda e:p.errs.append(str(e)));return c,p
    if "korg" in DEL:
        for w,h in ((1280,800),(390,844)):
            c,p=ny(w,h);n="dator" if w>999 else "mobil"
            p.goto(B+"handla/",wait_until="load");p.wait_for_timeout(400);p.evaluate("scrollTo(0,600)");p.wait_for_timeout(200)
            p.evaluate("document.querySelectorAll('#products .ph')[5].click()");p.wait_for_timeout(900)
            p.evaluate("document.querySelector('[data-shot=\"1\"]').click();document.querySelector('#qPlus').click()")
            p.click("#pAdd" if w>999 else ".buybar button");p.wait_for_timeout(500)
            p.go_back();p.wait_for_timeout(500)
            s=p.evaluate("[document.querySelector('#drawer').classList.contains('open'),document.querySelector('#modal').classList.contains('open'),document.querySelector('#pThumbs [aria-pressed=true]')?.getAttribute('aria-label'),document.querySelector('#qN')?.textContent]")
            ok(s==[False,True,"Så packas det","2"],f"{n}: bakåt stänger bara varukorgen, produkten är orörd {s}")
            p.go_back();p.wait_for_timeout(600);y=p.evaluate("Math.round(scrollY)");ok(abs(y-600)<30 and "/handla/" in p.url,f"{n}: tillbaka i butiken på samma plats ({y})")
            ok(not p.errs,f"{n}: inga skriptfel {p.errs}");c.close()
        c,p=ny();p.goto(B+"handla/",wait_until="load");p.wait_for_timeout(400)
        ok(p.evaluate("[...document.querySelectorAll('#products .card')].every(c=>c.querySelector('h3 a[href^=\"glas/\"]'))"),"varje kort har en riktig länk")
        p.focus("#products .card .plink >> nth=2");p.keyboard.press("Enter");p.wait_for_timeout(700);ok(p.is_visible("#pAdd"),"Enter öppnar glaset")
        p.keyboard.press("Escape");p.wait_for_timeout(500);ok(p.evaluate("document.activeElement.matches('#products .plink')"),"fokus går tillbaka till kortet")
        with c.expect_page(timeout=4000) as f:p.locator("#products .card .plink").nth(1).click(modifiers=["Control"])
        ok("/glas/" in f.value.url,"ctrl och klick öppnar en ny flik");f.value.close()
        p.evaluate("document.querySelectorAll('#products .ph')[0].click()");p.wait_for_timeout(900)
        c.route("**/assets/s-ask*",lambda r:(p.wait_for_timeout(0),r.continue_()))
        p.evaluate("document.querySelector('[data-shot=\"1\"]').click()");n0=p.locator(".mstage .was").count();p.wait_for_function("!document.querySelector('.mstage .was')",timeout=8000)
        ok(n0==1 and p.locator(".mstage .was").count()==0,"förra bilden ligger kvar tills nästa har laddat")
        # hällningar: rätt dryck i rätt form
        t={}
        for i in ("whisky","coupe","boljahigh","humle"):
            p.goto(B+"glas/"+i+"/",wait_until="load");p.wait_for_timeout(500);p.evaluate("[...document.querySelectorAll('.pdp button')].find(x=>x.textContent==='Form och storlek').click()");p.wait_for_timeout(300);t[i]=p.inner_text("#modal .gal")
        ok("Martini" not in t["whisky"] and "Martini" not in t["boljahigh"] and "Gin" not in t["coupe"] and "Martini" in t["coupe"] and "Gin" in t["boljahigh"] and "33 cl" in t["humle"],"hällningarna passar glasets form")
        ok(not p.errs,f"inga skriptfel {p.errs}");c.close()
    if "verktyg" in DEL:
        for w,h in ((360,640),(390,844),(768,1024),(1280,800)):
            c,p=ny(w,h);p.goto(B+"glasguiden/",wait_until="load");p.wait_for_timeout(500);p.click("#fq button >> nth=0");p.wait_for_timeout(900)
            r=p.evaluate("(()=>{const b=document.querySelector('.g-stage').getBoundingClientRect();return [Math.round(b.top),Math.round(b.bottom),innerHeight,document.documentElement.scrollWidth]})()")
            ok(r[0]<r[2]*.75 and r[3]<=w,f"Glasguidens glas syns bredvid frågan i {w} px {r}")
            c.close()
        c,p=ny();p.goto(B+"upptack/",wait_until="load");p.wait_for_timeout(500)
        for _ in range(24):
            if "Ingen tydlig stil" in p.inner_text("#profile"):break
            p.evaluate("document.querySelector('[data-sw=no]').click()");p.wait_for_timeout(300)
        p.wait_for_timeout(300);t=p.inner_text("#profile");s=json.loads(p.evaluate("localStorage.getItem('skal-glasskap-v1')") or "{}")
        ok("Ingen tydlig stil" in t and not s.get("profile"),"bara nej ger ingen påhittad stil");c.close()
        U={"uid":"u1","displayName":"Adam L","email":"u1@x.se","emailVerified":True,"providerData":[{"providerId":"password"}]}
        c,p=ny(fake=True,ls={"__fuser":U});p.goto(B+"#tillsammans",wait_until="load");p.wait_for_timeout(900)
        p.fill("#gName","Festen");p.evaluate("const b=document.querySelector('#gNew .btn-ink');b.click();b.click()");p.wait_for_timeout(1200)
        d=json.loads(p.evaluate("localStorage.getItem('__fdb')"));ok(len(d["rum"])==1,"dubbelklick skapar bara en grupp")
        p.click('[data-sw="save"]');p.wait_for_timeout(500);p.click('[data-sw="undo"]');p.wait_for_timeout(300)
        ok(json.loads(p.evaluate("localStorage.getItem('skal-glasskap-v1')"))["favs"]==[],"ångra i gruppen tar bort hjärtat")
        h=p.url;p.click('[data-swmode="solo"]');p.click('[data-swmode="group"]');ok(p.url==h,"gruppens adress är kvar efter byte till själv och tillbaka")
        # rösta: kommentaren ligger kvar när någon annan röstar
        code="AAAAAAAAAA";p.evaluate("([a,b])=>window.__fset(a,b)",[f"bord/{code}",{"meta":{"owner":"u9","ownerName":"Sara","title":"Middag för 6, lyxig","ts":1,"data":{"season":"middag","style":"lyx","guests":6,"on":["vin"]}}}])
        p.evaluate(f"location.hash='bord-{code}'");p.wait_for_timeout(900);p.click('[data-bvv="1"]');p.fill("#bvC","Byt till coupe");p.evaluate("([a,b])=>window.__fset(a,b)",[f"bord/{code}/rost/u5",{"name":"Bo","v":1,"ts":2}]);p.wait_for_timeout(400)
        ok(p.input_value("#bvC")=="Byt till coupe" and p.get_attribute('[data-bvv="1"]',"aria-pressed")=="true" and "Bo" in p.inner_text(".bv-list"),"kommentaren och valet ligger kvar när någon annan röstar")
        ok(not p.errs,f"inga skriptfel {p.errs}");c.close()
    if "butik" in DEL:
        c,p=ny();p.goto(B+"handla/",wait_until="load");p.wait_for_timeout(500);alla=p.locator("#products .card").count()
        p.click('#megaBtn');p.wait_for_timeout(250);p.locator('#mega a[href="handla/vinglas/"]').first.click();p.wait_for_timeout(700);v=p.locator("#products .card").count()
        p.go_back();p.wait_for_timeout(600);ok(v<alla and p.locator("#products .card").count()==alla and p.url.endswith("/handla/"),f"bakåt från en kategori visar alla glas ({v} till {alla})")
        # filter ligger kvar vid omladdning
        p.evaluate("document.querySelector('[data-fk=dryck][data-fv=vin]').click();document.querySelector('[data-fk=stil]').click()");p.wait_for_timeout(300);a=p.locator("#products .card").count()
        p.reload(wait_until="load");p.wait_for_timeout(500);ok(a<alla and p.locator("#products .card").count()==a and p.locator(".ichip").count()==2,f"två filter ligger kvar efter omladdning ({a} glas)")
        p.goto(B+"om/",wait_until="load");p.goto(B+"handla/",wait_until="load");p.wait_for_timeout(400);ok(p.locator("#products .card").count()==alla,"ett nytt besök i butiken börjar utan filter")
        # sökningens högsta pris följer med till butiken
        for q,chip in (("tumbler max 100","100 kr per glas"),("whiskyglas under 210","210 kr per glas")):
            p.evaluate("[...document.querySelectorAll('button')].find(x=>/^Sök/.test(x.getAttribute('aria-label')||'')).click()");p.wait_for_timeout(300);p.fill("#sIn",q);p.wait_for_timeout(400);p.click("[data-sall]");p.wait_for_timeout(600)
            t=" ".join(p.locator(".ichip").all_inner_texts());pr=p.evaluate("[...document.querySelectorAll('#products .card')].map(x=>+((x.innerText.match(/([\\d\\s]+) kr per glas/)||[0,0])[1]+'').replace(/\\s/g,''))")
            ok(chip in t and pr and max(pr)<=int(chip.split()[0]),f"{q}: butiken visar bara glas inom priset {pr} {t!r}")
        # dubbelklick på köp
        p.goto(B+"glas/bourgogne/",wait_until="load");p.wait_for_timeout(700);p.dblclick("#pAdd");p.wait_for_timeout(800);ok(p.evaluate("document.querySelector('#drawer').classList.contains('open')"),"dubbelklick på köpknappen låter varukorgen vara öppen")
        p.mouse.click(200,300);p.wait_for_timeout(500);ok(not p.evaluate("document.querySelector('#drawer').classList.contains('open')"),"ett klick bredvid stänger varukorgen")
        # sidan bakom rutan ligger still
        p.goto(B+"handla/",wait_until="load");p.wait_for_timeout(400);p.evaluate("scrollTo(0,300)");p.evaluate("document.querySelectorAll('#products .ph')[1].click()");p.wait_for_timeout(900);y=p.evaluate("scrollY")
        p.mouse.move(8,400);p.mouse.wheel(0,600);p.wait_for_timeout(300);p.mouse.move(900,500);p.mouse.wheel(0,9000);p.wait_for_timeout(300);p.mouse.wheel(0,900);p.wait_for_timeout(300)
        ok(p.evaluate("scrollY")==y,"butiken bakom produktrutan rör sig inte");ok(not p.errs,f"inga skriptfel {p.errs}");c.close()
        # kassan
        c,p=ny();p.goto(B+"glas/bourgogne/",wait_until="load");p.wait_for_timeout(600);p.click("#pAdd");p.wait_for_timeout(400);p.click("#checkout");p.wait_for_timeout(500)
        gar=lambda:p.click("#coForm .btn-primary") or p.wait_for_timeout(250) or p.evaluate("document.activeElement.id")
        p.fill("#coName","  ");ok(gar()=="coName","kassan: namn krävs");p.fill("#coName","Eva Berg");p.fill("#coMail","eva@b");ok(gar()=="coMail","kassan: eva@b godtas inte")
        p.fill("#coMail"," eva@b.se ");p.evaluate("document.querySelectorAll('#coForm input[name=del]')[2].click()");ok(gar()=="coStreet","kassan: adress krävs vid hemleverans")
        p.fill("#coStreet","Storgatan 1");p.fill("#coZip","1234");p.fill("#coCity","Lund");ok(gar()=="coZip","kassan: postnummer med fem siffror")
        p.keyboard.press("Escape");p.wait_for_timeout(400);p.evaluate("document.querySelector('#cartBtn,[data-cart]').click()");p.wait_for_timeout(400);p.click("#checkout");p.wait_for_timeout(500);ok(p.input_value("#coName")=="Eva Berg","kassan: det man skrivit ligger kvar")
        ok("eva@b.se" not in p.evaluate("JSON.stringify(localStorage)+JSON.stringify(sessionStorage)"),"kassan: e-posten sparas inte")
        p.evaluate("document.querySelectorAll('#coForm input[name=del]')[2].click()");p.fill("#coZip","123 45");p.click("#coForm .btn-primary");p.wait_for_timeout(600);t=p.inner_text("#mbody");ok("Tack för din beställning" in t and "inget skickas" in t,"kvittot säger att inget skickas");ok(not p.errs,f"inga skriptfel {p.errs}");c.close()
    if "guide" in DEL:
        c,p=ny();p.goto(B+"hitta/",wait_until="load");p.wait_for_timeout(300);p.evaluate("document.querySelector('a[href=\"glasguiden/\"]').click()");p.wait_for_timeout(600)
        rub=lambda:p.locator("#fq h2").first.inner_text()
        f1=rub();p.click("#fq [data-fa] >> nth=0");p.wait_for_timeout(200);p.click("#fNext");p.wait_for_timeout(400);f2=rub()
        p.reload(wait_until="load");p.wait_for_timeout(500);ok(rub()==f2 and f1!=f2,f"halvfärdiga svar ligger kvar efter omladdning ({f2})")
        p.go_back();p.wait_for_timeout(400);ok(rub()==f1 and "glasguiden" in p.url,"bakåt går till förra frågan");p.go_back();p.wait_for_timeout(500);ok("hitta" in p.url,f"bakåt från första frågan lämnar guiden {p.url}")
        p.go_forward();p.wait_for_timeout(500);ok("glasguiden" in p.url,"framåt går tillbaka till guiden")
        for _ in range(9):
            if p.locator("[data-fedit]").count():break
            if p.locator("#fNext").count() and p.is_enabled("#fNext"):p.click("#fNext")
            else:p.locator("#fq [data-fa]").first.click()
            p.wait_for_timeout(250)
        ok(p.locator("[data-fedit]").count()>0,"guiden når resultatet")
        s1=p.evaluate("JSON.stringify(JSON.parse(localStorage.getItem('skal-glasskap-v1')).finder.drinks)")
        p.click("[data-fedit] >> nth=0");p.wait_for_timeout(300);p.locator('#fq [aria-pressed="true"]').first.click();p.wait_for_timeout(200);p.click("#fBack");p.wait_for_timeout(300)
        ok(p.evaluate("JSON.stringify(JSON.parse(localStorage.getItem('skal-glasskap-v1')).finder.drinks)")==s1 and p.locator("[data-fedit]").count()>0,"en ångrad ändring lämnar svaren orörda");ok(not p.errs,f"inga skriptfel {p.errs}");c.close()
        # beskriv middagen
        c,p=ny();p.goto(B+"dukning/",wait_until="load");p.wait_for_timeout(700)
        K={"2 vuxna och 3 barn, spagetti och rödvin":(5,"middag",["vin"]),"Kräftskiva för 10":(10,"krafta",["ol","avec"]),"julbord för tolv":(12,"julbord",["ol","avec"]),"sushi och sake för 4":(4,"middag",["vitt"]),"afternoon tea för sex":(6,"middag",["kaffe"]),"skumpa och tårta för 8":(8,"middag",["bubbel"]),"whiskyprovning för 5":(5,"middag",["avec"])}
        R={"vin":"vin","vitt":"vitt","ol":"ol","avec":"avec","kaffe":"kaffe","bubbel":"bubbel"}
        for q,(g,se,ro) in K.items():
            p.fill("#menuIn",q);p.click("#menuGo");p.wait_for_timeout(500)
            r=p.evaluate("[+document.querySelector('#gNum').textContent,(document.querySelector('[data-tse][aria-pressed=true]')||{dataset:{}}).dataset,[...document.querySelectorAll('[data-tr]')].filter(x=>x.checked).map(x=>x.dataset.tr)]")
            ok(r[0]==g and all(x in r[2] for x in ro) and (se=="middag" or se in json.dumps(r[1])),f"{q}: {r}")
        p.fill("#menuIn","fest hemma");p.click("#menuGo");p.wait_for_timeout(500);ok("ingen dryck" in p.inner_text("[data-view=dukning]"),"utan dryck i texten sägs det rakt ut");ok(not p.errs,f"inga skriptfel {p.errs}");c.close()
        # presentguiden utan träff visar det närmaste
        c,p=ny(390,844);p.goto(B+"present/",wait_until="load");p.wait_for_timeout(500);p.evaluate("(()=>{const b=document.querySelector('#gBud');b.value=b.options?b.options[0].value:b.min;b.dispatchEvent(new Event('change'))})()");p.wait_for_timeout(300)
        ok(p.locator("#gRes [data-open]").count()>0 and "graveras" not in " ".join(x for x in p.locator("#gRes > *").all_inner_texts() if "Karaff" in x),"presentguiden visar alltid ett förslag")
        # svep mellan produktbilderna med fingret
        p.goto(B+"glas/bourgogne/",wait_until="load");p.wait_for_timeout(900);s0=p.get_attribute("#mstage>img","src");q=p.locator("#mstage").bounding_box();d=c.new_cdp_session(p);y=q["y"]+q["height"]/2
        d.send("Input.dispatchTouchEvent",{"type":"touchStart","touchPoints":[{"x":300,"y":y}]})
        for x in range(280,60,-20):d.send("Input.dispatchTouchEvent",{"type":"touchMove","touchPoints":[{"x":x,"y":y}]});p.wait_for_timeout(12)
        d.send("Input.dispatchTouchEvent",{"type":"touchEnd","touchPoints":[]});p.wait_for_timeout(900);ok(p.locator("#mstage>img").last.get_attribute("src")!=s0,"ett svep byter produktbild");ok(not p.errs,f"inga skriptfel {p.errs}");c.close()
        # ångerfunktionen på engelska, steg för steg
        c,p=ny(ls={"skal-lang":"en"});p.goto(B+"om/",wait_until="load");p.wait_for_timeout(700);SVT="[...document.querySelectorAll('#mbody *')].filter(e=>!e.children.length).map(e=>[e.textContent,e.placeholder,e.getAttribute('aria-label')]).flat().filter(x=>x&&/[åäöÅÄÖ]|\\b(och|inte|för|till|ditt)\\b/.test(x)&&!/SKÅL/.test(x))"
        p.evaluate("document.querySelector('footer [data-anger]').click()");p.wait_for_timeout(400);kv=p.evaluate(SVT)
        for i,v in (("aName","Eva Berg"),("aOrderTxt","SK-1234"),("aMail","eva@b.se")):
            if p.locator("#"+i).count():p.fill("#"+i,v)
        for _ in range(3):
            b2=p.locator("#aYes" if p.locator("#aYes").count() else "#angerForm .btn-ink")
            if not b2.count():break
            b2.first.click();p.wait_for_timeout(400);kv+=p.evaluate(SVT)
            if "received" in p.inner_text("#mbody"):break
        ok(not kv and "received" in p.inner_text("#mbody"),f"ångerfunktionen är på engelska hela vägen {kv[:4]} {p.inner_text('#mbody')[:300]!r}");ok(not p.errs,f"inga skriptfel {p.errs}");c.close()
    if "engelska" in DEL:
        S={"ts":5,"favs":["nora"],"lists":[{"id":"onske","name":"Önskelista","type":"onske","items":["coupe"]}],"owned":[{"id":"nora","name":"Nora Tumbler","shape":"whisky","count":6}],"saved":[],"dates":[],"orders":[{"id":"SK-1","ts":1700000000000,"total":500,"lines":[{"id":"nora","q":1}]}],"rooms":[]}
        U={"uid":"u1","displayName":"Adam L","email":"u1@x.se","emailVerified":True,"providerData":[{"providerId":"password"}]}
        FD={"listor":{"BBBBBBBBBB":{"meta":{"owner":"u9","ownerName":"Sara","name":"Mina glas","type":"egen","items":["nora","coupe"],"ts":1},"kopt":{"nora":{"name":"Bo","ts":1}}}},"bord":{"AAAAAAAAAA":{"meta":{"owner":"u9","ownerName":"Sara","title":"Middag för 6, modern lyx","ts":1,"data":{"season":"middag","style":"lyx","guests":6,"on":["vin"]}}}}}
        SVE="""[...new Set([...document.querySelectorAll('[data-view]:not([hidden]) *,#mbody *')].filter(e=>!e.children.length&&e.getClientRects().length&&!/^(OPTION|SCRIPT|STYLE)$/.test(e.tagName)&&!e.closest('[data-notr]')).map(e=>e.textContent.replace(NAMN,'').replace(/SKÅL & CO|Småland|^[ÅÄÖ]$/g,'').trim()).filter(t=>/[åäöÅÄÖ]| och | för | till /.test(t)).map(t=>t.slice(0,80)))]"""
        c,p=ny(rm="reduce",fake=True,ls={"skal-lang":"en","__fuser":U,"skal-glasskap-v1":S,"__fdb":FD})
        NAMN="/"+"|".join(sorted({json.loads(x)["name"] if x.startswith("{") else x for x in ["Bölja Tumbler","Bölja Highball","Näsa Provglas","Pärla Champagneflöjt","Humle Ölglas","Ånga Teglas","Svala Dessertskål","Svävar Espressoglas","Glöd Kaffekopp"]}))+"/g"
        sidor=[""]+sorted({os.path.relpath(os.path.dirname(f),DOCS)+"/" for f in glob.glob(DOCS+"handla/*/index.html")+glob.glob(DOCS+"*/index.html")+glob.glob(DOCS+"journal/*/index.html") if "/glas/" not in f})
        kvar={}
        def kolla(n):
            r=p.evaluate(SVE.replace("NAMN",NAMN))
            if r: kvar[n]=r[:4]
        for u in sidor:
            p.goto(B+u,wait_until="load");p.wait_for_timeout(150)
            # På en belastad dator kan ordlistan komma senare: titta igen innan det räknas som ett fel
            for _ in range(10):
                if not p.evaluate(SVE.replace("NAMN",NAMN)):break
                p.wait_for_timeout(300)
            kolla(u or "start")
        p.goto(B+"glasskap/",wait_until="load");p.wait_for_timeout(700)
        for t in ("oversikt","glas","sparat","kop","konto"):p.click(f'#gk [data-gtab="{t}"]');p.wait_for_timeout(120);kolla("glasskap "+t)
        p.click("[data-delacc]");p.wait_for_timeout(300);kolla("radera konto");p.click("#mbody [data-mclose]");p.wait_for_timeout(300)
        for h in ("lista-BBBBBBBBBB","lista-CCCCCCCCCC","bord-AAAAAAAAAA","tillsammans"):p.evaluate(f"location.hash='{h}'");p.wait_for_timeout(700);kolla(h)
        for k,v in kvar.items():print("     svenska kvar på",k,v)
        ok(not kvar,f"ingen svensk text kvar på {len(sidor)} sidor och i de inloggade vyerna");ok(not p.errs,f"inga skriptfel {p.errs}");c.close()
    b.close()
print("\nALLT OK" if not fel else f"\n{len(fel)} FEL: "+"; ".join(fel));sys.exit(bool(fel))
