import * as T from 'three'
import world from './town.json' with { type: 'json' }

type Basin = keyof typeof world.water

const vertexShader = /* glsl */ `
  uniform mat4 reflectedView;
  uniform float seconds;
  uniform vec2 centre;
  uniform bool well;
  uniform vec4 stepWave[6];
  uniform vec3 bow;
  varying vec3 wake;
  varying vec3 point;
  varying vec4 projected;
  void main() {
    vec4 at = modelMatrix * vec4(position, 1.);
    wake=vec3(0.);
    if(!well) {
      vec2 p=at.xz-centre;
      for(int i=0;i<6;i++) {
        float age=seconds-stepWave[i].z;
        if(age<0. || age>2.2) continue;
        vec2 offset=p-stepWave[i].xy;
        float r=length(offset);
        // A leading crest with a damped train of shorter trailing ripples.
        float d=r-2.45*age;
        float amp=stepWave[i].w*smoothstep(0.,.09,age)*(1.-smoothstep(.6,2.2,age))
                 *exp(-4.5*d*d)/(1.+.72*r);
        wake.z+=amp*cos(13.*d);
        wake.xy+=amp*(13.*sin(13.*d)+9.*d*cos(13.*d))*offset/max(.06,r);
      }
      // Water pushed aside just in front of the moving body, between footfalls.
      vec2 v=p-bow.xy;
      float radius=length(v);
      float phase=19.*(radius-.38)-1.4*sin(seconds*4.2)
                 +.57*sin(12.*p.x+seconds)+.48*cos(15.*p.y-seconds*.82);
      float pressure=.009*bow.z*exp(-6.*(radius-.48)*(radius-.48));
      wake.z+=pressure*cos(phase);
      wake.xy+=19.*pressure*sin(phase)*v/max(.06,radius);
      wake*=smoothstep(0.,.21,min(3.5-abs(p.x),6.-abs(p.y)));
      at.y+=wake.z;
    }
    point = at.xyz;
    projected = reflectedView * at;
    gl_Position = projectionMatrix * viewMatrix * at;
  }
`

const fragmentShader = /* glsl */ `
  varying vec3 point;
  varying vec4 projected;
  uniform vec3 sun;
  uniform sampler2D reflection;
  uniform vec2 centre;
  uniform float seconds;
  varying vec3 wake;
  uniform bool well;

  void main() {
    vec2 p = point.xz - centre;
    vec3 eye = normalize(cameraPosition - point);
    float t = seconds;
    vec2 q = well ? p*3. : p;
    float a = sin(dot(q,vec2(3.1,6.6)) + .93*t + .73*sin(q.x*4.-t*.7));
    float b = sin(dot(q,vec2(-7.2,11.7)) - 1.27*t + .64*cos(q.y*3.+t*.83));
    float c = sin(dot(q,vec2(13.,-25.)) + 1.61*t + b*1.3);
    vec2 slope = vec2(a*.005-b*.003, a*.008+b*.005+c*.003);
    slope+=wake.xy/(1.+2.2*length(wake.xy));
    vec3 n = normalize(vec3(slope.x,1.,slope.y));
    float view = clamp(dot(n,eye),0.,1.);
    vec3 reflected = reflect(-eye,n);
    vec2 uv = projected.xy/projected.w*.5+.5+slope*.27;
    vec4 image = texture2D(reflection,clamp(uv,.001,.999));
    vec3 sky = mix(vec3(.97,.83,.62),vec3(.30,.56,.76),smoothstep(.02,.86,reflected.y));
    vec3 mirror = image.rgb + sky*(1.-image.a);
    float edge = well ? .75-length(p) : min(3.5-abs(p.x),6.-abs(p.y));
    float depth = well ? .105 : 1.32;
    // Approximate the refracted path to the bed. Blend across side
    // boundaries so an oblique view doesn't expose a rectangular cutout.
    vec2 bed = p-eye.xz*.66;
    if(!well) {
      float stair = .175*(1.+floor((6.-abs(bed.y))/.26))-1.08;
      depth = mix(clamp(stair,.14,depth),depth,smoothstep(1.42,1.89,abs(bed.x)));
    }
    float thickness = depth/max(.29,view);
    float scatter = 1.-exp(-1.12*thickness);
    float fresnel = .105+.55*pow(1.-view,2.4);
    vec3 body = well ? vec3(.009,.029,.028) : vec3(.06,.135,.116);
    body *= (.68+.32*smoothstep(.0,.52,edge))*(.95+.04*a+.015*c);
    float gleam = pow(max(dot(reflected,sun),0.),380.);
    vec3 color = mix(body,mirror,fresnel) + vec3(1.,.81,.53)*gleam*.8;
    color+=vec3(.8,.93,.97)*max(0.,wake.z)*7.;
    float opacity = well ? .95 : mix(.45,.88,scatter)+fresnel*.24;
    gl_FragColor=vec4(color,min(.97,opacity));
    #include <colorspace_fragment>
  }
`

// Mirror the eye in the level plane and move the near clip plane to the
// waterline. Only architecture above the surface belongs in the reflection.
// Oblique near-plane projection follows Eric Lengyel's construction.
function mirrorCamera(eye:T.PerspectiveCamera, copy:T.PerspectiveCamera, level:number) {
  copy.position.copy(eye.position)
  copy.position.y=level*2-eye.position.y
  copy.rotation.set(-eye.rotation.x,eye.rotation.y,0,'YXZ')
  copy.updateMatrixWorld()
  copy.projectionMatrix.copy(eye.projectionMatrix)
  const plane=new T.Plane(new T.Vector3(0,1,0),-level)
  plane.applyMatrix4(copy.matrixWorldInverse)
  const clip=new T.Vector4(...plane.normal.toArray(),plane.constant)
  const opposite=new T.Vector4(Math.sign(clip.x),Math.sign(clip.y),1,1)
    .applyMatrix4(eye.projectionMatrixInverse)
  clip.multiplyScalar(2/clip.dot(opposite))
  const matrix=copy.projectionMatrix.elements
  matrix[2]=clip.x
  matrix[6]=clip.y
  matrix[10]=clip.z+1
  matrix[14]=clip.w
  copy.projectionMatrixInverse.copy(copy.projectionMatrix).invert()
}

export function waterView(renderer:T.WebGLRenderer, scene:T.Scene, eye:T.PerspectiveCamera) {
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const handheld=matchMedia('(pointer: coarse)').matches
  const size=handheld?256:512
  const target=new T.WebGLRenderTarget(size,size)
  const copy=new T.PerspectiveCamera()
  const reflectedView=new T.Matrix4()
  const seconds={value:0}
  const wave=Array.from({length:6},()=>new T.Vector4(0,0,-100,0))
  const bow=new T.Vector3(),previousFoot=new T.Vector2()
  let pulse=0,wading=false
  const surfaces=new Map<Basin,T.Mesh>()
  const frustum=new T.Frustum()
  const pv=new T.Matrix4()
  const lastStep=new T.Vector2()
  const here=new T.Vector2()
  const previous=new T.Vector3()
  const rotation=new T.Quaternion()
  let previousProjection=0, previousBasin:Basin|undefined
  let active=false,lastDraw=0

  scene.traverse(node=>{
    if(node instanceof T.Light) {
      node.layers.enable(1)
      node.layers.enable(2)
    }
    if(!(node instanceof T.Mesh)) return
    const key=node.userData.water as Basin|undefined
    if(!key) {
      // The reflection only needs local objects, not the distant city or
      // the thousands of individually chipped units in the primary view.
      if(!(node instanceof T.InstancedMesh)) {
        if(/^(Great_Bath|GreatBath|Bath|Great Bath|Citadel)/.test(node.name)) node.layers.enable(1)
        if(/^(Street|well|Lane|Door|Lintel|Reed)/.test(node.name)) node.layers.enable(2)
      }
      return
    }
    const [x,level,z]=world.water[key]
    if(key==='bath') {
      // Subdivide the exported four-corner basin for real vertical displacement.
      node.geometry=new T.PlaneGeometry(7,12,112,192).rotateX(-Math.PI/2)
        .translate(x,level,z).applyMatrix4(node.matrixWorld.clone().invert())
    }
    node.material=new T.ShaderMaterial({
      name:'Calm water', transparent:true, depthWrite:false, vertexShader, fragmentShader,
      uniforms:{
        seconds, reflectedView:{value:reflectedView}, reflection:{value:target.texture},
        sun:{value:new T.Vector3(...world.sun)}, centre:{value:new T.Vector2(x,z)},
        well:{value:key==='well'}, stepWave:{value:wave},bow:{value:bow}
      }
    })
    surfaces.set(key,node)
  })
  if(surfaces.size!==2) throw Error('Missing water geometry')

  function update(study:boolean,aerial:boolean,_scale:number,filmTime?:number) {
    const now=performance.now()
    const dt=Math.max(.001,Math.min(.25,(now-lastDraw)*.001))
    // Bound phase change after a slow frame or a backgrounded tab.
    if(filmTime!==undefined) seconds.value=filmTime
    else if(!reduced.matches) seconds.value+=dt
    lastDraw=now
    eye.updateMatrixWorld()
    frustum.setFromProjectionMatrix(pv.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse))
    active=false
    for(const [key,mesh] of surfaces) {
      const [x,y,z]=world.water[key]
      here.set(eye.position.x-x,eye.position.z-z)
      const well=key==='well'
      const nearby=here.lengthSq()<(well?25:324)
      mesh.visible=(nearby || (aerial && !well)) && eye.position.y>y && frustum.intersectsObject(mesh)
      if(!well) {
        const wet=!aerial && !study && !reduced.matches &&
          Math.abs(here.x)<3.5 && Math.abs(here.y)<6 && eye.position.y-1.6<y
        const speed=wet && wading ? Math.min(1,here.distanceTo(previousFoot)/dt) : 0
        bow.z+=(speed-bow.z)*(1-Math.exp(-dt*(speed>bow.z?12:4)))
        if(!wet) bow.z=0
        bow.x=here.x
        bow.y=here.y
        previousFoot.copy(here)
        const moved=here.distanceTo(lastStep)
        if(wet && (!wading || moved>.46)) {
          if(!wading || moved<2) {
            const dx=here.x-lastStep.x, dz=here.y-lastStep.y
            const lead=wading?.22/moved:0
            wave[pulse++%wave.length].set(here.x+dx*lead,here.y+dz*lead,seconds.value,wading?.021:.038)
          }
          lastStep.copy(here)
        }
        if(wading && !nearby) for(const w of wave) w.z=-100
        wading=wet
      }
      if(!mesh.visible) continue
      active=!aerial
      // The same projected image remains valid while the eye is still.
      if(previousBasin!==key || previousProjection!==eye.projectionMatrix.elements[0] ||
         !previous.equals(eye.position) ||
         !rotation.equals(eye.quaternion)) {
        mirrorCamera(eye,copy,y)
        copy.layers.set(well?2:1)
        reflectedView.multiplyMatrices(copy.projectionMatrix,copy.matrixWorldInverse)
        renderer.setRenderTarget(target)
        renderer.render(scene,copy)
        renderer.setRenderTarget(null)
        previous.copy(eye.position)
        rotation.copy(eye.quaternion)
        previousBasin=key
        previousProjection=eye.projectionMatrix.elements[0]
      }
    }
  }
  return {update, animate:(_now:number)=>active && !reduced.matches}
}
