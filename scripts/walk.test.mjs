import test from 'node:test'
import assert from 'node:assert/strict'
import {walkingFloor,travel,motion,launch,roof,landing,move,position,place,route,legs,total,speed,eyeHeight} from '../src/walk.ts'

import world from '../src/town.json' with { type: 'json' }

test('the walking eye clears the water in both directions at the deepest tread',()=>{
  const p=position(17)
  for(const sign of [-1,1]) {
    let lowest=Infinity
    for(let i=0;i<304;i++) {
      move(p,0,sign*.05)
      lowest=Math.min(lowest,p.y+eyeHeight-world.water.bath[1])
    }
    assert.ok(lowest>.25&&lowest<.30)
    check(p,-32,sign*7.6,7.2)
  }
})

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
      check(p,...route[end],position(end).y)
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

test('Bath can be crossed on the steps and cannot be entered over the side',()=>{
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

test('sample walkable space on a 20 cm grid for leaks and disconnected levels',()=>{
  const queue=[position()]
  const seen=new Set()
  const key=p=>[Math.round(p.x*5),Math.round(p.z*5),p.y].join(',')
  seen.add(key(queue[0]))
  const directions=[[.2,0],[-.2,0],[0,.2],[0,-.2]]
  for(const p of queue) {
    assert.ok(p.x<=142 && p.x>=-96 && p.z>=-30 && p.z<=65)
    assert.ok(p.y>=.5 || p.x>=13)
    assert.ok(p.x<=69.75 || p.z<=3)
    for(const [dx,dz] of directions) {
      const next={...p}
      move(next,dx,dz)
      if(Math.hypot(next.x-p.x,next.z-p.z)<.199) continue
      const id=key(next)
      if(!seen.has(id)) {
        queue.push(next)
        seen.add(id)
      }
    }
  }
  for (const p of [position(24),{x:-32,z:0,y:4.8},{x:76,z:-15.4,y:3.42}]) {
    assert.ok(seen.has(key(p)),key(p))
  }
  console.log('sampled positions',seen.size)
})

import {acoustics,stride} from '../src/acoustics.ts'
test('sound follows roof spans, stair flights, paving and the pool waterline',()=>{
  const at=(x,z,y)=>acoustics({x,z,y})
  assert.equal(at(137,0,0).floor,'earth')
  assert.equal(at(117,1.2,.09).floor,'brick')
  assert.equal(at(83,-10,.08).indoors,false)
  assert.equal(at(84,-4,.19).indoors,true)
  assert.equal(at(74,-10,.08).indoors,true)
  assert.equal(at(74,-10,3.42).indoors,false)
  assert.equal(at(81,-15,1.78).floor,'stone')
  assert.equal(at(7,37,3.6).floor,'stone')
  assert.deepEqual(at(-32,8,7.2),{floor:'brick',indoors:false,bath:true})
  assert.equal(at(-32,5.4,6.675).floor,'stone')
  assert.equal(at(-32,0,4.8).floor,'water')
})
test('step spacing depends on distance and surface',()=>{
  assert.equal(stride(0,'earth').step,false)
  assert.equal(stride(.45,'earth').step,false)
  assert.equal(stride(.75,'stone').step,true)
  assert.ok(Math.abs(stride(1.12,'earth').remainder-.06)<1e-6)
})

import {proximity} from '../src/acoustics.ts'
test('local sound fades continuously to silence at the edge of its radius',()=>{
  assert.deepEqual([0,3,6,10].map(d=>proximity(d,6)),[1,.5,0,0])
  for(let i=1;i<=60;i++) assert.ok(proximity(i/10,6)<proximity((i-1)/10,6))
})

import {duration, passage, stops, secondsPerStop} from '../src/walk.ts'
test('the six short visits have clear, walkable paths without a long transfer',()=>{
  assert.equal(duration,24)
  for(const [i,[name,start]] of stops.entries()) {
    const p=position(start)
    for(let frame=0;frame<=secondsPerStop*60;frame++) {
      const target=passage(i,frame/60)
      if(frame) assert.ok(Math.hypot(target.x-p.x,target.z-p.z)<.02,name)
      move(p,target.x-p.x,target.z-p.z)
      check(p,target.x,target.z)
    }
  }
})

test('manual jump clears the roof edge, then gravity lands on the lane',()=>{
  const p=roof({x:133.486,y:0,z:0}), m=motion()
  assert.equal(p.y,3.3)
  launch(m)
  travel(p,m,0,-2,.35)
  assert.ok(p.y>4 && !m.grounded)
  const vy=m.vy
  launch(m)
  assert.equal(m.vy,vy)
  travel(p,m,0,-2,1.25)
  assert.ok(m.grounded && p.y===0)
  travel(p,m,0,3,3)
  assert.ok(p.z<2.7)
})

test('manual ascent, roof jump and descent outside the courtyard',()=>{
  const p={x:89,z:-15.4,y:.08},m=motion()
  travel(p,m,-2,0,6.5)
  check(p,76,-15.4,3.42)
  launch(m)
  travel(p,m,0,-3.28,2)
  assert.ok(p.z< -18 && p.y===0 && m.grounded)
})

test('manual walk over the Bath edge, fall, then wade out on the stairs',()=>{
  const p={x:-27,y:7.2,z:0},m=motion()
  travel(p,m,-2,0,2.5)
  check(p,-32,0,4.8)
  travel(p,m,0,-1,7.6)
  check(p,-32,-7.6,7.2)
})

test('outer settlement blocks support landings',()=>{
  const p=landing(-151,-92)
  assert.ok(p && p.y>2)
  const y=p.y
  travel(p,motion(),0,0,1)
  assert.equal(p.y,y)
})

test('Bath eye path has no sudden risers in either direction',()=>{
  for(const sign of [-1,1]) {
    let y=7.2
    for(let i=0;i<=400;i++) {
      const next=walkingFloor({x:-32,z:sign*(6-i/100),y:4.8})
      assert.ok(Math.abs(next-y)<.01)
      y=next
    }
    assert.equal(y,4.8)
  }
})

test('running jump across a street lands on the opposite roof',()=>{
  const p=landing(-138.6,-92),m=motion()
  assert.equal(p.y,3.5211)
  launch(m)
  travel(p,m,3.28,0,1.1)
  assert.ok(m.grounded && p.x> -136)
  assert.equal(p.y,3.6687)
})
