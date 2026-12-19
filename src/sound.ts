import {acoustics, stride, proximity} from './acoustics'
import {timbres} from './timbres'
import type {Position} from './walk'

type Pose=Position & {yaw:number}

export function soundscape(ctx:BaseAudioContext) {
  const clips=timbres(ctx)
  const gain=(to:AudioNode,value=1)=>{
    const bus=ctx.createGain()
    bus.gain.value=value
    bus.connect(to)
    return bus
  }
  const output=gain(ctx.destination,0)
  const room=ctx.createConvolver()
  room.buffer=clips.impulse
  const echo=gain(output,0)
  room.connect(echo)
  const scene=gain(output)
  scene.connect(room)
  const breeze=ctx.createBiquadFilter()
  breeze.type='lowpass'
  breeze.connect(output)
  const outdoors=gain(breeze,.34)
  const slow=(p:AudioParam,value:number,seconds=.25)=>p.setTargetAtTime(value,ctx.currentTime,seconds)
  const play=(b:AudioBuffer,to:AudioNode,loop=false,rate=1)=>{
    const s=ctx.createBufferSource()
    s.buffer=b
    s.loop=loop
    s.playbackRate.value=rate
    s.connect(to)
    s.start()
  }
  play(clips.wind,gain(outdoors,.58),true)
  // Independent left and right rustles keep the air from collapsing to mono.
  for(const side of [-1,1]) {
    const pan=new StereoPannerNode(ctx,{pan:.74*side})
    pan.connect(outdoors)
    play(clips.reeds,gain(pan,.31),true,side<0?.82:1.05)
  }
  const listener=ctx.listener
  const sources:Array<(p:Pose)=>void>=[]
  function point(b:AudioBuffer,x:number,y:number,z:number,volume:number,
                 range:number,interval=0,distant=false) {
    const pan=new PannerNode(ctx,{panningModel:'equalpower',distanceModel:'inverse',
      refDistance:distant?range*.5:1.6,positionX:x,positionY:y,positionZ:z})
    const level=gain(distant?outdoors:scene,0)
    pan.connect(level)
    let next=0, audible=false
    if(!interval) play(b,pan,true,.93+Math.random()*.14)
    sources.push(p=>{
      const d=Math.hypot(x-p.x,z-p.z,y-p.y)
      const near=d<range
      // Smooth local falloff in addition to directional distance attenuation.
      if(!distant) slow(level.gain,volume*proximity(d,range),.105)
      if(near!==audible) {
        audible=near
        if(distant) slow(level.gain,near?volume:0,.16)
        if(near) next=ctx.currentTime+(distant?Math.random()*6:.37)
      }
      if(interval && near && ctx.currentTime>=next) {
        play(b,pan,false,.89+Math.random()*.22)
        next=ctx.currentTime+interval*(.8+Math.random()*.58)
      }
    })
  }
  point(clips.bird,37,18,-84,.18,260,10,true)
  point(clips.bird,93,12,84,.11,260,17,true)
  point(clips.cattle,-7,4,107,.085,260,27,true)
  for(const x of [125,117,98,82]) point(clips.stream,x,.16,x>123?2.17:1.19,.78,5.6)
  point(clips.stream,130,.23,-1.65,.62,5.4)
  point(clips.bucket,131.2,.4,-1.4,.26,6,13)
  point(clips.stream,60.86,.12,14,.58,6)
  point(clips.stream,-35.35,5.6,4.9,.72,8)
  point(clips.pot,79.95,.46,-8.73,.31,3.7,12)
  point(clips.quern,80.92,.33,-8.48,.54,3.9,8)
  point(clips.cart,84.1,.86,-12.25,.14,3.2,11)
  for(const z of [-4,4]) point(clips.lap,-32,6.16,z,.72,12)

  const feet=[-.13,.13].map(pan=>{
    const step=new StereoPannerNode(ctx,{pan})
    step.connect(scene)
    return gain(step,.58)
  })
  let foot=0,lastImpact=-Infinity
  let distance=0, lastRoom=''
  function update(p:Pose,travel:number) {
    // Camera forward is (sin yaw, 0, -cos yaw) in the exported web axes.
    const {x,y,z,yaw}=p
    if(listener.positionX) {
      slow(listener.positionX,x,.023)
      slow(listener.positionY,y+1.6,.023)
      slow(listener.positionZ,z,.023)
      slow(listener.forwardX,Math.sin(yaw),.023)
      slow(listener.forwardZ,-Math.cos(yaw),.023)
    } else {
      listener.setPosition(x,y+1.6,z)
      listener.setOrientation(Math.sin(yaw),0,-Math.cos(yaw),0,1,0)
    }
    const {indoors,bath,floor}=acoustics(p)
    const space=indoors?'roof':bath?'pool':floor==='stone'?'steps':'open'
    if(lastRoom!==space) {
      lastRoom=space
      slow(outdoors.gain,indoors?.115:.34)
      slow(breeze.frequency,indoors?890:6800)
      slow(echo.gain,bath?.28:indoors?.18:floor==='stone'?.14:.018)
    }
    for(const source of sources) source(p)
    if(travel>0) {
      const {step,remainder}=stride(distance+travel,floor)
      if(step && ctx.currentTime-lastImpact>=.30) {
        lastImpact=ctx.currentTime
        play(clips[floor][foot%3],feet[foot%2],false,.98+Math.random()*.05)
        foot++
      }
      distance=remainder
    }
  }
  return {update,fade:(on:boolean)=>slow(output.gain,on?.82:0,.035)}
}

// Creation and resume both originate in the visitor's button gesture.
export function installSound(button:HTMLButtonElement) {
  let ctx:AudioContext|undefined, mix:ReturnType<typeof soundscape>|undefined
  let enabled=false, timer=0
  const label=button.querySelector('span')!
  async function toggle() {
    clearTimeout(timer)
    button.disabled=true
    try {
      if(enabled && ctx) {
        enabled=false
        mix?.fade(false)
        timer=window.setTimeout(()=>void ctx?.suspend(),200)
      } else {
        ctx??=new AudioContext()
        await ctx.resume()
        mix??=soundscape(ctx)
        enabled=true
        mix.fade(true)
      }
      button.ariaPressed=String(enabled)
      label.textContent=enabled?'Sound on':'Sound off'
      button.ariaLabel='Reconstructed sounds'
    } catch (error) {
      console.warn('Web Audio could not start',error)
      label.textContent='Sound unavailable'
      button.ariaLabel='Sound unavailable. Try again'
    } finally {
      button.disabled=false
    }
  }
  button.onclick=toggle
  document.addEventListener('visibilitychange',()=>{
    if(!ctx||!enabled) return
    if(document.hidden) void ctx.suspend()
    else void ctx.resume()
  })
  return (pose:Pose,travel=0)=>{
    if(enabled && !document.hidden) mix?.update(pose,travel)
  }
}
