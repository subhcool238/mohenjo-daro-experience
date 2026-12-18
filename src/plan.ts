import world from './town.json' with { type: 'json' }

// Orthographic plan derived from the same Blender footprints as the walk.
export function plan() {
  const svg = ['<svg viewBox="-103 -37 264 110" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="North-up plan with six stops, starting at the eastern lane and ending at the western foundation">']
  const rect=(x:number,z:number,w:number,h:number,fill:string)=>
    svg.push(`<rect x="${x}" y="${z}" width="${w}" height="${h}" fill="${fill}"/>`)
  const label=(x:number,z:number,value:string,size=3.5,color='#755d47')=>
    svg.push(`<text x="${x}" y="${z}" text-anchor="middle" stroke="#eee6d6" stroke-width=".85" paint-order="stroke" font-family="DM, sans-serif" font-size="${size}" font-weight="600" fill="${color}">${value}</text>`)
  rect(-103,-37,264,110,'#eee6d6')
  rect(-96,-30,96,95,'#e7d3b6')
  rect(-35.5,-6,7,12,'#8a6a53')
  for(let i=0;i<20;i++) rect(i*.7,33,.44,8,'#b69a78')
  for(let i=0;i<10;i++) rect(78.5+i*.64,-16.5,.36,2.1,'#b69a78')
  for (const [x,z,w,h,zone] of world.plan as [number,number,number,number,string][]) {
    rect(x,z,w,h,zone==='Lane'||zone==='Main street'?'#c7ab8c':'#99674b')
  }
  svg.push('<circle cx="130" cy="-1.65" r="1.15" fill="#845436"/>')
  const points=world.route.map(p=>p.join(',')).join(' ')
  for (const [width,color] of [[1.65,'#fff6e3'],[.86,'#a94124']]) {
    svg.push(`<polyline points="${points}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linejoin="round"/>`)
  }
  world.stops.forEach(([,index],i)=>{
    const [x,z]=world.route[Number(index)]
    svg.push(`<circle cx="${x}" cy="${z}" r="3.2" fill="#993b22" stroke="#fff5de" stroke-width=".65"/>`)
    label(x,z+1.23,String(i+1),3.45,'#fff')
  })
  label(-64,54,'GREAT HALL')
  label(-32,-19,'GREAT BATH')
  label(83,-23,'COURTYARD HOUSE')
  label(120,-21,'LOWER TOWN')
  label(40,64,'MAIN STREET')
  label(-14,54,'CITADEL')
  svg.push('<path d="M149 47l3 10-3-2-3 2Z" fill="#65462f"/><path d="M113 61v2h20v-2M123 61v2" fill="none" stroke="#70513d" stroke-width=".55"/>')
  label(149,44,'N',4)
  label(123,59,'20 m')
  svg.push('<g id="here"><circle r="4" fill="none" stroke="#1c605f" stroke-width="1.1"/><path d="M0 -8L-2 -5H2Z" fill="#1c605f"/></g></svg>')
  return svg.join('')
}
