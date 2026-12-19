import outer from './outer.json' with {type:'json'}
import world from './town.json' with { type: 'json' }

export const { route, solids } = world
export const stops = world.stops as [string,number,number][]
export const speed = 1.62
export const eyeHeight = 1.6
const step = .205
const radius = .22
export type Position = { x:number, z:number, y:number }
export const position = (i=0):Position => ({
  x: route[i][0], z: route[i][1], y: i >= 13 ? 7.2 : i === 6 ? .19 : i >= 4 && i <= 8 ? .08 : 0
})

// Broad phase on a metre grid. Preserve overhead space below roofs and lintels.
const cells = new Map<string, number[][]>()
// Test the continuous ground plane directly instead of indexing 327,600 cells.
const [ground,...obstacles]=solids
const terrain=[...obstacles,...outer]
for (const b of terrain) {
  for (let i=Math.floor(b[0]-radius); i<=b[2]+radius; i++)
    for (let j=Math.floor(b[1]-radius); j<=b[3]+radius; j++) {
      const key = i+','+j
      if (!cells.has(key)) cells.set(key, [])
      cells.get(key)!.push(b)
    }
}
function tryStep(p:Position,x:number,z:number) {
  if (x<ground[0] || x>ground[2] || z<ground[1] || z>ground[3]) return
  const nearby = cells.get(Math.floor(x)+','+Math.floor(z)) ?? []
  let floor = ground[5]
  for (const [l,t,r,b,,top] of nearby) {
    if (x>=l && x<=r && z>=t && z<=b && top<=p.y+step) floor=Math.max(floor,top)
  }
  // Reject unguarded drops, including the sides of the pool and stair flights.
  if (floor<p.y-step) return
  for (const [l,t,r,b,bottom,top] of nearby) {
    if (top<=floor+step || bottom>=floor+1.79) continue
    const dx = Math.max(l-x,0,x-r), dz = Math.max(t-z,0,z-b)
    if (dx*dx+dz*dz < radius*radius) return
  }
  p.x=x
  p.z=z
  p.y=floor
}

export function move(p:Position,dx:number,dz:number) {
  const n=Math.ceil(Math.hypot(dx,dz)/.05)
  for(let i=0;i<n;i++) {
    if (dx) tryStep(p,p.x+dx/n,p.z)
    if (dz) tryStep(p,p.x,p.z+dz/n)
  }
}

export function leg(i:number) {
  const [x,z]=route[i], [a,b]=route[i+1]
  return {x,z,dx:a-x,dz:b-z,length:Math.hypot(a-x,b-z),yaw:Math.atan2(a-x,z-b)}
}
export const legs = route.slice(1).map((_,i)=>leg(i))
export const total = legs.reduce((sum,l)=>sum+l.length,0)

// Start a guided walk from the nearest route segment when exploring freely.
export function nearest(p:Position, previous=0) {
  let best = Infinity, index=0, fraction=0
  legs.forEach(({x,z,dx,dz,length},i)=>{
    const f=Math.min(1,Math.max(0,((p.x-x)*dx+(p.z-z)*dz)/(length*length)))
    const distance=Math.hypot(p.x-x-dx*f,p.z-z-dz*f)+Math.abs(i-previous)*.001
    if(distance<best) {best=distance;index=i;fraction=f}
  })
  return {index,fraction}
}

export function place(i:number, fraction=0) {
  const p=position(i)
  if(i<legs.length) move(p,legs[i].dx*fraction,legs[i].dz*fraction)
  return p
}

// Six short, independent passages. Cut between places without crossing walls.
// Endpoint X/Z, final heading in degrees, opening and closing pitch in radians.
export const passages=[
  [130.72,0,-33,-.085,-.47],
  [125.57,.61,-175,-.19,-.76],
  [81.7,-10,-131,-.13,-.48],
  [85.49,-11.33,10,-.40,-.83],
  [-27.28,7.6,-32,-.32,-.38],
  [-57,17,-154,-.10,-.14],
]
export const secondsPerStop=4
export const duration=secondsPerStop*stops.length
export function passage(i:number,seconds:number) {
  const [,at,heading]=stops[i]
  const start=position(at)
  const [x,z,end,tilt,finish]=passages[i]
  // Begin close to the exhibit. Preserve the view down the Bath axis.
  const offset=[.62,.57,.52,.48,0,.25][i]
  const t=offset+(1-offset)*Math.min(1,Math.max(0,seconds/secondsPerStop))
  const pan=t*t*(3-2*t)
  return {x:start.x+(x-start.x)*t,z:start.z+(z-start.z)*t,
    yaw:(heading+(end-heading)*pan)*Math.PI/180,pitch:tilt+(finish-tilt)*pan}
}

// Follow a continuous slope across the Bath treads without changing collisions.
export function walkingFloor(p:Position) {
  const z=Math.abs(p.z)
  if(Math.abs(p.x+32)>1.65 || z>6) return p.y
  return Math.max(4.8,7.2-(6-z)*.175/.26)
}

// Manual movement uses a vertical cylinder and gravity. The authored camera
// route above retains its guarded steps so cuts never walk over a precipice.
const body=1.79
function contacts(x:number,z:number) {
  return (cells.get(Math.floor(x)+','+Math.floor(z))??[]).filter(([l,t,r,b])=>{
    const dx=Math.max(l-x,0,x-r), dz=Math.max(t-z,0,z-b)
    return dx*dx+dz*dz<radius*radius
  })
}
export const motion=()=>({vy:0,grounded:true})
export type Motion=ReturnType<typeof motion>
export function launch(m:Motion) {
  if(!m.grounded) return
  m.grounded=false
  m.vy=4.55
}
function slide(p:Position,m:Motion,x:number,z:number) {
  if(x<ground[0]||x>ground[2]||z<ground[1]||z>ground[3]) return
  const near=contacts(x,z)
  let y=p.y
  if(m.grounded) {
    let support=0,centre=0
    for(const [a,b,c,d,,top] of near) {
      if(top>p.y+step) continue
      support=Math.max(support,top)
      if(x>=a&&x<=c&&z>=b&&z<=d) centre=Math.max(centre,top)
    }
    // Use the foot centre on stairs, keep the rim underfoot until clear of a drop.
    const floor=centre>=p.y-step?centre:support
    if(floor>=p.y-step) y=floor
  }
  if(near.some(([,,,,base,top])=>base<y+body && top>y+(m.grounded?step:0))) return
  p.x=x; p.z=z; p.y=y
}
export function travel(p:Position,m:Motion,vx:number,vz:number,dt:number) {
  const count=Math.ceil(dt*120)
  if(!count) return
  const h=dt/count
  for(let i=0;i<count;i++) {
    if(vx) slide(p,m,p.x+vx*h,p.z)
    if(vz) slide(p,m,p.x,p.z+vz*h)
    const near=contacts(p.x,p.z)
    let floor=0, ceiling=Infinity
    for(const [,,,,base,top] of near) {
      if(top<=p.y) floor=Math.max(floor,top)
      if(base>=p.y+body) ceiling=Math.min(ceiling,base-body)
    }
    m.vy-=9.81*h
    p.y=Math.min(ceiling,p.y+m.vy*h)
    if(p.y>=ceiling) m.vy=0
    m.grounded=p.y<=floor
    if(m.grounded) {p.y=floor;m.vy=0}
  }
}

// Find the highest clear landing at a point, including stacked upper rooms.
export function landing(x:number,z:number) {
  if(x<ground[0]||x>ground[2]||z<ground[1]||z>ground[3]) return
  const near=contacts(x,z)
  let y=0
  for(const [a,b,c,d,,top] of near)
    if(x>=a&&x<=c&&z>=b&&z<=d) y=Math.max(y,top)
  if(!near.some(box=>box[5]>y)) return {x,y,z}
}
export function roof(p:Position) {
  let best:Position|undefined, score=Infinity
  for(const [a,b,c,d,base,top] of terrain) {
    const onMound=a>=-96 && c<=0 && b>=-30 && d<=65
    if(c-a<2||d-b<2||top-base<.25||top<(onMound?9.7:2.6)||c-a>35||d-b>35) continue
    const x=Math.min(c-.65,Math.max(a+.65,p.x))
    const z=Math.min(d-.65,Math.max(b+.65,p.z))
    const dist=Math.hypot(x-p.x,z-p.z)
    if(dist>=score) continue
    const hit=landing(x,z)
    if(hit && hit.y>=top) {best=hit;score=dist}
  }
  return best
}
