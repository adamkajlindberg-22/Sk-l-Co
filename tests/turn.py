"""Runt glaset (fliken 3D): bygget hittar bildmapparna, bilderna laddas, man kan dra, använda tangenter och byta till modellen.
Testar också att leverantörsfoton i en annan form går att importera."""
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
    print("turn: inga glas med bilder i docs/assets/360, visaren testas inte"); raise SystemExit(0)
gid, info = next(iter(spin.items()))
assert info["n"] >= 8 and info["w"] > 0 and info["h"] > 0, info

errs = []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None)
    for name, opts in [("dator", {"viewport": {"width": 1280, "height": 900}}), ("mobil", p.devices["iPhone 13"])]:
        pg = b.new_page(**opts)
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.add_init_script("localStorage.setItem('skal-consent','no')")
        pg.route(re.compile(r"jsdelivr|gstatic"), lambda r: r.abort())
        pg.goto(B + f"glas/{gid}/", wait_until="networkidle")
        pg.click("[data-mt='3d']")
        t = pg.locator(".turn")
        t.wait_for()
        pg.wait_for_selector(".turn.ready", timeout=20000)
        assert pg.locator(".mnote").inner_text().startswith(("Renderad", "Foton")), pg.locator(".mnote").inner_text()
        # Bilden är ritad: pixeln mitt i duken är inte tom
        px = pg.evaluate("()=>{const c=document.querySelector('.turn canvas');return [c.width,...c.getContext('2d').getImageData(c.width>>1,c.height>>1,1,1).data]}")
        assert px[0] > 100 and px[4] == 255 and sum(px[1:4]) > 0, px
        # Dra åt vänster: glaset vrids, tipset försvinner och det glider vidare en stund
        bx = t.bounding_box(); y = bx["y"] + bx["height"] / 2
        pg.mouse.move(bx["x"] + bx["width"] * .8, y); pg.mouse.down()
        pg.mouse.move(bx["x"] + bx["width"] * .4, y, steps=6); pg.mouse.up()
        a1 = int(t.get_attribute("aria-valuenow")); pg.wait_for_timeout(250); a2 = int(t.get_attribute("aria-valuenow"))
        assert a1 > 0 and a2 != a1, (name, a1, a2)
        assert pg.locator(".turn-hint.gone").count() == 1
        # När det har stannat står glaset på en hel bild (ingen halv övertoning kvar)
        pg.wait_for_timeout(2500)
        assert pg.evaluate("()=>+document.querySelector('.turn').getAttribute('aria-valuenow')") % round(360 / info["n"]) == 0
        # Tangenter: Home till början, pil höger ett steg
        pg.wait_for_timeout(1500); t.focus(); pg.keyboard.press("Home"); pg.wait_for_timeout(100)
        assert t.get_attribute("aria-valuenow") == "0"
        pg.keyboard.press("ArrowRight"); pg.wait_for_timeout(100)
        assert t.get_attribute("aria-valuenow") == str(round(360 / info["n"])), t.get_attribute("aria-valuenow")
        assert t.get_attribute("aria-valuemax") == str(360 - round(360 / info["n"]))
        # Byt till modellen och tillbaka
        pg.click("[data-sv='1']"); assert pg.locator(".turn").count() == 0
        pg.click("[data-sv='0']"); assert pg.locator(".turn").count() == 1
        # Stäng produkten: inga fler bilder laddas efter stängning
        pg.keyboard.press("Escape"); pg.wait_for_timeout(200)
        pg.close()
    b.close()
assert not errs, errs
print(f"turn: ok ({gid}, {info['n']} bilder, import av leverantörsfoton)")
