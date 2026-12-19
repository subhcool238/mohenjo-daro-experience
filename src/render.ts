import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { solids } from './walk'
import { identify } from './picking'
import { visibility } from './visibility'
import { waterView } from './water'
import world from './town.json' with { type: 'json' }

const loader = new T.TextureLoader()
async function surface(name:string) {
  const texture=await loader.loadAsync(import.meta.env.BASE_URL+'surfaces/'+name+'.jpg')
  texture.colorSpace=name.endsWith('-normal')?T.NoColorSpace:T.SRGBColorSpace
  texture.wrapS=texture.wrapT=T.RepeatWrapping
  texture.anisotropy=4
  return texture
}

// The PNG is linear data. glTF already reverses Blender's vertical UV
// convention when exporting TEXCOORD_1. Preserve that orientation here.
async function daylight(region:string) {
  const map=await loader.loadAsync(import.meta.env.BASE_URL+'sun/'+region+'.png')
  map.flipY=false
  map.channel=1
  map.generateMipmaps=false
  map.minFilter=T.LinearFilter
  return map
}

function applyBake(material:T.MeshLambertMaterial, atlas:T.Texture) {
  material.lightMap=atlas
  material.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <common>',`
        #include <common>
        #ifdef USE_INSTANCING
          attribute float sunVisibility;
          varying vec3 unitPosition;
        #endif
      `).replace('#include <uv_vertex>',`
        #include <uv_vertex>
        #ifdef USE_INSTANCING
          unitPosition=position;
          // Select the shaded or sunlit row in the atlas palette.
          vLightMapUv.y=1.-(1.+2.*sunVisibility)/2048.;
        #endif
      `)
    shader.fragmentShader=shader.fragmentShader
      .replace('#include <common>',`
        #include <common>
        #ifdef LINKED_BRICK
          varying vec3 unitPosition;
        #endif
      `)
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        #ifdef LINKED_BRICK
          // The instanced geometry is a unit prism with its origin on the bed.
          // Shade the joint and catching edge independently of its world scale.
          vec2 edge=abs(unitPosition.xz);
          float joint=smoothstep(.0,.17,unitPosition.y);
          float corner=smoothstep(.36,.49,min(edge.x,edge.y));
          diffuseColor.rgb*=mix(.28,1.,joint)*(1.-.39*corner);
        #endif
      `)
      .replace('#include <lights_fragment_maps>',`
        vec2 exposure=texture2D(lightMap,vLightMapUv).rg;
        reflectedLight.directDiffuse*=exposure.r;
        irradiance*=mix(vec3(.31,.23,.19),vec3(1.),exposure.g);
      `)
  }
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
  map.channel=2
  return {map,u,v}
}

async function prepare(model:T.Group) {
  const [brick,earth,clay,grain,joints,rough,lane,mound]=await Promise.all([
    ...['course','soil','fired','grain','course-normal','rough-normal'].map(surface),
    daylight('lower'),daylight('upper')
  ])
  const lower=shadeMap(0), upper=shadeMap(7.2)
  model.updateMatrixWorld()
  const mat=contacts(model,83.3,-13.15,3.4,1.7,.692,['seal','weights','ornaments','cart'])
  const pots=contacts(model,78,-10,4,2,.08,['pottery','Grinding'])
  const sample=contacts(model,132.95,1.99,.74,.37,.17,['brick'])
  model.traverse(node=>{
    if(!(node instanceof T.Mesh)) return
    if(node.userData.water) return
    const name=node.material.name
    const g=node.geometry, p=g.attributes.position, n=g.attributes.normal
    const uv=[],contactsUV=[],colors=[]
    const material=new T.MeshLambertMaterial({color:node.material.color,vertexColors:true})
    if(!g.attributes.uv1) throw Error('Missing baked UVs on '+node.name)
    applyBake(material,/^(Citadel|Great|Bath)/.test(node.name)?mound:lane)
    const level=name==='Earth'?0:name==='Ochre'&&node.name.startsWith('Citadel')?7.2:-1
    const masonry=['Brick','Ochre','Clay','Light','Base','Paving','Coping'].includes(name)
    const wood=['Beam','Board','Bark','Door','Lash','Reed'].includes(name)
    const loose=name==='Earth'||name==='Dust'||name==='Ridge'
    const unit=node instanceof T.InstancedMesh
    if(unit) {
      Object.assign(material,{defines:{LINKED_BRICK:1}})
      const values=new Float32Array(node.count)
      const transform=new T.Matrix4()
      for(let i=0;i<node.count;i++) {
        node.getMatrixAt(i,transform)
        const key=transform.elements.slice(12,15).map(v=>Math.round(v*1000)).join(',')
        const value=node.userData.visibility?.[key]
        if(value!==0 && value!==1) throw Error('Missing instance sunlight at '+key)
        values[i]=value
      }
      g.setAttribute('sunVisibility',new T.InstancedBufferAttribute(values,1))
    }
    const small=['cart','weights','seal','ornaments','brick'].includes(node.userData.inspect)
    const mask=node.name.startsWith('CourtBench_')?mat:
      node.name.startsWith('Courtyard')&&name==='Paving'?pots:
      node.userData.inspect==='drain'?sample:null
    if(mask) material.aoMap=mask.map
    if (level>=0) {
      material.aoMap=level===0?lower:upper
      material.aoMap.channel=2
    }
    material.map=masonry?brick:wood?grain:loose?earth:clay
    if(!unit && !['Ridge','Distant','Deep','Shadow'].includes(name)) {
      material.normalMap=masonry?joints:rough
      material.normalScale.setScalar(masonry ? 1.38 : wood ? .49 : loose ? .86 : .74)
    }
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
      if(mask) contactsUV.push(mask.u(v.x),1-mask.v(v.z))
      else contactsUV.push((v.x+100)/256,1-(v.z+40)/128)
      const y=v.y-(v.x<=0?7.2:0)
      const base=unit||small||horizontal?1:.76+.24*Math.min(1,Math.max(0,y/2.2))
      const shade=base*(node.userData.inspect==='pottery' ? .69+.31*Math.min(1,(y-.08)*5) : 1)
      colors.push(shade,shade,shade)
    }
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setAttribute('uv2',new T.Float32BufferAttribute(contactsUV,2))
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    node.material=material

  })
}

async function loadTown() {
  const loader=new GLTFLoader()
  const path=import.meta.env.BASE_URL+'models/'
  if(import.meta.env.DEV || typeof DecompressionStream==='undefined') {
    return loader.loadAsync(path+'town.glb')
  }
  const response=await fetch(path+'town.pack')
  if(!response.ok || !response.body) throw Error('Missing compressed town')
  const raw=response.body.pipeThrough(new DecompressionStream('gzip'))
  return loader.parseAsync(await new Response(raw).arrayBuffer(),path)
}

export async function createView(canvas:HTMLCanvasElement) {
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
  const camera=new T.PerspectiveCamera(66,1,.04,340)
  const scene=new T.Scene()
  const haze=new T.FogExp2(0xf5e3cd,.012)
  scene.fog=haze
  const {scene:model}=await loadTown()
  await prepare(model)
  scene.add(model)
  const cull=visibility(model)
  const sun=new T.DirectionalLight(0xffe6bf,4.25)
  sun.position.fromArray(world.sun)
  scene.add(sun,sun.target,new T.HemisphereLight(0xe4eeff,0xffd9b9,1.92))
  const water=waterView(renderer,scene,camera)
  const disc=new T.Vector3()
  function sky(pitch:number) {
    const horizon=50+pitch*75
    const base='linear-gradient(#73acda '+(horizon-48)+'%, #e5ded5 '+(horizon-9)+'%, #ffebc8 '+horizon+'%)'
    disc.copy(sun.position).add(camera.position).project(camera)
    const glow=disc.z<1?'radial-gradient(circle at '+((disc.x+1)*50)+'% '+((1-disc.y)*50)+'%, #fffdf2 0.55vh, #fff4cbeb 0.72vh, #ffdf9980 6vh, transparent 42vh), ':''
    canvas.style.background=glow+base
  }
  const pixels=matchMedia('(pointer: coarse)').matches?820000:2400000
  let quality=1
  function resolution(scale:number) {
    quality=scale
    const w=canvas.clientWidth,h=canvas.clientHeight
    const ratio=Math.min(devicePixelRatio,1.6,Math.sqrt(pixels/(w*h)))
    renderer.setSize(Math.round(w*ratio*scale),Math.round(h*ratio*scale),false)
  }
  function resize() {
    camera.aspect=canvas.clientWidth/canvas.clientHeight
    camera.fov=camera.aspect<1?79:66
    camera.updateProjectionMatrix()
    resolution(1)
  }
  resize()
  const subject=identify(model)
  const ray=new T.Raycaster()
  function pick(x:number,y:number):string|undefined {
    ray.setFromCamera(new T.Vector2(2*x/canvas.clientWidth-1,1-2*y/canvas.clientHeight),camera)
    ray.far=14
    return subject(ray.intersectObject(model,true)[0])
  }
  function surfaceAt(x:number,y:number) {
    ray.setFromCamera(new T.Vector2(2*x/canvas.clientWidth-1,1-2*y/canvas.clientHeight),camera)
    ray.far=camera.far
    const hit=ray.intersectObject(model,true).find(h=>h.face && h.face.normal.y>.5)
    return hit?.point
  }
  return {resize,pick,surfaceAt,animate:water.animate,draw(x:number,y:number,z:number,yaw:number,pitch:number,study=false,scale=1,filmTime?:number) {
    if(quality!==scale) resolution(scale)
    const aerial=y>35
    haze.density=aerial?.0037:.012
    const fov=filmTime!==undefined?64:study?(camera.aspect<1?86:53):(camera.aspect<1?79:66)
    const near=study ? .004 : .04
    if(camera.fov!==fov || camera.near!==near) {
      camera.near=near
      camera.fov=fov
      camera.updateProjectionMatrix()
    }
    camera.position.set(x,y,z)
    camera.rotation.set(pitch,-yaw,0,'YXZ')
    cull(camera,aerial)
    water.update(study,aerial,scale,filmTime)
    sky(pitch)
    renderer.render(scene,camera)
  }}
}
