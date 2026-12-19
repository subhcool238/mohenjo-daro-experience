import * as T from 'three'

// Direct hits always win, including an occluding wall. Only extend touch
// targets onto the top of the display mat around its small artifacts.
export function identify(model:T.Group) {
  const items=new Map<string,T.Box3>()
  model.traverse(node=>{
    const id=node.userData.inspect
    if(!['weights','seal','ornaments','cart'].includes(id)) return
    if(!items.has(id)) items.set(id,new T.Box3())
    items.get(id)!.expandByObject(node)
  })
  const point=new T.Vector3()
  return (hit:T.Intersection|undefined):string|undefined=>{
    if(!hit) return
    const {object,point:p}=hit
    if(object.userData.inspect) return object.userData.inspect
    // Some steps and coping blocks share instanced geometry across zones.
    if(object instanceof T.InstancedMesh && p.x>=-88.2 && p.x<=-37.8 && p.z>=19.8 && p.z<=47.2) return 'foundation'
    if(object instanceof T.InstancedMesh && p.x< -28 && p.x> -36 && Math.abs(p.z)<6.5) return 'bath'
    if(!object.name.startsWith('CourtBench_') || p.y<.675) return
    let nearest=.048, selected
    for(const [id,box] of items) {
      point.set(p.x,box.min.y,p.z)
      const distance=box.distanceToPoint(point)
      if(distance<nearest) {
        nearest=distance
        selected=id
      }
    }
    return selected
  }
}
