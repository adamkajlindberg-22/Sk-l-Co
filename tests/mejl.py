# Bygger mejlen i shopify/mejl från scripts/mejl.mjs och kontrollerar att de följer textreglerna, har rätt Liquid-variabler och avregistrering, och att bilderna finns.
import os, re, subprocess, sys

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
M = os.path.join(R, "shopify", "mejl")
subprocess.run(["node", "scripts/mejl.mjs"], cwd=R, check=True, capture_output=True)
fel = []

shop = {
    "orderbekraftelse.liquid": ["{{ order_name }}", "subtotal_line_items", "{{ total_price | money }}", "{{ order_status_url }}", "?angra=", "14 dagars ångerrätt", "reklamera i tre år", "frånträder mitt avtal", "Returen kostar", "organisationsnummer", "www.arn.se"],
    "leveransbesked.liquid": ["fulfillment.fulfillment_line_items", "fulfillment.tracking_urls"],
    "order-avbruten.liquid": ["{{ order_name }}"],
    "aterbetalning.liquid": ["{{ amount | money }}", "refund_line_items"],
    "overgiven-kassa.liquid": ["{{ url }}", "line_items"],
    "konto-valkommen.liquid": ["glasskap/"],
}
news = ["valkommen-nyhetsbrev.html", "nytt-glas.html", "komplettera-serien.html", "bevakning-pris.html", "ett-glas-i-veckan.html"]

for f, need in shop.items():
    s = open(os.path.join(M, f), encoding="utf8").read()
    for n in need:
        if n not in s:
            fel.append(f"{f}: saknar {n}")
for f in os.listdir(M):
    if f.endswith((".liquid", ".html")) and re.search(r"\[\[\w+:", open(os.path.join(M, f), encoding="utf8").read()):
        fel.append(f"{f}: en växel ur butik.json blev kvar")
for f in news:
    s = open(os.path.join(M, f), encoding="utf8").read()
    if "{% unsubscribe_url %}" not in s:
        fel.append(f"{f}: saknar länk för att avsluta prenumerationen")
s = open(os.path.join(M, "bevakning-pris.html"), encoding="utf8").read()
if "Lägsta pris de 30 dagarna före sänkningen" not in s:
    fel.append("bevakning-pris.html: tidigare pris utan 30 dagar")

for f in sorted(os.listdir(M)) + ["forhandsvisning/" + x for x in sorted(os.listdir(os.path.join(M, "forhandsvisning")))]:
    p = os.path.join(M, f)
    if os.path.isdir(p):
        continue
    s = open(p, encoding="utf8").read()
    if re.search(r"[–—]", s):
        fel.append(f"{f}: tankstreck")
    for w in re.findall(r"\b(sömlös|seamless|unlock|leverage|empower)\b", s, re.I):
        fel.append(f"{f}: klyschord {w}")
    # Vinrött betyder köp: bara knappen till kassan
    if "background:#7c1e2c" in s and "overgiven-kassa" not in f:
        fel.append(f"{f}: vinröd knapp som inte är ett köp")
    if f.startswith("forhandsvisning/"):
        for src in re.findall(r'src="(\.\./[^"]+)"', s):
            if not os.path.exists(os.path.normpath(os.path.join(M, "forhandsvisning", src))):
                fel.append(f"{f}: bilden finns inte {src}")
    else:
        for src in re.findall(r'src="https://[^"]*/assets/([^"]+)"', s):
            if not os.path.exists(os.path.join(R, "docs", "assets", src)):
                fel.append(f"{f}: bilden finns inte docs/assets/{src}")

if fel:
    print("\n".join(fel))
    sys.exit(1)
print("mejl ok", len(shop) + len(news), "mallar")
