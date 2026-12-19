import * as T from 'three'

// The exported batches span the entire city. Keep one draw per material and
// form, compacting just the visible transforms and matching sun samples.
function brickBatch(mesh:T.InstancedMesh) {
  const matrix=mesh.instanceMatrix
  const sun=mesh.geometry.getAttribute('sunVisibility') as T.InstancedBufferAttribute
  matrix.setUsage(T.DynamicDrawUsage)
  sun.setUsage(T.DynamicDrawUsage)
  const transforms=matrix.array.slice(), sunlight=sun.array.slice()
  mesh.computeBoundingSphere()
  const transform=new T.Matrix4()
  const bounds=Array.from({length:mesh.count},(_,i)=>{
    mesh.getMatrixAt(i,transform)
    return mesh.geometry.boundingSphere!.clone().applyMatrix4(transform).applyMatrix4(mesh.matrixWorld)
  })
  const visible=new Int32Array(bounds.length).fill(-1)
  return (eye:T.Vector3,frustum:T.Frustum,aerial:boolean)=>{
    let count=0, changed=false
    for(let i=0;i<bounds.length;i++) {
      const sphere=bounds[i]
      if(!aerial && eye.distanceToSquared(sphere.center)>52*52) continue
      if(!frustum.intersectsSphere(sphere)) continue
      if(visible[count]!==i) {
        visible[count]=i
        for(let j=0;j<16;j++) matrix.array[16*count+j]=transforms[16*i+j]
        sun.array[count]=sunlight[i]
        changed=true
      }
      count++
    }
    mesh.count=count
    mesh.visible=count>0
    if(changed) {
      matrix.needsUpdate=true
      sun.needsUpdate=true
    }
  }
}

export function visibility(model:T.Group) {
  const batches:ReturnType<typeof brickBatch>[]=[]
  const objects:{mesh:T.Mesh,box:T.Box3,range:number}[]=[]
  const frustum=new T.Frustum(), pv=new T.Matrix4(), previous=new T.Matrix4()
  model.traverse(node=>{
    if(!(node instanceof T.Mesh)||node.userData.water) return
    if(node instanceof T.InstancedMesh) {
      batches.push(brickBatch(node))
      return
    }
    const tiny=/^(pottery|weights|seal|cart|ornaments|bathing|brick)$/.test(node.userData.inspect)
    const detail=/^(CourtBench|Grinding|well_|LaneShards|bath_|HouseWear|StreetWear|LaneWear)/.test(node.name)
    const skyline=/^Surroundings|^Lane_Earth/.test(node.name)
    objects.push({mesh:node,box:new T.Box3().setFromObject(node),
                  range:tiny?18:detail?30:skyline?Infinity:95})
  })
  return (camera:T.PerspectiveCamera,aerial:boolean)=>{
    camera.updateMatrixWorld()
    pv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    if(previous.equals(pv)) return
    previous.copy(pv)
    frustum.setFromProjectionMatrix(pv)
    for(const batch of batches) batch(camera.position,frustum,aerial)
    for(const {mesh,box,range} of objects) {
      mesh.visible=aerial?!mesh.name.startsWith('Surroundings_Ridge'):box.distanceToPoint(camera.position)<=range
    }
  }
}
