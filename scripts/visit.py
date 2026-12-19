"""Verify the production walk in Chromium and capture the spatial review set."""
import gzip
import io
import json
import os
import shutil
import time
from pathlib import Path

from PIL import Image, ImageStat, ImageChops
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'reports/revision'
OUT.mkdir(parents=True, exist_ok=True)
URL = os.getenv('VIEWER_URL', 'http://127.0.0.1:4173/')
WORLD = json.loads((ROOT / 'src/town.json').read_text())
VIEWS = ['lane','drain','house','crafts','bath','foundation']


def check(browser, mobile):
    width, height = (390, 844) if mobile else (1440, 900)
    page = browser.new_page(viewport=dict(width=width, height=height),
                            has_touch=mobile, is_mobile=mobile)
    # Tap the master bus with a passive analyser in this test page.
    page.add_init_script("""
      window.audioChecks = { starts: [], positions: [] }
      const connect = AudioNode.prototype.connect
      AudioNode.prototype.connect = function(node,...args) {
        if(node === this.context.destination) {
          const meter = this.context.createAnalyser()
          connect.call(this,meter)
          audioChecks.meter = meter
        }
        if(node instanceof PannerNode) audioChecks.positions.push(node.positionX.value)
        return connect.call(this,node,...args)
      }
      const start = AudioBufferSourceNode.prototype.start
      AudioBufferSourceNode.prototype.start = function(...args) {
        audioChecks.starts.push(this.buffer.duration)
        return start.apply(this,args)
      }
    """)
    errors = []
    received = set()
    page.on('response', lambda r: received.add(r.url.split('/')[-1]) if r.ok else None)
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.on('response', lambda r: errors.append(r.url) if r.status >= 400 else None)
    # The mobile suite also exercises the original GLB fallback.
    if mobile:
        page.add_init_script("Object.defineProperty(window, 'DecompressionStream', {value:undefined})")
    asset = 'town.glb' if mobile else 'town.pack'
    with page.expect_response('**/models/'+asset) as response:
        page.goto(URL)
    assert response.value.ok
    data = page.request.get(URL+'models/'+asset).body() if mobile else response.value.body()
    assert (data if mobile else gzip.decompress(data)) == (ROOT / 'public/models/town.glb').read_bytes()
    page.wait_for_selector('#world[data-ready=true]', timeout=60000)
    page.locator('#enter').press('Enter')
    page.evaluate('document.fonts.ready')
    assert {'lower.png','upper.png','course-normal.jpg','rough-normal.jpg',
            'course.jpg','soil.jpg','grain.jpg','fired.jpg'} <= received
    assert len(received & {'town.pack','town.glb'}) == 1
    files = page.evaluate('''[performance.getEntriesByType("navigation")[0],
                              ...performance.getEntriesByType("resource")]
                              .map(r=>[r.name, r.encodedBodySize])''')
    total = sum(n for url,n in files)
    assert len(data) < total < 30_000_000, files
    print(width,asset,'initial bytes on HTTP',total,flush=True)
    canvas = page.locator('#world')
    guide = page.locator('#guide')
    atlas = page.locator('#atlas')

    def pose():
        return list(map(float, canvas.get_attribute('data-pose').split(',')))

    def check_orbit():
        # More than a full turn in each direction without a pressed mouse button.
        for dx in (1,-1):
            delta = canvas.evaluate("""(w, dx) => {
              const before = Number(w.dataset.orbit)
              for(let i=0;i<15;i++) w.dispatchEvent(new PointerEvent('pointermove',{
                pointerType:'mouse',clientX:170,clientY:200,movementX:dx*w.clientWidth/10
              }))
              return Number(w.dataset.orbit)-before
            }""",dx)
            assert -delta*dx > 6.29

    def check_stop(i):
        name, point, _ = WORLD['stops'][i]
        expect(page.locator('h1')).to_have_text(name)
        assert page.locator('#track button').nth(i).get_attribute('aria-current')=='true'
        assert page.evaluate("""() => {
          const box = s => document.querySelector(s).getBoundingClientRect()
          return document.documentElement.scrollWidth <= innerWidth &&
            box('h1').right < box('#guide').left && box('.identity').right < box('nav').left
        }""")

    def capture(name):
        data = page.screenshot(path=OUT / (name + '.jpg'), quality=94, animations='disabled')
        im = Image.open(io.BytesIO(data)).convert('RGB')
        center = im.crop((width//5, height//3, width*4//5, height*2//3))
        stats = ImageStat.Stat(center)
        assert stats.stddev[0] > 7, name
        if name in ('bath','mobile-pool'):
            # Moving sky reflections and green-blue water contrast with brick.
            water = im.crop((int(.35*width),int(.5*height),int(.65*width),int(.70*height)))
            count = sum(b > r+5 and g > r+5 for r,g,b in water.get_flattened_data())
            assert count > water.width * water.height * .1, name
        else:
            assert stats.mean[0] > stats.mean[2] + 25, name

    check_stop(0)
    expect(page.locator('time')).to_have_text('0:24')
    capture('mobile' if mobile else 'lane')
    assert not page.evaluate("!!audioChecks.meter")
    button = page.locator('#sound')
    button.tap() if mobile else page.keyboard.press('v')
    expect(button).to_have_attribute('aria-pressed','true')
    page.wait_for_function("""() => {
      const a=audioChecks.meter, samples=new Float32Array(a.fftSize)
      a.getFloatTimeDomainData(samples)
      return samples.some(v=>Math.abs(v)>.001)
    }""")
    assert page.evaluate('audioChecks.positions.includes(-32)')
    page.locator('#closer').click()
    expect(canvas).to_have_attribute('data-subject','well')
    page.wait_for_function("audioChecks.starts.includes(1.75)")
    expect(page.locator('#guess')).to_contain_text('estimated')
    expect(page.locator('#known')).not_to_contain_text('700')
    page.locator('#back').click()
    check_stop(0)
    page.locator('#objects').click()
    for i, key in enumerate(WORLD['views']):
        if i:
            if mobile:
                page.locator('#next').tap()
            else:
                page.keyboard.press('ArrowRight')
        expect(canvas).to_have_attribute('data-subject',key)
        if not mobile:
            check_orbit()
        expect(page.locator('#notes h3')).to_have_text(['What we know','What we guess','Source'])
        assert page.locator('#known').inner_text() and page.locator('#guess').inner_text()
        assert page.locator('#primary a').get_attribute('href').startswith('https://')
        assert page.evaluate("""() => {
          const card = document.querySelector('#notes')
          const frame = document.querySelector('#world').getBoundingClientRect()
          const panel = card.getBoundingClientRect()
          return card.scrollWidth<=card.clientWidth && card.scrollTop===0 &&
            (frame.right<=panel.left+.5 || frame.bottom<=panel.top+.5)
        }"""),key
        if key=='brick':
            expect(page.locator('#guess')).to_contain_text('sounds')
            page.locator('#more').click()
            expect(page.locator('#additional a').first).to_be_visible()
            page.locator('#more').click()
            page.locator('#notes').evaluate('el=>el.scrollTop=0')
        if key=='pottery':
            page.wait_for_function("audioChecks.starts.includes(.75) && audioChecks.starts.includes(2)")
        if key=='cart':
            page.wait_for_function("audioChecks.starts.includes(2.3)")
        if key=='foundation':
            expect(page.locator('#counter')).to_contain_text('Architecture')
            expect(page.locator('#guess')).to_contain_text('Granary')
        if not mobile or key in ('well', 'bath', 'pottery','foundation'):
            page.evaluate('new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))')
            page.screenshot(path=OUT / (('mobile-' if mobile else 'detail-') + key + '.jpg'),
                            quality=91, animations='disabled')
    page.locator('#next').click()
    expect(canvas).to_have_attribute('data-subject','brick')
    page.locator('#prev').click()
    expect(canvas).to_have_attribute('data-subject','foundation')
    page.keyboard.press('Escape')
    expect(page.locator('#study')).to_be_hidden()
    assert page.locator('#world').evaluate('(canvas)=>canvas.width===innerWidth')
    check_stop(0)
    button.click()
    expect(button).to_have_attribute('aria-pressed','false')
    page.wait_for_function("audioChecks.meter.context.state==='suspended'")
    print(width,'Web Audio and 11 cards passed',flush=True)
    if mobile:
        cdp = page.context.new_cdp_session(page)

        def drag(x, y, dx, dy):
            for event, points in [('touchStart', [dict(x=x, y=y)]),
                                  ('touchMove', [dict(x=x+dx, y=y+dy)])]:
                cdp.send('Input.dispatchTouchEvent', dict(type=event, touchPoints=points))

        stick = page.locator('#stick').bounding_box()
        drag(stick['x'] + stick['width']/2, stick['y'] + stick['height']/2, 0, -36)
        page.wait_for_function("parseFloat(document.querySelector('#world').dataset.pose)<133.35")
        cdp.send('Input.dispatchTouchEvent', dict(type='touchEnd', touchPoints=[]))
        drag(235, 350, 82, -33)
        cdp.send('Input.dispatchTouchEvent', dict(type='touchEnd', touchPoints=[]))
        page.wait_for_function("Number(document.querySelector('#world').dataset.pose.split(',')[3])>-1.3")
        page.locator('#map').tap()
        page.locator('#destinations button').nth(4).tap()
        check_stop(4)
        capture('mobile-pool')
        check_water(page, width, height)
        guide.tap()
        expect(guide).to_have_attribute('aria-pressed', 'true')
        guide.tap()
        expect(guide).to_have_attribute('aria-pressed', 'false')
    else:
        page.keyboard.press('m')
        expect(atlas).to_be_visible()
        expect(page.locator('#destinations button')).to_have_count(6)
        atlas.screenshot(path=OUT / 'plan.png')
        page.locator('#aerial').click()
        expect(page.locator('#overlook')).to_be_visible()
        check_orbit()
        page.evaluate('new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))')
        page.screenshot(path=OUT / 'aerial.jpg',quality=93)
        page.locator('#land').click()
        check_stop(0)
        page.keyboard.press('m')
        page.locator('#destinations button').nth(1).click()
        for i in range(1, 6):
            if i > 1:
                page.locator('#track button').nth(i).click()
            page.keyboard.down("Shift")
            page.mouse.move(710, 450)
            page.keyboard.up("Shift")
            check_stop(i)
            # Wait for the draw following the jump before capturing.
            page.evaluate('new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))')
            capture(VIEWS[i])
            if i == 4:
                check_water(page, width, height)
            # Re-enter the walk over the landmark, then click again while locked.
            page.mouse.click(width/2,height/2)
            page.wait_for_function("document.pointerLockElement===document.querySelector('#world')")
            page.mouse.click(width/2,height/2)
            expect(page.locator('#study')).to_be_hidden()
            expect(page.locator('#overlook')).to_be_hidden()
            page.evaluate("document.exitPointerLock()")
            page.wait_for_function("!document.pointerLockElement")
        page.locator('#track button').first.click()
        check_stop(0)
        page.keyboard.press('Space')
        guide.focus()
        for key in ('Space','Enter'):
            page.keyboard.press(key)
            expect(guide).to_have_attribute('aria-pressed', 'false')
        guide.click()

        page.wait_for_function("parseFloat(document.querySelector('#world').dataset.pose)<133.15")
        page.keyboard.press('Space')
        expect(guide).to_have_attribute('aria-pressed', 'true')
        guide.click()
        expect(guide).to_have_attribute('aria-pressed', 'false')
        start = pose()
        page.keyboard.down('w')
        page.wait_for_function("x => parseFloat(document.querySelector('#world').dataset.pose)<x", arg=start[0]-.25)
        page.keyboard.up('w')
        page.keyboard.down('Shift')
        page.mouse.move(710,450)
        page.keyboard.up('Shift')
        page.mouse.down()
        page.mouse.move(845,425,steps=3)
        page.mouse.up()
        page.wait_for_function("Number(document.querySelector('#world').dataset.pose.split(',')[3])>-1.3")
        assert pose()[4] > start[4]
        page.keyboard.press('h')
        expect(page.locator('#info')).to_be_visible()
        page.locator('#info a[href*=brick]').click()
        page.wait_for_selector('canvas[data-model="MD_000_TestBrick"]')
        page.locator('.brand').click()
        page.wait_for_selector('#world[data-ready=true]', timeout=60000)
        page.locator('#enter').press('Enter')
        check_stop(0)
    assert not errors, errors
    print(width, height, 'walk passed, browser errors', errors, flush=True)
    page.close()


def check_water(page, width, height):
    # Compare the water region at a stationary viewpoint, away from controls.
    def pixels():
        data = page.screenshot(clip=dict(x=int(.29*width), y=int(.47*height),
                                         width=int(.42*width), height=int(.22*height)))
        return Image.open(io.BytesIO(data)).convert('RGB')

    still = pixels()
    page.wait_for_timeout(480)
    delta = ImageStat.Stat(ImageChops.difference(still, pixels()))
    assert max(delta.mean) > .08, delta.mean
    print('Water motion, mean absolute channel change',delta.mean,flush=True)
    page.emulate_media(reduced_motion='reduce')
    page.wait_for_timeout(300)
    a = pixels()
    page.wait_for_timeout(420)
    assert ImageChops.difference(a,pixels()).getbbox() is None
    page.emulate_media(reduced_motion='no-preference')


def timed_walk(browser):
    # Optional wall-clock run at low resolution for software WebGL.
    page = browser.new_page(viewport=dict(width=480, height=300))
    page.goto(URL)
    page.wait_for_selector('#world[data-ready=true]', timeout=60000)
    page.locator('#enter').press('Enter')
    start = time.monotonic()
    page.locator('#guide').click()
    page.wait_for_selector('#guide[aria-pressed=false]', timeout=360000)
    elapsed = time.monotonic() - start
    assert page.locator('#world').get_attribute('data-pose').startswith('-57.000,17.000,7.200,')
    print(f'Guided walk completed in {elapsed:.2f} s at 480 × 300')
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which('chromium'),
                                     args=['--enable-unsafe-swiftshader'])
        if not os.getenv('MOBILE_ONLY'): check(browser, False)
        if not os.getenv('DESKTOP_ONLY'): check(browser, True)
        if os.getenv('TIME_WALK') == '1':
            timed_walk(browser)
        browser.close()
