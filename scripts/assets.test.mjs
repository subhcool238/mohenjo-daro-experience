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
