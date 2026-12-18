"""Verify the production walk in Chromium and capture the spatial review set."""
import io
import json
import os
import shutil
import time
from pathlib import Path

from PIL import Image, ImageStat, ImageChops
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'reports/phase-4'
OUT.mkdir(parents=True, exist_ok=True)
URL = os.getenv('VIEWER_URL', 'http://127.0.0.1:4173/')
WORLD = json.loads((ROOT / 'src/town.json').read_text())
VIEWS = ['lane', 'house', 'street', 'steps', 'bath', 'foundation']


def check(browser, mobile):
    width, height = (390, 844) if mobile else (1440, 900)
    page = browser.new_page(viewport=dict(width=width, height=height),
                            has_touch=mobile, is_mobile=mobile)
    errors = []
    received = set()
    page.on('response', lambda r: received.add(r.url.split('/')[-1]) if r.ok else None)
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.on('response', lambda r: errors.append(r.url) if r.status >= 400 else None)
    with page.expect_response('**/models/town.glb') as response:
        page.goto(URL)
    assert response.value.ok
    assert response.value.body() == (ROOT / 'public/models/town.glb').read_bytes()
    page.wait_for_selector('#world[data-ready=true]', timeout=60000)
    page.evaluate('document.fonts.ready')
    assert {'lower.png','upper.png','course-normal.jpg','rough-normal.jpg'} <= received
    canvas = page.locator('#world')
    guide = page.locator('#guide')
    atlas = page.locator('#atlas')

    def pose():
        return list(map(float, canvas.get_attribute('data-pose').split(',')))

    def check_stop(i):
        name, point, _ = WORLD['stops'][i]
        expect(page.locator('h1')).to_have_text(name)
        assert pose()[:2] == WORLD['route'][point]
        assert page.evaluate("""() => {
          const box = s => document.querySelector(s).getBoundingClientRect()
          return document.documentElement.scrollWidth <= innerWidth &&
            box('h1').right < box('#guide').left && box('.identity').right < box('nav').left
        }""")

    def capture(name):
        data = page.screenshot(path=OUT / (name + '.png'), animations='disabled')
        im = Image.open(io.BytesIO(data)).convert('RGB')
        center = im.crop((width//5, height//3, width*4//5, height*2//3))
        stats = ImageStat.Stat(center)
        assert stats.stddev[0] > 7, name
        if name.endswith('bath'):
            # Moving sky reflections and green-blue water contrast with brick.
            water = im.crop((int(.35*width),int(.5*height),int(.65*width),int(.70*height)))
            count = sum(b > r+5 and g > r+5 for r,g,b in water.get_flattened_data())
            assert count > water.width * water.height * .1, name
        else:
            assert stats.mean[0] > stats.mean[2] + 25, name

    check_stop(0)
    expect(page.locator('time')).to_have_text('3:35')
    capture('mobile' if mobile else 'lane')
    # Ray-pick the well rim in the actual loaded town at both aspect ratios.
    x, y = width*(.735 if mobile else .594), height*.52
    if mobile:
        page.touchscreen.tap(x,y)
    else:
        page.mouse.click(x,y)
    expect(canvas).to_have_attribute('data-subject','well')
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
        if not mobile or key in ('well', 'bath', 'pottery'):
            page.evaluate('new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))')
            page.screenshot(path=OUT / (('mobile-' if mobile else 'detail-') + key + '.jpg'),
                            quality=91, animations='disabled')
    page.locator('#next').click()
    expect(canvas).to_have_attribute('data-subject','brick')
    page.locator('#prev').click()
    expect(canvas).to_have_attribute('data-subject','foundation')
    page.keyboard.press('Escape')
    expect(page.locator('#study')).to_be_hidden()
    check_stop(0)
    if mobile:
        cdp = page.context.new_cdp_session(page)

        def drag(x, y, dx, dy):
            for event, points in [('touchStart', [dict(x=x, y=y)]),
                                  ('touchMove', [dict(x=x+dx, y=y+dy)])]:
                cdp.send('Input.dispatchTouchEvent', dict(type=event, touchPoints=points))

        stick = page.locator('#stick').bounding_box()
        drag(stick['x'] + stick['width']/2, stick['y'] + stick['height']/2, 0, -36)
        page.wait_for_function("parseFloat(document.querySelector('#world').dataset.pose)<137.7")
        cdp.send('Input.dispatchTouchEvent', dict(type='touchEnd', touchPoints=[]))
        drag(235, 350, 82, -33)
        cdp.send('Input.dispatchTouchEvent', dict(type='touchEnd', touchPoints=[]))
        page.wait_for_function("Number(document.querySelector('#world').dataset.pose.split(',')[3])>-1.3")
        page.locator('#map').tap()
        page.locator('#destinations button').nth(4).tap()
        check_stop(4)
        capture('mobile-bath')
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
        page.locator('#destinations button').nth(1).click()
        for i in range(1, 6):
            if i > 1:
                page.locator('#track button').nth(i).click()
            page.mouse.move(710, 450)
            check_stop(i)
            # Wait for the draw following the jump before capturing.
            page.evaluate('new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))')
            capture(VIEWS[i])
            if i == 4:
                check_water(page, width, height)
        expect(guide).to_contain_text('Walk again')
        page.keyboard.press('Space')
        page.wait_for_function("parseFloat(document.querySelector('#world').dataset.pose)>136")
        page.wait_for_function("parseFloat(document.querySelector('#world').dataset.pose)<137.5")
        page.keyboard.press('Space')
        expect(guide).to_have_attribute('aria-pressed', 'false')
        start = pose()
        page.keyboard.down('w')
        page.wait_for_function("x => parseFloat(document.querySelector('#world').dataset.pose)<x", arg=start[0]-.25)
        page.keyboard.up('w')
        page.mouse.down()
        page.mouse.move(845, 425, steps=3)
        page.mouse.up()
        page.wait_for_function("Number(document.querySelector('#world').dataset.pose.split(',')[3])>-1.3")
        assert pose()[4] > start[4]
        page.keyboard.press('h')
        expect(page.locator('#info')).to_be_visible()
        page.locator('#info a').click()
        page.wait_for_selector('canvas[data-model="MD_000_TestBrick"]')
        page.locator('.brand').click()
        page.wait_for_selector('#world[data-ready=true]', timeout=60000)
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
    start = time.monotonic()
    page.locator('#guide').click()
    page.wait_for_selector('#guide[aria-pressed=false]', timeout=360000)
    elapsed = time.monotonic() - start
    assert page.locator('#world').get_attribute('data-pose').startswith('-52.000,17.000,7.200,')
    print(f'Guided walk completed in {elapsed:.2f} s at 480 × 300')
    page.close()


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'),
                                 args=['--enable-unsafe-swiftshader'])
    check(browser, False)
    check(browser, True)
    if os.getenv('TIME_WALK') == '1':
        timed_walk(browser)
    browser.close()
