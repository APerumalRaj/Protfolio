import * as T from '../assets/three/three.module.min.js'
import {
  TAU,
  stone,
  dark,
  trim,
  lit,
  brass,
  bronze,
  group,
  mesh,
  box,
  tube,
  ring,
  flatRing,
  glow,
  art,
  panel,
  batch,
  shadow,
} from './pieces.js'

function windowMap() {
  return art(384, 880, (g, w, h) => {
    g.beginPath()
    g.arc(192, 194, 190, Math.PI, TAU)
    g.lineTo(382, h)
    g.lineTo(2, h)
    g.closePath()
    g.clip()
    const sky = g.createLinearGradient(0, 0, 0, h)
    sky.addColorStop(0, '#6398c7')
    sky.addColorStop(0.6, '#1e5681')
    sky.addColorStop(1, '#0e1e38')
    g.fillStyle = sky
    g.fillRect(0, 0, w, h)
    g.strokeStyle = '#091629'
    g.lineWidth = 12
    for (let i = 0; i < 12; i++) {
      g.beginPath()
      g.moveTo(192, 194)
      g.lineTo(192 + 192 * Math.cos((i * TAU) / 24), 194 - 192 * Math.sin((i * TAU) / 24))
      g.stroke()
    }
    for (const r of [40, 110, 189]) {
      g.beginPath()
      g.arc(192, 194, r, Math.PI, TAU)
      g.stroke()
    }
    g.fillStyle = '#091629'
    for (let i = 0; i <= 6; i++) g.fillRect(i * 64 - 6, 194, 12, h)
    for (let i = 0; i < 5; i++) g.fillRect(0, 194 + i * 170, w, 12)
  })
}
function bannerMap() {
  return art(256, 768, (g, w, h) => {
    const bg = g.createLinearGradient(0, 0, 0, h)
    bg.addColorStop(0, '#122038')
    bg.addColorStop(0.5, '#182f4a')
    bg.addColorStop(1, '#051224')
    g.fillStyle = bg
    g.fillRect(0, 0, w, h)
    g.strokeStyle = '#cb9254'
    g.lineWidth = 3
    g.strokeRect(12, 8, 232, 745)
    g.strokeRect(18, 8, 220, 739)
    g.translate(128, 372)
    for (const r of [46, 76, 86]) {
      g.beginPath()
      g.arc(0, 0, r, 0, TAU)
      g.stroke()
    }
    for (let i = 0; i < 8; i++) {
      g.rotate(TAU / 8)
      g.beginPath()
      g.moveTo(0, 102)
      g.lineTo(-23, 0)
      g.lineTo(0, -102)
      g.lineTo(23, 0)
      g.closePath()
      g.stroke()
    }
    g.fillStyle = '#af8653'
    for (const k of [1, -1]) g.fillRect(-1, k * 130, 2, k * 160)
  })
}
function column(p, x, z, r, h) {
  const c = group(p, x, 0, z)
  tube(c, stone, 0, h / 2, 0, r, h, r * 0.82, 24)
  for (let i = 0; i < 16; i++) {
    const rib = group(c)
    rib.rotation.y = (i * TAU) / 16
    box(rib, trim, 0, h / 2, r * 0.905, r * 0.09, h - 1.5, r * 0.08).rotation.x = (-r * 0.18) / h
  }
  for (const sign of [1, -1]) {
    for (const [y, rad, height, m] of [
      [0.16, 1.58, 0.32, stone],
      [0.36, 1.46, 0.13, trim],
      [0.48, 1.28, 0.11, bronze],
      [0.64, 1.2, 0.21, stone],
      [0.78, 1.12, 0.06, brass],
      [0.92, 1.06, 0.085, trim],
    ]) {
      tube(c, m, 0, sign === 1 ? y : h - y, 0, rad * r, height, rad * r, 16)
    }
  }
  shadow(p, x, z, 3.4, 3.4)
}
function lamp(p, x, y, z) {
  const lamp = group(p, x, y, z)
  box(lamp, bronze, 0, 0, -0.09, 0.21, 1.28, 0.09)
  tube(lamp, lit(0xffe6a1), 0, 0, 0, 0.058, 0.73)
  for (const sign of [-1, 1]) tube(lamp, brass, 0, 0.41 * sign, 0, 0.105, 0.13)
  glow(lamp, 0xff9736, 0, 0, 0.09, 1.3, 2.8, 0.79)
  glow(lamp, 0xff8c36, 0, 0, 0.18, 4, 4, 0.34)
  return lamp
}
export function gallery(scene) {
  const room = group(scene)
  const windows = windowMap(),
    banner = bannerMap()
  const bays = []
  for (let i = 0; i < 15; i++) {
    const a = (i * TAU) / 15 + Math.PI
    const pivot = group(room)
    pivot.rotation.y = a
    const bay = group(pivot, 0, 0, 15)
    bay.rotation.y = Math.PI
    box(bay, stone, 0, 6, -0.34, 6.5, 12, 0.66)
    for (const y of [0.23, 0.61, 1.9, 2.05, 9.75, 10.14]) box(bay, trim, 0, y, 0, 6.6, 0.13, 0.38)
    for (let k = -2; k <= 2; k++) {
      box(bay, dark, 1.16 * k, 1.27, 0.03, 1.02, 1.06, 0.12)
      box(bay, stone, 1.16 * k, 1.27, 0.08, 0.88, 0.9, 0.08)
    }
    const arch = group(bay, 0, 6.25, 0.12)
    for (const [r, m, w] of [
      [2.32, trim, 0.22],
      [2.11, stone, 0.07],
      [2.04, bronze, 0.04],
      [2.55, stone, 0.06],
    ]) {
      ring(arch, m, 0, 0, 0, r, w, Math.PI)
      for (const k of [1, -1]) box(arch, m, k * r, -2, 0, w * 2, 4.1, w * 2)
    }
    if (i % 3 !== 0) {
      panel(bay, windows, 0, 5.43, 0.15, 3.93, 6.2, 0.89)
      glow(bay, 0x4a93e2, 0, 6, 0.28, 7, 12, 0.79)
    } else {
      panel(bay, banner, 0, 5.2, 0.21, 1.82, 5.7, 0.75)
    }
    column(bay, 3.02, 0.24, 0.45, 9.9)
    lamp(bay, 2.99, 3.5, 0.82)
    batch(bay)
    bays.push({ pivot, a })
  }
  // Five free-standing colonnades frame the display floor.
  const pillars = group(room)
  for (let i = 0; i < 10; i++) {
    const pivot = group(pillars)
    pivot.rotation.y = ((i + 0.5) * TAU) / 10
    const p = group(pivot, 0, 0, 5.6)
    column(p, 0, 0, 0.38, 10)
    if (i % 5 !== 1 && i % 5 !== 3) lamp(p, 0, 3.28, 0.46)
    if (i % 5 !== 1 && i % 5 !== 3) lamp(p, 0, 3.28, -0.46)
  }
  batch(pillars)
  const floor = makeFloor(scene)
  for (const r of [6.6, 6.73, 9.9, 10, 12.85, 13]) flatRing(room, bronze, 0, 0.012, 0, r, 0.012)
  const pts = []
  for (let i = 0; i < 1150; i++)
    pts.push((Math.random() - 0.5) * 25, Math.random() * 9, (Math.random() - 0.5) * 25)
  const motes = new T.Points(
    new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pts, 3)),
    new T.PointsMaterial({
      color: 0xffd48d,
      size: 0.02,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
    }),
  )
  room.add(motes)
  return {
    update(angle, time, map) {
      // Leave the wall behind the travelling camera open.
      for (const { pivot, a } of bays) pivot.visible = map > 0.52 || Math.cos(a - angle) < 0.52
      motes.rotation.y = time * 0.011
      motes.position.y = Math.sin(time * 0.35) * 0.13
    },
    reflect: floor,
  }
}
function makeFloor(scene) {
  const reflection = new T.WebGLRenderTarget(384, 224)
  const mirror = new T.PerspectiveCamera()
  const material = new T.ShaderMaterial({
    uniforms: { picture: { value: reflection.texture }, shine: { value: 1 } },
    vertexShader: `
      varying vec4 clip;
      varying vec3 world;
      void main(){
        world=(modelMatrix*vec4(position,1.)).xyz;
        clip=projectionMatrix*viewMatrix*vec4(world,1.);
        gl_Position=clip;
      }`,
    fragmentShader: `
      uniform sampler2D picture;
      uniform float shine;
      varying vec4 clip;
      varying vec3 world;
      float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float noise(vec2 p){
        vec2 uv=fract(p);uv=uv*uv*(3.-2.*uv); vec2 k=floor(p);
        return mix(mix(hash(k),hash(k+vec2(1,0)),uv.x),mix(hash(k+vec2(0,1)),hash(k+vec2(1)),uv.x),uv.y);
      }
      void main(){
        vec2 uv=clip.xy/clip.w*.5+.5;
        uv.y=1.-uv.y;
        vec2 tile=world.xz*.56;
        vec2 grid=abs(fract(tile)-.5);
        float seam=1.-smoothstep(.489,.5,max(grid.x,grid.y));
        float n=noise(tile*6.)*.6+noise(tile*21.)*.3+noise(tile*92.)*.1;
        float variation=hash(floor(tile));
        vec2 offset=vec2(n-.5,noise(tile*45.)-.5)*vec2(.012,.026);
        vec3 image=texture2D(picture,uv+offset).rgb;
        vec3 stone=vec3(.009,.018,.032)*(.34+n*.7+variation*.4);
        float fade=smoothstep(0.,.32,normalize(cameraPosition-world).y);
        vec3 color=stone+shine*image*vec3(.21,.24,.26)*(.58+variation*.38)*(.9-n*.42);
        color=mix(vec3(.003,.007,.016),color*(.35+.65*seam),fade);
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }`,
  })
  const floor = mesh(scene, new T.PlaneGeometry(56, 56), material)
  floor.rotation.x = -Math.PI / 2
  return (renderer, camera, look, shine, refresh) => {
    material.uniforms.shine.value = shine
    if (!refresh || shine < 0.06) return
    mirror.copy(camera)
    if (mirror.view) mirror.view.offsetY *= -1
    mirror.updateProjectionMatrix()
    mirror.position.y *= -1
    mirror.lookAt(look.x, -look.y, look.z)
    floor.visible = false
    renderer.setRenderTarget(reflection)
    renderer.render(scene, mirror)
    renderer.setRenderTarget(null)
    floor.visible = true
  }
}
