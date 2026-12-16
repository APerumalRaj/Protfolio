import * as T from '../assets/three/three.module.min.js'
import { TAU, V, put } from './pieces.js'
import { gallery } from './rotunda.js'
import { visitor } from './visitor.js'
import { display, palette } from './exhibits.js'

const count = palette.length,
  step = TAU / count,
  radius = 8
const mod = (i) => ((i % count) + count) % count
const radial = (a, r, y) => V(Math.sin(a) * r, y, Math.cos(a) * r)
const mix = T.MathUtils.lerp
const smooth = (t) => t * t * (3 - 2 * t)
const clamp = (t) => Math.max(0, Math.min(t, 1))

export function mount(canvas, initial, options) {
  const scene = new T.Scene()
  scene.background = new T.Color(0x030811)
  scene.fog = new T.FogExp2(0x081322, 0.048)
  const camera = new T.PerspectiveCamera(41, 1, 0.08, 100)
  const renderer = new T.WebGLRenderer({ canvas, context: canvas.getContext('webgl2') })
  const room = gallery(scene)
  const stands = palette.map((_, i) => display(scene, i, i * step, radius))
  const thief = visitor(scene)
  scene.add(new T.HemisphereLight(0x99b9f0, 0x494155, 0.82))
  const moon = put(scene, new T.DirectionalLight(0x9dbfff, 1.34), -3, 8, -4)
  const accent = put(scene, new T.PointLight(0x95c1ff, 19, 13, 2))
  const edge = put(scene, new T.PointLight(0x72baff, 13, 6, 2))
  const jewel = put(scene, new T.PointLight(0x40ffdf, 1.39, 4, 2))
  const ray = new T.Raycaster()
  const look = V(0, 0, 0),
    aim = V(0, 0, 0),
    cursor = new T.Vector2(),
    pointer = new T.Vector2()
  let litCase = -1
  let index = initial,
    location = index,
    goal = index,
    origin = index,
    travel = 1,
    phase = 0
  let frame = 0,
    quality = 0,
    slow = 0,
    raf = 0,
    prev = 0,
    time = 0
  let inspect = 0,
    zoom = 0,
    map = 0,
    spin = 0
  let active = 'hall',
    paused = options.paused,
    dirty = true
  const seals = stands.map((_, i) => (options.open(i) ? 1 : 0))

  function invalidate() {
    dirty = true
    if (!raf) raf = requestAnimationFrame(draw)
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    camera.aspect = w / h
    // Keep text at native device resolution. Scale just the 3D layer on slow GPUs.
    const tier = paused ? 0 : quality
    const maxWidth = [1650, 1024, 680][tier],
      maxHeight = [1300, 890, 650][tier]
    renderer.setPixelRatio(Math.min(1.65, devicePixelRatio, maxWidth / w, maxHeight / h))
    renderer.setSize(w, h, false)
    invalidate()
  }
  resize()
  window.addEventListener('resize', resize)
  // Project each pin from the actual case, keeping its text inside the screen.
  function drawMap() {
    options.pins.forEach((pin, i) => {
      const w = canvas.clientWidth,
        h = canvas.clientHeight
      const point = radial(step * i, radius, 2.4).project(camera)
      const pad = pin.offsetWidth / 2 + 9
      pin.style.left = Math.max(pad, Math.min(w - pad, (w * (1 + point.x)) / 2)) + 'px'
      const stagger = w < 370 && i === 3 ? -30 : 0
      pin.style.top = (h * (1 - point.y)) / 2 + stagger + 'px'
    })
  }
  function draw(now) {
    raf = 0
    if (renderer.getContext().isContextLost()) return
    const dt = Math.min(0.25, (now - prev) / 1000)
    if (!paused && quality < 2 && frame > 1) {
      slow = dt > (quality === 0 ? 0.048 : 0.089) ? slow + 1 : Math.max(0, slow - 1)
      if (slow >= 7) {
        quality++
        slow = 0
        resize()
      }
    }
    prev = now
    if (!paused) time += dt
    const blend = paused ? 1 : 1 - Math.exp(-dt * 5.5)
    const before = location
    const span = goal - origin
    travel = paused ? 1 : clamp(travel + dt / (1.94 + Math.abs(span) * 0.32))
    location = mix(origin, goal, smooth(travel))
    const walk = Math.sin(Math.PI * travel) * Math.sign(span)
    phase += Math.abs(location - before) * step * 10.6 * 2.8
    inspect = mix(inspect, active === 'inspect' || active === 'details' ? 1 : 0, blend)
    zoom = mix(zoom, active === 'details' ? 1 : 0, blend)
    map = mix(map, active === 'map' ? 1 : 0, blend)
    cursor.lerp(pointer, blend)
    const pan = paused ? 0 : cursor.x
    const angle = location * step
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    const vertical = (w <= 800 || camera.aspect <= 1) && !(w > h && h <= 520)
    const narrow = clamp((1.28 - camera.aspect) * 1.6)
    const right = radial(angle + TAU / 4, 1, 0)
    const dist = 10.42 + Math.abs(walk) * 1.84 - inspect * 2.68 - zoom * 1.54 + narrow * inspect * 1.3
    const cameraAngle = angle + pan * 0.026 + inspect * 0.09 + zoom * 0.13 - walk * 0.083
    const home = radial(
      cameraAngle,
      radius + dist,
      2.38 + inspect * 0.56 + zoom * 0.28 + Math.abs(walk) * 1.96,
    )
    camera.position.copy(home)
    look.copy(radial(angle, radius, 1.29 + inspect * 0.59 + zoom * 0.76 - 0.22 * narrow))
    const side = vertical ? 0 : zoom * 1.76 + (h <= 520 && w > h ? (inspect - zoom) * 2.34 : 0)
    look.addScaledVector(right, side - 0.45 * narrow * (1 - zoom))
    camera.fov = 42 + 13 * narrow
    if (map > 0.0001) {
      // Converge to north while rising. A constant world-up lookAt would flip at the zenith.
      const az = Math.atan2(Math.sin(cameraAngle), Math.cos(cameraAngle)) * (1 - map)
      const altitude = 27 / Math.min(1, camera.aspect * 1.2)
      camera.position.copy(radial(az, mix(radius + dist, 0.01, map), mix(home.y, altitude, map)))
      look.copy(radial(az, radius * (1 - map), 1.29 * (1 - map)))
      camera.fov = mix(camera.fov, 52, map)
    }
    camera.setViewOffset(w, h, 0, vertical ? h * (0.072 * inspect + 0.19 * zoom) * (1 - map) : 0, w, h)
    camera.lookAt(look)
    camera.updateMatrixWorld()
    scene.fog.density = 0.048 - 0.037 * map
    room.update(angle, time, map)
    moon.position.copy(radial(angle - 2.53, 5, 8))
    accent.position.copy(radial(angle - 0.23, 10.8, 6.7))
    edge.position.copy(radial(angle - 0.32, 10.1, 3.4))
    jewel.position.copy(radial(angle, 8.14, 2.68))
    jewel.color.set(palette[mod(Math.round(location))])
    aim.copy(radial(angle, 8.1, 2.59 + cursor.y * 1.12)).addScaledVector(right, cursor.x * 2.8 + walk * 2)
    if (active === 'hall' && travel === 1 && litCase >= 0 && litCase !== index) {
      aim.copy(radial(litCase * step, radius, 2.65))
    }
    thief.update(
      angle - 0.202 + 0.108 * narrow + inspect * 0.016 + Math.max(0, -walk) * 0.17,
      walk,
      phase,
      time,
      aim,
      inspect,
      narrow,
    )
    for (const [i, stand] of stands.entries()) {
      const delta = Math.cos(i * step - angle)
      stand.pivot.visible = delta > -0.6 || map > 0.12
      if (!stand.pivot.visible) continue
      if (options.open(i)) seals[i] = Math.min(1, seals[i] + (paused ? 1 : dt * 1.38))
      const relative = angle - i * step
      const face = Math.atan2(Math.sin(relative) * home.length(), Math.cos(relative) * home.length() - radius)
      stand.update(time, seals[i], i === index ? spin : 0, face)
    }
    if (active === 'map') drawMap()
    const shine = (1 - map) * (1 - Math.abs(walk)) ** 3
    room.reflect(renderer, camera, look, shine, dirty || frame % (3 + quality * 2) === 0)
    renderer.render(scene, camera)
    if (!frame++) options.ready()
    dirty = false
    if (!paused && !raf) raf = requestAnimationFrame(draw)
  }
  return {
    go(to, mode) {
      if (index !== to) {
        origin = location
        goal += mod(to - index + 2) - 2
        travel = 0
      }
      index = to
      active = mode
      spin = 0
      pointer.set(0, 0)
      litCase = -1
      invalidate()
    },
    pause(value) {
      paused = value
      resize()
    },
    reset() {
      seals.fill(0)
      invalidate()
    },
    shatter() {
      invalidate()
    },
    rotate(dx) {
      spin += dx
      invalidate()
    },
    aim(x, y) {
      pointer.set((x / canvas.clientWidth) * 2 - 1, 1 - (y / canvas.clientHeight) * 2)

      ray.setFromCamera(pointer, camera)
      const hits = ray.intersectObjects(
        stands.filter((s) => s.pivot.visible).map((s) => s.hit),
        false,
      )
      litCase = hits.length ? hits[0].object.userData.id : -1
      return litCase
    },
  }
}
