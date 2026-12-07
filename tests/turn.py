"""Produktsidans bildyta: bara flikarna Foto och Form och storlek. Ingen flik 3D, och three.js hämtas aldrig."""
import os, re, json, shutil, subprocess, tempfile
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
B = "http://localhost:8765/"
gid = "bourgogne"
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
print("turn: ok (Foto och Form och storlek, ingen flik 3D)")
