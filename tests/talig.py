"""Trasig, elak och spärrad lagring: ingen sida får krascha, bli tom eller köra någon annans kod.
Slumpen har fasta frön, så ett fel går att göra om. python3 tests/talig.py [frö]"""
import json, os, random, sys, threading
from playwright.sync_api import sync_playwright
B = "http://localhost:8765/"
R = random.Random(int(sys.argv[1]) if len(sys.argv) > 1 else 67)
X='"><img src=x onerror="window.__xss=1"><script>window.__xss=1</script>\'`${window.__xss=1}'
SIDOR=["","handla/","glasskap/","glasskap/?","glasguiden/","upptack/","dukning/","set/","brollop/","present/","drinkar/","skal/","journal/","glas/nora/","om/"]
def skrap(d=0): return R.choice([None,0,-5,1e12,"","x"*400,X,True,False,[],{}, [None],[1,"a",{}],{"a":None},{"id":"nora"},{"id":X},[{"id":"nora"}],"nora",["nora","finnsinte"],float(3.7)] if d else [None,0,"x",[],{}, [None],{"id":None},[{"id":"nora"},None,7,"x"],["nora"],X,[[]],[{}], [{"id":"nora","name":X,"count":"9","shape":X,"items":X,"lines":X,"date":X,"ts":X,"data":X,"type":"dukning"}]])
FALT=["ts","favs","lists","owned","saved","watches","dates","reviews","orders","points","pointsLog","profile","recent","finder","read","rooms","bar"]
ELAK={"ts":1,"favs":["nora",X],"lists":[{"id":"onske","name":X,"type":"onske","items":["nora",X]},{"id":X,"name":X,"type":"brollop","date":X,"items":["coupe"],"pub":X}],"owned":[{"name":X,"shape":"rott","count":3},{"id":X,"name":X,"shape":X,"count":2},{"id":"nora","name":X,"shape":"cocktail","count":1}],"saved":[{"type":"guide","title":X,"data":{"ids":["nora"],"count":X},"ts":1},{"type":"dukning","title":X,"bord":X,"data":{"season":X,"style":X,"guests":X,"on":[X],"pick":{"vin":X}},"ts":1},{"type":X,"title":X,"data":X,"ts":1}],"watches":[{"series":X,"ts":1},{"series":X,"brand":True,"snap":{X:1}}],"dates":[{"name":X,"date":X,"occ":X,"who":X,"budget":X},{"name":X,"date":"2020-01-01","occ":"fodelsedag"}],"reviews":[{"id":"nora","stars":5,"text":X,"ts":1}],"orders":[{"id":X,"ts":1798000000000,"lines":[{"id":X,"q":1,"n":X,"kr":10,"grav":X},{"id":"nora","q":X,"n":X,"kr":X}],"total":X,"ship":X,"del":X}],"points":X,"pointsLog":[{"why":X,"n":1}],"profile":{"name":X,"summary":X,"tags":X,"w":X},"recent":["nora",X],"finder":{"drinks":[X],"styles":[X],"must":[X],"picks":[X],"count":X,"budget":X,"occs":[X]},"read":[X],"rooms":[{"code":X,"name":X,"theme":X}],"bar":[X]}
KORG=[{"key":X,"id":"nora","q":2,"grav":X,"wrap":X,"items":None},{"key":"y","id":X,"q":1}]
ANDRA=["skal-lang","skal-skin","skal-filter","skal-guide","skal-lista-kop","skal-konto","skal-gissa","skal-kort","skal-rum","skal-rum-sett","skal-samtycke","skal-sortera","skal-shop-kop","skal-har-konto","skal-anger","skal-hist","skal-splash"]
FEL = []; LAS = threading.Lock(); N = [0]
def fall():
    """Allt som ska provas: (beskrivning, skript som körs före sidan)"""
    ut = []
    spara = lambda S, K: "localStorage.setItem('skal-glasskap-v1',%s);localStorage.setItem('skal-cart',%s);sessionStorage.setItem('skal-gk-guest','1');" % (json.dumps(json.dumps(S)), json.dumps(json.dumps(K)))
    en = lambda k, v: "localStorage.setItem('%s',%s);sessionStorage.setItem('%s',%s);" % (k, json.dumps(v), k, json.dumps(v))
    for i in range(12):
        S = {k: skrap() for k in R.sample(FALT, R.randint(2, 8))}; K = R.choice([skrap(), [skrap(1), {"id": "nora", "q": skrap(1), "grav": skrap(1), "wrap": skrap(1), "items": skrap(1)}]])
        A = {k: skrap(1) for k in R.sample(ANDRA, 6)}
        ut.append(("trasig " + json.dumps([S, K, A], ensure_ascii=False)[:400], "if(!sessionStorage.getItem('f')){sessionStorage.setItem('f','1');" + spara(S, K) + "".join(en(k, v if isinstance(v, str) else json.dumps(v)) for k, v in A.items()) + "}"))
    for i in range(6):
        ut.append(("elak", "if(!sessionStorage.getItem('f')){sessionStorage.setItem('f','1');" + spara(ELAK, KORG) + "".join(en(k, R.choice([X, json.dumps(X), json.dumps({"id": X, "name": X, "ids": [X], "done": [X], "n": X, "m": X, "on": [X], "code": X})])) for k in ANDRA if k not in ("skal-lang", "skal-skin")) + "}"))
    k = "const k=()=>{throw new DOMException('nej','QuotaExceededError')};"
    ut += [("lagringen är avstängd", k + "Object.defineProperty(window,'localStorage',{get:k});Object.defineProperty(window,'sessionStorage',{get:k});"), ("lagringen är full", k + "Storage.prototype.setItem=k;"), ("allt i lagringen nekas", k + "Storage.prototype.setItem=k;Storage.prototype.getItem=k;Storage.prototype.removeItem=k;")]
    return ut
ALLA = fall(); random.Random(1).shuffle(ALLA)
def kor(del_):
    q = random.Random(del_)
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None)
        for beskr, js in ALLA[del_::3]:
            c = b.new_context(viewport={"width": q.choice([390, 1366]), "height": 800}, service_workers="block", reduced_motion="reduce")
            c.route("**/*", lambda r: r.abort() if not r.request.url.startswith("http://localhost") and r.request.url.startswith("http") or r.request.url.split("?")[0].endswith((".mp4", ".woff2", ".webp", ".jpg", ".png")) else r.continue_())
            c.add_init_script(js); g = c.new_page(); E = []; g.on("pageerror", lambda e: E.append(str(e)[:220])); g.set_default_timeout(5000)
            for u in ["glasskap/"] + q.sample([x for x in SIDOR if not x.startswith("glasskap")], 5):
                E.clear(); L = None
                try:
                    g.goto(B + u, wait_until="domcontentloaded"); g.wait_for_timeout(260)
                    for t in ("glas", "sparat", "kop", "konto") if u.startswith("glasskap") else ():
                        x = g.locator(f".gkd-tabs [data-gtab={t}]")
                        if x.count(): x.click(); g.wait_for_timeout(60)
                    if q.random() < .4: g.evaluate("document.querySelector('#cartBtn').click()"); g.wait_for_timeout(80)
                    L = g.evaluate("({text:document.body.innerText.length>200,kod:!!window.__xss,bild:document.querySelectorAll('img[src=x]').length,klar:document.documentElement.classList.contains('lux')})")
                except Exception as e: E.append(str(e)[:160])
                with LAS:
                    N[0] += 1
                    if E or not L or not L["text"] or L["kod"] or L["bild"] or not L["klar"]: FEL.append((u or "start", E[:2], L, beskr[:300]))
            c.close()
        b.close()
T = [threading.Thread(target=kor, args=(i,)) for i in range(3)]
[t.start() for t in T]; [t.join() for t in T]
for f in FEL[:12]: print("FEL ", *f)
print(f"{N[0]} sidor provade.", "KLART" if not FEL else f"{len(FEL)} FEL"); sys.exit(bool(FEL))
