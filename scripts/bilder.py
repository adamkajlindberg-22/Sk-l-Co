"""Produktbilder i sajtens storlekar från ett original.

    python3 scripts/bilder.py original.png p-bourgogne
    python3 scripts/bilder.py leverantor.jpg p-nyttglas --ruta 0.10,0.05,0.90,0.95
    python3 scripts/bilder.py leverantor.jpg p-nyttglas --auto

Skriver docs/assets/{namn}-640.webp (kort), -1200.webp (produktsidan) och -stor.webp
(bildvisningen, så stor originalet räcker, högst 1800 bred). Allt i 4:5.
--ruta är glasens plats i originalet (vänster, överkant, höger, nederkant, som andelar). Då beskärs
bilden så att glasen fyller lika mycket som på de andra korten: högst 78 procent av bredden och
74 procent av höjden, med foten 80 procent ner. Utan --ruta tas mitten av bilden.
--auto är för leverantörens bilder. Har bilden vit eller genomskinlig bakgrund letar skriptet upp glaset,
ställer det lika stort som de andra och lägger det mot en varm elfenbenston, så att butiken håller ihop.
Andra bilder beskärs från mitten. En extrabild (g-namn-2) görs i en storlek. --ut byter mapp (för testet).
"""
import os, sys
from PIL import Image, ImageChops, ImageFilter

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


def vit(im):
    """Vit bakgrund: nästan hela kanten är ljus och jämn."""
    g = im.convert("L")
    W, H = g.size
    k = [*g.crop((0, 0, W, 2)).getdata(), *g.crop((0, H - 2, W, H)).getdata(), *g.crop((0, 0, 2, H)).getdata(), *g.crop((W - 2, 0, W, H)).getdata()]
    return sum(v > 236 for v in k) / len(k) > .9


def studio(im):
    """Glaset på vit botten ställs mitt i en 4:5-bild och läggs mot en varm elfenbenston."""
    diff = ImageChops.difference(im, Image.new("RGB", im.size, "white")).convert("L").filter(ImageFilter.MedianFilter(3)).point(lambda v: 255 if v > 9 else 0)
    x0, y0, x1, y1 = diff.getbbox() or (0, 0, *im.size)
    h = max((y1 - y0) / .70, (x1 - x0) / .74 * 5 / 4)
    w = h * 4 / 5
    x, y = (x0 + x1) / 2 - w / 2, y1 - .82 * h
    ut = Image.new("RGB", (round(w), round(h)), "white")
    ut.paste(im, (round(-x), round(-y)))
    # Ljuset faller uppifrån, och bordet är en aning mörkare än väggen
    ton = Image.new("RGB", (1, 100))
    for i in range(100):
        t = i / 99
        c = [(236, 229, 217), (228, 219, 204), (216, 205, 187)]
        a, b, u = (c[0], c[1], t / .74) if t < .74 else (c[1], c[2], (t - .74) / .26)
        ton.putpixel((0, i), tuple(round(a[k] + (b[k] - a[k]) * u) for k in range(3)))
    return ImageChops.multiply(ut, ton.resize(ut.size, Image.BICUBIC))


def auto(im):
    if im.mode in ("RGBA", "LA", "P"):
        im = im.convert("RGBA")
        bg = Image.new("RGBA", im.size, "white")
        bg.alpha_composite(im)
        im = bg
    im = im.convert("RGB")
    return studio(im) if vit(im) else crop(im)


def export(im, name, out=A):
    im = im.convert("RGB")
    if name.startswith("g-"):
        im.resize((1200, 1500), Image.LANCZOS).save(os.path.join(out, name + ".webp"), quality=76, method=6)
        return
    for tag, w, q in (("640", 640, 68), ("1200", 1200, 72), ("stor", min(1800, im.width), 78)):
        s = im.resize((w, round(w * 5 / 4)), Image.LANCZOS)
        s.save(os.path.join(out, f"{name}-{tag}.webp"), quality=q, method=6)


if __name__ == "__main__":
    a = sys.argv[1:]
    box, ut, sjalv = None, A, "--auto" in a
    if sjalv:
        a.remove("--auto")
    if "--ut" in a:
        i = a.index("--ut")
        ut = a[i + 1]
        del a[i:i + 2]
    if "--ruta" in a:
        i = a.index("--ruta")
        box = [float(v) for v in a[i + 1].split(",")]
        del a[i:i + 2]
    if len(a) != 2 or not a[1].startswith(("p-", "d-", "g-")):
        sys.exit(__doc__)
    bild = Image.open(a[0])
    export(auto(bild) if sjalv else crop(bild, box), a[1], ut)
    print("klart:", a[1])
