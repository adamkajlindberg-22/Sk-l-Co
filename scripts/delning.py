"""Delningsbilder per glas: docs/assets/dela/{id}.jpg, 1200x630.

Bilden visas när någon delar länken till ett glas (Messenger, WhatsApp, LinkedIn, Slack, iMessage).
Glasets foto till höger, namn, material och volym till vänster, loggan överst. Inget pris,
eftersom priset ändras och en delad bild ligger kvar länge.

Körs med: npm run dela (kräver Python 3 och Pillow). Kör om när ett glas läggs till eller byter bild.
pages.mjs använder bilden när den finns, annars glasets foto.
"""
import json, os, re, subprocess, sys
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = os.path.join(ROOT, "docs", "assets")
OUT = os.path.join(A, "dela")
W, H = 1200, 630
BG, INK, MUTE, GOLD = (20, 17, 16), (238, 229, 214), (168, 156, 140), (196, 154, 94)

core = open(os.path.join(ROOT, "src", "js", "01-core.js"), encoding="utf8").read()
i = core.index("const P=[")
lit = core[i + 8: core.index("\n];", i) + 2]
P = json.loads(subprocess.run(["node", "-e", f"process.stdout.write(JSON.stringify({lit}))"], capture_output=True, text=True, check=True).stdout)

F = os.path.join(ROOT, "brand", "typsnitt")
serif = lambda s: ImageFont.truetype(os.path.join(F, "fraunces-400.ttf"), s)
mono = ImageFont.truetype(os.path.join(F, "plexmono-400.ttf"), 20)
logo = Image.open(os.path.join(ROOT, "brand", "logo", "png", "skalco-liggande-mork.png")).convert("RGBA")
logo = logo.resize((300, round(300 * logo.height / logo.width)), Image.LANCZOS)


def wrap(draw, text, font, width):
    lines, cur = [], ""
    for w in text.split():
        t = (cur + " " + w).strip()
        if draw.textlength(t, font=font) <= width:
            cur = t
        else:
            if cur:
                lines.append(cur)
            cur = w
    return lines + [cur] if cur else lines


def make(p):
    src = os.path.join(A, f"p-{p['img']}-stor.webp")
    if not os.path.exists(src):
        print("saknar bild:", p["id"])
        return False
    im = Image.new("RGB", (W, H), BG)
    ph = Image.open(src).convert("RGB")
    pw = round(H * ph.width / ph.height)
    ph = ph.resize((pw, H), Image.LANCZOS)
    im.paste(ph, (W - pw, 0))
    # Mjuk övergång från fotot till bakgrunden
    fade = Image.new("L", (160, H))
    for x in range(160):
        ImageDraw.Draw(fade).line([(x, 0), (x, H)], fill=round(255 * (1 - x / 159)))
    im.paste(Image.new("RGB", (160, H), BG), (W - pw, 0), fade)
    d = ImageDraw.Draw(im)
    im.paste(logo, (64, 60), logo)
    left = W - pw - 64 - 40
    size = 64
    while True:
        f = serif(size)
        lines = wrap(d, p["name"], f, left)
        if len(lines) <= 3 or size <= 40:
            break
        size -= 4
    y = 250 - (len(lines) - 1) * size // 2
    for ln in lines[:3]:
        d.text((64, y), ln, font=f, fill=INK)
        y += round(size * 1.15)
    meta = " · ".join(x for x in [p.get("brand"), p["mat"], f"{p['vol']} cl".replace(".", ",")] if x).upper()
    d.text((64, y + 22), meta, font=mono, fill=GOLD)
    d.line([(64, H - 92), (64 + 60, H - 92)], fill=GOLD, width=2)
    d.text((64, H - 74), "Rätt glas för varje skål", font=serif(26), fill=MUTE)
    im.save(os.path.join(OUT, f"{p['id']}.jpg"), quality=84, optimize=True, progressive=True)
    return True


os.makedirs(OUT, exist_ok=True)
ids = set(sys.argv[1:])
n = sum(make(p) for p in P if not ids or p["id"] in ids)
# Bilder för glas som inte längre finns tas bort
for f in os.listdir(OUT):
    if f.endswith(".jpg") and f[:-4] not in {p["id"] for p in P}:
        os.remove(os.path.join(OUT, f))
print(f"{n} delningsbilder i docs/assets/dela")
