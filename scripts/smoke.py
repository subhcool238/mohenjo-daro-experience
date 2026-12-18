"""Run against Vite preview. Requires Playwright, Pillow and Chromium."""
import io
import os
import shutil
from pathlib import Path

from PIL import Image, ImageChops
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'reports'
URL = os.getenv('VIEWER_URL', 'http://127.0.0.1:4173/')
OUT.mkdir(exist_ok=True)


def check(browser, name, width, height):
    mobile = name == 'mobile'
    page = browser.new_page(viewport=dict(width=width, height=height),
                            has_touch=mobile, is_mobile=mobile)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.on('response', lambda r: errors.append(r.url) if r.status >= 400 else None)
    with page.expect_response('**/models/brick.glb') as response:
        page.goto(URL.rstrip("/") + "/brick.html")
    assert response.value.ok
    assert response.value.body() == (ROOT / 'public/models/brick.glb').read_bytes()
    try:
        page.wait_for_selector('canvas[data-model="MD_000_TestBrick"]', timeout=15000)
    finally:
        print(name, 'errors:', errors, flush=True)
    page.evaluate('document.fonts.ready')
    page.screenshot(path=OUT / f'{name}.png')
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    canvas = page.locator('canvas')

    def sample():
        image = Image.open(io.BytesIO(canvas.screenshot())).convert('RGB')
        w, h = image.size
        return image.crop((w//4, h//3, 3*w//4, 2*h//3))

    before = sample()
    r, g, b = before.getpixel((before.width//2, before.height//2))
    assert r > g + 25 and g > b, (r,g,b)
    if mobile:
        page.locator('#dimensions').tap()
    else:
        page.locator('#dimensions').click()
    assert page.locator('#measure text').all_text_contents() == ['28 cm', '14 cm', '7 cm']
    for label in page.locator('#measure rect').all():
        box = label.bounding_box()
        assert 0 <= box['x'] <= width-box['width'], box
    page.screenshot(path=OUT / f'{name}-dimensions.png')
    page.locator('#dimensions').click()
    page.mouse.move(width/2, height/2)
    page.mouse.down()
    page.mouse.move(width*0.7, height/2, steps=4)
    page.mouse.up()
    turned = sample()
    assert ImageChops.difference(before, turned).getbbox()
    page.locator('#in').click()
    assert ImageChops.difference(turned, sample()).getbbox()
    page.locator('#spin').click()
    assert page.locator('#spin').get_attribute('aria-pressed') == 'true'
    page.locator('#reset').click()
    assert page.locator('#spin').get_attribute('aria-pressed') == 'false'
    assert not ImageChops.difference(before, sample()).getbbox()
    page.locator('#notes').click()
    assert page.locator('dialog').is_visible()
    assert '4:2:1' in page.locator('#brick-evidence').inner_text()
    assert page.locator('#brick-sources a').count() == 2
    page.screenshot(path=OUT / f'{name}-notes.png')
    page.keyboard.press('Escape')
    assert not page.locator('dialog').is_visible()
    assert not errors, errors
    print(name, 'passed', flush=True)
    page.close()


with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=shutil.which('chromium'),
                                args=['--enable-unsafe-swiftshader'])
    check(browser, 'desktop', 1440, 900)
    check(browser, 'mobile', 390, 844)
    browser.close()
