"""npm run priser: pris, tidigare pris och lager från en låtsasbutik till en kopia av glasen. Ett fel hos Shopify får aldrig ändra något."""
import http.server, json, os, shutil, subprocess, sys, threading

K = "tests/out/priser"; shutil.rmtree(K, ignore_errors=True); os.makedirs(K)
bj = json.load(open("butik.json", encoding="utf8")); bj["shopify"].update(domain="prov.myshopify.com", token="publik"); json.dump(bj, open(K + "/butik.json", "w", encoding="utf8"))
P = json.loads(subprocess.check_output(["node", "-e", "import('./scripts/butik.mjs').then(m=>console.log(JSON.stringify(m.P)))"]))
fel, lage = [], {"svar": 200, "tom": False}


def ok(v, t):
    if not v: fel.append(t); print("FEL", t)


def nod(h, pris, avail=True, was=None, valuta="SEK"):
    return {"handle": h, "title": h.title(), "availableForSale": avail, "variants": {"nodes": [{"availableForSale": avail, "price": {"amount": str(pris), "currencyCode": valuta}, "compareAtPrice": {"amount": str(was)} if was else None}]}}


# Alla glas utom det sista, på två sidor: det första dyrare, det andra på rea, det tredje slut
N = [nod(p["id"], p["price"], was=p.get("was")) for p in P[3:-1]]
N1, N2 = [nod(P[0]["id"], P[0]["price"] + 50), nod(P[1]["id"], 449, was=549), nod(P[2]["id"], P[2]["price"], False), nod("gravyr", 159)] + N[:3], N[3:] + [nod("vas", 99)]


class H(http.server.BaseHTTPRequestHandler):
    def log_message(self, *a): pass

    def do_POST(self):
        q = json.loads(self.rfile.read(int(self.headers["Content-Length"]))); forsta = not q["variables"]["after"]
        ok(self.headers["X-Shopify-Storefront-Access-Token"] == "publik", "den publika token ska skickas med")
        d = {"data": {"products": {"pageInfo": {"hasNextPage": forsta and not lage["tom"], "endCursor": "x"}, "nodes": [] if lage["tom"] else N1 if forsta else N2}}}
        self.send_response(lage["svar"]); self.end_headers(); self.wfile.write(json.dumps(d).encode())


srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), H); threading.Thread(target=srv.serve_forever, daemon=True).start()


def kor(*a):
    e = {**os.environ, "BUTIK": os.path.abspath(K + "/butik.json"), "GLAS": os.path.abspath(K + "/glas.js"), "SHOP_BAS": f"http://127.0.0.1:{srv.server_port}", "NO_PROXY": "127.0.0.1"}
    r = subprocess.run(["node", "scripts/priser.mjs", *a], capture_output=True, text=True, env=e); return r.returncode, r.stdout + r.stderr


def las():
    return json.loads(subprocess.check_output(["node", "-e", "const f=require('fs').readFileSync(process.argv[1],'utf8');console.log(JSON.stringify(new Function(f+';return P')()))", K + "/glas.js"]))


# Båda sätten att skriva raderna: för hand (id:"x") och som npm run glas skriver dem
skrivet = "const P=[\n" + ",\n".join(" {" + ",".join(f"{k}:{json.dumps(v, ensure_ascii=False)}" for k, v in p.items()) + "}" for p in P) + "\n];\n"
for namn, text in (("för hand", open("src/glas.js", encoding="utf8").read()), ("npm run glas", skrivet)):
    def ny(): open(K + "/glas.js", "w", encoding="utf8").write(text)
    ny()
    for lage["svar"], lage["tom"] in ((503, False), (200, True)):
        c, t = kor(); ok(c == 1 and "Ingenting är ändrat" in t and open(K + "/glas.js", encoding="utf8").read() == text, f"{namn}: ett fel får inte ändra något: {t}")
    lage["tom"] = False
    c, t = kor("--prova"); ok(c == 0 and "SKILJER" in t and open(K + "/glas.js", encoding="utf8").read() == text, f"{namn}: --prova får inte skriva: {t}")
    c, t = kor(); Q = las(); a, b_, d, sist = Q[0], Q[1], Q[2], Q[-1]
    ok(c == 0 and a["price"] == P[0]["price"] + 50 and "avail" not in a, f"{namn}: nytt pris: {a['price']} {t}")
    ok(b_["price"] == 449 and b_["was"] == 549 and "30 dagarna" in t, f"{namn}: rea ska ge tidigare pris och en påminnelse")
    ok(d["avail"] is False and sist["avail"] is False and "finns inte i Shopify" in t, f"{namn}: slut och saknas ska inte gå att köpa")
    ok("Gravyr kostar 159 kr" in t and "Presentinslagning finns inte" in t and "Vas" in t, f"{namn}: tillval och okända produkter ska nämnas: {t}")
    utan = lambda L: [{k: v for k, v in p.items() if k not in ("price", "was", "avail")} for p in L]
    ok(utan(Q) == utan(P) and Q[3:-1] == P[3:-1], f"{namn}: inget annat får ändras")
    c, t = kor(); ok(c == 0 and "redan samma" in t, f"{namn}: andra gången ska inget skilja: {t}")
print("KLART" if not fel else f"{len(fel)} FEL"); sys.exit(bool(fel))
