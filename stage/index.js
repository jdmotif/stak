/* The 3D stage in the home hero. Shows one product at a time: a GLB model when the design has one,
   otherwise a relief built from its cut-out photo. Bundled into dist/stage.js by npm run build:stage. */
import {
  AmbientLight, Box3, BufferAttribute, BufferGeometry, CanvasTexture, Color, DirectionalLight, DoubleSide, Group,
  Mesh, MeshStandardMaterial, PerspectiveCamera, PMREMGenerator, Scene, SRGBColorSpace, Vector3, WebGLRenderer,
} from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'

const calm = matchMedia('(prefers-reduced-motion: reduce)')
const HEIGHT = 2 // every product is scaled to this height or width
const cache = new Map()
let renderer, scene, camera, turntable, box, watcher, visible, running = 0, shown = 0
let slow = 0, tired = false // devices without fast graphics get a still product that turns by hand
let rims = []
let manual = false, product = null, free = false, angle = 0, tilt = 0, spin = 0, speed = 0, last = 0
const pointer = { x: 0, y: 0, id: null, startX: 0, startY: 0, moved: false }

function setup() {
  renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  scene = new Scene()
  camera = new PerspectiveCamera(26, 1, 0.1, 30)
  const room = new PMREMGenerator(renderer)
  scene.environment = room.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environmentIntensity = 0.3
  room.dispose()
  const key = new DirectionalLight(0xffffff, 2.3)
  key.position.set(-2.5, 3, 5)
  const edge = new DirectionalLight(new Color('#007aff'), 5) // the street lights behind it
  edge.position.set(4, 1.5, -3)
  const other = edge.clone()
  other.position.set(-4, 0.5, -3.5)
  rims = [edge, other]
  scene.add(new AmbientLight(0xffffff, 0.2), key, edge, other)
  turntable = new Group()
  scene.add(turntable)
  const canvas = renderer.domElement
  canvas.setAttribute('aria-hidden', 'true')
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button) return
    Object.assign(pointer, { id: e.pointerId, startX: e.clientX, startY: e.clientY, from: angle, tilt, moved: false, at: e.clientX })
    speed = 0
  })
  canvas.addEventListener('pointermove', (e) => {
    if (pointer.id !== e.pointerId) return
    const dx = e.clientX - pointer.startX
    if (!pointer.moved && Math.abs(dx) > 6) {
      pointer.moved = true
      canvas.setPointerCapture(e.pointerId)
    }
    if (!pointer.moved) return
    speed = (e.clientX - pointer.at) * 0.009
    pointer.at = e.clientX
    angle = pointer.from + dx * 0.009
    tilt = Math.max(-0.35, Math.min(0.35, pointer.tilt + (e.clientY - pointer.startY) * 0.003))
    wake()
  })
  for (const type of ['pointerup', 'pointercancel']) canvas.addEventListener(type, () => (pointer.id = null))
  // turning the product is not a click on its link
  canvas.addEventListener('click', (e) => {
    if (pointer.moved) {
      e.preventDefault()
      e.stopPropagation()
    }
  })
  canvas.addEventListener('dragstart', (e) => e.preventDefault())
  const own = renderer
  canvas.addEventListener('webglcontextlost', () => {
    if (renderer === own) drop()
  })
  watcher = new ResizeObserver(resize)
  visible = new IntersectionObserver(([entry]) => {
    shown = entry.isIntersecting ? 1 : 0
    if (shown) wake()
  })
}
document.addEventListener('visibilitychange', wake)
/* The browser can take the graphics away, for example after sleep or a driver reset. A dead canvas is an
   opaque box, so take it off the page to show the photo. The next product gets a new canvas. */
function drop() {
  const old = renderer
  cancelAnimationFrame(running)
  watcher.disconnect()
  visible.disconnect()
  box?.classList.remove('live')
  old.domElement.remove()
  renderer = product = box = null
  running = shown = 0
  pointer.id = null
  old.dispose()
  if (!old.getContext().isContextLost()) old.forceContextLoss()
}
// The corner of a good picture is clear, because the product never reaches it. A solid corner means a box.
// Browsers that hide canvas pixels from pages return random values here, which must not count as solid.
function painted() {
  const gl = renderer.getContext(),
    corner = new Uint8Array(4 * 4 * 4)
  gl.readPixels(0, 0, 4, 4, gl.RGBA, gl.UNSIGNED_BYTE, corner)
  return !gl.isContextLost() && corner.some((value, i) => i % 4 === 3 && value < 255)
}
function resize() {
  if (!box?.clientWidth) return
  const w = box.clientWidth,
    h = box.clientHeight
  renderer.setSize(w, h, false)
  camera.aspect = w / h
  // fit a HEIGHT x HEIGHT product with room to turn
  const half = Math.tan((camera.fov * Math.PI) / 360)
  camera.position.z = (HEIGHT * 0.56) / half / Math.min(1, camera.aspect) + 0.35
  camera.updateProjectionMatrix()
  wake()
}
function wake() {
  if (!running && shown && !document.hidden && product) {
    last = performance.now()
    running = requestAnimationFrame(frame)
  }
}
function frame(now) {
  running = 0
  const step = Math.min(0.05, (now - last) / 1000)
  slow = now - last > 60 ? slow + 1 : Math.max(0, slow - 2)
  if (slow > 15 && !tired) {
    tired = true
    renderer.setPixelRatio(1)
    return resize()
  }
  last = now
  const held = pointer.id !== null && pointer.moved
  if (!box?.isConnected || !box.clientWidth) return
  const still = manual || calm.matches || tired
  if (!still) {
    if (!held) {
      spin += step
      angle += speed
      speed *= 0.93
      // Return to the nearest front view after a drag.
      const front = Math.round(angle / (2 * Math.PI)) * 2 * Math.PI
      angle += (front - angle) * Math.min(1, step * 1.6)
      tilt += (0 - tilt) * Math.min(1, step * 1.6)
    }
  }
  const sway = manual ? 0 : still ? 0 : Math.sin(spin * 0.65) * 0.22
  const limit = free ? angle + sway : Math.max(-1.1, Math.min(1.1, angle + sway))
  turntable.rotation.set(tilt + 0.04, limit, 0)
  turntable.position.y = still ? 0 : Math.sin(spin * 1.1) * 0.025
  renderer.render(scene, camera)
  if (shown && !document.hidden && (!still || held)) running = requestAnimationFrame(frame)
}

/* Relief: the further a point is from the outline, the more the fabric stands out. */
async function relief(src) {
  const img = new Image()
  img.crossOrigin = 'anonymous'
  img.src = src
  await img.decode()
  const full = document.createElement('canvas'),
    big = Math.min(1, 1400 / Math.max(img.naturalWidth, img.naturalHeight))
  // a clear margin, or the picture's last row would smear past its edge
  full.width = Math.round(img.naturalWidth * big) + 20
  full.height = Math.round(img.naturalHeight * big) + 20
  full.getContext('2d').drawImage(img, 10, 10, full.width - 20, full.height - 20)
  // trim to the product
  const scan = 200 / Math.max(full.width, full.height),
    sw = Math.round(full.width * scan),
    sh = Math.round(full.height * scan),
    small = document.createElement('canvas')
  small.width = sw + 6
  small.height = sh + 6
  const pen = small.getContext('2d', { willReadFrequently: true })
  pen.drawImage(full, 3, 3, sw, sh)
  const W = sw + 6,
    H = sh + 6,
    alpha = pen.getImageData(0, 0, W, H).data,
    far = new Float32Array(W * H)
  for (let i = 0; i < W * H; i++) far[i] = alpha[i * 4 + 3] > 110 ? 1e4 : 0
  const near = (i, j, cost) => {
    if (far[j] + cost < far[i]) far[i] = far[j] + cost
  }
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x
    near(i, i - 1, 1); near(i, i - W, 1); near(i, i - W - 1, 1.414); near(i, i - W + 1, 1.414)
  }
  for (let y = H - 2; y > 0; y--) for (let x = W - 2; x > 0; x--) {
    const i = y * W + x
    near(i, i + 1, 1); near(i, i + W, 1); near(i, i + W + 1, 1.414); near(i, i + W - 1, 1.414)
  }
  let rise = new Float32Array(W * H),
    minX = W, maxX = 0, minY = H, maxY = 0
  const round = 30
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x
    if (!far[i]) continue
    const t = Math.min(1, far[i] / round)
    rise[i] = Math.sqrt(1 - (1 - t) ** 2)
    minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y)
  }
  for (let pass = 0; pass < 6; pass++) {
    const next = rise.slice()
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const i = y * W + x
      next[i] = (rise[i] * 2 + rise[i - 1] + rise[i + 1] + rise[i - W] + rise[i + W]) / 6
    }
    rise = next
  }
  const unit = HEIGHT / Math.max(maxX - minX, maxY - minY),
    cx = (minX + maxX) / 2,
    cy = (minY + maxY) / 2,
    deep = 0.2
  const texture = new CanvasTexture(full)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  // reach past the outline, so that the picture's own soft edge shows and not the grid
  const inside = (x, y) => {
    for (let v = Math.max(0, y - 2); v < Math.min(H, y + 4); v++) for (let u = Math.max(0, x - 2); u < Math.min(W, x + 4); u++) if (far[v * W + u]) return true
    return false
  }
  const shell = (side) => {
    const place = new Float32Array(W * H * 3),
      uv = new Float32Array(W * H * 2),
      faces = []
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x
      place.set([(x - cx) * unit, (cy - y) * unit, rise[i] * deep * side + (side < 0 ? -0.012 : 0)], i * 3)
      uv.set([(x - 2.5) / sw, 1 - (y - 2.5) / sh], i * 2)
      if (x < W - 1 && y < H - 1 && inside(x, y)) {
        const a = i, b = i + 1, c = i + W, d = i + W + 1
        if (side > 0) faces.push(a, c, b, b, c, d)
        else faces.push(a, b, c, b, d, c)
      }
    }
    const shape = new BufferGeometry()
    shape.setAttribute('position', new BufferAttribute(place, 3))
    shape.setAttribute('uv', new BufferAttribute(uv, 2))
    shape.setIndex(faces)
    shape.computeVertexNormals()
    return new Mesh(shape, new MeshStandardMaterial({
      map: texture, alphaTest: 0.35, alphaToCoverage: true, roughness: 0.92, metalness: 0,
      bumpMap: side > 0 ? texture : null, bumpScale: 1.2, color: side > 0 ? 0xffffff : 0x555555,
    }))
  }
  const group = new Group()
  group.add(shell(1), shell(-1))
  return group
}
async function model(src) {
  const loader = new GLTFLoader()
  loader.setMeshoptDecoder(MeshoptDecoder)
  const { scene: root } = await loader.loadAsync(src)
  const size = new Box3().setFromObject(root),
    span = size.getSize(new Vector3()),
    mid = size.getCenter(new Vector3()),
    scale = HEIGHT / Math.max(span.x, span.y, span.z)
  root.position.copy(mid).multiplyScalar(-scale)
  root.scale.setScalar(scale)
  root.traverse((part) => {
    if (part.isMesh) {
      part.material.side = DoubleSide
      if (part.material.map) part.material.map.anisotropy = 8
    }
  })
  const group = new Group()
  group.userData.fullModel = true
  group.add(root)
  return group
}
// Loading a neighbor must never take ownership of the active canvas.
export function prepare(glb, image) {
  const src = glb || image
  if (!cache.has(src)) {
    cache.set(src, glb ? model(glb).catch(() => relief(image)) : relief(image))
    cache.get(src).catch(() => cache.delete(src))
  }
  return cache.get(src)
}
export async function show(host, { model: glb, image, inspect = false, light = '#007aff', signal }) {
  if (!host.isConnected || signal?.aborted) return false
  const ticket = (show.ticket = (show.ticket || 0) + 1)
  const next = await prepare(glb, image)
  if (inspect && !next.userData.fullModel) return false
  if (ticket !== show.ticket || signal?.aborted || !host.isConnected) return false
  if (renderer?.getContext().isContextLost()) drop()
  if (!renderer) setup()
  watcher.disconnect()
  visible.disconnect()
  box = host
  box.append(renderer.domElement)
  for (const rim of rims) rim.color.set(light)
  turntable.clear()
  turntable.add(next)
  product = next
  manual = inspect
  free = !!glb
  angle = 0
  tilt = speed = spin = 0
  watcher.observe(box)
  visible.observe(box)
  shown = 1
  resize()
  // Paint before revealing the shared canvas so the previous garment cannot flash.
  cancelAnimationFrame(running)
  last = performance.now()
  frame(last)
  if (!painted()) {
    drop()
    return false
  }
  box.classList.add('live')
  return true
}

export function turn(host, step) {
  if (box !== host || !manual) return
  angle = step ? angle + step * Math.PI / 4 : 0
  tilt = 0
  wake()
}
