import world from './town.json' with { type: 'json' }
import {installSound} from './sound'
import {movingQuality} from './quality'
import {exhibit} from './exhibit'
import {createView} from './render'
import {plan} from './plan'
import {eyeHeight, legs, move, nearest, place, position, speed, stops, total} from './walk'

const el=(id:string)=>document.getElementById(id)!
const canvas=el('world') as HTMLCanvasElement
const guide=el('guide') as HTMLButtonElement
const atlas=el('atlas') as HTMLDialogElement
const info=el('info') as HTMLDialogElement
const speaker=el('sound') as HTMLButtonElement
const listen=installSound(speaker)
const heading=document.querySelector('h1')!
const time=document.querySelector('time')!
const toRadians=(d:number)=>d*Math.PI/180
const clamp=(a:number,min:number,max:number)=>Math.max(min,Math.min(a,max))
const wrap=(angle:number)=>Math.atan2(Math.sin(angle),Math.cos(angle))
const format=(seconds:number)=>Math.floor(seconds/60)+':'+String(Math.floor(seconds%60)).padStart(2,'0')
const lengths=[0]
for (const l of legs) lengths.push(lengths.at(-1)!+l.length)
let p=position(), yaw=-Math.PI/2, pitch=-.085, height=p.y
let index=0, fraction=0, guided=false, dirty=true, ready=false
let stickX=0,stickY=0,lookId=-1,stickId=-1
const keys=new Set<string>()
const subjects=Object.keys(world.views) as (keyof typeof world.views)[]
let resize=()=>{}
let aerial=false
let study=-1, angle=0, tilt=0
let pick:((x:number,y:number)=>string|undefined)|undefined
function inspect(i:number) {
  stop()
  clearInput()
  study=(i+subjects.length)%subjects.length
  angle=tilt=0
  const id=subjects[study]
  canvas.dataset.subject=id
  hideWalk()
  exhibit(id,study)
  document.body.classList.add('reading')
  el('study').hidden=false
  resize()
  el('notes').focus({preventScroll:true})
}
function hideWalk() {
  document.querySelector('main')!.hidden=true
  document.querySelector('nav')!.hidden=true
  canvas.focus()
}
function leave() {
  study=-1
  aerial=false
  document.body.classList.remove('reading')
  el('overlook').hidden=true
  resize()
  delete canvas.dataset.subject
  el('study').hidden=true
  document.querySelector('main')!.hidden=false
  document.querySelector('nav')!.hidden=false
  clearInput()
  dirty=true
  canvas.focus()
}
el('aerial').onclick=()=>{
  atlas.close()
  hideWalk()
  angle=tilt=0
  aerial=true
  dirty=true
  el('overlook').hidden=false
}
el('land').onclick=leave
el('objects').onclick=()=>inspect(0)
el('prev').onclick=()=>inspect(study-1)
el('next').onclick=()=>inspect(study+1)
el('back').onclick=leave
const open=()=>atlas.open||info.open
const track:HTMLButtonElement[]=[]
el('plan').innerHTML=plan()
el('distance').textContent=Math.round(total)+' m · '+format(Math.round(total/speed))+' at walking speed · The teal ring shows your position.'
function stop() {
  guided=false
  guide.ariaPressed='false'
  guide.querySelector('span')!.textContent='Guided walk'
  guide.querySelector('path')!.setAttribute('d','M5 3v18l15-9Z')
  dirty=true
}
function jump(i:number) {
  stop()
  const [,waypoint,direction]=stops[i]
  index=Math.min(waypoint,legs.length-1)
  fraction=waypoint===legs.length?1:0
  p=position(waypoint)
  height=p.y
  yaw=toRadians(direction)
  pitch=[-.085,-.13,-.06,.12,-.32,-.1][i]
  if(atlas.open) atlas.close()
  canvas.focus({preventScroll:true})
  updateHud()
}
stops.forEach(([name,point],i)=>{
  const tick=document.createElement('button')
  tick.style.left=100*lengths[point]/total+'%'
  tick.title=name
  tick.ariaLabel='Go to '+name
  tick.onclick=()=>jump(i)
  track.push(tick)
  el('track').append(tick)
  const entry=document.createElement('button')
  entry.innerHTML='<b>0'+(i+1)+'</b>'+name
  entry.onclick=()=>jump(i)
  el('destinations').append(entry)
})
function updateHud() {
  const distance=lengths[index]+legs[index].length*fraction
  const courtyard=p.x>=70 && p.x<=94 && p.z< -1.55
  const zone=courtyard?2:p.x>69.75?1:3
  const name=zone===1?'Lower town lane':zone===2?'Courtyard house':
    p.x>16?'Main street':p.x>0?'Citadel steps':p.x< -37&&p.z>=15?'Great Hall':
      p.x< -18&&p.z<=16?'Great Bath':'Citadel'
  if(heading.textContent!==name) {
    heading.textContent=name
    el('zone').textContent='Zone 0'+zone+' / 03'
  }
  const current=stops.reduce((best,[,pt],i)=>distance>=lengths[pt]-.01?i:best,0)
  track.forEach((button,i)=>button.ariaCurrent=String(i===current))
  el('progress').style.width=(100*distance/total)+'%'
  const finished=distance>=total-.001
  time.textContent=format(Math.round((total-distance)/speed))
  if(!guided) guide.querySelector('span')!.textContent=finished?'Walk again':'Guided walk'
  el('here').setAttribute('transform','translate('+p.x+' '+p.z+') rotate('+yaw*180/Math.PI+')')
  canvas.dataset.pose=[p.x,p.z,p.y,yaw,pitch].map(v=>v.toFixed(3)).join(',')
}
guide.onclick=()=>{
  if(!ready) return
  if(guided) return stop()
  if(index===legs.length-1 && fraction>=.99999) jump(0)
  p=place(index,fraction)
  height=p.y
  guided=true
  guide.ariaPressed='true'
  guide.querySelector('span')!.textContent='Pause'
  guide.querySelector('path')!.setAttribute('d','M5 4h4v16H5ZM15 4h4v16h-4Z')
  canvas.focus()
}
function advance(dt:number) {
  let left=dt*speed
  while(left>1e-8 && guided) {
    const l=legs[index]
    const delta=Math.min(1-fraction,left/l.length)
    move(p,l.dx*delta,l.dz*delta)
    fraction+=delta
    left-=delta*l.length
    if(fraction>=1-1e-8) {
      if(index===legs.length-1) {stop();break}
      index++
      fraction=0
    }
  }
  const l=legs[index]
  const turn=clamp(1-(1-fraction)*l.length/1.9,0,1)
  let target=l.yaw
  if(legs[index+1]) target+=wrap(legs[index+1].yaw-target)*turn*.7
  // Look into the pool when traversing its perimeter.
  if(index>=17 && index<=21) target=Math.atan2(-32-p.x,p.z)
  if(index===6) target=Math.PI
  if(index===legs.length-1) target=toRadians(-132)
  yaw+=wrap(target-yaw)*(1-Math.exp(-dt*4))
  const tilt=index===12?.15:index>=17&&index<=21?-.38:index===5||index===6?-.35:-.09
  pitch+=(tilt-pitch)*(1-Math.exp(-dt*3))
}

function clearInput() {
  keys.clear()
  stickX=stickY=0
  stickId=lookId=-1
  el('stick').firstElementChild!.removeAttribute('style')
}
window.addEventListener('blur',()=>{clearInput();stop()})
document.addEventListener('visibilitychange',()=>{if(document.hidden) {clearInput();stop()}})
for(const [id,dialog] of [['map',atlas],['help',info]] as const) {
  el(id).onclick=()=>{stop();clearInput();updateHud();dialog.showModal()}
  dialog.querySelector('button')!.onclick=()=>dialog.close()
  dialog.onclose=()=>canvas.focus()
}
const expand=el('expand')
expand.hidden=!document.fullscreenEnabled
expand.onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
document.onfullscreenchange=()=>{expand.ariaLabel=document.fullscreenElement?'Exit fullscreen':'Enter fullscreen'}
const key=(...codes:string[])=>Number(codes.some(code=>keys.has(code)))
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||open()) return
  if(e.code==='KeyV') {
    if(!e.repeat) speaker.click()
    return
  }
  if(aerial) {
    if(e.code==='Escape') leave()
    return
  }
  if(study!==-1) {
    if(e.code==='Escape'||e.code==='KeyO') leave()
    if(e.code==='ArrowLeft') inspect(study-1)
    if(e.code==='ArrowRight') inspect(study+1)
    return
  }
  if(e.code==='KeyO' && !e.repeat) {inspect(0);return}
  if(e.code==='Space' && e.target instanceof HTMLButtonElement) return
  if(e.code==='Space'||e.code==='KeyM'||e.code==='KeyH') {
    e.preventDefault()
    if(!e.repeat) el(e.code==='Space'?'guide':e.code==='KeyM'?'map':'help').click()
  } else if(/^(Key[WASDIJKL]|Arrow(Up|Down|Left|Right))$/.test(e.code)) {
    e.preventDefault()
    stop()
    keys.add(e.code)
  }
})
window.addEventListener('keyup',e=>keys.delete(e.code))
let lastX=0,lastY=0,startX=0,startY=0,drag=false
canvas.onpointerdown=e=>{
  if(lookId!==-1) return
  stop()
  lookId=e.pointerId
  startX=lastX=e.clientX; startY=lastY=e.clientY; drag=false
  canvas.setPointerCapture(lookId)
  canvas.focus()
}
canvas.onpointermove=e=>{
  if(e.pointerId!==lookId) return
  const scale=2.6/Math.max(480,Math.min(innerWidth,innerHeight))
  drag ||= Math.hypot(e.clientX-startX,e.clientY-startY)>5
  if(study!==-1||aerial) {
    angle=clamp(angle-(e.clientX-lastX)*scale,-.46,.46)
    tilt=clamp(tilt+(e.clientY-lastY)*scale,-.20,.20)
  } else if(drag) {
    yaw+=(e.clientX-lastX)*scale
    pitch=clamp(pitch-(e.clientY-lastY)*scale,-1.35,1.25)
  }
  lastX=e.clientX; lastY=e.clientY
  dirty=true
}
canvas.onpointerup=e=>{
  if(lookId!==e.pointerId || drag || aerial || study!==-1) return
  const id=pick?.(e.clientX,e.clientY)
  const i=subjects.findIndex(s=>s===id)
  if(i>=0) inspect(i)
}
canvas.onlostpointercapture=e=>{if(e.pointerId===lookId) lookId=-1}
const stick=el('stick')
stick.onpointerdown=e=>{
  if(stickId!==-1) return
  stop()
  stickId=e.pointerId
  stick.setPointerCapture(stickId)
  setStick(e)
}
function setStick(e:PointerEvent) {
  if(e.pointerId!==stickId) return
  const b=stick.getBoundingClientRect()
  const x=e.clientX-b.x-b.width/2, y=e.clientY-b.y-b.height/2
  const r=Math.max(32,Math.hypot(x,y))
  stickX=x/r;stickY=y/r
  stick.firstElementChild!.setAttribute('style','transform:translate('+stickX*30+'px,'+stickY*30+'px)')
}
stick.onpointermove=setStick
stick.onlostpointercapture=e=>{
  if(e.pointerId!==stickId) return
  stickX=stickY=0;stickId=-1
  stick.firstElementChild!.removeAttribute('style')
}
function navigate(dt:number) {
  yaw+=(key('KeyL')-key('KeyJ'))*dt*1.65
  pitch=clamp(pitch+(key('KeyI')-key('KeyK'))*dt*1.3,-1.35,1.25)
  const f=key('KeyW','ArrowUp')-key('KeyS','ArrowDown')-stickY
  const r=key('KeyD','ArrowRight')-key('KeyA','ArrowLeft')+stickX
  const step=dt*speed/Math.max(1,Math.hypot(f,r))
  const sin=Math.sin(yaw),cos=Math.cos(yaw)
  move(p,(sin*f+cos*r)*step,(-cos*f+sin*r)*step)
  const next=nearest(p,index)
  index=next.index;fraction=next.fraction
}
async function start() {
  const view=await createView(canvas)
  resize=view.resize
  pick=view.pick
  function closeup() {
    const [[x,y,z],[a,b,c]]=world.views[subjects[study]]
    const handheld=canvas.clientWidth<canvas.clientHeight
    const compact=['seal','weights','ornaments','cart','brick','pottery'].includes(subjects[study])
    const r=Math.hypot(x-a,y-b,z-c)*(handheld&&compact?1.24:1)
    const heading=Math.atan2(a-x,z-c)+angle
    const pitch=clamp(Math.atan2(b-y,Math.hypot(a-x,c-z))+tilt,-1.55,1.55)
    const plane=r*Math.cos(pitch)
    const eyeX=a-plane*Math.sin(heading), eyeY=b-r*Math.sin(pitch), eyeZ=c+plane*Math.cos(heading)
    // Listen from the inspected location at its local floor level.
    listener={x:eyeX,y:a<0?7.2:a<94?.08:0,z:eyeZ,yaw:heading}
    view.draw(eyeX,eyeY,eyeZ,heading,pitch,true)
  }
  window.onresize=()=>{view.resize();dirty=true}
  const quality=movingQuality()
  let moving=false, last=performance.now()
  let listener={...p,yaw}
  function frame(now:number) {
    const elapsed=now-last
    const dt=clamp(elapsed/1000,0,.15)
    last=now
    const oldX=p.x,oldZ=p.z
    const wasMoving=moving
    moving=!!(guided||keys.size||stickX||stickY)
    if(wasMoving&&!moving) dirty=true
    const scale=quality(wasMoving?elapsed:0,moving)
    if(aerial) {
      if(dirty) {
        const yaw=-.24+angle, pitch=-1.08+tilt
        const r=canvas.clientWidth<canvas.clientHeight?101:98
        view.draw(6-r*Math.cos(pitch)*Math.sin(yaw),4-r*Math.sin(pitch),
          13+r*Math.cos(pitch)*Math.cos(yaw),yaw,pitch)
      }
      dirty=false
    } else if(study!==-1) {
      if(dirty||view.animate(now)) closeup()
      dirty=false
    } else if(!open() && (dirty||view.animate(now)||guided||keys.size||stickX||stickY||height!==p.y)) {
      if(guided) {
        // Preserve metre-per-second timing across slow frames. Limit turn and
        // collision integration to small intervals, and pause on tab changes.
        let remaining=clamp(elapsed/1000,0,1.5)
        while(remaining>0 && guided) {
          const step=Math.min(remaining,1/30)
          advance(step)
          remaining-=step
        }
      }
      else if(keys.size||stickX||stickY) navigate(dt)
      height+=(p.y-height)*(1-Math.exp(-dt*15))
      if(Math.abs(p.y-height)<.001) height=p.y
      listener={...p,yaw}
      view.draw(p.x,height+eyeHeight,p.z,yaw,pitch,false,scale)
      updateHud()
      dirty=false
    }
    listen(listener,Math.hypot(p.x-oldX,p.z-oldZ))
    requestAnimationFrame(frame)
  }
  frame(last)
  el('load').remove()
  canvas.dataset.ready='true'
  ready=true
  speaker.disabled=false
}
start().catch(err=>{
  el('load').textContent='The walk could not load. Check WebGL 2 support and reload.'
  console.error(err)
})
