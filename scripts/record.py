"""Capture the production WebGL route at fixed time steps on a local server."""
import base64
import os
import shutil
from pathlib import Path
from playwright.sync_api import sync_playwright

URL=os.getenv('VIEWER_URL','http://127.0.0.1:4190/mohenjo-daro-experience/')
out=Path(os.getenv('FRAMES','/workspace/scratch/film7'))
out.mkdir(parents=True,exist_ok=True)
fps=24
width=int(os.getenv('WIDTH','540'))
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport=dict(width=width,height=width*16//9))
    page.on('pageerror',lambda e:print(e,flush=True))
    page.on('console',lambda m:print(m.text[:300],flush=True) if m.type=='error' else None)
    page.goto(URL+'reel.html?record')
    page.wait_for_function('!!window.capture',timeout=60000)
    n=page.evaluate('window.lengthSeconds')*fps
    # Review each shot before filling in the remaining frames.
    keys=list(range(36,n,72))
    for i in keys+list(range(n)):
        if os.getenv('SHOTS') and str(i//72) not in os.environ['SHOTS'].split(','): continue
        path=out/f'{i:04}.jpg'
        if path.exists(): continue
        jpeg=page.evaluate('t=>window.capture(t)',i/fps)
        path.write_bytes(base64.b64decode(jpeg))
        if i in keys or i%24==0: print(i,flush=True)
    browser.close()
