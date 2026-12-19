import recordings from './footfalls.json' with {type:'json'}

// Original mono waveforms at 24 kHz. Short decays make the percussion,
// longer grains overlap for the outdoor and water beds.
export function timbres(ctx:BaseAudioContext) {
  const rate=24000, tau=2*Math.PI
  let seed=138
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
  const clip=(seconds:number)=>ctx.createBuffer(1,Math.ceil(seconds*rate),rate)
  function grain(buffer:AudioBuffer,start:number,len:number,level:number,
                 sample:(t:number,u:number)=>number,attack=.06) {
    const data=buffer.getChannelData(0)
    const hz=buffer.sampleRate
    const n=Math.floor(len*hz), first=Math.round(start*hz)
    for(let i=0;i<n;i++) {
      const u=i/n
      const envelope=Math.min(1,u/attack)*(1-u)**2
      data[(first+i)%data.length]+=sample(i/hz,u)*level*envelope
    }
  }
  function air(b:AudioBuffer,start:number,len:number,level:number,cutoff:number,attack=.06) {
    let low=0, rumble=0
    const mix=1-Math.exp(-tau*cutoff/b.sampleRate)
    grain(b,start,len,level,()=>{
      low+=mix*(2*random()-1-low)
      rumble+=.018*(low-rumble)
      return low-rumble
    },attack)
  }
  function sweep(b:AudioBuffer,start:number,len:number,level:number,hz:number,delta=0) {
    grain(b,start,len,level,(t,u)=>Math.sin(tau*t*(hz+.5*delta*u)),.025)
  }
  const wind=clip(7), stream=clip(9), lap=clip(11)
  for(let i=0;i<14;i++) air(wind,i*.5,3.1,.27,310+random()*410,.3)
  for(let i=0;i<720;i++) {
    air(stream,random()*9,.28,.052,3200,.24)
    sweep(stream,random()*9,.012+random()*.047,.021,380+random()*2200,320)
  }
  for(let i=0;i<36;i++) {
    const t=i*.30+random()*.25
    air(lap,t,1.25,.32,440+random()*410,.33)
    air(lap,t+.34,.52,.121,2100,.34)
  }
  const bird=clip(1.2),cattle=clip(2.75)
  for(const t of [0,.19,.56,.69]) sweep(bird,t,.24,.21,2300+random()*700,t>.5?-950:1250)
  let phase=0
  grain(cattle,0,2.65,.28,(t,u)=>{
    phase+=tau*(102+31*Math.sin(4*u)+1.2*Math.sin(26*t))/rate
    return Math.sin(phase)+.58*Math.sin(phase*2)+.35*Math.sin(phase*3)+.19*Math.sin(phase*5)
  },.26)

  const pot=clip(.75),quern=clip(2),bucket=clip(1.75),cart=clip(2.3)
  for(const t of [0,.166]) {
    sweep(pot,t,.33,.18,739,-9)
    sweep(pot,t,.20,.12,1471,-28)
    sweep(pot,t,.14,.075,2390)
    air(pot,t,.07,.26,2500)
  }
  for(const t of [0,.44,.96,1.38]) {
    air(quern,t,.61,.42,1450,.21)
    air(quern,t+.08,.44,.11,4400,.27)
  }
  function creak(b:AudioBuffer,t:number,hz:number) {
    grain(b,t,.69,.14,(s,u)=>{
      const phase=tau*s*(hz+u*37)+.4*Math.sin(94*s)
      return (Math.sin(phase)+.36*Math.sin(phase*3))*(.76+.24*Math.sin(179*s))
    },.22)
    air(b,t,.62,.17,1100,.21)
  }
  creak(bucket,.02,342)
  for(const t of [.64,.79]) {
    sweep(bucket,t,.21,.3,201,-71)
    air(bucket,t,.09,.32,1850)
  }
  air(bucket,.88,.7,.33,980,.1)
  for(const t of [0,.79,1.48]) creak(cart,t,171+random()*36)

  // Layer the recorded impacts at different rates with a quieter sole
  // roll and surface grit. PCM keeps the offline and live graphs identical.
  function steps(kind:keyof typeof recordings,duration:number,hardness:number) {
    return recordings[kind].map((encoded,i)=>{
      const data=atob(encoded)
      const pcm=new DataView(Uint8Array.from(data,c=>c.charCodeAt(0)).buffer)
      const b=clip(duration)
      const out=b.getChannelData(0)
      const speed=kind==='water'?1:.74+hardness*.27+.025*i
      let low=0
      for(let j=0;j<out.length;j++) {
        const pos=j*16000/rate*speed
        const k=Math.floor(pos)
        if((k+2)*2>pcm.byteLength) break
        const raw=(pcm.getInt16(k*2,true)*(1-pos+k)+pcm.getInt16(k*2+2,true)*(pos-k))/32768
        low+=(.29+hardness*.56)*(raw-low)
        out[j]=low*Math.min(1,(out.length-j)/360)
      }
      if(kind==='sand') {
        // Keep the recorded scuff, soften its leading edge and tail.
        for(let j=0;j<out.length;j++)
          out[j]*=.43*Math.min(1,j/(rate*.008),(out.length-j)/(rate*.1))
      } else if(kind!=='water') {
        air(b,.007,.14,.56,190,.04)
        air(b,.068+i*.009,.16,.28,340+hardness*450,.12)
      }
      return b
    })
  }
  const earth=steps('sand',.38,.14),brick=steps('hard',.31,.45)
  const stone=steps('hard',.33,1),water=steps('water',.55,.68)
  const reeds=clip(11)
  for(let i=0;i<40;i++) air(reeds,random()*11,.4+random()*1.6,.092,850+random()*2400,.35)
  const impulse=ctx.createBuffer(1,Math.ceil(.68*ctx.sampleRate),ctx.sampleRate)
  air(impulse,.032,.64,.54,3100,.02)
  for(const t of [.043,.092,.154]) air(impulse,t,.02,1,5300)
  return {wind,reeds,stream,lap,bird,cattle,pot,quern,bucket,cart,earth,brick,stone,water,impulse}
}
