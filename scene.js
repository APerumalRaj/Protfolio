import * as T from './assets/three/three.module.min.js'
import { makeLayer } from './hardware.js'

const tau = Math.PI * 2
const mix = T.MathUtils.lerp
const clamp = (x, low = 0, high = 1) => Math.min(high, Math.max(low, x))
const smooth = (t) => t * t * (3 - 2 * t)
// Each destination has its own camera azimuth, elevation, roll, distance,
// layer spacing and horizontal spread. Angles continue through a full orbit.
const views = [
  [0.65, 0.54, -0.13, 13.9, 0.67, 0],
  [2.22, 0.28, 0.08, 17.3, 1.17, 0],
  [3.87, 0.65, 0.19, 13.6, 0.66, 0],
  [5.5, 1.24, 0, 15.5, 0, 1],
  [6.92, 0.42, -0.26, 14.5, 0.78, 0],
]
function path(a, b, t) {
  const v = a.map((start, i) => mix(start, b[i], t))
  const lift = Math.sin(t * Math.PI)
  v[2] += 0.28 * lift
  v[3] -= 4.9 * lift
  return v
}
function pose(position) {
  const i = Math.min(views.length - 2, Math.floor(position))
  return path(views[i], views[i + 1], smooth(position - i))
}

function haloTexture() {
  const data = new Uint8Array(64 * 64 * 4)
  for (let i = 0; i < 4096; i++) {
    const r = Math.hypot((i % 64) - 31.5, Math.floor(i / 64) - 31.5) / 32
    data.set([255, 255, 255, 255 * Math.max(0, 1 - r) ** 2.8], i * 4)
  }
  const map = new T.DataTexture(data, 64, 64)
  map.magFilter = T.LinearFilter
  map.needsUpdate = true
  return map
}
function orbit(parent, radius, tilt, opacity, count) {
  const orbit = new T.Group()
  parent.add(orbit)
  orbit.rotation.z = tilt
  const curve = new T.EllipseCurve(0, 0, radius, radius)
  const geo = new T.BufferGeometry().setFromPoints(curve.getPoints(240))
  const line = new T.Line(geo, new T.LineBasicMaterial({ color: 0x55e5ff, transparent: true, opacity }))
  line.rotation.x = -Math.PI / 2
  orbit.add(line)
  const points = []
  for (let i = 0; i < count; i++) {
    const x = Math.cos((i * tau) / count),
      z = Math.sin((i * tau) / count)
    const h = radius + (i % 5 === 0 ? 0.119 : 0.04)
    points.push(x * radius, 0, z * radius, x * h, 0, z * h)
  }
  const ticks = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(points, 3))
  orbit.add(new T.LineSegments(ticks, line.material))
  return orbit
}
function stars(parent) {
  const coords = []
  for (let i = 0; i < 2400; i++)
    coords.push((Math.random() - 0.5) * 22, (Math.random() - 0.5) * 19, (Math.random() - 0.5) * 22)
  const geo = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(coords, 3))
  parent.add(
    new T.Points(
      geo,
      new T.PointsMaterial({
        color: 0x82dfff,
        size: 0.02,
        opacity: 0.48,
        transparent: true,
        depthWrite: false,
      }),
    ),
  )
}

export function createScene(canvas, position, paused, openProject) {
  const renderer = new T.WebGLRenderer({
    canvas,
    context: canvas.getContext('webgl2'),
    alpha: true,
    antialias: true,
  })
  const camera = new T.PerspectiveCamera(42, 1, 0.1, 60)
  const scene = new T.Scene()
  const core = new T.Group()
  scene.add(core)
  stars(scene)
  const raycaster = new T.Raycaster()
  function pick(event) {
    const rect = canvas.getBoundingClientRect()
    const x = (event.clientX - rect.left) / rect.width
    const y = (event.clientY - rect.top) / rect.height
    raycaster.setFromCamera({ x: x * 2 - 1, y: 1 - y * 2 }, camera)
    const hit = raycaster.intersectObjects(
      layers.map((layer) => layer.group.children[0]),
      false,
    )[0]
    return hit ? layers.findIndex((layer) => layer.group === hit.object.parent) : -1
  }
  const texture = haloTexture()
  function glow(parent, color, size, x = 0, y = 0, z = 0, opacity = 0.9) {
    const material = new T.SpriteMaterial({
      map: texture,
      color,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      opacity,
    })
    const sprite = new T.Sprite(material)
    sprite.scale.setScalar(size)
    sprite.position.set(x, y, z)
    parent.add(sprite)
    return sprite
  }
  const layers = views.map((_, i) => {
    const layer = makeLayer(i)
    core.add(layer.group)
    const halos = []
    for (let side = 0; side < 4; side++) {
      const pos = [0, 1.58, 0, -1.58]
      halos.push(glow(layer.group, 0x00edff, 2.7, pos[side], -0.265, pos[(side + 1) % 4], 0.34))
    }
    return { ...layer, halos }
  })
  glow(core, 0x0384e5, 7.2, 0, -1.7, 0, 0.46)
  const tracks = [
    [3.24, 0.15, 0.34, 100],
    [3.96, -0.18, 0.24, 0],
    [4.16, -0.18, 0.13, 160],
    [3.61, 0.95, 0.14, 0],
  ].map(([r, tilt, alpha, ticks], i) => {
    const group = orbit(core, r, tilt, alpha, ticks)
    const head = new T.Group()
    group.add(head)
    glow(head, 0x2dfffc, 0.5)
    const bead = new T.Mesh(new T.SphereGeometry(0.035, 10, 8), new T.MeshBasicMaterial({ color: 0xe5fffc }))
    head.add(bead)
    const tailPoints = []
    for (let k = 0; k <= 32; k++)
      tailPoints.push(new T.Vector3(Math.cos(k * 0.009) * r, 0, -Math.sin(k * 0.009) * r))
    const tail = new T.Line(
      new T.BufferGeometry().setFromPoints(tailPoints),
      new T.LineBasicMaterial({ color: 0x6fffea, transparent: true, opacity: 0.72 }),
    )
    group.add(tail)
    return { head, r, tail }
  })
  const beams = []
  for (let i = 0; i < 4; i++) {
    const beam = new T.Mesh(
      new T.CylinderGeometry(0.013, 0.013, 1, 8),
      new T.MeshBasicMaterial({ color: 0x50fffa }),
    )
    core.add(beam)
    beams.push({ beam, dot: glow(core, 0x35faff, 0.52) })
  }
  let spin = 0,
    pitch = 0,
    drag = null,
    dx = 0,
    dy = 0,
    pointerX = 0,
    pointerY = 0
  let target = position,
    view = pose(position),
    flight = null,
    selection = -1
  let tx = 'Idle',
    reject = false,
    trace = -10000,
    elapsed = 0,
    previous = 0,
    frame = 0,
    dirty = true
  const packet = glow(core, 0x68ffff, 1.03)
  packet.add(new T.Mesh(new T.SphereGeometry(0.06, 12, 10), new T.MeshBasicMaterial({ color: 0xffffff })))
  const baseColors = [0x81fff0, 0x33f8ff, 0x35d9ff, 0x5297ff, 0x9fbfff]
  const spread = [
    [0, -1],
    [1, 0],
    [0, 0],
    [0, 1],
    [-1, 0],
  ]
  const vertical = new T.Vector3(0, 1, 0)
  let quality = 1,
    slowFrames = 0
  function draw(now) {
    frame = 0
    if (renderer.getContext().isContextLost()) return
    const dt = Math.min(0.085, (now - previous) / 1000)
    previous = now
    if (!paused) elapsed += dt
    // Keep camera travel responsive on low-power GPUs.
    if (!paused && quality > 0.71 && dt > 0.04) {
      if (++slowFrames >= 12) {
        quality = 0.7
        resize()
      }
    } else if (dt < 0.025) slowFrames = 0
    const blend = paused ? 1 : 1 - Math.exp(-dt * 8)
    const progress = (now - trace) / 850
    const sending = progress >= 0 && progress < 3
    packet.visible = sending
    if (sending) {
      const angle = progress * tau
      packet.position.set(Math.sin(angle) * 2.36, 1.7 - progress * 1.11, Math.cos(angle) * 2.36)
    }
    if (flight) {
      const t = clamp((now - flight.start) / 1120)
      view = path(flight.from, views[flight.to], smooth(t))
      if (t === 1) flight = null
    } else {
      position = mix(position, target, blend)
      if (Math.abs(position - target) < 0.001) position = target
      view = pose(position)
    }
    const [az, el, roll, radius, gap, split] = view
    pointerX = mix(pointerX, dx, blend)
    pointerY = mix(pointerY, dy, blend)
    const yaw = az + spin + (paused ? 0 : pointerX * 0.16 + Math.sin(elapsed * 0.5) * 0.092)
    const tilt = clamp(el + pitch + (paused ? 0 : pointerY * 0.1), -0.35, 1.53)
    const distance = radius
    camera.position.setFromSphericalCoords(distance, Math.PI / 2 - tilt, yaw)
    camera.lookAt(0, 0, 0)
    camera.rotateZ(roll)
    core.position.y = 0.08 + Math.sin(elapsed * 1.18) * 0.063
    layers.forEach(({ group, light, halos, glass }, i) => {
      const active = (sending ? Math.floor(progress) * 2 : selection) === i
      const accent = active ? 1 : 0
      const [x, z] = spread[i]
      const away = 2.32 * split
      const node = i < 2 ? i : i - 1
      const failed = reject && node === 2 && i !== 2
      const labColor =
        tx === 'Idle'
          ? 0x58cfff
          : failed
            ? 0xff4635
            : tx === 'Committed'
              ? 0x53ffd1
              : tx === 'Rolled back'
                ? 0xffae5c
                : 0xffde76
      light.color.set(active ? 0xffffff : split > 0.55 ? labColor : baseColors[i])
      glass.color.copy(light.color)
      halos.forEach((s) => {
        s.material.color.copy(light.color)
        s.material.opacity = (i === 4 ? 0.12 : 0.36) + 0.52 * accent
      })
      group.position.set(x * away, (2 - i) * gap, z * away)
      group.rotation.y = (i - 2) * (0.055 * Math.sin(elapsed * 0.6) * Math.max(0, gap - 0.7) + split * 0.17)
      group.scale.setScalar(mix(group.scale.x, (1 - 0.55 * split) * (1 + accent * 0.115), blend))
    })
    tracks.forEach(({ head, tail, r }, i) => {
      const theta = elapsed * (0.23 + i * 0.11) + i * 1.89
      head.position.set(r * Math.cos(theta), 0, r * Math.sin(theta))
      tail.rotation.y = -theta
    })
    beams.forEach(({ beam, dot }, i) => {
      const a = layers[i].group.position,
        b = layers[i + 1].group.position
      const from = split > 0.5 ? layers[2].group.position : a
      const to = split > 0.5 ? (i < 2 ? a : b) : b
      const vector = new T.Vector3().subVectors(to, from)
      beam.scale.y = vector.length()
      beam.quaternion.setFromUnitVectors(vertical, vector.normalize())
      beam.position.lerpVectors(from, to, 0.5)
      beam.material.color.copy(layers[i < 2 ? i : i + 1].light.color)
      dot.material.color.copy(beam.material.color)
      dot.position.lerpVectors(from, to, (elapsed * 0.72) % 1)
    })
    renderer.render(scene, camera)
    if (!paused || sending || dirty || flight) request()
    dirty = false
  }
  function request() {
    if (!frame) frame = requestAnimationFrame(draw)
  }
  function resize() {
    const size = Math.round(quality * Math.min(1550, canvas.clientWidth * Math.min(devicePixelRatio, 1.75)))
    if (canvas.width !== size) renderer.setSize(size, size, false)
    request()
  }
  new ResizeObserver(resize).observe(canvas)
  resize()
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId)
    drag = { x: e.clientX, y: e.clientY, spin, pitch }
  }
  canvas.onpointermove = (e) => {
    if (!drag) {
      if (target === 1 && !flight && e.pointerType === 'mouse') {
        selection = pick(e)
        canvas.style.cursor = selection < 0 ? '' : 'pointer'
        request()
      }
      return
    }
    spin = drag.spin + (drag.x - e.clientX) * 0.009
    pitch = clamp(drag.pitch + (e.clientY - drag.y) * 0.006, -0.64, 0.68)
    request()
  }
  canvas.onpointerup = (e) => {
    if (drag && !flight && target === 1 && Math.hypot(drag.x - e.clientX, drag.y - e.clientY) < 6) {
      const index = pick(e)
      if (index >= 0) openProject(index)
    }
  }
  canvas.onpointerleave = () => {
    selection = -1
    canvas.style.cursor = ''
    request()
  }
  canvas.onlostpointercapture = () => {
    drag = null
  }
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return
    dx = (2 * e.clientX) / innerWidth - 1
    dy = (2 * e.clientY) / innerHeight - 1
  })
  canvas.onkeydown = (e) => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home'].includes(e.key)) return
    e.preventDefault()
    if (e.key === 'Home') spin = pitch = 0
    if (e.key === 'ArrowRight') spin -= 0.18
    if (e.key === 'ArrowLeft') spin += 0.18
    if (e.key === 'ArrowUp') pitch = clamp(pitch + 0.1, -0.64, 0.68)
    if (e.key === 'ArrowDown') pitch = clamp(pitch - 0.1, -0.64, 0.68)
    request()
  }
  return {
    scroll(value) {
      if (flight && Math.abs(value - flight.to) > 0.02) flight = null
      target = value
      if (paused) position = value
      request()
    },
    fly(to) {
      flight = { from: view, to, start: performance.now() }
      position = target = to
      spin = pitch = 0
      selection = -1
      canvas.style.cursor = ''
      request()
    },
    highlight(i) {
      selection = i
      request()
    },
    pause(value) {
      paused = value
      flight = null
      request()
    },
    transaction(state, failed) {
      tx = state
      reject = failed
      request()
    },
    trace() {
      trace = performance.now()
      request()
    },
  }
}
