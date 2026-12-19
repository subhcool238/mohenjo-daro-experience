"""Measure actual WebGL draws at the six stops, optionally time the entire guide."""
from pathlib import Path
import json
import os
import shutil
import time
from playwright.sync_api import sync_playwright

URL = os.getenv('VIEWER_URL', 'http://127.0.0.1:4173/')
ROOT = Path(__file__).resolve().parents[1]
TIMED = os.getenv('TIME_WALK') == '1'
PROBE = """
const stats=window.drawStats={frames:[], calls:0, triangles:0}
const proto=WebGL2RenderingContext.prototype
for(const name of ['drawElements','drawElementsInstanced','drawArrays','drawArraysInstanced']) {
  const draw=proto[name]
  proto[name]=function(...args){
    const count=args[name.startsWith('drawElements')?1:2]
    stats.calls++
    if(args[0]===this.TRIANGLES) stats.triangles+=count/3*(name.endsWith('Instanced')?args.at(-1):1)
    return draw.apply(this,args)
  }
}
function record(now){
  if(stats.calls) {
    const canvas=document.querySelector('#world')
    stats.frames.push({now,calls:stats.calls,triangles:stats.triangles,w:canvas.width,h:canvas.height})
    stats.calls=stats.triangles=0
  }
  requestAnimationFrame(record)
}
requestAnimationFrame(record)
"""

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport=dict(width=480,height=300), reduced_motion='no-preference' if TIMED else 'reduce')
    errors=[]
    page.on('pageerror',lambda err:errors.append(str(err)))
    page.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
    page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    page.add_init_script(PROBE)
    page.goto(URL)
    page.wait_for_selector('#world[data-ready=true]', timeout=60000)
    page.locator('#enter').press('Enter')
    page.wait_for_function('drawStats.frames.length>0')
    gpu=page.evaluate("""() => {
        const gl=document.querySelector('#world').getContext('webgl2')
        return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
    }""")
    print(gpu,flush=True)
    if TIMED:
        page.locator('#sound').click()
        page.wait_for_selector('#sound[aria-pressed=true]')
        page.evaluate("drawStats.frames=[]")
        start=time.monotonic()
        page.locator('#guide').click()
        page.wait_for_selector('#guide[aria-pressed=false]', timeout=360000)
        elapsed=time.monotonic()-start
        pose=page.locator('#world').get_attribute('data-pose')
        assert pose.startswith('-57.000,17.000,7.200,'),pose
        frames=page.evaluate('drawStats.frames')
        print('elapsed',elapsed,'frames',len(frames),'average FPS',len(frames)/elapsed,
              'max triangles',max(f['triangles'] for f in frames),'final pose',pose,flush=True)
        assert 22<elapsed<45
    else:
        for i,(name,_,_) in enumerate(json.loads((ROOT/'src/town.json').read_text())['stops']):
            if i:
                page.evaluate("drawStats.frames=[]")
                page.locator('#track button').nth(i).click()
                page.wait_for_function("drawStats.frames.length>0")
            print(name,page.evaluate('drawStats.frames.at(-1)'),flush=True)
        page.locator('#track button').first.click()
        page.wait_for_timeout(700)
        page.evaluate('drawStats.frames=[]')
        page.keyboard.down('w')
        page.wait_for_function('drawStats.frames.length>=14', timeout=60000)
        page.keyboard.up('w')
        frames=page.evaluate('drawStats.frames.slice(0,14)')
        print('Walking sample FPS',13000/(frames[-1]['now']-frames[0]['now']),flush=True)
    assert not errors,errors
    browser.close()
