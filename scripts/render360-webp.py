"""Gör om renderade PNG-bilder (scripts/render360.py) till WebP för sajten.
Kör: python3 scripts/render360-webp.py bourgogne [--src media/360/bourgogne] [--w 880]
Bilderna hamnar i docs/assets/360/{id}/{nn}.webp. Lägg sedan till id och antal bilder i SPIN i src/js/03-product.js."""
import argparse, os, glob
from PIL import Image, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ap = argparse.ArgumentParser()
ap.add_argument("id")
ap.add_argument("--src", default="")
ap.add_argument("--w", type=int, default=880)
ap.add_argument("--q", type=int, default=80)
a = ap.parse_args()
src = a.src or os.path.join(ROOT, "media", "360", a.id)
out = os.path.join(ROOT, "docs", "assets", "360", a.id)
os.makedirs(out, exist_ok=True)
files = sorted(glob.glob(os.path.join(src, "[0-9][0-9].png")))
tot = 0
for f in files:
    im = Image.open(f).convert("RGB")
    h = round(a.w * im.height / im.width)
    im = im.resize((a.w, h), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=0.8, percent=40, threshold=2))
    dst = os.path.join(out, os.path.basename(f)[:-4] + ".webp")
    im.save(dst, "WEBP", quality=a.q, method=6)
    tot += os.path.getsize(dst)
print(f"{len(files)} bilder, {tot // 1024} kB totalt, i {os.path.relpath(out, ROOT)}")
