import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { solids } from './walk'

// A repeatable, low-contrast course pattern helps read scale in the blockout.
function surface(masonry:boolean) {
  const canvas=document.createElement('canvas')
  const s=512
  canvas.width=canvas.height=s
  const ctx=canvas.getContext('2d')!
  ctx.fillStyle=masonry?'#c9c9c9':'#efefef'
  ctx.fillRect(0,0,s,s)
  let seed=138
  const noise=()=> (seed=seed*16807%2147483647)/2147483647
  if(masonry) for(let row=0;row<32;row++) for(let col=-1;col<8;col++) {
    const value=Math.round(223+noise()*30)
    ctx.fillStyle='rgb('+[value,value,value]+')'
    const x=col*64+row%2*32
    ctx.fillRect(x+1,row*16+1,63,15)
    ctx.fillStyle='rgba(255,255,255,.48)'
    ctx.fillRect(x+1,row*16+1,63,1)
  }
  const pixels=ctx.getImageData(0,0,s,s)
  for(let i=0;i<pixels.data.length;i+=4) {
    const v=(noise()+noise()-1)*(masonry?15:24)
    for(let c=0;c<3;c++) pixels.data[i+c]+=v
  }
  ctx.putImageData(pixels,0,0)
  const texture=new T.CanvasTexture(canvas)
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

function prepare(model:T.Group) {
  const brick=surface(true), earth=surface(false)
  const lower=shadeMap(0), upper=shadeMap(7.2)
  model.updateMatrixWorld()
  model.traverse(node=>{
    if(!(node instanceof T.Mesh)) return
    const name=node.material.name
    const g=node.geometry, p=g.attributes.position, n=g.attributes.normal
    const uv=[],uv1=[],colors=[]
    const material=new T.MeshLambertMaterial({color:node.material.color,vertexColors:true})
    const level=name==='Earth'?0:name==='Ochre'&&node.name.startsWith('Citadel')?7.2:-1
    const masonry=!['Earth','Beam','Door','Deep','Distant','Ridge','Channel'].includes(name)
    if (level>=0) {
      material.aoMap=level===0?lower:upper
      material.aoMap.channel=1
    }
    material.map=masonry?brick:earth
    const v=new T.Vector3()
    for(let i=0;i<p.count;i++) {
      v.fromBufferAttribute(p,i).applyMatrix4(node.matrixWorld)
      const horizontal=Math.abs(n.getY(i))>.9
      const u=Math.abs(n.getX(i))>.7?v.z:v.x
      const scale=masonry?2.24:5
      uv.push(u/scale,(horizontal?v.z:v.y)/scale)
      uv1.push((v.x+100)/256,1-(v.z+40)/128)
      const y=v.y-(v.x<=0?7.2:0)
      const shade=horizontal?1:.69+.31*Math.min(1,Math.max(0,y/3))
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
  prepare(model)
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
  return {resize,draw(x:number,y:number,z:number,yaw:number,pitch:number) {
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
