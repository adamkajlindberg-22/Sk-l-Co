# Swipea tillsammans med en låtsas-Firebase (tests/fake-firebase.js). Kräver: npm run dev i ett annat fönster.
from playwright.sync_api import sync_playwright
import os
FAKE=open(os.path.join(os.path.dirname(__file__),"fake-firebase.js")).read()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get("CHROME") or None)
    c=b.new_context(viewport={'width':1280,'height':860})
    c.add_init_script("localStorage.setItem('skal-consent','{\"stat\":false,\"ts\":1}');localStorage.setItem('skal-har-konto','1');window.__fuser={uid:'u1',displayName:'Test Testsson',email:'t@x.se',emailVerified:true,providerData:[{providerId:'google.com'}]};navigator.share=undefined")
    c.route("https://www.gstatic.com/**",lambda r:r.fulfill(status=200,content_type="application/javascript",body=FAKE))
    pg=c.new_page();errs=[];pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto("http://localhost:8765/#tillsammans");pg.wait_for_timeout(1000)
    pg.fill("#gName","Testgrupp");pg.click('[data-gtheme="middag"]');pg.click("#gNew .btn-ink");pg.wait_for_timeout(1000)
    code=pg.evaluate("location.hash")[5:];assert len(code)==6,code
    pg.evaluate(f"window.__fset('rum/{code}/folk/u2',{{name:'Gäst Två',ts:1,votes:{{bourgogne:1,vitvin:2}}}})")
    # Innan någon har svepat sägs inget om gemensam smak, och beskedet täcker inte svepknapparna på mobil
    t0=pg.inner_text("#profile");assert "Er gemensamma stil" not in t0,t0
    for k in ["yes","yes","no","no","no","no"]:pg.click(f'[data-sw="{k}"]');pg.wait_for_timeout(320)
    pg.wait_for_timeout(400)
    txt=pg.inner_text("#profile");assert "alla gillar" in txt.lower(),txt
    # Slutkortet är en ruta med text i båda lägena, och efter Skapa ligger korten överst på mobil
    f=pg.evaluate("(()=>{const d=document.querySelector('#deck'),c=getComputedStyle(d.querySelector('.g-done h3')).color,i=getComputedStyle(document.documentElement).getPropertyValue('--ink');return [d.classList.contains('g-fin'),c,i]})()");assert f[0],f
    m=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    m.add_init_script("localStorage.setItem('skal-har-konto','1');localStorage.setItem('skal-lang','en');window.__fuser={uid:'u1',displayName:'Test Testsson',email:'t@x.se',emailVerified:true,providerData:[]}")
    m.route("https://www.gstatic.com/**",lambda r:r.fulfill(status=200,content_type="application/javascript",body=FAKE))
    g=m.new_page();g.goto("http://localhost:8765/#tillsammans");g.wait_for_timeout(1000);g.fill("#gName","Middag");g.click("#gNew .btn-ink");g.wait_for_timeout(900)
    assert g.evaluate("scrollY")<40 and g.evaluate("document.querySelector('.scard[data-top=true]').getBoundingClientRect().top")<400,"korten ska synas direkt när gruppen är skapad"
    k=g.evaluate("(()=>{const t=document.querySelector('.toast.on');if(!t)return 1;const a=t.getBoundingClientRect(),b=document.querySelector('[data-sw=yes]').getBoundingClientRect();return a.bottom<=b.top||a.top>=b.bottom})()");assert k,"beskedet täcker svepknapparna"
    code2=g.evaluate("location.hash")[5:];g.evaluate(f"window.__fset('rum/{code2}/folk/u2',{{name:'Kim',ts:1,votes:{{bourgogne:1,vitvin:1}}}})")
    for k in range(4):g.click('[data-sw="yes"]');g.wait_for_timeout(330)
    t=g.inner_text("#profile");assert "You like" in t and "Ni gillar" not in t,t
    print("grupp ok",code,errs);assert not errs
    b.close()
