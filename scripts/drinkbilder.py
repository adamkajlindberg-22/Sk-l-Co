"""Delningsbilder för Drinkboken: docs/assets/dela/drink-{id}.jpg i 1200x630, ritade av sajten själv.
Kräver att npm run dev körs och Playwright. Kör: npm run dela:drinkar, och sedan npm run build."""
import os, re
from playwright.sync_api import sync_playwright

ROT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
B = os.environ.get("BASE", "http://localhost:8765/")
UT = os.path.join(ROT, "docs/assets/dela")
IDS = re.findall(r'^\{id:"([a-z0-9-]+)"', open(f"{ROT}/src/js/043-drinkar.js", encoding="utf8").read(), re.M)
CSS = """#dela{position:fixed;inset:0;z-index:9999;display:grid;grid-template-columns:480px 1fr;align-items:center;background:radial-gradient(90% 120% at 22% 18%,#4a3722,#1c1613 60%,#141110);color:#eee5d6}
#dela .dr-scen{height:630px;border:0;background:none;padding:70px 0 80px}#dela .dr-scen::after{display:none}#dela .dr-scen .gf{height:min(calc(var(--h)*2px),100%)}#dela .dr-shaker{display:none}
#dela .t{padding-right:70px}#dela .m{font:500 22px var(--mono);letter-spacing:.2em;text-transform:uppercase;color:#c49a5e}#dela h2{font:400 84px/1.05 var(--serif);margin:18px 0 20px}#dela p{font-size:32px;line-height:1.35;color:#cfc4b2;margin:0}#dela .s{margin-top:44px;font:400 28px var(--serif);letter-spacing:.12em}"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None)
    pg = b.new_context(viewport={"width": 1200, "height": 630}, reduced_motion="reduce", service_workers="block").new_page()
    pg.goto(B + "drinkar/", wait_until="load")
    pg.add_style_tag(content=CSS)
    for d in IDS:
        pg.goto(B + f"drinkar/{d}/", wait_until="load")
        pg.wait_for_selector("#drNext")
        pg.add_style_tag(content=CSS)
        pg.evaluate("""()=>{const q=s=>document.querySelector(s),e=document.createElement('div');e.id='dela';
          e.innerHTML='<div></div><div class="t"><span class="m">Drinkboken</span><h2></h2><p></p><div class="s">SKÅL &amp; CO</div></div>';
          e.firstChild.replaceWith(q('.dr-scen').cloneNode(true));e.querySelector('h2').textContent=q('.dr-h h1').textContent;e.querySelector('p').textContent=q('.dr-h .lead').textContent;document.body.append(e)}""")
        pg.evaluate("document.fonts.ready")
        pg.wait_for_timeout(120)
        pg.screenshot(path=f"{UT}/drink-{d}.jpg", type="jpeg", quality=84)
    b.close()
print(len(IDS), "delningsbilder i docs/assets/dela")
