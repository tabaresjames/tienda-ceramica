import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

/* ---------- Materiales ---------- */

let speckleTexture
function speckle() {
  if (speckleTexture) return speckleTexture
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const g = c.getContext('2d')
  g.fillStyle = '#808080'
  g.fillRect(0, 0, 256, 256)
  for (let i = 0; i < 2400; i++) {
    const v = 95 + Math.floor(Math.random() * 90)
    g.fillStyle = `rgb(${v},${v},${v})`
    g.beginPath()
    g.arc(Math.random() * 256, Math.random() * 256, Math.random() * 1.5 + 0.3, 0, Math.PI * 2)
    g.fill()
  }
  speckleTexture = new THREE.CanvasTexture(c)
  speckleTexture.wrapS = speckleTexture.wrapT = THREE.RepeatWrapping
  speckleTexture.repeat.set(3, 3)
  return speckleTexture
}

function glaze(hex) {
  return new THREE.MeshPhysicalMaterial({
    color: hex,
    roughness: 0.4,
    metalness: 0,
    clearcoat: 0.6,
    clearcoatRoughness: 0.25,
    bumpMap: speckle(),
    bumpScale: 0.35,
    side: THREE.DoubleSide,
  })
}

/* ---------- Perfiles (torno): puntos [radio, altura] ---------- */

function smooth(points, n = 90) {
  return new THREE.SplineCurve(points.map(([x, y]) => new THREE.Vector2(x, y)))
    .getPoints(n)
    .map((p) => new THREE.Vector2(Math.max(0.001, p.x), p.y))
}

const profiles = {
  vase: () => [
    ...smooth([[0.001, 0], [0.55, 0], [0.78, 0.12], [1.0, 0.6], [0.95, 1.05], [0.62, 1.5], [0.36, 1.75], [0.4, 2.05]]),
    new THREE.Vector2(0.33, 2.05),
    new THREE.Vector2(0.3, 1.9),
    new THREE.Vector2(0.001, 1.9),
  ],
  moon: () => [
    ...smooth([[0.001, 0], [0.45, 0], [0.8, 0.2], [1.05, 0.75], [0.85, 1.4], [0.42, 1.65], [0.32, 1.9], [0.36, 2.0]]),
    new THREE.Vector2(0.29, 2.0),
    new THREE.Vector2(0.26, 1.85),
    new THREE.Vector2(0.001, 1.85),
  ],
  mug: () => [
    new THREE.Vector2(0.001, 0),
    new THREE.Vector2(0.6, 0),
    ...smooth([[0.6, 0], [0.67, 0.07], [0.69, 0.5], [0.7, 1.0]], 24).slice(1),
    new THREE.Vector2(0.62, 1.0),
    new THREE.Vector2(0.62, 0.14),
    new THREE.Vector2(0.001, 0.14),
  ],
  bowl: () => {
    const outer = []
    for (let i = 0; i <= 24; i++) {
      const a = (i / 24) * Math.PI * 0.5
      outer.push(new THREE.Vector2(0.35 + 0.95 * Math.sin(a), 0.08 + 0.7 * (1 - Math.cos(a))))
    }
    const inner = outer
      .map((p) => new THREE.Vector2(Math.max(0.001, p.x - 0.07), p.y + 0.06))
      .reverse()
    return [new THREE.Vector2(0.001, 0), new THREE.Vector2(0.35, 0), ...outer, ...inner.slice(0, -1), new THREE.Vector2(0.001, 0.14)]
  },
  plate: () => [
    new THREE.Vector2(0.001, 0),
    new THREE.Vector2(0.7, 0),
    ...smooth([[0.7, 0], [0.8, 0.04], [1.45, 0.17], [1.62, 0.27]], 30).slice(1),
    new THREE.Vector2(1.56, 0.28),
    ...smooth([[1.56, 0.28], [1.42, 0.2], [0.8, 0.1], [0.001, 0.09]], 30).slice(1),
  ],
  lampBase: () => [
    ...smooth([[0.001, 0], [0.6, 0], [0.85, 0.35], [0.8, 0.9], [0.32, 1.3], [0.15, 1.6], [0.15, 1.95]], 70),
    new THREE.Vector2(0.001, 1.95),
  ],
}

function lathe(profileName, mat) {
  const geo = new THREE.LatheGeometry(profiles[profileName](), 112)
  geo.computeVertexNormals()
  const mesh = new THREE.Mesh(geo, mat)
  return mesh
}

/* ---------- Piezas ---------- */

export function buildPiece(shape, hex) {
  const group = new THREE.Group()
  const mat = glaze(hex)
  group.userData.material = mat
  group.userData.extra = []

  if (shape === 'mug') {
    group.add(lathe('mug', mat))
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.075, 18, 44, Math.PI), mat)
    handle.rotation.z = -Math.PI / 2
    handle.position.set(0.69, 0.55, 0)
    group.add(handle)
  } else if (shape === 'lamp') {
    group.add(lathe('lampBase', mat))
    const shadeMat = new THREE.MeshStandardMaterial({
      color: '#F4E8D2',
      emissive: '#F6D9A0',
      emissiveIntensity: 0.38,
      roughness: 0.9,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.96,
    })
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 1.0, 0.95, 64, 1, true), shadeMat)
    shade.position.y = 2.35
    group.add(shade)
    const bulb = new THREE.PointLight('#FFD9A0', 1.2, 4, 2)
    bulb.position.y = 2.3
    group.add(bulb)
    group.userData.extra.push(shadeMat)
  } else {
    group.add(lathe(shape, mat))
  }

  const box = new THREE.Box3().setFromObject(group)
  const size = box.getSize(new THREE.Vector3())
  group.userData.height = size.y
  group.userData.radius = Math.max(size.x, size.z) / 2
  group.position.y -= box.min.y
  const wrapper = new THREE.Group()
  wrapper.add(group)
  wrapper.userData = group.userData
  return wrapper
}

function shadowBlob(radius) {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')
  const grad = g.createRadialGradient(64, 64, 4, 64, 64, 62)
  grad.addColorStop(0, 'rgba(60,35,20,0.38)')
  grad.addColorStop(1, 'rgba(60,35,20,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, 128, 128)
  const tex = new THREE.CanvasTexture(c)
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(radius * 2.6, radius * 2.6),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }),
  )
  m.rotation.x = -Math.PI / 2
  m.position.y = 0.005
  return m
}

/* ---------- Visor ---------- */

export function isWebGLAvailable() {
  try {
    const c = document.createElement('canvas')
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')))
  } catch {
    return false
  }
}

/**
 * mode "hero": grupo de piezas con parallax del puntero y desplazamiento.
 * mode "single": una pieza que se puede girar arrastrando.
 */
export function createViewer(container, { mode = 'single', shape = 'vase', color = '#B5502F', reducedMotion = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.toneMappingExposure = 0.95
  const canvas = renderer.domElement
  canvas.style.cssText = 'width:100%;height:100%;display:block;touch-action:' + (mode === 'single' ? 'pan-y' : 'auto')
  container.appendChild(canvas)

  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer)
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environment = envTex
  scene.environmentIntensity = 0.5

  const key = new THREE.DirectionalLight('#FFF1DD', 1.7)
  key.position.set(3, 5, 4)
  scene.add(key)
  scene.add(new THREE.HemisphereLight('#FFF6EA', '#C9A88A', 0.6))

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60)
  const stage = new THREE.Group()
  scene.add(stage)

  const disposables = []
  const pieces = []

  function addPiece(s, hex, x, z, scale, rotY = 0) {
    const piece = buildPiece(s, hex)
    piece.scale.setScalar(scale)
    piece.position.set(x, 0, z)
    piece.rotation.y = rotY
    const blob = shadowBlob(piece.userData.radius * scale)
    blob.position.set(x, 0.005, z)
    stage.add(blob)
    stage.add(piece)
    pieces.push({ piece, blob, baseY: 0, phase: Math.random() * Math.PI * 2 })
    return piece
  }

  let mainPiece = null
  if (mode === 'hero') {
    addPiece('vase', '#B5502F', -0.45, 0, 1, 0.4)
    addPiece('moon', '#7C8F6E', 1.15, -1.1, 0.7, -0.5)
    addPiece('mug', '#EFE4D2', 1.15, 0.9, 0.62, 0.8)
    addPiece('bowl', '#4F6044', -1.15, 1.15, 0.55, 0)
    camera.position.set(0, 2.3, 10.4)
    camera.lookAt(0, 1.1, 0)
  } else {
    mainPiece = addPiece(shape, color, 0, 0, 1)
    const h = mainPiece.userData.height
    const fit = Math.max(h, mainPiece.userData.radius * 2.1)
    camera.position.set(0, h * 0.62 + 0.4, fit * 3.1 + 1.2)
    camera.lookAt(0, h * 0.46, 0)
  }

  /* ---- Estado de interacción ---- */
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 }
  let scrollOffset = 0
  let drag = { active: false, x: 0, vel: 0 }
  let targetColor = new THREE.Color(color)
  let running = false
  let raf = 0
  let visible = true
  let last = performance.now()
  let rotation = 0

  function resize() {
    const w = container.clientWidth || 1
    const h = container.clientHeight || 1
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    render()
  }

  function render() {
    renderer.render(scene, camera)
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 4)
    pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 4)

    if (mode === 'hero') {
      rotation += dt * 0.12
      stage.rotation.y = Math.sin(rotation) * 0.28 + pointer.x * 0.35
      stage.rotation.x = pointer.y * 0.05
      stage.position.y = -scrollOffset * 0.35
      pieces.forEach((p, i) => {
        if (!reducedMotion) p.piece.position.y = Math.sin(now / 1400 + p.phase) * 0.05
        p.piece.rotation.y += dt * (0.1 + i * 0.02)
      })
    } else {
      if (!drag.active) {
        drag.vel *= 0.94
        rotation += drag.vel + (reducedMotion ? 0 : dt * 0.55)
      }
      stage.rotation.y = rotation
      mainPiece.userData.material.color.lerp(targetColor, Math.min(1, dt * 8))
    }
    render()
    if (running && visible) raf = requestAnimationFrame(frame)
  }

  function start() {
    if (running || reducedMotion) return
    running = true
    last = performance.now()
    raf = requestAnimationFrame(frame)
  }
  function stop() {
    running = false
    cancelAnimationFrame(raf)
  }

  const ro = new ResizeObserver(resize)
  ro.observe(container)
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible) start()
    else stop()
  })
  io.observe(container)

  const onVisibility = () => {
    if (document.hidden) stop()
    else if (visible) start()
  }
  document.addEventListener('visibilitychange', onVisibility)

  function onMove(e) {
    const r = container.getBoundingClientRect()
    pointer.tx = ((e.clientX - r.left) / r.width - 0.5) * 2
    pointer.ty = ((e.clientY - r.top) / r.height - 0.5) * 2
    if (mode === 'single' && drag.active) {
      const dx = (e.clientX - drag.x) * 0.012
      rotation += dx
      drag.vel = dx
      drag.x = e.clientX
      // Sin bucle de animación hay que aplicar el giro y redibujar aquí.
      if (reducedMotion) {
        stage.rotation.y = rotation
        render()
      }
    }
  }
  function onDown(e) {
    if (mode !== 'single') return
    drag = { active: true, x: e.clientX, vel: 0 }
    canvas.setPointerCapture?.(e.pointerId)
    canvas.style.cursor = 'grabbing'
  }
  function onUp() {
    drag.active = false
    canvas.style.cursor = mode === 'single' ? 'grab' : ''
  }
  function onLeave() {
    pointer.tx = 0
    pointer.ty = 0
  }
  if (mode === 'single') canvas.style.cursor = 'grab'
  const target = mode === 'hero' ? window : canvas
  target.addEventListener('pointermove', onMove)
  canvas.addEventListener('pointerdown', onDown)
  window.addEventListener('pointerup', onUp)
  canvas.addEventListener('pointerleave', onLeave)

  function onScroll() {
    const r = container.getBoundingClientRect()
    scrollOffset = Math.max(0, -r.top) / Math.max(1, r.height)
  }
  if (mode === 'hero') window.addEventListener('scroll', onScroll, { passive: true })

  resize()
  start()
  if (reducedMotion) render()

  return {
    setColor(hex) {
      targetColor = new THREE.Color(hex)
      if (reducedMotion && mainPiece) {
        mainPiece.userData.material.color.copy(targetColor)
        render()
      }
    },
    dispose() {
      stop()
      ro.disconnect()
      io.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      target.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      canvas.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('scroll', onScroll)
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose()
        if (o.material) {
          const mats = Array.isArray(o.material) ? o.material : [o.material]
          mats.forEach((m) => {
            m.map?.dispose()
            m.dispose()
          })
        }
      })
      disposables.forEach((d) => d.dispose?.())
      envTex.dispose()
      pmrem.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      canvas.remove()
    },
  }
}
