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
  const wind=clip(7), stream=clip(4), lap=clip(6)
  for(let i=0;i<14;i++) air(wind,i*.5,3.1,.27,310+random()*410,.3)
  for(let i=0;i<140;i++) {
    air(stream,random()*4,.24,.036,4200,.24)
    sweep(stream,random()*4,.028+random()*.09,.038,680+random()*1600,670)
  }
  for(let i=0;i<18;i++) {
    const t=i/3+random()*.25
    air(lap,t,1.25,.32,440+random()*410,.33)
    sweep(lap,t+.37,.09,.037,305+random()*260,240)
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

  const earth=clip(.38),brick=clip(.31),stone=clip(.33),water=clip(.55)
  for(const b of [earth,brick,stone]) {
    sweep(b,0,.145,.43,b===earth?113:162,-65)
    air(b,.01,.21,.32,710)
    air(b,.07,.18,.12,1900,.16)
  }
  for(let i=0;i<55;i++) air(earth,random()*.21,.023,.1,3250)
  for(const b of [brick,stone]) {
    air(b,0,.056,.36,2400)
    sweep(b,.002,.098,.16,b===brick?334:539,-67)
  }
  air(stone,.01,.073,.21,5200)
  air(water,0,.48,.42,1700,.13)
  for(let i=0;i<12;i++) sweep(water,random()*.23,.097,.07,250+random()*490,320)
  const impulse=ctx.createBuffer(1,Math.ceil(.68*ctx.sampleRate),ctx.sampleRate)
  air(impulse,.032,.64,.54,3100,.02)
  for(const t of [.043,.092,.154]) air(impulse,t,.02,1,5300)
  return {wind,stream,lap,bird,cattle,pot,quern,bucket,cart,earth,brick,stone,water,impulse}
}
