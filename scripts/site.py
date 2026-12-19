"""Pack the actual production output and test its archive under the Pages prefix."""
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
import shutil
import tempfile
import threading
import zipfile
from playwright.sync_api import sync_playwright, expect

root=Path(__file__).resolve().parents[1]
reports=root/'reports/phase-7'
reports.mkdir(parents=True,exist_ok=True)
archive=reports/'site.zip'
with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED) as package:
    for entry in sorted((root/'dist').rglob('*')):
        if entry.is_file():
            package.write(entry,entry.relative_to(root/'dist'))

with tempfile.TemporaryDirectory() as folder, sync_playwright() as pw:
    with zipfile.ZipFile(archive) as package:
        assert package.testzip() is None
        package.extractall(Path(folder)/'mohenjo-daro-experience')
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=folder))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    base=f'http://127.0.0.1:{server.server_port}/mohenjo-daro-experience/'
    local_blob='blob:'+base.split('/mohenjo-daro-experience/')[0]+'/'
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--enable-unsafe-swiftshader'])
    for touch in [False,True]:
        page=browser.new_page(viewport=dict(width=360,height=640) if touch else dict(width=920,height=580),
                              has_touch=touch,is_mobile=touch)
        page.set_default_timeout(90000)
        errors=[]
        page.on('response',lambda r:errors.append(r.url) if r.status>=400 or not r.url.startswith((base,local_blob)) else None)
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
        page.goto(base)
        page.wait_for_selector('#world[data-ready]')
        page.locator('#enter').press('Enter')
        page.locator('#objects').click()
        expect(page.locator('#subject')).to_have_text('Standard brick')
        page.locator('#back').click()
        page.locator('#help').click()
        page.locator('#info a[href*=reel]').click()
        page.wait_for_url(base+'reel.html')
        play=page.locator('button:enabled')
        play.wait_for()
        play.tap() if touch else play.click()
        expect(play).to_have_text('Pause')
        page.wait_for_timeout(1300)
        play.click()
        expect(play).to_have_text('Play with sound')
        page.screenshot(path=reports/('phone.jpg' if touch else 'player.jpg'),quality=93)
        page.locator('footer a').click()
        page.wait_for_url(base)
        page.wait_for_selector('#world[data-ready]')
        page.locator('#enter').press('Enter')
        page.locator('#help').click()
        page.locator('#info a[href*=brick]').click()
        page.wait_for_selector('canvas[data-model="MD_000_TestBrick"]')
        assert not errors,errors
        print('Archive smoke test passed',page.viewport_size,flush=True)
        page.close()
    browser.close()
    server.shutdown()
    server.server_close()
