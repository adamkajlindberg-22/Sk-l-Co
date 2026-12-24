import asyncio
from playwright.async_api import async_playwright
import os
os.makedirs("tests/out",exist_ok=True)
OUT="tests/out/flows-"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=["--no-sandbox"])
        for name,vp in [("desk",{"width":1440,"height":900}),("mob",{"width":390,"height":844})]:
            ctx=await b.new_context(viewport=vp,is_mobile=(name=="mob"),has_touch=(name=="mob"))
            await ctx.add_init_script("try{localStorage.setItem('skal-consent','no')}catch(e){}");pg=await ctx.new_page();errs=[]
            pg.on("console",lambda m: errs.append(m.text) if m.type=="error" else None)
            pg.on("pageerror",lambda e: errs.append("PAGEERR "+str(e)))
            await pg.goto("http://localhost:8765/",wait_until="networkidle");await pg.wait_for_timeout(600)
            if name=="desk":
                await pg.click("#megaBtn");await pg.wait_for_timeout(400);await pg.screenshot(path=OUT+name+"-mega.png")
                await pg.click("#mega a[data-go='dryck:vin']");await pg.wait_for_timeout(500)
            else:
                await pg.evaluate("location.hash='handla'");await pg.wait_for_timeout(400)
                await pg.evaluate("document.querySelector('[data-go]') && 0")
            await pg.screenshot(path=OUT+name+"-shop.png")
            if name=="mob": await pg.click("#fToggle")
            await pg.click("#facets details:has([data-fv='kristall']) summary");await pg.click("[data-fk='egenskap'][data-fv='kristall']");await pg.wait_for_timeout(300)
            await pg.screenshot(path=OUT+name+"-shop2.png")
            await pg.select_option("#sort","high")
            await pg.evaluate("location.hash='varumarken'");await pg.wait_for_timeout(400)
            await pg.screenshot(path=OUT+name+"-brands.png")
            await pg.click("[data-letter='R']");await pg.wait_for_timeout(600)
            await pg.click("[data-bwatch='Riedel']")
            await pg.evaluate("location.hash='hem'");await pg.wait_for_timeout(400)
            await pg.evaluate("window.scrollTo(0,document.querySelector('#hemHitta').getBoundingClientRect().top+scrollY-120)");await pg.wait_for_timeout(700)
            await pg.screenshot(path=OUT+name+"-hemhitta.png")
            await pg.evaluate("window.scrollTo(0,document.querySelector('#cats').getBoundingClientRect().top+scrollY-120)");await pg.wait_for_timeout(700)
            await pg.screenshot(path=OUT+name+"-cats.png")
            await pg.evaluate("document.querySelector('#searchBtn').click()");await pg.wait_for_timeout(300);await pg.screenshot(path=OUT+name+"-search0.png")
            await pg.fill("#sIn","champange");await pg.wait_for_timeout(300);await pg.screenshot(path=OUT+name+"-search-typo.png")
            await pg.keyboard.press("Escape");await pg.wait_for_timeout(250) # rutan städas ur historiken efter 80 ms
            await pg.evaluate("location.hash='p-perla'");await pg.wait_for_timeout(600)
            await pg.click("#qPlus");await pg.click("#pAdd");await pg.wait_for_timeout(400)
            # Köpet öppnar varukorgen ovanpå produkten. Escape stänger den och produkten ligger kvar
            assert await pg.evaluate("document.querySelector('#drawer').classList.contains('open')"),"varukorgen ska öppnas efter köp"
            await pg.keyboard.press("Escape");await pg.wait_for_timeout(400)
            assert await pg.evaluate("document.querySelector('#modal').classList.contains('open')&&!document.querySelector('#drawer').classList.contains('open')"),"Escape ska bara stänga varukorgen"
            await pg.evaluate("document.querySelector('.modal .box').scrollTop=900");await pg.wait_for_timeout(300)
            await pg.screenshot(path=OUT+name+"-pdp-mid.png")
            await pg.evaluate("document.querySelector('.modal .box').scrollTop=99999");await pg.wait_for_timeout(300)
            await pg.screenshot(path=OUT+name+"-pdp-end.png")
            await pg.click(".pdp-more > summary");await pg.wait_for_timeout(300)
            await pg.click("#pTable");await pg.wait_for_timeout(600)
            await pg.click("[data-tt='marmor']");await pg.wait_for_timeout(300)
            await pg.screenshot(path=OUT+name+"-dukning.png")
            await pg.evaluate("location.hash='glasguiden'");await pg.wait_for_timeout(300)
            for a in ["champagne","whisky","#fNext","fest","#fNext","klassisk","#fNext","klart","#fNext","9999","6"]:
                await pg.click(a if a.startswith("#") else f"[data-fa='{a}']");await pg.wait_for_timeout(150)
            await pg.click("[data-fswap]");await pg.click("[data-fquick='disk']");await pg.wait_for_timeout(200)
            await pg.screenshot(path=OUT+name+"-guide.png")
            # Glasväggen och Barstudion är flyttade: de gamla adresserna leder till Handla och Färdiga set
            await pg.evaluate("location.hash='glasvaggen'");await pg.wait_for_timeout(400)
            assert await pg.evaluate("location.pathname.includes('/handla/')&&!document.querySelector('[data-view=handla]').hidden"), "#glasvaggen ska leda till Handla, gav "+await pg.evaluate("location.pathname")
            await pg.evaluate("location.hash='barstudion'");await pg.wait_for_timeout(400)
            assert await pg.evaluate("location.pathname.endsWith('/set/')&&!!document.querySelector('#setList [data-set=hemmabaren]')"), "#barstudion ska leda till Färdiga set"
            await pg.screenshot(path=OUT+name+"-set.png")
            await pg.evaluate("document.querySelector('#skinBtn').click()");await pg.evaluate("location.hash='handla'");await pg.wait_for_timeout(500)
            await pg.screenshot(path=OUT+name+"-light-shop.png")
            await pg.evaluate("document.querySelector('#skinBtn').click()")
            print(name,[e for e in errs if "TUNNEL" not in e and "favicon" not in e][:10])
            await ctx.close()
        await b.close()
asyncio.run(main())
