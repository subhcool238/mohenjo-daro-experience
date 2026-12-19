"""Render the same procedural audio graph at deterministic camera positions."""
import base64
import os
import shutil
from pathlib import Path
from playwright.sync_api import sync_playwright

URL=os.getenv('VIEWER_URL','http://127.0.0.1:4190/mohenjo-daro-experience/')
out=Path(os.getenv('FRAMES','/workspace/scratch/film7'))
out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport=dict(width=180,height=320))
    page.goto(URL+'reel.html?record')
    page.wait_for_function('!!window.soundscape',timeout=60000)
    raw=page.evaluate("""async () => {
      let seed=138
      Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
      const rate=48000
      const ctx=new OfflineAudioContext(2,window.lengthSeconds*rate,rate)
      const mix=window.soundscape(ctx)
      mix.fade(true)
      let previous=window.pose(0)
      const steps=Array.from({length:window.lengthSeconds*20-1},(_,i)=>ctx.suspend((i+1)/20))
      const audio=ctx.startRendering()
      for(const step of steps) {
        await step
        const p=window.pose(ctx.currentTime)
        const walk=[1,3,5].includes(p.index)&&previous.index===p.index
        mix.update({...p,y:p.y-1.6},walk?Math.hypot(p.x-previous.x,p.z-previous.z):0)
        previous=p
        if(ctx.currentTime>window.lengthSeconds-.25) mix.fade(false)
        await ctx.resume()
      }
      const data=await audio
      const samples=new Float32Array(data.length*2)
      for(let k=0;k<2;k++) {
        const channel=data.getChannelData(k)
        for(let i=0;i<data.length;i++) samples[2*i+k]=channel[i]
      }
      return new Promise(done=>{
        const reader=new FileReader()
        reader.onload=()=>done(reader.result.split(',')[1])
        reader.readAsDataURL(new Blob([samples]))
      })
    }""")
    (out/'sound.f32').write_bytes(base64.b64decode(raw))
    browser.close()
