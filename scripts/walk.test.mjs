import test from 'node:test'
import assert from 'node:assert/strict'
import {move,position,place,route,legs,stops,total,speed} from '../src/walk.ts'

function check(p,x,z,y) {
  assert.ok(Math.hypot(p.x-x,p.z-z)<1e-5, JSON.stringify({p,x,z}))
  if(y!==undefined) assert.ok(Math.abs(p.y-y)<.001,JSON.stringify({p,y}))
}

test('full guided route at 60Hz and in reverse, including both house doors and 40 steps',()=>{
  const p=position()
  let ascent=0
  for(const reverse of [false,true]) {
    for(let j=0;j<legs.length;j++) {
      const i=reverse?legs.length-1-j:j
      const l=legs[i], n=Math.ceil(l.length/speed*60)
      for(let k=0;k<n;k++) {
        const last=p.y
        move(p,l.dx/n*(reverse?-1:1),l.dz/n*(reverse?-1:1))
        if (!reverse && p.y>last) ascent+=p.y-last
      }
      const end=reverse?i:i+1
      check(p,...route[end])
      if (stops.some(s=>s[1]===end)) check(p,...route[end],position(end).y)
    }
  }
  console.log({metres:total,seconds:total/speed,ascent})
  assert.ok(total/speed>=180 && total/speed<=240)
})

test('court stairs reach the roof, guard edges and descend',()=>{
  const p=position(4)
  move(p,0,-5.4)
  move(p,-13,0)
  check(p,76,-15.4,3.42)
  move(p,13,0)
  check(p,89,-15.4,.08)
  move(p,-7,0)
  const start=p.z
  move(p,0,5)
  assert.ok(p.z<start+1.1 && p.y>1)
})

test('empty Bath can be crossed on the steps and cannot be entered over the side',()=>{
  const p=position(17)
  move(p,0,-7.6)
  check(p,-32,0,4.8)
  move(p,0,-7.6)
  check(p,-32,-7.6,7.2)
  const side=position(19)
  move(side,0,7)
  move(side,-10,0)
  assert.ok(side.x>=-28.5 && side.y===7.29)
})

test('well and wall block motion, wall sliding works and diagonal input cannot tunnel',()=>{
  const p=place(1)
  move(p,0,-20)
  assert.ok(p.z>-.5 && p.z<-.2)
  const q=place(2,0.01)
  move(q,-1,20)
  assert.ok(q.z<1.5 && q.x<119)
  move(q,0,-20)
  assert.ok(q.z>-1.5)
})
