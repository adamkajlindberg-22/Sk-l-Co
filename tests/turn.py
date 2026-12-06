"""Bilder runt glaset: bygget hittar bildmapparna och leverantörsfoton i en annan form går att importera.
Produktsidan har ingen flik 3D längre: bara Foto och Form och storlek, och three.js hämtas aldrig."""
import os, re, json, shutil, subprocess, tempfile
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
B = "http://localhost:8765/"
js = open(os.path.join(ROOT, "docs/assets/site.js"), encoding="utf8").read()
spin = json.loads(re.search(r"const SPIN=(\{.*?\});", js).group(1))

# Import av leverantörsfoton: 48 kvadratiska JPG med vit bakgrund blir 24 WebP i följd
tmp = tempfile.mkdtemp()
try:
    for i in range(48):
        im = Image.new("RGB", (600, 600), "white"); ImageDraw.Draw(im).ellipse((200 + i, 100, 400 + i, 500), outline="black", width=8)
        im.save(os.path.join(tmp, f"IMG_{i + 1}.jpg"))
    subprocess.run(["python3", "scripts/render360-webp.py", "testglas", "--src", tmp, "--frames", "24"], cwd=ROOT, check=True, capture_output=True)
    out = os.path.join(ROOT, "docs/assets/360/testglas")
    files = sorted(os.listdir(out))
    assert files == [f"{i:02d}.webp" for i in range(24)], files
    assert Image.open(os.path.join(out, "00.webp")).size == (880, 880)
finally:
    shutil.rmtree(tmp); shutil.rmtree(os.path.join(ROOT, "docs/assets/360/testglas"), ignore_errors=True)

if not spin:
    print("turn: inga glas med bilder i docs/assets/360, import av leverantörsfoton ok")
gid, info = (next(iter(spin.items())) if spin else ("bourgogne", None))
assert not info or info["n"] >= 8 and info["w"] > 0 and info["h"] > 0, info

errs, three = [], []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None)
    for name, opts in [("dator", {"viewport": {"width": 1280, "height": 900}}), ("mobil", p.devices["iPhone 13"])]:
        pg = b.new_page(**opts)
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.on("request", lambda r: three.append(r.url) if "three" in r.url else None)
        pg.add_init_script("localStorage.setItem('skal-consent','no')")
        pg.route(re.compile(r"gstatic"), lambda r: r.abort())
        pg.goto(B + f"glas/{gid}/", wait_until="networkidle")
        tabs = pg.locator("[data-mt]").all_inner_texts()
        assert [t.strip().lower() for t in tabs] == ["foto", "form och storlek"], (name, tabs)
        assert pg.locator("[data-mt='3d']").count() == 0
        # Form och storlek fungerar som förut, med häll upp
        pg.click("[data-mt='form']")
        pg.wait_for_selector("#mstage svg")
        assert pg.locator("#mstage [data-pour]").count() >= 1
        pg.locator("#mstage [data-pour]").last.click()
        assert pg.locator("#mstage [data-pour]").last.get_attribute("aria-pressed") == "true"
        pg.click("[data-mt='foto']")
        pg.wait_for_selector("#mstage img")
        assert pg.locator("#mstage canvas, .turn").count() == 0
        pg.keyboard.press("Escape"); pg.wait_for_timeout(200)
        pg.close()
    b.close()
assert not errs, errs
assert not three, three
print(f"turn: ok (ingen flik 3D, import av leverantörsfoton, {len(spin)} glas med bilder för startsidan)")
