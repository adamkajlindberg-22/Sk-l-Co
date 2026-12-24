import asyncio
from playwright.async_api import async_playwright
import os
os.makedirs("tests/out",exist_ok=True)
O="tests/out/legal-"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=["--no-sandbox"])
        for name,vp in [("desk",{"width":1440,"height":900}),("mob",{"width":390,"height":844})]:
            ctx=await b.new_context(viewport=vp,is_mobile=(name=="mob"),has_touch=(name=="mob"));pg=await ctx.new_page();errs=[]
            pg.on("pageerror",lambda e: errs.append(str(e)))
            # Version 48: utan statistiktjänst frågar vi ingenting. Med ?samtycke går rutan att granska
            await pg.goto("http://localhost:8765/",wait_until="networkidle");await pg.wait_for_timeout(500)
            assert not await pg.is_visible("#consent"),"rutan ligger i vägen fast inget mäts"
            assert await pg.evaluate("[...document.querySelectorAll('[data-consent-open]')].every(b=>b.hidden)")
            await pg.goto("http://localhost:8765/?samtycke",wait_until="networkidle");await pg.wait_for_timeout(500)
            h=(await pg.locator("#consent").bounding_box())["height"]
            assert h<vp["height"]*.2,("samtyckesrutan är för hög",h)
            await pg.screenshot(path=O+name+"-consent.png")
            await pg.click("[data-consent='yes']")
            await pg.evaluate("location.hash='villkor'");await pg.wait_for_timeout(400);await pg.screenshot(path=O+name+"-villkor.png")
            await pg.click(".legal-toc [data-lj='l-anger']");await pg.wait_for_timeout(700);await pg.screenshot(path=O+name+"-anger-sec.png")
            await pg.evaluate("location.hash='p-bourgogne'");await pg.wait_for_timeout(500);await pg.click("#pAdd");await pg.wait_for_timeout(400)
            await pg.click("#checkout");await pg.wait_for_timeout(300)
            await pg.screenshot(path=O+name+"-checkout.png")
            await pg.fill("#coName","Test Person");await pg.fill("#coMail","test@example.com");await pg.click("#coForm .btn-primary");await pg.wait_for_timeout(300);await pg.keyboard.press("Escape")
            await pg.evaluate("location.hash='glasskap'");await pg.wait_for_timeout(400)
            if await pg.query_selector("#gk [data-guest]"):await pg.click("#gk [data-guest]");await pg.wait_for_timeout(200)
            await pg.click('#gk [data-gtab="kop"]');await pg.wait_for_timeout(200)
            await pg.click("#gk [data-anger]");await pg.wait_for_timeout(300)
            await pg.fill("#aName","Adam Test");await pg.click("[name=aForm][value=fil]");await pg.click("#angerForm .btn-primary");await pg.wait_for_timeout(200)
            await pg.screenshot(path=O+name+"-anger-confirm.png")
            await pg.click("#aYes");await pg.wait_for_timeout(200);await pg.screenshot(path=O+name+"-anger-kvitto.png")
            await pg.keyboard.press("Escape")
            # Version 35: tidigare pris, köpknapp, länktext och tillgänglighet
            await pg.evaluate("location.hash='p-svavar'");await pg.wait_for_timeout(500)
            wn=await pg.text_content(".pdp .was-note")
            assert wn and "30 dagarna" in wn and "349" in wn,wn
            await pg.keyboard.press("Escape");await pg.wait_for_timeout(200)
            await pg.evaluate("location.hash='p-bourgogne'");await pg.wait_for_timeout(500);await pg.click("#pAdd");await pg.wait_for_timeout(400)
            await pg.click("#checkout");await pg.wait_for_timeout(300)
            bt=await pg.text_content("#coForm .btn-primary")
            assert "Köp och betala" in bt,bt
            await pg.keyboard.press("Escape");await pg.wait_for_timeout(200)
            assert await pg.evaluate("[...document.querySelectorAll('a')].every(a=>a.textContent.trim()!=='Läs mer')")
            await pg.evaluate("location.hash='villkor'");await pg.wait_for_timeout(400)
            assert await pg.is_visible(".legal-toc [data-lj='l-tillg']")
            assert "axe" in await pg.text_content("#l-tillg")
            # Länken i orderbekräftelsen öppnar ångerfunktionen med ordernumret
            await pg.goto("http://localhost:8765/?angra=%231042",wait_until="networkidle");await pg.wait_for_timeout(900)
            assert await pg.is_visible("#angerForm"),"ångerformuläret öppnas inte"
            assert await pg.input_value("#aOrderTxt")=="#1042",await pg.input_value("#aOrderTxt")
            assert "angra" not in pg.url,pg.url
            await pg.keyboard.press("Escape")
            dl=await pg.evaluate("(window.dataLayer||[]).length")
            print(name,"dataLayer",dl,"errors",errs)
            assert not errs,errs
            await ctx.close()
        await b.close()
asyncio.run(main())
