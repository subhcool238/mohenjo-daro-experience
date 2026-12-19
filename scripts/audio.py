"""Exercise the Web Audio graph in isolation on a local Vite dev server."""
import os
import shutil
from playwright.sync_api import sync_playwright

URL = os.getenv('DEV_URL', 'http://127.0.0.1:5173/')

PROBE = """async sampleRate => {
  const {installSound}=await import('/src/sound.ts')
  // Keep the browser's own audio graph. Observe nodes as the module connects them.
  const points=[], buffers=[]
  let ctx
  window.AudioContext=class extends AudioContext {
    constructor(){super({sampleRate}); ctx=this}
  }
  window.PannerNode=class extends PannerNode {
    constructor(context,options){super(context,options); points.push(this)}
  }
  // Read post-fade signal including distance gain.
  const buses=new Map()
  const connect=AudioNode.prototype.connect
  AudioNode.prototype.connect=function(node,...args){
    if(this instanceof PannerNode) buses.set(this,node)
    return connect.call(this,node,...args)
  }
  const start=AudioBufferSourceNode.prototype.start
  AudioBufferSourceNode.prototype.start=function(...args) {
    buffers.push(this.buffer.duration)
    return start.apply(this,args)
  }
  const wait=ms=>new Promise(done=>setTimeout(done,ms))
  const button=document.querySelector('button')
  const update=installSound(button)
  await button.onclick()
  if(button.ariaPressed!=='true') throw Error('Sound did not start')
  const drain=points.find(p=>p.positionX.value===125)
  const splitter=new ChannelSplitterNode(ctx,{numberOfOutputs:2})
  const channels=[ctx.createAnalyser(),ctx.createAnalyser()]
  buses.get(drain).connect(splitter)
  channels.forEach((a,i)=>splitter.connect(a,i))
  const rms=a=>{
    const data=new Float32Array(a.fftSize)
    a.getFloatTimeDomainData(data)
    return Math.sqrt(data.reduce((s,v)=>s+v*v,0)/data.length)
  }
  const readings=[]
  for(const [x,y,z,yaw] of [[123,0,2.17,0],[123,0,2.17,Math.PI],[118,0,2.17,0],
                            [-32,4.8,0,0],[-32,6.6,5,0],[84,.08,-4,0]]) {
    update({x,y,z,yaw},.76)
    await wait(570)
    readings.push(channels.map(rms))
  }
  await button.onclick()
  await wait(400)
  const muted=ctx.state
  await button.onclick()
  const resumed=ctx.state
  await ctx.close()
  return {readings,buffers,muted,resumed}
}"""

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
    for rate in (44100, 48000):
        page = browser.new_page()
        page.route('**/audio-probe.html', lambda route: route.fulfill(
            content_type='text/html', body='<button><span>Sound</span></button>'))
        page.goto(URL.rstrip('/') + '/audio-probe.html')
        result = page.evaluate(PROBE, rate)
        right, left, far = result['readings'][:3]
        print(rate, 'drain channel RMS at 2 m, reversed, 7 m', right, left, far)
        assert right[1] > .001 and right[0] < .05 * right[1]
        assert left[0] > .001 and left[1] < .05 * left[0]
        assert max(far) < .01 * right[1]
        assert result['muted'] == 'suspended' and result['resumed'] == 'running'
        assert {.38, .55, .33, .31} <= {round(d, 2) for d in result['buffers']}
        page.close()
    browser.close()
