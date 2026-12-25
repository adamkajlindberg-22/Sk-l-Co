"""Produktbilder i sajtens storlekar från ett original.

    python3 scripts/bilder.py original.png p-bourgogne
    python3 scripts/bilder.py leverantor.jpg p-nyttglas --ruta 0.10,0.05,0.90,0.95

Skriver docs/assets/{namn}-640.webp (kort), -1200.webp (produktsidan) och -stor.webp
(bildvisningen, så stor originalet räcker, högst 1800 bred). Allt i 4:5.
--ruta är glasens plats i originalet (vänster, överkant, höger, nederkant, som andelar). Då beskärs
bilden så att glasen fyller lika mycket som på de andra korten: högst 78 procent av bredden och
74 procent av höjden, med foten 80 procent ner. Utan --ruta tas mitten av bilden.
"""
import os, sys
from PIL import Image

A = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "docs", "assets")


def crop(im, box=None):
    W, H = im.size
    w, h = (W, W * 5 / 4) if W * 5 / 4 <= H else (H * 4 / 5, H)  # största 4:5 som ryms
    if not box:
        x, y = (W - w) / 2, (H - h) / 2
    else:
        x0, y0, x1, y1 = box[0] * W, box[1] * H, box[2] * W, box[3] * H
        c = min(1, max(.7, (x1 - x0) / (.78 * w), (y1 - y0) / (.74 * h)))  # beskär aldrig bort mer än 30 procent
        w, h = w * c, h * c
        x = min(W - w, max(0, (x0 + x1 - w) / 2))
        y = min(H - h, max(0, y1 - .80 * h))
    return im.crop((round(x), round(y), round(x + w), round(y + h)))


def export(im, name, out=A):
    im = im.convert("RGB")
    for tag, w, q in (("640", 640, 68), ("1200", 1200, 72), ("stor", min(1800, im.width), 78)):
        s = im.resize((w, round(w * 5 / 4)), Image.LANCZOS)
        s.save(os.path.join(out, f"{name}-{tag}.webp"), quality=q, method=6)


if __name__ == "__main__":
    a = sys.argv[1:]
    box = None
    if "--ruta" in a:
        i = a.index("--ruta")
        box = [float(v) for v in a[i + 1].split(",")]
        del a[i:i + 2]
    if len(a) != 2 or not a[1].startswith(("p-", "d-")):
        sys.exit(__doc__)
    export(crop(Image.open(a[0]), box), a[1])
    print("klart:", a[1])
