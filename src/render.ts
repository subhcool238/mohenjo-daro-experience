import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { solids } from './walk'

const loader = new T.TextureLoader()
async function surface(name:string) {
  const texture=await loader.loadAsync(import.meta.env.BASE_URL+'surfaces/'+name+'.jpg')
  texture.colorSpace=T.SRGBColorSpace
  texture.wrapS=texture.wrapT=T.RepeatWrapping
  texture.anisotropy=4
  return texture
}

// Lightweight contact shade on the two primary walking levels.
function shadeMap(level:number) {
  const canvas=document.createElement('canvas')
  canvas.width=2048
  canvas.height=1024
  const ctx=canvas.getContext('2d')!
  ctx.fillStyle='white'
  ctx.fillRect(0,0,2048,1024)
  ctx.filter='blur(4px)'
  ctx.fillStyle='#666'
  for(const [x,z,X,Z,b,t] of solids) {
    if (b<=level+.12 && t>=level+.4)
      ctx.fillRect((x+100)*8,(z+40)*8,(X-x)*8,(Z-z)*8)
  }
  return new T.CanvasTexture(canvas)
}

// Local contact detail for objects smaller than a texel on the town mask.
// Stamp the actual projected footprints at the receiving surface.
function contacts(model:T.Group, x:number,z:number,width:number,depth:number,
                  floor:number,names:string[]) {
  const canvas=document.createElement('canvas')
  canvas.width=1024
  canvas.height=512
  const ctx=canvas.getContext('2d')!
  const u=(v:number)=>(v-x)/width, v=(value:number)=>(value-z)/depth
  ctx.fillStyle='white'
  ctx.fillRect(0,0,1024,512)
  ctx.fillStyle='#333'
  const point=new T.Vector3()
  model.traverse(node=>{
    if(!(node instanceof T.Mesh)||!names.includes(node.userData.inspect||node.name.split('_')[0])) return
    const g=node.geometry, p=g.attributes.position
    const indices=g.index
    for(let i=0;i<(indices?.count??p.count);i+=3) {
      ctx.beginPath()
      for(let j=0;j<3;j++) {
        point.fromBufferAttribute(p,indices?indices.getX(i+j):i+j).applyMatrix4(node.matrixWorld)
        if(point.y>floor+width*.042) break
        const px=1024*u(point.x), py=512*v(point.z)
        if(!j) ctx.moveTo(px,py)
        else ctx.lineTo(px,py)
        if(j===2) ctx.fill()
      }
    }
  })
  const blur=document.createElement('canvas')
  blur.width=1024
  blur.height=512
  const soft=blur.getContext('2d')!
  soft.fillStyle='white'
  soft.fillRect(0,0,1024,512)
  soft.filter='blur(10px)'
  soft.drawImage(canvas,0,0)
  soft.filter='blur(2px)'
  soft.globalCompositeOperation='multiply'
  soft.drawImage(canvas,0,0)
  const map=new T.CanvasTexture(blur)
  map.channel=1
  return {map,u,v}
}

async function prepare(model:T.Group) {
  const [brick,earth,clay,grain]=await Promise.all(['course','soil','fired','grain'].map(surface))
  const lower=shadeMap(0), upper=shadeMap(7.2)
  model.updateMatrixWorld()
  const mat=contacts(model,83.3,-13.15,3.4,1.7,.692,['seal','weights','ornaments','cart'])
  const pots=contacts(model,78,-10,4,2,.08,['pottery','Grinding'])
  const sample=contacts(model,132.95,1.99,.74,.37,.09,['brick'])
  model.traverse(node=>{
    if(!(node instanceof T.Mesh)) return
    const name=node.material.name
    const g=node.geometry, p=g.attributes.position, n=g.attributes.normal
    const uv=[],uv1=[],colors=[]
    const material=new T.MeshLambertMaterial({color:node.material.color,vertexColors:true})
    const level=name==='Earth'?0:name==='Ochre'&&node.name.startsWith('Citadel')?7.2:-1
    const masonry=['Brick','Ochre','Clay','Light','Base','Paving','Coping'].includes(name)
    const wood=['Beam','Board','Bark','Door','Lash','Reed'].includes(name)
    const loose=name==='Earth'||name==='Dust'||name==='Ridge'
    const unit=node instanceof T.InstancedMesh
    const small=['cart','weights','seal','ornaments','brick'].includes(node.userData.inspect)
    const mask=node.name.startsWith('CourtBench_')?mat:
      node.name.startsWith('Courtyard')&&name==='Paving'?pots:
      node.name.startsWith('Covered')?sample:null
    if(mask) material.aoMap=mask.map
    if (level>=0) {
      material.aoMap=level===0?lower:upper
      material.aoMap.channel=1
    }
    material.map=masonry?brick:wood?grain:loose?earth:clay
    const v=new T.Vector3()
    for(let i=0;i<p.count;i++) {
      v.fromBufferAttribute(p,i).applyMatrix4(node.matrixWorld)
      const horizontal=Math.abs(n.getY(i))>.9
      const u=Math.abs(n.getX(i))>.7?v.z:v.x
      const scale=unit ? 2 : small ? .14 : masonry ? 4.48 : loose ? 2.3 :
        node.name.startsWith('CourtBench_') ? .38 : wood ? 1.4 : .8
      const vertical=horizontal?v.z:v.y
      // Use 2:1 paving modules on horizontal surfaces, 4:1 courses on walls.
      uv.push(u/scale,vertical/scale*(masonry&&horizontal ? .5 : 1))
      if(mask) uv1.push(mask.u(v.x),1-mask.v(v.z))
      else uv1.push((v.x+100)/256,1-(v.z+40)/128)
      const y=v.y-(v.x<=0?7.2:0)
      const base=unit||small||horizontal?1:.76+.24*Math.min(1,Math.max(0,y/2.2))
      const shade=base*(node.userData.inspect==='pottery' ? .69+.31*Math.min(1,(y-.08)*5) : 1)
      colors.push(shade,shade,shade)
    }
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setAttribute('uv1',new T.Float32BufferAttribute(uv1,2))
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    node.material=material
    node.receiveShadow=true
    node.castShadow=name!=='Earth'&&name!=='Ridge'
  })
}

export async function createView(canvas:HTMLCanvasElement) {
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate=false
  const camera=new T.PerspectiveCamera(66,1,.04,340)
  const scene=new T.Scene()
  scene.fog=new T.FogExp2(0xffe3bb,.013)
  const {scene:model}=await new GLTFLoader().loadAsync(import.meta.env.BASE_URL+'models/town.glb')
  await prepare(model)
  scene.add(model)
  const sun=new T.DirectionalLight(0xffe3b6,2.62)
  sun.castShadow=true
  sun.shadow.mapSize.set(2048,2048)
  Object.assign(sun.shadow.camera,{left:-27,right:27,top:27,bottom:-27,near:1,far:145})
  sun.shadow.normalBias=.018
  sun.shadow.bias=-.00016
  scene.add(sun,sun.target,new T.HemisphereLight(0xfff5e8,0xffd6be,1.61))
  function resize() {
    camera.aspect=canvas.clientWidth/canvas.clientHeight
    camera.fov=camera.aspect<1?79:66
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
    renderer.setSize(canvas.clientWidth,canvas.clientHeight,false)
  }
  resize()
  const ray=new T.Raycaster()
  function pick(x:number,y:number):string|undefined {
    ray.setFromCamera(new T.Vector2(2*x/canvas.clientWidth-1,1-2*y/canvas.clientHeight),camera)
    ray.far=14
    const hit=ray.intersectObject(model,true)[0]
    if(!hit) return
    // Some steps and coping blocks are GPU instances shared between zones.
    if(hit.object instanceof T.InstancedMesh && hit.point.x< -28 && hit.point.x> -36 &&
       Math.abs(hit.point.z)<6.5) return 'bath'
    return hit.object.userData.inspect
  }
  return {resize,pick,draw(x:number,y:number,z:number,yaw:number,pitch:number,study=false) {
    const fov=study?(camera.aspect<1?86:53):(camera.aspect<1?79:66)
    const near=study ? .004 : .04
    if(camera.fov!==fov || camera.near!==near) {
      camera.near=near
      camera.fov=fov
      camera.updateProjectionMatrix()
    }
    camera.position.set(x,y,z)
    camera.rotation.set(pitch,-yaw,0,'YXZ')
    if(!sun.shadow.map || sun.target.position.distanceToSquared(camera.position)>36) {
      sun.target.position.copy(camera.position)
      sun.position.copy(camera.position).add(new T.Vector3(52,36,31))
      renderer.shadowMap.needsUpdate=true
    }
    canvas.style.background='linear-gradient(#83aec1 '+(2+pitch*75)+'%, #fff0cf '+(51+pitch*75)+'%)'
    renderer.render(scene,camera)
  }}
}
