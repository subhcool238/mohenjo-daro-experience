import assert from 'node:assert/strict'
import test from 'node:test'
import {readFile} from 'node:fs/promises'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import world from '../src/town.json' with {type:'json'}
import {eyeHeight,move,position} from '../src/walk.ts'
import {visibility} from '../src/visibility.ts'
import {identify} from '../src/picking.ts'
import {movingQuality} from '../src/quality.ts'

const bytes=await readFile(new URL('../public/models/town.glb',import.meta.url))
const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
scene.updateMatrixWorld()
const camera=new T.PerspectiveCamera(66,1.6,.04,340)
const ray=new T.Raycaster()
ray.far=14
const groups=[]
scene.traverse(node=>{
  if(node.isInstancedMesh) {
    const sun=Float32Array.from({length:node.count},(_,i)=>i)
    node.geometry.setAttribute('sunVisibility',new T.InstancedBufferAttribute(sun,1))
    groups.push([node,node.instanceMatrix.array.slice(),node.count])
  }
})
const cull=visibility(scene)
const subject=identify(scene)

// Depart a checked route point on foot, stop short of each prop and aim
// at visible geometry. No close-up camera or teleport to the artifact.
const approaches={
  brick:[0,133.3,1.1],
  drain:[1,125.5,.4],
  well:[1,130,0,[130,.91,-.75]],
  bathing:[6,84.5,-5],
  pottery:[5,81.8,-9.8,[79.81,.52,-9.08]],
  weights:[5,85.19,-11.3,[85.218,.713,-12.39]],
  seal:[5,85,-11.3],
  cart:[5,84,-11.3,[84.16,.79,-12.23]],
  ornaments:[5,85.6,-11.3,[85.57,.709,-12.19]],
  bath:[17,-32,7.6,[-32,6.12,0]],
  foundation:[24,-52,17,[-52,8.35,20]],
}
test('every card has a direct unobstructed ray from the walking route',()=>{
  assert.deepEqual(Object.keys(approaches).sort(),Object.keys(world.views).sort())
  const hits={}
  for(const [id,[index,x,z,target=world.views[id][1]]] of Object.entries(approaches)) {
    const p=position(index)
    move(p,x-p.x,0)
    move(p,0,z-p.z)
    assert.ok(Math.hypot(x-p.x,z-p.z)<.001,id)
    camera.position.set(x,p.y+eyeHeight,z)
    camera.lookAt(...target)
    const look=new T.Vector3(...target).sub(camera.position).normalize()
    assert.ok(Math.abs(Math.asin(look.y))<1.35,id)
    cull(camera,false)
    ray.setFromCamera(new T.Vector2(),camera)
    const hit=ray.intersectObject(scene,true)[0]
    assert.ok(hit?.object.visible,id)
    hits[id]=subject(hit)
    if(id!=='ornaments' && id!=='foundation') assert.equal(hit.object.userData.inspect,id)
  }
  assert.deepEqual(hits,Object.fromEntries(Object.keys(approaches).map(id=>[id,id])))
})

test('a tap in a bangle opening selects the ornaments without selecting unrelated furniture',()=>{
  const mat=scene.getObjectByName('CourtBench_Reed')
  const point=new T.Vector3(85.57,.69,-12.19)
  assert.equal(subject({object:mat,point}),'ornaments')
  assert.equal(subject({object:new T.Mesh(),point}),undefined)
  point.set(84.7,.69,-12.19)
  assert.equal(subject({object:mat,point}),undefined)
})

test('compacted transforms retain their matching baked sun through turns and aerial view',()=>{
  const counts=[]
  for(const [x,y,z,a,b,c] of [[138,1.6,0,130,1,0],[-32,8.8,7.6,-32,6,0],
     [15,92,60,6,4,13],[138,1.6,0,130,1,0]]) {
    camera.position.set(x,y,z)
    camera.lookAt(a,b,c)
    cull(camera,y>35)
    let total=0
    for(const [mesh,original,n] of groups) {
      assert.ok(mesh.count<=n)
      total+=mesh.count
      const attr=mesh.geometry.getAttribute('sunVisibility')
      for(let i=0;i<mesh.count;i++) {
        const j=attr.getX(i)
        for(let k=0;k<16;k++) assert.equal(mesh.instanceMatrix.array[i*16+k],original[j*16+k])
      }
    }
    counts.push(total)
  }
  assert.equal(counts[0],counts[3])
  assert.ok(counts[2]>counts[0] && counts[2]>counts[1] && Math.min(...counts)>0)
})

test('moving resolution is bounded and returns to full quality when still',()=>{
  const quality=movingQuality()
  assert.equal(quality(16,true),1)
  for(let i=0;i<32;i++) quality(100,true)
  assert.equal(quality(100,true),.56)
  assert.equal(quality(0,false),1)
  for(let i=0;i<600;i++) quality(17,true)
  assert.equal(quality(17,true),1)
})
