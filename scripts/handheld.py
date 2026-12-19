"""Exercise the normal compressed path on a high-DPI touch viewport."""
import os
import shutil
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

URL = os.getenv('VIEWER_URL', 'http://127.0.0.1:4173/')
OUT = Path(__file__).resolve().parents[1]/'reports/revision'
OUT.mkdir(parents=True,exist_ok=True)

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'),
                                  args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport=dict(width=390,height=844),has_touch=True,
                            is_mobile=True,device_scale_factor=3,reduced_motion='reduce')
    errors = []
    page.on('pageerror',lambda error: errors.append(str(error)))
    page.on('console',lambda msg: errors.append(msg.text) if msg.type=='error' else None)
    page.on('response',lambda r: errors.append(r.url) if r.status>=400 else None)
    page.goto(URL)
    page.wait_for_selector('#world[data-ready=true]',timeout=60000)
    page.locator('#enter').press('Enter')
    page.evaluate('document.fonts.ready')
    geometry = """() => {
      const c = document.querySelector('#world')
      const rect = s => document.querySelector(s).getBoundingClientRect()
      return [c.width,c.height,rect('.identity').right <= rect('#sound').left,
              rect('nav').right <= innerWidth,rect('h1').right <= rect('#guide').left]
    }"""
    initial = page.evaluate(geometry)
    assert initial[0]*initial[1] < 822000 and all(initial[2:]),initial
    assert page.evaluate("performance.getEntriesByType('resource').some(r=>r.name.endsWith('town.pack'))")
    page.locator('#guide').tap()
    page.wait_for_function("Number(document.querySelector('#world').dataset.pose.split(',')[0]) < 132.9")
    moving = page.evaluate(geometry)
    page.locator('#guide').tap()
    page.wait_for_function("w=>document.querySelector('#world').width===w",arg=initial[0])
    assert all(moving[2:]) and moving[0]<=initial[0]
    print('3× touch. Rest, motion and restored',initial[:2],moving[:2],page.evaluate(geometry)[:2],flush=True)
    for w,h in [(320,658),(844,390),(390,844)]:
        page.set_viewport_size(dict(width=w,height=h))
        page.evaluate('new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))')
        assert all(page.evaluate(geometry)[2:]),(w,h,page.evaluate(geometry))
        page.locator('#objects').tap()
        page.locator('#prev').tap()
        expect(page.locator('#subject')).to_contain_text('Great Hall')
        assert page.evaluate("""() => {
          const panel = document.querySelector('#notes')
          const back = document.querySelector('#back').getBoundingClientRect()
          return panel.scrollWidth<=panel.clientWidth && back.right<=innerWidth &&
                 back.bottom<=innerHeight && panel.clientHeight>100
        }"""),(w,h)
        if w==844:
            page.screenshot(path=OUT/'landscape.jpg',quality=92,scale='css')
        page.locator('#back').tap()
        print(w,h,'walk and card layout passed',flush=True)
    assert not errors, errors
    browser.close()
