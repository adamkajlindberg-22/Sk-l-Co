"""Kundens väg till ett konto och tillbaka: rutan efter första hjärtat, fel vid fälten, inne i andra appar, nytt glasskåp, ångra, byta namn och lösenord."""
import json, os, sys
from playwright.sync_api import sync_playwright
B = os.environ.get("BASE", "http://localhost:8765/"); D = os.path.dirname(os.path.abspath(__file__)); FOTO = os.environ.get("FOTO")
FAKE = open(D + "/fake-konto.js", encoding="utf8").read()
FAKE = FAKE.replace("export async function sendEmailVerification(){}", "export async function sendEmailVerification(){(W.__mejl=W.__mejl||[]).push('bekrafta '+au.languageCode)}")
FAKE = FAKE.replace("export async function sendPasswordResetEmail(){}", "export async function sendPasswordResetEmail(a,m){(W.__mejl=W.__mejl||[]).push('losen '+au.languageCode+' '+m)}")
FAKE = FAKE.replace("export async function createUserWithEmailAndPassword(a,m){await wait();", "export async function createUserWithEmailAndPassword(a,m){await wait();if(m.startsWith('finns'))throw {code:'auth/email-already-in-use'};")
assert FAKE.count("__mejl") == 4 and "finns" in FAKE, "låtsas-Firebase har ändrats"
KEY = "skal-glasskap-v1"; fel = []
def ok(c, t):
    print(("ok   " if c else "FEL  ") + t)
    if not c: fel.append(t)
KARIN = {"uid": "karin", "displayName": "Karin", "email": "karin@x.se", "emailVerified": False, "providerData": [{"providerId": "password"}]}
TOM = {"ts": 5, "favs": [], "lists": [{"id": "onske", "name": "Önskelista", "type": "onske", "items": []}], "owned": [], "saved": [], "watches": [], "dates": [], "orders": []}
def ny(b, w=390, h=844, ls={}, lang="sv", ua=None):
    if "__fuser" in ls: ls = {"skal-har-konto": "1", **ls}  # inloggningen hämtas bara vid start för den som har loggat in förut
    kw = dict(viewport={"width": w, "height": h}, service_workers="block", reduced_motion="reduce", is_mobile=w < 700, has_touch=w < 700)
    if ua: kw["user_agent"] = ua
    c = b.new_context(**kw)
    s = {"skal-consent": "no", "skal-lang": lang, **ls}
    c.add_init_script("try{Object.defineProperty(navigator,'share',{value:undefined,configurable:true})}catch(e){}if(!localStorage.getItem('__s')){localStorage.setItem('__s','1');" +
        "".join(f"localStorage.setItem({json.dumps(k)},{json.dumps(v if isinstance(v, str) else json.dumps(v))});" for k, v in s.items()) + "}")
    c.route("https://www.gstatic.com/**", lambda r: r.fulfill(status=200, content_type="application/javascript", body=FAKE))
    c.set_default_timeout(6000); p = c.new_page(); p.errs = []; p.on("pageerror", lambda e: p.errs.append(str(e))); return c, p
nr = 0
def foto(p, namn, hel=False):
    global nr
    if FOTO: nr += 1; p.wait_for_timeout(350); p.screenshot(path=f"{FOTO}/{nr:02d}-{namn}.png", full_page=hel)
st = lambda p: json.loads(p.evaluate(f"localStorage.getItem('{KEY}')") or "{}")
txt = lambda p, s: p.locator(s).first.inner_text()

def radera(p):
    """Radera all min data tömmer också det som ligger utanför glasskåpet: gästnamn, påbörjad runda, resultat"""
    b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None)
    g = b.new_context(viewport={"width": 1366, "height": 800}, reduced_motion="reduce", service_workers="block").new_page(); U = "http://localhost:8765/"
    g.goto(U + "dukning/"); g.wait_for_timeout(600); g.fill("#koN", "Eva\nKim"); g.wait_for_timeout(200)
    g.evaluate("""()=>{localStorage.setItem('skal-gissa','4');localStorage.setItem('skal-lista-kop',JSON.stringify({id:'abcdefghij',name:'X',ids:['nora'],done:[],ts:Date.now()}));sessionStorage.setItem('skal-svep','{}');
      localStorage.setItem('skal-glasskap-v1',JSON.stringify({ts:1,favs:['nora'],lists:[{id:'onske',name:'Önskelista',items:[]},{id:'l5',name:'Handla',items:['nora']}],dates:[{name:'Mamma',date:'2027-03-02'}]}))}""")
    g.goto(U + "glasskap/"); g.wait_for_timeout(600)
    assert "Mamma" in g.get_attribute("[data-ddel]", "aria-label"), "knappen ska säga vilken dag den tar bort"
    g.click('.gkd-tabs [data-gtab="konto"]'); g.click("#gkWipe"); g.click("#wipeYes"); g.wait_for_timeout(400)
    kvar = g.evaluate("[Object.keys(localStorage),Object.keys(sessionStorage)].flat()")
    assert not {"skal-gissa", "skal-lista-kop", "skal-svep", "skal-kort"} & set(kvar), kvar
    g.goto(U + "dukning/"); g.wait_for_timeout(500); assert g.input_value("#koN") == "", "gästernas namn ska vara borta"
    b.close(); print("radera ok")


with sync_playwright() as pw:
    radera(pw)
    b = pw.chromium.launch(executable_path=os.environ.get("CHROME") or None)
    # 1. Första hjärtat på mobil
    c, p = ny(b); p.goto(B + "handla/"); p.wait_for_timeout(700)
    p.click("#products [data-fav] >> nth=0"); p.wait_for_selector("#loginForm"); p.wait_for_timeout(500)
    ok(p.get_attribute('[data-lm="up"]', "aria-pressed") == "true" and p.is_visible("#lName"), "den som är ny hamnar på Skapa konto")
    ok(not p.evaluate("document.querySelector('#toast').classList.contains('on')"), "beskedet täcker inte rutan")
    ok("Logga in så" not in txt(p, ".login"), "texten ber inte en ny besökare att logga in"); foto(p, "skapa")
    p.click("#loginForm .btn-ink"); p.wait_for_timeout(150)
    ok(p.is_visible("#lMailErr") and p.is_visible("#lPassErr") and p.evaluate("document.activeElement.id") == "lMail", "fel står vid varje fält"); foto(p, "fel")
    p.fill("#lMail", "karin"); p.fill("#lPass", "hemligt"); p.click("#loginForm .btn-ink"); p.wait_for_timeout(150)
    ok("inte rätt" in txt(p, "#lMailErr") and not p.locator("#lPassErr").count(), "en felskriven e-post sägs vid fältet")
    p.fill("#lMail", "finns@x.se"); p.click("#loginForm .btn-ink"); p.wait_for_timeout(300)
    ok("redan" in txt(p, "#lMailErr"), "e-post som redan har konto sägs vid fältet")
    p.click("#lShow"); ok(p.get_attribute("#lPass", "type") == "text" and txt(p, "#lShow") == "Dölj", "lösenordet går att visa"); p.click("#lShow")
    ok(p.get_attribute("#lPass", "type") == "password" and p.input_value("#lPass") == "hemligt", "och att dölja igen")
    p.fill("#lName", "Karin"); p.fill("#lMail", "karin@x.se"); p.click("#loginForm .btn-ink"); p.wait_for_timeout(700)
    ok(not p.locator("#modal.open").count() and p.evaluate("window.__mejl") == ["bekrafta sv"], "kontot skapas och mejlet går på svenska")
    # 2. Nytt glasskåp: tre steg
    p.goto(B + "glasskap/"); p.wait_for_timeout(800); t = txt(p, "#gk")
    ok("1 av 3 steg klara" in t and p.locator(".gk-steg li.ok").count() == 1 and "Vi känner dig inte" not in t, "nytt glasskåp visar tre steg, det första klart"); foto(p, "nytt", True)
    ok(p.locator(".gkd-stats button").count() == 3, "siffrorna går att trycka på")
    p.click('.gkd-stats [data-gkto="sparat"]'); p.wait_for_timeout(150)
    ok(p.get_attribute('.gkd-tabs [data-gtab="sparat"]', "aria-pressed") == "true", "Favoriter leder till Sparat"); foto(p, "sparat", True)
    fav = st(p)["favs"]
    # 3. Ångra det man tog bort
    p.click("#gk [data-fav]"); p.wait_for_timeout(250)
    ok(st(p)["favs"] == [] and p.is_visible("[data-undo]"), "en borttagen favorit går att ångra"); foto(p, "angra")
    p.click("[data-undo]"); p.wait_for_timeout(250)
    ok(st(p)["favs"] == fav and p.locator("#gk [data-fav]").count() == 1, "Ångra lägger tillbaka den")
    p.click('.gkd-tabs [data-gtab="kop"]'); ok(p.is_visible("#gkPanel a.gk-vidare"), "Inga köp än har en väg vidare")
    # 4. Kontot: namn, lösenord, länken igen
    p.click('.gkd-tabs [data-gtab="konto"]'); foto(p, "konto", True)
    p.click("[data-accname]"); p.fill("#nName", ""); p.click("#nForm .btn-ink"); p.wait_for_timeout(100)
    ok(p.is_visible("#nNameErr"), "tomt namn sägs vid fältet")
    p.fill("#nName", "Karin <b>Ek</b>"); p.click("#nForm .btn-ink"); p.wait_for_timeout(400)
    ok("Hej Karin." in txt(p, "#gk h1").replace("\u2060", "") and not p.locator("#gk .acct h2 b").count(), "namnet byts och visas som text")
    p.click('[data-accmail="pass"]'); p.wait_for_timeout(200)
    ok(p.evaluate("window.__mejl") == ["losen sv karin@x.se"], "Byt lösenord skickar en länk")
    p.click('.gkd-tabs [data-gtab="sparat"]'); p.click("#gk [data-fav]"); p.click('.gkd-tabs [data-gtab="konto"]'); p.click("[data-logout]"); p.wait_for_timeout(600)
    p.evaluate("document.querySelector('#toast').innerHTML+='<button data-undo></button>'")
    p.evaluate("document.querySelector('[data-undo]')?.click()"); p.wait_for_timeout(200); ok(st(p).get("favs") == [], "Ångra lägger inte tillbaka något efter utloggning")
    ok(not p.errs, "inga skriptfel " + str(p.errs)); c.close()
    # 5. Den som har loggat in här förut hamnar på Logga in. Mejlen följer språket
    c, p = ny(b, ls={"skal-har-konto": "1"}, lang="en"); p.goto(B + "handla/"); p.wait_for_timeout(900)
    p.click("#products [data-fav] >> nth=0"); p.wait_for_selector("#loginForm"); p.wait_for_timeout(300)
    ok(p.get_attribute('[data-lm="in"]', "aria-pressed") == "true", "den som har ett konto hamnar på Logga in"); foto(p, "en-in")
    p.fill("#lMail", "karin@x.se"); p.click("#lReset"); p.wait_for_timeout(300)
    ok(p.evaluate("window.__mejl") == ["losen en karin@x.se"], "mejlen går på engelska när sidan är på engelska")
    p.click('[data-lm="up"]'); p.wait_for_timeout(150); p.click("#loginForm .btn-ink"); p.wait_for_timeout(150); p.fill("#lName", "Karin"); p.fill("#lMail", "karin@x.se"); p.fill("#lPass", "hemligt"); p.click("#loginForm .btn-ink"); p.wait_for_timeout(600)
    p.goto(B + "glasskap/"); p.wait_for_timeout(1000)
    for f in ("oversikt", "glas", "sparat", "kop", "konto"):
        p.click(f'.gkd-tabs [data-gtab="{f}"]'); p.wait_for_timeout(200); foto(p, "en-" + f, True)
        if f == "sparat": p.click("#gk [data-fav]"); p.wait_for_timeout(200); ok("Undo" in txt(p, "#toast"), "ångra på engelska"); p.click("[data-undo]")
    p.click("[data-accname]"); p.wait_for_timeout(300); ok("What is your name" in txt(p, "#mbody"), "byta namn på engelska")
    miss = [x for x in p.evaluate("[...(window.__i18nMiss||[])]") if any(k in x.lower().replace("skål", "") for k in "åäö") or " " in x.replace("SKÅL & CO", "").replace("Apple Pay", "").strip(" ©0123456789")]; ok(not miss, "ingen svensk text kvar " + str(miss)[:600]); ok(not p.errs, "inga skriptfel " + str(p.errs)); c.close()
    # 6. Inne i Instagram går Google inte att använda
    c, p = ny(b, ua="Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 390.0.0.0")
    p.goto(B + "glasskap/"); p.wait_for_timeout(700); p.click('#gk [data-login="google"]'); p.wait_for_timeout(300)
    ok(not p.locator("#gLogin").count() and "Safari" in txt(p, ".login-app") and p.is_visible("#lMail"), "inne i en annan app visas e-post och varför"); foto(p, "app"); c.close()
    # 7. Ångra i listor, sparade val, bevakningar och datum
    S = {**TOM, "lists": [{"id": "onske", "name": "Önskelista", "type": "onske", "items": ["coupe", "perla"]}], "saved": [{"type": "guide", "title": "Glas till rött", "ts": 1, "data": {"ids": ["bourgogne"], "count": 4}}], "watches": [{"series": "Kupa"}], "dates": [{"name": "Mamma", "date": "1960-05-05", "occ": "fodelsedag", "who": "whisky", "budget": 500}, {"name": "Anna och Kim", "date": "2020-05-05", "occ": "brollop"}]}
    c, p = ny(b, 1280, 800, {KEY: S}); p.goto(B + "glasskap/"); p.wait_for_timeout(700)
    p.click('.gkd-tabs [data-gtab="sparat"]')
    for sel, key in (("[data-lrm]", "lists"), ("[data-sdel]", "saved"), ("[data-wdel]", "watches")):
        was = st(p)[key]; p.click("#gk " + sel); p.wait_for_timeout(150); mid = st(p)[key]; p.click("[data-undo]"); p.wait_for_timeout(150)
        ok(mid != was and st(p)[key] == was, "ångra " + key)
    p.click('.gkd-tabs [data-gtab="oversikt"]'); was = st(p)["dates"]; p.click("#gk [data-ddel]"); p.wait_for_timeout(150); p.click("[data-undo]"); p.wait_for_timeout(150)
    ok(st(p)["dates"] == was, "ångra dates"); foto(p, "dator", True)
    t = txt(p, "#gk"); ok("Mamma" in t and t.index("Mamma") < t.index("Anna och Kim") and t.count("Har passerat") == 1 and "1960" not in t, "en födelsedag räknas till nästa år, ett bröllop passerar")
    p.click("#gk [data-gpres] >> nth=0"); p.wait_for_timeout(400)
    ok(p.evaluate("location.pathname").endswith("/present/") and p.input_value("#gOcc") == "fodelsedag" and p.locator("#gRes .plink").count() > 0, "Hitta present öppnar guiden med det man sparade")
    ok(not p.errs, "inga skriptfel " + str(p.errs)); c.close()
    # 8. Kvittot för den som handlar utan konto
    c, p = ny(b); p.goto(B + "glas/bourgogne/"); p.wait_for_timeout(700); p.click("[data-pbuy]"); p.wait_for_timeout(500); p.click("#checkout"); p.wait_for_timeout(400)
    p.fill("#coName", "Karin Ek"); p.fill("#coMail", "karin@x.se"); p.click("#modal form .btn-primary"); p.wait_for_timeout(900)
    ok(p.is_visible(".rc-konto [data-login]"), "kvittot erbjuder ett konto"); foto(p, "kvitto")
    p.click(".rc-konto [data-login]"); p.wait_for_timeout(400); p.fill("#lMail", "karin@x.se"); p.fill("#lPass", "hemligt"); p.click("#loginForm .btn-ink"); p.wait_for_timeout(1500)
    moln = p.evaluate("localStorage.getItem('__fdb')") or ""
    ok(len(st(p)["orders"]) == 1 and "Karin" not in json.dumps(st(p)["orders"]) and "bourgogne" in moln, "köpet följer med in på kontot"); c.close()
    # 9. En vän utan konto får en länk för att rösta: bordet syns direkt, kontot behövs först för rösten
    c, p = ny(b, ls={"__fuser": {**KARIN, "emailVerified": True}}); p.add_init_script("Object.defineProperty(navigator,'clipboard',{value:{writeText:t=>{window.__clip=t;return Promise.resolve()}},configurable:true})")
    p.goto(B + "dukning/?tillfalle=nyar&stil=klassisk&gaster=4&glas=bubbel.perla_vatten.bolja"); p.wait_for_timeout(900); p.click("#tShare"); p.wait_for_timeout(600)
    lank = p.evaluate("window.__clip").split("\n")[-1]; moln = p.evaluate("localStorage.getItem('__fdb')"); c.close()
    ok("glas=" in lank and "#bord-" in lank and "karin" not in lank.lower(), "röstlänken bär med sig bordet och inget om den som delar")
    c, p = ny(b, ls={"__fdb": moln}); p.goto(lank); p.wait_for_timeout(1300)
    ok(not p.locator("#modal.open").count() and "här nedanför" in txt(p, "#bordVote"), "vännen ser bordet utan konto")
    ok("Champagneflöjt" in txt(p, "[data-view=dukning]"), "rätt glas står på bordet"); foto(p, "rosta")
    p.click("#bordVote .btn-ghost"); p.wait_for_timeout(300); p.fill("#lMail", "olle@x.se"); p.fill("#lPass", "hemligt"); p.click("#loginForm .btn-ink"); p.wait_for_timeout(1300)
    p.click('[data-bvv="1"]'); p.click("#bvForm .btn-ink"); p.wait_for_timeout(500)
    ok('"v":1' in (p.evaluate("localStorage.getItem('__fdb')") or ""), "och kan rösta direkt efteråt"); ok(not p.errs, "inga skriptfel " + str(p.errs)); c.close()
    # 10. Inloggningsrutan avbryter inte den som precis börjar på en bröllopslista. Dela frågar efter konto
    c, p = ny(b); p.goto(B + "brollop/"); p.wait_for_timeout(700); p.fill("#wedNames", "Anna och Kim"); p.click("#wedNew button"); p.wait_for_timeout(800)
    ok(not p.locator("#modal.open").count(), "ingen ruta mitt i en ny bröllopslista")
    p.click("[data-wedset='0']"); p.wait_for_timeout(500); ok(not p.locator("#modal.open").count(), "och inte när ett set läggs till")
    p.click("#wed [data-lpub]"); p.wait_for_timeout(500); ok(p.locator("#modal.open #lMail").count() == 1, "Dela med gästerna frågar efter konto"); ok(not p.errs, "inga skriptfel " + str(p.errs)); c.close()
    b.close()
print("FEL: " + str(fel) if fel else "Allt ok"); sys.exit(1 if fel else 0)
