"""Gör bilder runt ett glas till WebP för fliken 3D (Runt glaset). Fungerar för båda källorna:
  1. Renderingar från scripts/render360.py (PNG i media/360/{id}/)
  2. Leverantörens egna 360-foton (JPG, PNG eller WebP i valfri mapp, i ordning runt glaset)

Kör:
  python3 scripts/render360-webp.py bourgogne
  python3 scripts/render360-webp.py nytt-glas --src ~/Hämtningar/leverantor-360/ --frames 36 [--reverse] [--start 0]

--frames  välj så många bilder jämnt fördelade runt varvet (24 till 72 går bra, 36 är lagom)
--reverse om glaset snurrar åt fel håll när man drar
--start   vilken bild som ska visas först (glasets framsida)
--w       bredd i pixlar (880 räcker för skarpa skärmar), höjden följer bilden

Bilderna hamnar i docs/assets/360/{id}/00.webp, 01.webp ... Bygget (npm run build) hittar mappen själv.
Är bilderna foton och inte renderingar: sätt foto360:true på glaset i P (01-core.js)."""
import argparse, os, re, glob
from PIL import Image, ImageFilter, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ap = argparse.ArgumentParser()
ap.add_argument("id")
ap.add_argument("--src", default="")
ap.add_argument("--frames", type=int, default=0)
ap.add_argument("--reverse", action="store_true")
ap.add_argument("--start", type=int, default=0)
ap.add_argument("--w", type=int, default=880)
ap.add_argument("--q", type=int, default=80)
a = ap.parse_args()
if not re.fullmatch(r"[a-z0-9-]{2,40}", a.id): raise SystemExit("id ska vara samma som i P, till exempel bourgogne")
src = os.path.expanduser(a.src) if a.src else os.path.join(ROOT, "media", "360", a.id)
num = lambda f: [int(t) if t.isdigit() else t.lower() for t in re.split(r"(\d+)", os.path.basename(f))]
files = sorted([f for f in glob.glob(os.path.join(src, "*")) if f.lower().endswith((".png", ".jpg", ".jpeg", ".webp"))], key=num)
if len(files) < 8: raise SystemExit(f"Hittade {len(files)} bilder i {src}, det behövs minst 8 runt glaset")
if a.reverse: files = files[:1] + files[1:][::-1]
files = files[a.start % len(files):] + files[:a.start % len(files)]
if a.frames and a.frames < len(files): files = [files[round(i * len(files) / a.frames) % len(files)] for i in range(a.frames)]
if len(files) > 100: raise SystemExit("Högst 100 bilder, använd --frames 36")

out = os.path.join(ROOT, "docs", "assets", "360", a.id)
os.makedirs(out, exist_ok=True)
for old in glob.glob(os.path.join(out, "*.webp")): os.remove(old)
tot, size = 0, None
for i, f in enumerate(files):
    im = ImageOps.exif_transpose(Image.open(f)).convert("RGB")
    if size is None: size = (a.w, round(a.w * im.height / im.width))
    im = ImageOps.fit(im, size, Image.LANCZOS) if im.size != size else im
    im = im.filter(ImageFilter.UnsharpMask(radius=0.8, percent=40, threshold=2))
    dst = os.path.join(out, f"{i:02d}.webp")
    im.save(dst, "WEBP", quality=a.q, method=6)
    tot += os.path.getsize(dst)
print(f"{len(files)} bilder ({size[0]}x{size[1]}), {tot // 1024} kB totalt, i {os.path.relpath(out, ROOT)}. Kör npm run build.")
