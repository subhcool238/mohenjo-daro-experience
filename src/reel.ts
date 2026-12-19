import {createView} from './render'
import {pose,length} from './camera'
import {soundscape} from './sound'

const output=document.querySelector('canvas')!
const pen=output.getContext('2d')!
const play=document.querySelector('button')!
const source=document.createElement('canvas')
source.style.cssText='position:fixed;left:-200vw;top:0'
document.body.append(source)
const recording=new URLSearchParams(location.search).has('record')

async function init(){
  const view=await createView(source)
  await Promise.all([document.fonts.load('480 48px Newsreader'),document.fonts.load('700 16px DM')])
  let time=0
  let handle=0,ctx:AudioContext|undefined,mix:ReturnType<typeof soundscape>|undefined
  function frame(seconds:number,paused=false) {
    time=seconds
    const p=pose(time)
    view.draw(p.x,p.y,p.z,p.yaw,p.pitch,true,1,time)
    const w=output.width,h=output.height
    pen.setTransform(w/540,0,0,h/960,0,0)
    const horizon=480+770*p.pitch
    const sky=pen.createLinearGradient(0,horizon-540,0,horizon)
    sky.addColorStop(0,'#6ca8d6')
    sky.addColorStop(.85,'#e5ded5')
    sky.addColorStop(1,'#ffebc8')
    pen.fillStyle=sky
    pen.fillRect(0,0,540,960)
    pen.drawImage(source,0,0,540,960)
    const shade=pen.createLinearGradient(0,565,0,960)
    shade.addColorStop(0,'#21140a00')
    shade.addColorStop(.75,'#21140abc')
    shade.addColorStop(1,'#21140a87')
    pen.fillStyle=shade
    pen.fillRect(0,565,540,395)
    pen.globalAlpha=paused?1:Math.min(1,p.t*9,(1-p.t)*9)
    pen.fillStyle='#ffd399'
    pen.fillRect(40,721,42,3)
    pen.font='700 16px DM'
    pen.letterSpacing='1.7px'
    pen.fillText(p.tag,40,759)
    pen.fillStyle='#fff7e8'
    pen.font='480 56px Newsreader'
    pen.letterSpacing='-1px'
    pen.fillText(p.title,38,829,465)
    pen.globalAlpha=1
    return p
  }
  function resize() {
    source.style.width=output.clientWidth+'px'
    source.style.height=output.clientHeight+'px'
    view.resize()
    output.width=source.width
    output.height=source.height
    frame(time,!recording&&!handle)
  }
  resize()
  window.onresize=resize
  if(recording) {
    document.querySelector('footer')!.hidden=true
    Object.assign(window,{capture:(time:number)=>{
      frame(time)
      return output.toDataURL('image/jpeg',.96).split(',')[1]
    },pose,lengthSeconds:length,soundscape})
    return
  }
  function stop(){
    cancelAnimationFrame(handle)
    handle=0
    frame(time,true)
    mix?.fade(false)
    play.textContent=time>=length?'Replay':'Play with sound'
  }
  play.disabled=false
  stop()
  play.onclick=()=>{
    if(handle) return stop()
    if(time>=length) time=0
    ctx??=new AudioContext()
    void ctx.resume()
    mix??=soundscape(ctx)
    mix.fade(true)
    const start=performance.now()-time*1000
    play.textContent='Pause'
    function animate(now:number) {
      const p=frame(Math.min(length,(now-start)/1000))
      mix?.update({...p,y:p.y-1.6},0)
      if(time>=length) stop()
      else handle=requestAnimationFrame(animate)
    }
    handle=requestAnimationFrame(animate)
  }
  document.onvisibilitychange=()=>{if(document.hidden) stop()}
}
init().catch(error=>{play.textContent='Unable to load film';console.error(error)})
