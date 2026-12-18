import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import registry from '../src/history/registry.json' with { type: 'json' }
import world from '../src/town.json' with { type: 'json' }

const data = readFileSync(new URL('../public/models/town.glb', import.meta.url))
const gltf = JSON.parse(data.toString('utf8',20,20+data.readUInt32LE(12)))

test('all 10 objects and the foundation have meshes, framing, and reviewed evidence',()=>{
  const keys=Object.keys(registry.cards).sort()
  assert.equal(keys.length,11)
  assert.deepEqual(Object.keys(world.views).sort(),keys)
  assert.deepEqual([...new Set(gltf.nodes.map(n=>n.extras.inspect).filter(Boolean))].sort(),keys)
  for(const node of gltf.nodes) {
    assert.ok(gltf.meshes[node.mesh]?.primitives.length,node.name)
    assert.match(node.extras.confidence,/Reconstruction/)
    for(const id of node.extras.evidence.split(',')) {
      assert.equal(registry.claims[id]?.status,'verified',id)
    }
  }
  for(const [eye,target] of Object.values(world.views)) {
    assert.ok(Math.hypot(...eye.map((v,i)=>v-target[i]))>.04)
  }
})

test('count every GPU instance against the geometry budget',()=>{
  let triangles=0, instances=0, groups=0
  for (const node of gltf.nodes) {
    const attrs=node.extensions?.EXT_mesh_gpu_instancing.attributes
    const n=attrs?gltf.accessors[attrs.TRANSLATION].count:1
    if(attrs) {
      instances+=n
      groups++
      for(const a of Object.values(attrs)) assert.equal(gltf.accessors[a].count,n)
    }
    for(const p of gltf.meshes[node.mesh].primitives) {
      assert.ok(gltf.materials[p.material])
      triangles+=n*gltf.accessors[p.indices].count/3
    }
  }
  console.log({triangles,instances,groups,meshes:gltf.meshes.length,materials:gltf.materials.length,bytes:data.length})
  assert.ok(groups>0&&instances>1000)
  assert.ok(triangles<400000)
})

function vectorAccessor(id) {
  const accessor=gltf.accessors[id]
  assert.equal(accessor.type,'VEC3')
  assert.equal(accessor.componentType,5126)
  const view=gltf.bufferViews[accessor.bufferView]
  const offset=28+data.readUInt32LE(12)+(view.byteOffset||0)+(accessor.byteOffset||0)
  return Array.from({length:accessor.count},(_,i)=>[0,1,2].map(
    j=>data.readFloatLE(offset+i*(view.byteStride||12)+4*j)))
}

test('reflect only the two Blender surfaces at their exported world heights',()=>{
  assert.deepEqual(Object.keys(world.water).sort(),['bath','well'])
  const waters=gltf.nodes.filter(n=>n.extras.water)
  assert.equal(waters.length,2)
  for(const node of waters) {
    const [x,y,z]=world.water[node.extras.water]
    const points=vectorAccessor(gltf.meshes[node.mesh].primitives[0].attributes.POSITION)
    assert.ok(points.every(p=>Math.abs(p[1]-y)<1e-5))
    for(const [axis,expected] of [[0,x],[2,z]]) {
      const coords=points.map(p=>p[axis])
      assert.ok(Math.abs((Math.min(...coords)+Math.max(...coords))*.5-expected)<1e-5)
    }
  }
})

test('all opaque meshes carry baked UVs and every linked brick has a visibility sample',()=>{
  for(const node of gltf.nodes) {
    if(node.extras.water) continue
    for(const p of gltf.meshes[node.mesh].primitives) {
      const uv=gltf.accessors[p.attributes.TEXCOORD_1]
      assert.equal(uv.type,'VEC2')
      assert.equal(uv.count,gltf.accessors[p.attributes.POSITION].count)
    }
    if(node.extensions?.EXT_mesh_gpu_instancing) {
      const positions=vectorAccessor(node.extensions.EXT_mesh_gpu_instancing.attributes.TRANSLATION)
      for(const pos of positions) {
        const key=pos.map(v=>Math.round(v*1000)).join(',')
        assert.ok([0,1].includes(node.extras.visibility[key]),key)
      }
    }
  }
  for(const id of ['lower','upper']) {
    const png=readFileSync(new URL('../public/sun/'+id+'.png',import.meta.url))
    assert.equal(png.readUInt32BE(16),2048)
    assert.equal(png.readUInt32BE(20),2048)
  }
})
