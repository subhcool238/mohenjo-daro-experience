import { cardContent } from './history/cards'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

const canvas = document.querySelector('canvas')!
const status = document.querySelector('#status')!
const overlay = document.querySelector('#measure')!
const button = (name: string) => document.querySelector<HTMLButtonElement>('#' + name)!
const notes = document.querySelector('dialog')!
const brick = cardContent('brick')
notes.querySelector('#brick-evidence')!.textContent = brick.known.join(' ')
const references = notes.querySelector('#brick-sources')!
for (const source of brick.sources.filter(item => item.claim === 'brick.ratio')) {
  const link = document.createElement('a')
  link.href = source.url
  link.target = '_blank'
  link.rel = 'noopener noreferrer'
  link.textContent = source.title
  references.append(link)
}
button('notes').onclick = () => notes.showModal()
const fullscreen = button('fullscreen')
fullscreen.hidden = !document.fullscreenEnabled
fullscreen.onclick = () => document.fullscreenElement
  ? document.exitFullscreen() : document.documentElement.requestFullscreen()
document.onfullscreenchange = () => {
  fullscreen.ariaLabel = fullscreen.title = document.fullscreenElement ? 'Exit fullscreen' : 'Enter fullscreen'
}

async function start() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.VSMShadowMap
  const scene = new THREE.Scene()
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.01, 3)
  camera.position.set(0.48, 0.45, 0.8)
  const controls = new OrbitControls(camera, canvas)
  controls.enablePan = false
  controls.minZoom = 0.65
  controls.maxZoom = 2.5
  controls.minPolarAngle = 0.08
  controls.maxPolarAngle = Math.PI/2 - 0.04
  controls.autoRotateSpeed = 1
  controls.saveState()

  const sun = new THREE.DirectionalLight(0xffebd3, 2.65)
  sun.position.set(-0.45, 0.72, 0.32)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -0.28, right: 0.28, top: 0.28, bottom: -0.28, near: 0.3, far: 1.5 })
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.radius = 15
  sun.shadow.blurSamples = 12
  sun.shadow.normalBias = 0.001
  scene.add(sun, new THREE.HemisphereLight(0xfff8ef, 0xffdcc2, 1.52))
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(4, 4),
    new THREE.ShadowMaterial({ color: 0x4b2e1b, opacity: 0.32 }))
  ground.rotation.x = -Math.PI/2
  ground.position.y = -0.035
  ground.receiveShadow = true
  scene.add(ground)
  // Soft contact darkening under the footprint complements the cast shadow.
  const mask = document.createElement('canvas')
  mask.width = 512
  mask.height = 320
  const ctx = mask.getContext('2d')!
  ctx.filter = 'blur(16px)'
  ctx.fillRect(68, 65, 376, 190)
  const contact = new THREE.Mesh(new THREE.PlaneGeometry(0.384, 0.24),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(mask), transparent: true, opacity: 0.45 }))
  contact.rotation.x = -Math.PI/2
  contact.position.y = -0.03495
  scene.add(contact)

  const { scene: model } = await new GLTFLoader().loadAsync(import.meta.env.BASE_URL + 'models/brick.glb')
  model.traverse(obj => { obj.castShadow = true })
  scene.add(model)
  const size = new THREE.Box3().setFromObject(model).getSize(new THREE.Vector3())
  if (Math.abs(size.x - 0.28) + Math.abs(size.y - 0.07) + Math.abs(size.z - 0.14) > 1e-5)
    throw new Error('Unexpected dimensions')
  status.remove()
  canvas.dataset.model = model.children[0].name

  // Project three edges on the camera-facing sides. Keep labels a fixed screen size.
  function measure() {
    const x = Math.sign(camera.position.x || 1)*size.x/2
    const y = size.y/2
    const z = Math.sign(camera.position.z || 1)*size.z/2
    function point(a: number, b: number, c: number) {
      const p = new THREE.Vector3(a,b,c).project(camera)
      return new THREE.Vector2((p.x+1)*canvas.clientWidth/2, (1-p.y)*canvas.clientHeight/2)
    }
    function edge(a: THREE.Vector2, b: THREE.Vector2, value: number) {
      const center = a.clone().lerp(b, 0.5)
      const offset = b.clone().sub(a).normalize().rotateAround(new THREE.Vector2(), Math.PI/2)
      if (offset.dot(center.clone().sub(point(0,0,0))) < 0) offset.negate()
      const u = a.clone().addScaledVector(offset, 25)
      const v = b.clone().addScaledVector(offset, 25)
      const mid = u.clone().lerp(v, 0.5)
      function line(p: THREE.Vector2, q: THREE.Vector2) {
        return '<line x1="'+p.x+'" y1="'+p.y+'" x2="'+q.x+'" y2="'+q.y+'"/>'
      }
      return line(a,u)+line(b,v)+line(u,v)+
        '<g transform="translate('+mid.x+' '+mid.y+')"><rect x="-28" y="-13" width="56" height="26" rx="6"/><text y="5">'+value+' cm</text></g>'
    }
    overlay.innerHTML = edge(point(-x,-y,z), point(x,-y,z), 28)
      + edge(point(x,-y,z), point(x,-y,-z), 14)
      + edge(point(-x,-y,z), point(-x,y,z), 7)
  }
  function draw() {
    renderer.render(scene, camera)
    if (button('dimensions').ariaPressed === 'true') measure()
  }
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight
    const measuring = button('dimensions').ariaPressed === 'true'
    // Reserve space beyond the model silhouette for the dimension labels.
    const scale = Math.min(w/(w < 680 ? 0.385 : 0.54), h/(h < 480 ? 0.37 : 0.32),
      measuring ? (w-125)/0.32 : Infinity)
    camera.left = -w/scale/2
    camera.right = -camera.left
    camera.top = h/scale/2
    camera.bottom = -camera.top
    camera.updateProjectionMatrix()
    renderer.setSize(w,h,false)
    draw()
  }
  new ResizeObserver(resize).observe(canvas)
  resize()
  // Orbiting changes only the camera. The fixed lighting needs one shadow pass.
  renderer.shadowMap.autoUpdate = false
  controls.addEventListener('change', draw)
  function zoom(factor: number) {
    camera.zoom = THREE.MathUtils.clamp(camera.zoom*factor, controls.minZoom, controls.maxZoom)
    camera.updateProjectionMatrix()
    draw()
  }
  button('in').onclick = () => zoom(1.2)
  button('out').onclick = () => zoom(1/1.2)
  button('dimensions').onclick = () => {
    button('dimensions').ariaPressed = String(button('dimensions').ariaPressed !== 'true')
    overlay.replaceChildren()
    resize()
  }
  let frame = 0
  function rotate(enabled: boolean) {
    controls.autoRotate = enabled
    button('spin').ariaPressed = String(enabled)
    cancelAnimationFrame(frame)
    let last = performance.now()
    function tick(now: number) {
      controls.update(Math.min(0.1, (now-last)/1000))
      last = now
      frame = requestAnimationFrame(tick)
    }
    if (enabled) frame = requestAnimationFrame(tick)
  }
  button('spin').onclick = () => rotate(!controls.autoRotate)
  controls.addEventListener('start', () => rotate(false))
  button('reset').onclick = () => { rotate(false); controls.reset(); draw() }
  canvas.onkeydown = event => {
    const sphere = new THREE.Spherical().setFromVector3(camera.position)
    switch (event.key) {
      case 'ArrowLeft': sphere.theta -= 0.1; break
      case 'ArrowRight': sphere.theta += 0.1; break
      case 'ArrowDown': sphere.phi += 0.1; break
      case 'ArrowUp': sphere.phi -= 0.1; break
      case '+': case '=': return zoom(1.2)
      case '-': return zoom(1/1.2)
      case 'Home': return button('reset').click()
      default: return
    }
    event.preventDefault()
    rotate(false)
    camera.position.setFromSpherical(sphere)
    controls.update()
  }
}
start().catch(error => {
  status.textContent = 'Could not display the brick. Check WebGL 2 support and reload.'
  console.error(error)
})
