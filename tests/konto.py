"""Kontot på riktigt: logga ut och in, gäst som loggar in, två enheter, delade listor och radera kontot. Låtsas-Firebase som minns."""
import json,os,sys
from playwright.sync_api import sync_playwright
B=os.environ.get("BASE","http://localhost:8765/");KEY="skal-glasskap-v1";D=os.path.dirname(os.path.abspath(__file__))
FAKE=open(D+"/fake-konto.js",encoding="utf8").read();fel=[]
def ok(c,t):
    print(("ok   " if c else "FEL  ")+t)
    if not c: fel.append(t)
INIT="""localStorage.setItem('skal-consent','no');sessionStorage.setItem('skal-nudge','1');
try{Object.defineProperty(navigator,'share',{value:undefined,configurable:true})}catch(e){}
Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>{window.__clip=t}},configurable:true});"""
def ctx(b,ls={},tz="Europe/Stockholm",fake=True,mobile=False):
    if "__fuser" in ls: ls={"skal-har-konto":"1",**ls}  # inloggningen hämtas bara vid start för den som har loggat in förut
    kw=dict(viewport={"width":1280,"height":900},service_workers="block",timezone_id=tz)
    if mobile: kw.update(viewport={"width":390,"height":844},is_mobile=True,has_touch=True)
    c=b.new_context(**kw)
    s=INIT+"if(!localStorage.getItem('__sadd')){localStorage.setItem('__sadd','1');"+"".join(f"localStorage.setItem({json.dumps(k)},{json.dumps(v if isinstance(v,str) else json.dumps(v))});" for k,v in ls.items())+"}"
    c.add_init_script(s)
    c.route("https://www.gstatic.com/**",(lambda r:r.fulfill(status=200,content_type="application/javascript",body=FAKE)) if fake else (lambda r:r.abort()))
    c.set_default_timeout(20000);return c
def page(c,u="glasskap/",w=700):
    p=c.new_page();p.errs=[];p.on("pageerror",lambda e:p.errs.append(str(e)));p.goto(B+u,wait_until="load");p.wait_for_timeout(w);return p
st=lambda p:json.loads(p.evaluate(f"localStorage.getItem('{KEY}')") or "{}")
db=lambda p:json.loads(p.evaluate("localStorage.getItem('__fdb')||'{}'"))
moln=lambda p,u="u1":json.loads(((db(p).get("glasskap") or {}).get(u) or {}).get("json","{}"))
USER=lambda i,n,prov="password":{"uid":i,"displayName":n,"email":i+"@x.se","emailVerified":True,"providerData":[{"providerId":prov}]}
def login(p,uid="u1"):
    if not p.locator("#gk [data-login=in]").count(): p.goto(B+"glasskap/");p.wait_for_timeout(600)
    p.locator("#gk [data-login=in]").first.click();p.fill("#lMail",uid+"@x.se");p.fill("#lPass","hemligt");p.click("#loginForm .btn-ink");p.wait_for_timeout(700)
def logout(p):
    p.click('#gk [data-gtab="konto"]');p.click("[data-logout]");p.wait_for_timeout(500)
TOM={"ts":1,"favs":[],"lists":[{"id":"onske","name":"Önskelista","type":"onske","items":[]}],"owned":[],"saved":[],"watches":[],"dates":[],"reviews":[],"orders":[],"points":0,"pointsLog":[],"profile":None,"recent":[],"finder":None,"read":[],"rooms":[]}
FULL={**TOM,"ts":1000,"favs":["nora","coupe"],"lists":[{"id":"onske","name":"Önskelista","type":"onske","items":["coupe"]},{"id":"w1","name":"Bröllop Anna och Kim","type":"brollop","date":"","items":["bourgogne"]}],"owned":[{"id":"nora","name":"Nora","shape":"rott","count":6}],"orders":[{"id":"SK-1","ts":1700000000000,"total":500,"lines":[{"id":"nora","q":1}]}]}
KONTO=lambda s:{"glasskap":{"u1":{"json":json.dumps(s),"ts":s["ts"]}}}
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.environ.get("CHROME") or None)
    # 1. logga ut och in igen
    c=ctx(b,{"__fdb":KONTO(FULL),"__fuser":USER("u1","Adam L")});p=page(c)
    ok(st(p)["favs"]==["nora","coupe"],"kontots glasskåp hämtas vid start")
    logout(p);s=st(p)
    ok(s["favs"]==[] and s["orders"]==[] and len(s["lists"])==1,"utloggning tömmer webbläsaren")
    ok(len(moln(p)["lists"])==2 and len(moln(p)["orders"])==1,"utloggning rör inte kontot")
    p.reload();p.wait_for_timeout(600);login(p);s=st(p)
    ok(len(s["lists"])==2 and s["owned"][0]["count"]==6 and s["orders"][0]["id"]=="SK-1" and s["favs"]==["nora","coupe"],"allt finns kvar efter ny inloggning")
    p.wait_for_timeout(1200);ok(len(moln(p)["lists"])==2 and moln(p)["owned"][0]["count"]==6,"kontot är orört efter ny inloggning")
    # 2. borttagen favorit kommer inte tillbaka
    p.click('#gk [data-gtab="sparat"]');p.click('#gk [data-fav="coupe"]');p.wait_for_timeout(1300);p.reload();p.wait_for_timeout(800)
    ok(st(p)["favs"]==["nora"] and moln(p)["favs"]==["nora"],"en borttagen favorit förblir borta")
    # utloggning utan nät
    p.evaluate("window.__ffail=true");p.click('#gk [data-gtab="glas"]');p.click('.sk-g:not(.miss)');p.click('[data-ocount="0~1"]');logout(p)
    ok(p.is_visible("#loForce") and st(p)["owned"][0]["count"]==7,"utloggning utan nät varnar och behåller allt")
    p.evaluate("window.__ffail=false");p.click("#mbody [data-mclose]");p.wait_for_timeout(300);logout(p)
    ok(moln(p)["owned"][0]["count"]==7 and st(p)["owned"]==[],"med nät igen sparas ändringen innan utloggning")
    # 3. annat konto på samma dator
    login(p,"u2");ok(st(p)["favs"]==[] and st(p)["orders"]==[],"ett annat konto får inget från det förra")
    ok(not p.errs,"inga skriptfel "+str(p.errs));c.close()
    # 4. gäst med egna saker loggar in på ett konto som har saker
    G={**TOM,"ts":9999999999,"favs":["humle"],"lists":[{"id":"onske","name":"Önskelista","type":"onske","items":["humle"]}],"owned":[{"id":"humle","name":"Humle","shape":"ol","count":2}]}
    c=ctx(b,{"__fdb":KONTO(FULL),KEY:G});p=page(c);login(p);p.wait_for_timeout(1200);s=st(p)
    ok(set(s["favs"])=={"humle","nora","coupe"} and {o["id"]:o["count"] for o in s["owned"]}=={"humle":2,"nora":6},"gästens och kontots saker slås ihop")
    ok(set(s["lists"][0]["items"])=={"humle","coupe"} and len(s["lists"])==2 and len(s["orders"])==1,"önskelistan slås ihop, listor och köp är kvar")
    ok(set(moln(p)["favs"])=={"humle","nora","coupe"},"allt ligger på kontot");c.close()
    # 5. två enheter
    c1=ctx(b,{"__fdb":KONTO(FULL),"__fuser":USER("u1","Adam L")});c2=ctx(b,{"__fdb":KONTO(FULL),"__fuser":USER("u1","Adam L")});p1=page(c1);p2=page(c2)
    p1.click('#gk [data-gtab="glas"]');p1.click('.sk-g:not(.miss)');p1.click('[data-ocount="0~1"]');p1.wait_for_timeout(1300)
    p2.evaluate("d=>window.__fload(d)",db(p1))
    p2.click('#gk [data-gtab="sparat"]');p2.click('#gk [data-fav="coupe"]');p2.wait_for_timeout(1400)
    m=moln(p2);ok(m["owned"][0]["count"]==7 and st(p2)["owned"][0]["count"]==7,"två enheter skriver inte över varandra");c1.close();c2.close()
    # 6. delad lista: inloggning mitt i, gästvy, borttagning
    c=ctx(b,{KEY:FULL});p=page(c,"brollop/");p.click("[data-lpub]");p.wait_for_timeout(300)
    p.fill("#lMail","u1@x.se");p.fill("#lPass","hemligt");p.click("#loginForm .btn-ink");p.wait_for_timeout(1200)
    ok(p.is_visible("#nName") and "listor" not in db(p),"den som saknar namn får frågan i stället för att e-postadressen visas");p.fill("#nName","Kim Ek");p.click("#nForm .btn-ink");p.wait_for_timeout(500)
    ok(p.is_visible("#shGo") and [l["meta"]["ownerName"] for l in db(p)["listor"].values()]==["Kim"],"delningen görs klar efter inloggningen")
    p.click("#shGo");p.wait_for_timeout(300);url=(p.evaluate("window.__clip") or "").split("\n")[-1];ok("#lista-" in url,"länken kopieras")
    pub=url.split("#lista-")[-1];p.click("#mbody [data-mclose]");p.wait_for_timeout(300)
    p.click(".wed-edit summary");p.fill("#weName","Bröllop Kim och Anna");p.click("#wedEdit button");p.wait_for_timeout(500)
    ok(db(p)["listor"][pub]["meta"]["name"]=="Bröllop Kim och Anna","ändrat namn når gästerna")
    p.evaluate("([a,b])=>window.__fset(a,b)",[f"listor/{pub}/kopt/bourgogne",{"name":"Eva","ts":1}])
    c3=ctx(b,{"__fdb":db(p)});g=page(c3,"#lista-"+pub,900);ok("Redan köpt" in g.inner_text("#listaV"),"gästen ser vad som är köpt utan konto")
    p.goto(B+"glasskap/");p.wait_for_timeout(700);p.click('#gk [data-gtab="sparat"]');p.click('[data-ldel="w1"]');p.click('[data-ldel="w1"]');p.wait_for_timeout(600)
    ok(db(p)["listor"][pub]["meta"].get("borta") and "name" not in db(p)["listor"][pub]["meta"] and not db(p)["listor"][pub].get("kopt"),"en borttagen lista töms också för gästerna")
    g.evaluate("d=>window.__fload(d)",db(p));g.wait_for_timeout(300);ok("Vi hittar inte listan" in g.inner_text("#listaV"),"gamla länken säger att listan är borta");c3.close()
    # 7. radera kontot
    p.click('#gk [data-gtab="konto"]');p.click("[data-delacc]");p.fill("#dPass","fel");p.click("#dYes");p.wait_for_timeout(400)
    ok("lösenord" in p.inner_text("#dErr") and "u1" in db(p)["glasskap"],"fel lösenord raderar ingenting")
    p.fill("#dPass","hemligt");p.click("#dYes");p.wait_for_timeout(900)
    ok("u1" not in (db(p).get("glasskap") or {}) and st(p)["favs"]==[] and p.locator("#gk [data-login=in]").count()>0,"rätt lösenord raderar kontot och glasskåpet")
    ok(p.evaluate("localStorage.getItem('skal-har-konto')")is None,"webbläsaren glömmer att någon har haft ett konto")
    ok(not p.errs,"inga skriptfel "+str(p.errs));c.close()
    # 8. utan nät till inloggningen
    c=ctx(b,fake=False);p=page(c,"#lista-ABCDEFGHJK",900);ok("kunde inte hämtas" in p.inner_text("#listaV"),"listan säger till när den inte går att hämta");c.close()
    c=ctx(b);c.add_init_script("window.__fslow=1");p=page(c,"#lista-ABCDEFGHJK",900);ok("Hämtar listan" in p.inner_text("#listaV"),"först visas att listan hämtas")
    p.wait_for_timeout(7600);ok("kunde inte hämtas" in p.inner_text("#listaV") and p.locator("#listaV button").count()==1,"svarar databasen aldrig får gästen veta det");c.close()
    # 9. det man skriver ligger kvar när något annat ändras
    c=ctx(b,{"__fuser":USER("u1","Adam L"),KEY:FULL});p=page(c);p.click('#gk [data-gtab="sparat"]');p.fill("#listName","Julklappar till")
    p.evaluate("""()=>{const k='skal-glasskap-v1',s=JSON.parse(localStorage.getItem(k));s.favs.push('humle');s.ts++;const n=JSON.stringify(s);localStorage.setItem(k,n);dispatchEvent(new StorageEvent('storage',{key:k}))}""");p.wait_for_timeout(200)
    ok(p.input_value("#listName")=="Julklappar till" and p.evaluate("document.activeElement.id")=="listName" and "3 sparade" in p.inner_text("#gk"),"ny data ritas in utan att texten försvinner");c.close()
    # 10. datum strax efter midnatt i Sverige
    c=ctx(b,{KEY:{**TOM,"dates":[{"name":"Eva","date":"2027-03-05"},{"name":"Bo","date":"2027-03-06"},{"name":"Gammal","date":"2027-01-01"}]}});p=c.new_page()
    p.clock.install(time="2027-03-04T23:30:00Z");p.goto(B+"glasskap/");p.clock.run_for(900);t=p.inner_text("#gk")
    ok("I dag · 5 mars 2027" in t and "I morgon · 6 mars 2027" in t and t.index("I morgon")<t.index("Har passerat"),"dagar räknas i svensk tid, passerade sist");c.close()
    # 12. en gammal enhet får inte lägga tillbaka det som tagits bort på en annan
    KOP={**FULL,"ts":2000,"favs":["perla","karaff"],"orders":[{"id":"SK-9","ts":1,"total":500,"lines":[{"id":"nora","q":1,"pk":2,"kr":500}]}]}
    def gammal(andra,u):
        """Webbläsaren har version 2000, kontot har ändrats på en annan enhet. Öppnar u och svarar med kontot efteråt"""
        c=ctx(b,{"__fdb":KONTO(andra) if andra else {},"__fuser":USER("u1","Adam L"),"skal-konto":{"uid":"u1","ts":2000},KEY:KOP});p=page(c,u,900)
        if u: p.keyboard.press("Escape");p.fill("#sIn","vin") if p.locator("#sIn:visible").count() else None
        p.goto(B+"glasskap/");p.wait_for_timeout(1500);r=(moln(p) if (db(p).get("glasskap") or {}).get("u1") else None,st(p),p.evaluate("localStorage.getItem('__fuser')"));ok(not p.errs,str(p.errs));c.close();return r
    ANGRAT={**KOP,"ts":3000,"favs":["karaff"],"owned":[],"orders":[{**KOP["orders"][0],"withdrawn":2500}]}
    m,s,_=gammal(ANGRAT,"glas/perla/");ok(m["favs"]==["karaff"] and m["orders"][0].get("withdrawn") and not m["owned"],f"en gammal enhet som öppnar ett glas lägger tillbaka det borttagna: {m['favs']} {m['owned']}");ok("perla" in s["recent"],"senast visade tappas")
    m,s,_=gammal({**TOM,"ts":3000,"wiped":3000},"glas/perla/");ok(not m["favs"] and not m["orders"] and not s["favs"] and len(m["lists"])==1,"raderad data kommer tillbaka från en gammal enhet: "+str(m)[:200])
    # ... inte ens när den gamla enheten har egna osparade ändringar
    c=ctx(b,{"__fdb":KONTO({**TOM,"ts":3000,"wiped":3000}),"__fuser":USER("u1","Adam L"),"skal-konto":{"uid":"u1","ts":2000},KEY:{**KOP,"ts":2500}});p=page(c);p.wait_for_timeout(1200);ok(not moln(p)["favs"] and not st(p)["favs"],"Radera allt ska gälla alla enheter");c.close()
    m,s,u=gammal(None,"glas/perla/");ok(m is None and not s["favs"] and not s["orders"] and u is None,f"ett raderat konto skapas igen: {str(m)[:120]} {u}")
    # 13. radera allt tar bort det man delat, och stannar om det inte går
    c=ctx(b,{"__fdb":{**KONTO({**FULL,"lists":[{**FULL["lists"][1],"pub":"LISTAABCDE"}],"saved":[{"type":"dukning","title":"Jul","data":{},"bord":"BORDABCDEF","ts":5}],"rooms":[{"code":"ABC234","name":"Vi","theme":"alla","ts":5}]}),"listor":{"LISTAABCDE":{"meta":{"owner":"u1","name":"Bröllop","ts":1},"kopt":{"nora":{"name":"Eva","ts":1}}}},"bord":{"BORDABCDEF":{"meta":{"owner":"u1","ownerName":"Adam","title":"Jul","ts":1}}},"rum":{"ABC234":{"meta":{"host":"u1","hostName":"Adam","name":"Vi","deck":["nora"],"ts":1},"folk":{"u1":{"name":"Adam","ts":1}}}}},"__fuser":USER("u1","Adam L")});p=page(c)
    def radera(): p.click('#gk [data-gtab="konto"]');p.click("#gkWipe");p.click("#wipeYes");p.wait_for_timeout(900)
    p.evaluate("window.__ffail=true");radera();ok("kunde inte tas bort" in p.inner_text("#toast") and st(p)["favs"]==["nora","coupe"],"säger att allt är raderat fast det delade ligger kvar");p.evaluate("window.__ffail=false");p.click("#mbody [data-mclose]");p.wait_for_timeout(300)
    p.click('#gk [data-gtab="konto"]');p.click("[data-delacc]");p.fill("#dPass","hemligt");p.evaluate("window.__ffail=true");p.click("#dYes");p.wait_for_timeout(500);ok("kunde inte tas bort" in p.inner_text("#dErr") and db(p)["glasskap"].get("u1"),"kontot raderas fast det delade ligger kvar");p.evaluate("window.__ffail=false");p.click("#mbody [data-mclose]");p.wait_for_timeout(300)
    radera();d=db(p);ok(d["listor"]["LISTAABCDE"]["meta"].get("borta") and not d["listor"]["LISTAABCDE"].get("kopt") and d["bord"]["BORDABCDEF"]["meta"].get("borta") and "title" not in d["bord"]["BORDABCDEF"]["meta"] and not d["rum"]["ABC234"].get("folk") and d["rum"]["ABC234"]["meta"]["hostName"]=="Någon" and not st(p)["favs"],"radera allt lämnar kvar det man delat: "+json.dumps({k:d[k] for k in ("listor","bord","rum")})[:400]);c.close()
    # 14. den som stänger inloggningen delar inget när hen loggar in senare
    c=ctx(b,{KEY:FULL});p=page(c,"brollop/");p.click("[data-lpub]");p.wait_for_timeout(300);p.click("#mbody .linkbtn[data-mclose]");p.wait_for_timeout(200);login(p);p.wait_for_timeout(900);ok(not db(p).get("listor") and not p.is_visible("#shGo"),"listan delas fast kunden ångrade sig");c.close()
    # 11. långa namn på mobil
    c=ctx(b,{KEY:{**FULL,"lists":[{"id":"onske","name":"Önskelista","type":"onske","items":[]},{"id":"w","name":"B"*40,"type":"brollop","items":[]}],"owned":[{"name":"M"*50,"shape":"rott","count":1}]}},mobile=True);p=page(c)
    bred=[]
    for t in ["oversikt","glas","sparat","kop"]:
        p.click(f'#gk [data-gtab="{t}"]');bred.append(p.evaluate("document.documentElement.scrollWidth"))
    p.goto(B+"brollop/");p.wait_for_timeout(500);bred.append(p.evaluate("document.documentElement.scrollWidth"))
    ok(max(bred)<=390,"långa namn gör inte mobilsidan bredare "+str(bred));c.close()
    b.close()
print("\nALLT OK" if not fel else f"\n{len(fel)} FEL: "+"; ".join(fel));sys.exit(bool(fel))
