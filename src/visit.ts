import world from './town.json' with { type: 'json' }
import {installSound} from './sound'
import {movingQuality} from './quality'
import {exhibit} from './exhibit'
import {createView} from './render'
import {plan} from './plan'
import {acoustics} from './acoustics'
import {walkingFloor, motion, launch, travel, roof, landing, eyeHeight, move, position, stops, passage, duration, secondsPerStop} from './walk'

const el=(id:string)=>document.getElementById(id)!
const canvas=el('world') as HTMLCanvasElement
const welcome=el('welcome') as HTMLDialogElement
const enter=el('enter') as HTMLButtonElement
welcome.oncancel=e=>e.preventDefault()
welcome.showModal()
const guide=el('guide') as HTMLButtonElement
const atlas=el('atlas') as HTMLDialogElement
const info=el('info') as HTMLDialogElement
const speaker=el('sound') as HTMLButtonElement
const listen=installSound(speaker)
const heading=document.querySelector('h1')!
const time=document.querySelector('time')!
const clamp=(a:number,min:number,max:number)=>Math.max(min,Math.min(a,max))
const format=(seconds:number)=>Math.floor(seconds/60)+':'+String(Math.floor(seconds%60)).padStart(2,'0')
let current=0, elapsedTour=0, cut=false, exploring=false
const labels=['Well','Drain','House','Crafts','Bath','Hall']
const exhibits=['well','drain','pottery','cart','bath','foundation'] as const
let p=position(), yaw=-Math.PI/2, pitch=-.085, height=p.y
let guided=false, dirty=true, ready=false
let stickX=0,stickY=0,lookId=-1,stickId=-1
const keys=new Set<string>()
const subjects=Object.keys(world.views) as (keyof typeof world.views)[]
let entered=false,edge=0,body=motion()
const locked=()=>document.pointerLockElement===canvas
function release() {
  if(locked()) document.exitPointerLock()
  edge=0
}
function capture() {
  if(!canvas.requestPointerLock) return
  try { canvas.requestPointerLock()?.catch(()=>{}) } catch { /* Edge turning still works. */ }
}
document.onpointerlockchange=()=>{
  edge=0
}
document.addEventListener('mousemove',e=>{
  if(!locked()||guided||study!==-1||aerial||!entered||open()) return
  yaw+=e.movementX*.003
  pitch=clamp(pitch-e.movementY*.0024,-1.35,1.25)
  dirty=true
})
enter.onclick=e=>{
  if(!ready) return location.reload()
  entered=true
  welcome.close()
  canvas.focus()
  if((e as PointerEvent).pointerType==='mouse' && matchMedia('(pointer:fine)').matches) capture()
}
let resize=()=>{}
let aerial=false,choosing=false
let surfaceAt:((x:number,y:number)=>{x:number,z:number}|undefined)|undefined
function relocate(target:typeof p) {
  stop()
  clearInput(locked())
  p=target
  height=p.y
  body=motion()
  cut=exploring=dirty=true
  elapsedTour=0
  pitch=-.35
  canvas.focus()
  updateHud()
}
function rooftop() {
  const target=roof(p)
  if(!target) return
  yaw=Math.atan2(p.x-target.x,target.z-p.z)
  if(atlas.open) atlas.close()
  relocate(target)
}
el('roof').onclick=rooftop
el('choose').onclick=()=>{
  choosing=!choosing
  edge=0
  el('choose').textContent=choosing?'Tap a roof or street':'Choose landing'
}
el('leap').onclick=()=>{stop();launch(body);canvas.focus()}
let study=-1, angle=0, tilt=0
let pick:((x:number,y:number)=>string|undefined)|undefined
function inspect(i:number) {
  stop()
  clearInput()
  study=(i+subjects.length)%subjects.length
  angle=tilt=0
  canvas.dataset.orbit='0'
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
  delete canvas.dataset.orbit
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
  canvas.dataset.orbit='0'
  choosing=false
  el('choose').textContent='Choose landing'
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
el('distance').textContent='Six short visits · 24 seconds · Select a place to go straight there.'
el('closer').onclick=()=>inspect(subjects.indexOf(exhibits[current]))
function stop() {
  guided=false
  guide.ariaPressed='false'
  guide.querySelector('span')!.textContent='Guided walk'
  guide.querySelector('path')!.setAttribute('d','M5 3v18l15-9Z')
  dirty=true
}
function arrive(i:number) {
  body=motion()
  current=i
  exploring=false
  cut=true
  p=position(stops[i][1])
  const start=passage(i,0)
  move(p,start.x-p.x,start.z-p.z)
  height=p.y
  yaw=start.yaw
  pitch=start.pitch
  dirty=true
  if(entered && !matchMedia('(prefers-reduced-motion: reduce)').matches)
    canvas.animate([{opacity:.42},{opacity:1}],{duration:260})
}
function teleport(i:number) {
  stop()
  clearInput(locked())
  elapsedTour=i*secondsPerStop
  arrive(i)
  if(atlas.open) atlas.close()
  canvas.focus({preventScroll:true})
  updateHud()
}
stops.forEach(([name],i)=>{
  const tick=document.createElement('button')
  tick.textContent=labels[i]
  tick.title=name
  tick.ariaLabel='Go to '+name
  tick.onclick=()=>teleport(i)
  track.push(tick)
  el('track').append(tick)
  const entry=document.createElement('button')
  entry.innerHTML='<b>0'+(i+1)+'</b>'+name
  entry.onclick=()=>teleport(i)
  el('destinations').append(entry)
})
function updateHud() {
  const courtyard=p.x>=70 && p.x<=94 && p.z< -1.55
  const zone=courtyard?2:p.x>69.75?1:3
  const name=exploring ? (zone===1?'Lower town lane':zone===2?'Courtyard house':
    p.x>16?'Main street':p.x>0?'Citadel steps':p.x< -37&&p.z>=15?'Great Hall':
      p.x< -18&&p.z<=16?'Great Bath':'Citadel') : stops[current][0]
  if(heading.textContent!==name) heading.textContent=name
  el('zone').textContent=exploring?'Free walk':'Stop 0'+(current+1)+' / 06'
  el('closer').hidden=exploring
  track.forEach((button,i)=>button.ariaCurrent=String(!exploring&&i===current))
  const finished=elapsedTour>=duration
  time.textContent=format(Math.ceil(finished?duration:duration-elapsedTour))
  if(!guided) guide.querySelector('span')!.textContent=finished?'Walk again':'Guided walk'
  el('here').setAttribute('transform','translate('+p.x+' '+p.z+') rotate('+yaw*180/Math.PI+')')
  canvas.dataset.pose=[p.x,p.z,p.y,yaw,pitch].map(v=>v.toFixed(3)).join(',')
}
guide.onclick=event=>{
  // Native keyboard clicks and programmatic clicks carry zero click count.
  if(event.detail===0) return
  if(!ready) return
  if(guided) return stop()
  if(exploring||elapsedTour>=duration) teleport(0)
  clearInput()
  guided=true
  guide.ariaPressed='true'
  guide.querySelector('span')!.textContent='Pause'
  guide.querySelector('path')!.setAttribute('d','M5 4h4v16H5ZM15 4h4v16h-4Z')
  canvas.focus()
}
function advance(dt:number) {
  elapsedTour=Math.min(duration,elapsedTour+dt)
  const i=Math.min(stops.length-1,Math.floor(elapsedTour/secondsPerStop))
  if(i!==current) arrive(i)
  const target=passage(i,elapsedTour-i*secondsPerStop)
  move(p,target.x-p.x,target.z-p.z)
  yaw=target.yaw
  pitch=target.pitch
  if(elapsedTour>=duration) stop()
}

function clearInput(keepLock=false) {
  if(!keepLock) release()
  dirty=true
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
  if(!entered) return
  if(e.ctrlKey||e.metaKey||e.altKey||open()) return
  if(/^Digit[1-6]$/.test(e.code) && !aerial && study===-1) {
    if(!e.repeat) teleport(Number(e.code.slice(-1))-1)
    return
  }
  if(e.code==='KeyV') {
    if(!e.repeat) speaker.click()
    return
  }
  if((aerial||study!==-1) && (/^Key[JL]$/.test(e.code) || (aerial && /^Arrow(Left|Right)$/.test(e.code)))) {
    e.preventDefault()
    keys.add(e.code)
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
  if(e.code==='KeyO' && !e.repeat) {
    const id=pick?.(innerWidth/2,innerHeight/2)
    inspect(Math.max(0,subjects.findIndex(s=>s===id)))
    return
  }
  if(e.code==='KeyR' && !e.repeat) {rooftop();return}
  if(e.code==='Space' && (locked() || document.activeElement===canvas || document.activeElement===document.body)) {
    e.preventDefault()
    if(!guided && !e.repeat) launch(body)
    return
  }
  if(e.code==='ShiftLeft'||e.code==='ShiftRight') {
    keys.add(e.code)
    return
  }
  if(e.code==='KeyM'||e.code==='KeyH') {
    e.preventDefault()
    if(!e.repeat) el(e.code==='KeyM'?'map':'help').click()
  } else if(/^(Key[WASDIJKL]|Arrow(Up|Down|Left|Right))$/.test(e.code)) {
    e.preventDefault()
    stop()
    keys.add(e.code)
  }
})
window.addEventListener('keyup',e=>keys.delete(e.code))
function orbit(dx:number,dy=0) {
  angle+=dx
  tilt=clamp(tilt+dy,aerial?-.48:-.20,aerial?.55:.20)
  canvas.dataset.orbit=String(angle)
  dirty=true
}
let lastX=0,lastY=0,startX=0,startY=0,drag=false
canvas.onpointerleave=()=>{edge=0}
canvas.onpointerdown=e=>{
  if(locked()) return
  if(lookId!==-1) return
  stop()
  edge=0
  lookId=e.pointerId
  startX=lastX=e.clientX; startY=lastY=e.clientY; drag=false
  canvas.setPointerCapture(lookId)
  canvas.focus()
}
canvas.onpointermove=e=>{
  const scale=2.6/Math.max(480,Math.min(innerWidth,innerHeight))
  if(locked()) return
  if(e.pointerId!==lookId) {
    // At the screen edge keep turning even if the browser denies pointer lock.
    edge=0
    if(aerial && choosing) return
    if(e.pointerType!=='mouse'||e.shiftKey||guided||!entered||open()) return
    const width=canvas.clientWidth
    if(aerial||study!==-1) {
      // Keep the top and bottom clear for moving to and from controls.
      if(e.clientY<80 || e.clientY>canvas.clientHeight-90) return
      orbit(-e.movementX*Math.PI*2/width)
    }
    edge=e.clientX<12?-1:e.clientX>width-12?1:0
    return
  }
  drag ||= Math.hypot(e.clientX-startX,e.clientY-startY)>5
  if(study!==-1||aerial) {
    orbit(-(e.clientX-lastX)*Math.PI*2/canvas.clientWidth,(e.clientY-lastY)*scale)
  } else if(drag) {
    yaw+=(e.clientX-lastX)*scale
    pitch=clamp(pitch-(e.clientY-lastY)*scale,-1.35,1.25)
  }
  lastX=e.clientX; lastY=e.clientY
  dirty=true
}
canvas.onpointerup=e=>{
  if(lookId!==e.pointerId || drag || study!==-1 || e.button!==0) return
  if(aerial) {
    if(!choosing) return
    const point=surfaceAt?.(e.clientX,e.clientY)
    if(!point) return
    const target=landing(point.x,point.z)
    if(!target) return
    leave()
    relocate(target)
  }
  canvas.focus()
  if(e.pointerType==='mouse') capture()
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
  const surface=acoustics(p).floor
  const pace=surface==='water'?1.05:surface==='stone'?1.28:2.05
  const fast=key('ShiftLeft','ShiftRight')
  const step=pace*(fast?1.6:1)/Math.max(1,Math.hypot(f,r))
  const sin=Math.sin(yaw),cos=Math.cos(yaw)
  travel(p,body,(sin*f+cos*r)*step,(-cos*f+sin*r)*step,dt)
  if(f||r) { exploring=true; elapsedTour=0 }
}
async function start() {
  const view=await createView(canvas)
  arrive(0)
  resize=view.resize
  pick=view.pick
  surfaceAt=view.surfaceAt
  function closeup() {
    const id=subjects[study]
    const [[x,y,z],[a,b,c]]=world.views[id]
    const handheld=canvas.clientWidth<canvas.clientHeight
    const compact=['seal','weights','ornaments','cart','brick','pottery'].includes(subjects[study])
    const r=id==='bathing'?2.55:Math.hypot(x-a,y-b,z-c)*(handheld&&compact?1.24:1)
    const heading=Math.atan2(a-x,z-c)+angle
    // Keep the orbit inside the bathing room and the Bath colonnade.
    // The drain has only 51 cm of clearance toward the lane wall.
    let elevation=Math.atan2(y-b,Math.hypot(a-x,c-z))-tilt
    if(id==='bathing'||id==='bath') elevation=1.27-tilt*.7
    if(id==='drain'||id==='brick') {
      const towardWall=r*Math.cos(heading)
      if(towardWall>.43) elevation=Math.max(elevation,Math.acos(.43/towardWall))
    }
    if(id==='pottery') elevation=Math.max(elevation,.96)
    const pitch=-clamp(elevation,.16,1.55)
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
    const dt=clamp(elapsed/1000,0,.35)
    last=now
    if(aerial||study!==-1) {
      const turn=key('KeyL','ArrowRight')-key('KeyJ','ArrowLeft')+edge
      if(turn) orbit(-turn*Math.min(dt,.1)*2)
    }
    if(edge && entered && !guided && !open() && !aerial && study===-1) {
      yaw+=dt*edge*1.8
      dirty=true
    }
    const oldX=p.x,oldZ=p.z, airborne=!body.grounded
    const wasMoving=moving
    moving=!!(airborne||guided||keys.size||stickX||stickY)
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
    } else if(!open() && (dirty||view.animate(now)||moving||height!==walkingFloor(p))) {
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
      else if(airborne||keys.size||stickX||stickY) navigate(dt)
      const floor=body.grounded?walkingFloor(p):p.y
      height+=(floor-height)*(1-Math.exp(-dt*12))
      if(Math.abs(floor-height)<.001) height=floor
      if(!body.grounded) height=p.y
      canvas.dataset.airborne=String(!body.grounded)
      listener={...p,yaw}
      view.draw(p.x,height+eyeHeight,p.z,yaw,pitch,false,scale)
      updateHud()
      dirty=false
    }
    listen(listener,cut||airborne||!body.grounded?0:Math.hypot(p.x-oldX,p.z-oldZ))
    cut=false
    requestAnimationFrame(frame)
  }
  frame(last)
  enter.textContent='Enter experience'
  enter.disabled=false
  enter.focus()
  canvas.dataset.ready='true'
  ready=true
  speaker.disabled=false
}
start().catch(err=>{
  enter.textContent='Retry loading'
  enter.disabled=false
  welcome.querySelector('small')!.textContent='The city could not load. Check WebGL 2 support.'
  console.error(err)
})
