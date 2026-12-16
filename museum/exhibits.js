import * as T from '../assets/three/three.module.min.js'
import {
  TAU,
  V,
  stone,
  dark,
  lit,
  brass,
  bronze,
  group,
  mesh,
  box,
  tube,
  ring,
  flatRing,
  rod,
  oval,
  glow,
  art,
  panel,
  batch,
  shadow,
} from './pieces.js'

export const palette = [0x40f5ff, 0xc28aff, 0xff7a3d, 0x36f6b0, 0x599dff]
const colors = [0x007aaf, 0x6c30cc, 0xd53914, 0x008a61, 0x174cce]
const ivory = lit(0xffd688)
const goldEdge = lit(0xc08b45)
const black = 0x0b101d

function crystal(p, id, r, y = 0) {
  const body = group(p, 0, y, 0)
  const vertices = []
  const point = (i, h) => [Math.cos((i * TAU) / 6) * r, h * r, Math.sin((i * TAU) / 6) * r]
  for (let i = 0; i < 6; i++) {
    const a = point(i, 0.51),
      b = point(i + 1, 0.51),
      c = point(i, -0.51),
      d = point(i + 1, -0.51)
    vertices.push(...a, 0, 1.67 * r, 0, ...b, ...a, ...b, ...c, ...c, ...b, ...d, ...c, ...d, 0, -1.67 * r, 0)
  }
  const geometry = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geometry.computeVertexNormals()
  const material = new T.MeshPhongMaterial({
    color: palette[id],
    emissive: colors[id],
    emissiveIntensity: 0.29,
    flatShading: true,
    side: T.DoubleSide,
    specular: 0xffffff,
    shininess: 60,
  })
  mesh(body, geometry, material)
  body.add(
    new T.LineSegments(
      new T.EdgesGeometry(geometry),
      new T.LineBasicMaterial({ color: palette[id], transparent: true, opacity: 0.87 }),
    ),
  )
  glow(body, palette[id], 0, 0, 0, r * 6, r * 7, 0.39)
  glow(body, palette[id], 0, 0, r, r * 2.8, r * 3, 0.38)
  return body
}
function dial(p, r, w, detail = true) {
  const d = group(p)
  ring(d, brass, 0, 0, 0, r, w)
  ring(d, goldEdge, 0, 0, w * 0.7, r - w, 0.006)
  if (detail) {
    for (let i = 0; i < 48; i++) {
      const q = (i / 48) * TAU,
        h = i % 6 === 0 ? 0.092 : 0.033
      const tick = box(
        d,
        i % 6 === 0 ? ivory : brass,
        Math.sin(q) * (r - h / 2),
        Math.cos(q) * (r - h / 2),
        w,
        0.014,
        h,
        0.009,
      )
      tick.rotation.z = -q
    }
    for (let k = 0; k < 4; k++)
      oval(d, brass, r * Math.cos((k * TAU) / 4), r * Math.sin((k * TAU) / 4), 0, 0.066)
    batch(d)
  }
  return d
}
function artifact(root, id) {
  const p = group(root, 0, 2.77, 0)
  const color = palette[id],
    bright = lit(color)
  const movers = []
  if (id === 0) {
    const globe = dial(p, 0.91, 0.038)
    globe.rotation.x = 0.2
    const meridian = dial(p, 0.86, 0.024, false)
    meridian.rotation.y = 1.1
    meridian.rotation.z = 0.4
    const equator = dial(p, 1.02, 0.03)
    equator.rotation.x = 1.19
    equator.rotation.y = 0.21
    const sky = group(p)
    sky.rotation.z = 0.38
    ring(sky, brass, 0, 0, 0, 0.78, 0.022).rotation.y = -0.76
    rod(sky, brass, [0, -1.01, 0], [0, -0.76, 0], 0.029)
    rod(sky, brass, [0, 0.76, 0], [0, 1.01, 0], 0.029)
    for (const sign of [-1, 1]) oval(sky, ivory, 0, 1.01 * sign, 0, 0.046)
    const gem = crystal(p, id, 0.39)
    for (let j = 0; j < 3; j++) {
      const orb = group(p)
      orb.rotation.z = (j * TAU) / 3
      oval(orb, bright, 0.68, 0, 0, 0.04)
      glow(orb, color, 0.68, 0, 0, 0.42)
      movers.push((t) => (orb.rotation.z = (j * TAU) / 3 + t * 0.39))
    }
    movers.push((t) => {
      gem.rotation.y = t * 0.63 + 0.48
      equator.rotation.y = 0.25 + Math.sin(t * 0.64) * 0.27
      meridian.rotation.y = 1.14 + t * 0.32
    })
  }
  if (id === 1) {
    for (let i = 0; i < 3; i++) {
      const path = group(p)
      path.rotation.z = (i * Math.PI) / 3
      path.scale.y = 0.45
      ring(path, brass, 0, 0, 0, 1, 0.032)
      ring(path, bright, 0, 0, 0.02, 0.965, 0.012)
      const charge = group(p)
      oval(charge, bright, 0, 0, 0, 0.075)
      glow(charge, color, 0, 0, 0, 0.48)
      movers.push((t) =>
        charge.position.set(
          Math.cos((i * Math.PI) / 3) * Math.cos(t + i) -
            0.45 * Math.sin((i * Math.PI) / 3) * Math.sin(t + i),
          Math.sin((i * Math.PI) / 3) * Math.cos(t + i) +
            0.45 * Math.cos((i * Math.PI) / 3) * Math.sin(t + i),
          0.36 * Math.sin(t + i),
        ),
      )
    }
    const gem = mesh(
      p,
      new T.IcosahedronGeometry(0.34, 1),
      new T.MeshPhongMaterial({ color, emissive: colors[id], flatShading: true }),
    )
    mesh(p, new T.IcosahedronGeometry(0.405, 0), new T.MeshBasicMaterial({ color, wireframe: true }))
    glow(p, color, 0, 0, 0, 2.1)
    movers.push((t) => (gem.rotation.y = t * 0.6))
  }
  if (id === 2) {
    const ribbons = group(p)
    for (let i = 0; i < 3; i++) {
      const points = []
      for (let j = 0; j <= 64; j++) {
        const angle = (i * TAU) / 3 + j * 0.136
        const x = 0.49 * Math.sin(angle),
          y = j / 36 - 0.88,
          z = 0.49 * Math.cos(angle)
        points.push(V(x, y, z))
        if (j % 4 === 0)
          box(ribbons, j % 8 === 0 ? bright : brass, x, y, z, 0.14, 0.097, 0.14).rotation.y = angle
      }
      mesh(ribbons, new T.TubeGeometry(new T.CatmullRomCurve3(points), 64, 0.018, 8), bright)
    }
    batch(ribbons)
    for (const y of [-0.95, 0.95]) {
      const cap = dial(p, 0.66, 0.046)
      cap.rotation.x = Math.PI / 2
      cap.position.y = y
    }
    glow(p, color, 0, 0, 0, 1.2, 2.7)
    movers.push((t) => (ribbons.rotation.y = t * 0.72))
  }
  if (id === 3) {
    tube(p, brass, 0, -0.12, 0, 0.07, 1.48, 0.036)
    for (const [r, y, h] of [
      [0.45, -0.8, 0.08],
      [0.34, -0.7, 0.12],
      [0.2, -0.58, 0.14],
    ])
      tube(p, brass, 0, y, 0, r, h, r * 0.7)
    const arms = group(p, 0, 0.46, 0)
    box(arms, brass, 0, 0, 0, 1.56, 0.06, 0.075)
    crystal(p, id, 0.17, 0.68)
    for (const sign of [-1, 1]) {
      const pan = group(arms, sign * 0.694, 0, 0)
      oval(pan, brass, 0, 0, 0, 0.078)
      for (const d of [-1, 1]) rod(pan, brass, [0, 0, 0], [d * 0.31, -0.64, 0], 0.012)
      tube(pan, brass, 0, -0.7, 0, 0.15, 0.137, 0.343)
      flatRing(pan, bright, 0, -0.626, 0, 0.327, 0.016)
      crystal(pan, id, 0.103, -0.46)
      movers.push((t) => (pan.rotation.z = -Math.sin(t) * 0.115))
    }
    movers.push((t) => (arms.rotation.z = Math.sin(t) * 0.115))
  }
  if (id === 4) {
    p.rotation.z = -0.64
    const lens = group(p, 0, 0.25, 0)
    for (const z of [-0.105, 0.105]) dial(lens, 0.68, 0.058).position.z = z
    oval(
      lens,
      new T.MeshPhongMaterial({
        color,
        emissive: 0x173990,
        transparent: true,
        opacity: 0.6,
        specular: 0xffffff,
      }),
      0,
      0,
      0,
      0.65,
      0.65,
      0.17,
    )
    rod(p, brass, [0, -0.42, 0], [0, -1.2, 0], 0.093, 0.12)
    rod(p, dark, [0, -0.58, 0], [0, -1.13, 0], 0.125)
    ring(lens, bright, 0, 0, 0.17, 0.33, 0.022)
    oval(lens, bright, 0, 0, 0.16, 0.17)
    glow(lens, color, 0, 0, 0.2, 1.73)
    movers.push((t) => (lens.rotation.y = Math.sin(t) * 0.52))
  }
  const motes = group(p)
  for (let i = 0; i < 32; i++)
    oval(
      motes,
      i % 3 ? bright : ivory,
      Math.sin(i * 25.3) * 0.98,
      Math.sin(i * 14) * 0.94,
      Math.cos(i * 25.3) * 0.98,
      i % 3 ? 0.009 : 0.016,
    )
  batch(motes)
  return (time, detail) => {
    p.position.y = 2.78 + 0.058 * Math.sin(time * 1.33)
    p.rotation.y = Math.sin(time * 0.57) * 0.23 + detail
    motes.rotation.y = time * 0.37
    movers.forEach((f) => f(time))
  }
}

const glassMaterial = new T.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  vertexShader: `
    varying vec3 eye, n, local;
    void main(){
      eye=cameraPosition-(modelMatrix*vec4(position,1.)).xyz;
      n=mat3(modelMatrix)*normal;
      local=position;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
  fragmentShader: `
    varying vec3 eye,n,local;
    void main(){
      vec3 N=normalize(n),V=normalize(eye);
      float fres=pow(1.-max(0.,dot(N,V)),3.);
      vec3 R=reflect(-V,N);
      float band=1.-smoothstep(.01,.065,abs(R.x+.9+R.y*.42));
      float narrow=1.-smoothstep(.001,.014,abs(R.x-.93+R.y*.25));
      float rim=smoothstep(.96,1.,abs(local.y));
      gl_FragColor=vec4(.48,.77,.92,.047+.48*fres+.12*band+.15*narrow+.14*rim);
    }`,
})
const cracks = art(512, 512, (g) => {
  g.translate(256, 256)
  g.strokeStyle = '#fff6d1'
  for (let i = 0; i < 18; i++) {
    g.rotate(TAU / 18)
    g.lineWidth = 1.6
    g.beginPath()
    g.moveTo(0, 0)
    for (let j = 1; j <= 6; j++) {
      const x = (Math.random() - 0.5) * 36,
        y = j * 44
      g.lineTo(x, y)
      if (Math.random() > 0.57) {
        g.lineTo(x + 23, y + 20)
        g.lineTo(x + 26, y + 59)
        g.moveTo(x, y)
      }
    }
    g.stroke()
  }
})
export function display(scene, id, angle, radius) {
  const pivot = group(scene)
  pivot.rotation.y = angle
  const root = group(pivot, 0, 0, radius)
  const base = group(root)
  const color = palette[id]
  shadow(base, 0, 0, 5, 5)
  const levels = [
    [0.08, 1.64, 0.16, 0x141925],
    [0.18, 1.52, 0.06, bronze],
    [0.24, 1.46, 0.08, dark],
    [0.29, 1.39, 0.04, brass],
    [0.38, 1.26, 0.16, stone],
    [0.51, 1.18, 0.12, bronze],
    [0.95, 1.125, 0.82, black],
    [1.37, 1.18, 0.08, brass],
    [1.46, 1.33, 0.13, dark],
    [1.54, 1.36, 0.045, brass],
    [1.59, 1.32, 0.06, black],
    [1.64, 1.12, 0.05, bronze],
    [1.68, 1.05, 0.04, dark],
  ]
  for (const [h, r, d, m] of levels) tube(base, m, 0, h, 0, r, d, r, 64)
  for (let i = 0; i < 64; i++) {
    const edge = group(base)
    edge.rotation.y = (TAU * i) / 64
    box(edge, i % 8 === 0 ? bronze : stone, 0, 0.95, 1.126, 0.047, 0.755, 0.029)
  }
  flatRing(base, goldEdge, 0, 0.315, 0, 1.36, 0.012)
  flatRing(base, lit(color), 0, 1.702, 0, 0.81, 0.018)
  flatRing(base, brass, 0, 1.711, 0, 0.64, 0.018)
  glow(base, color, 0, 1.76, 0, 2.8, 0.79, 0.6)
  const locks = group(root)
  const gems = group(root)
  for (let k = 0; k < 4; k++) {
    const plate = group(base)
    plate.rotation.y = (k * TAU) / 4
    const tag = group(plate, 0, 0.952, 1.162)
    box(tag, brass, 0, 0, 0, 0.51, 0.51, 0.065).rotation.z = Math.PI / 4
    box(tag, black, 0, 0, 0.037, 0.437, 0.437, 0.028).rotation.z = Math.PI / 4
    const keyhole = group(locks),
      gem = group(gems)
    keyhole.rotation.y = gem.rotation.y = plate.rotation.y
    oval(keyhole, ivory, 0, 1.006, 1.222, 0.079, 0.079, 0.012)
    box(keyhole, ivory, 0, 0.894, 1.225, 0.066, 0.14, 0.017)
    box(gem, lit(color), 0, 0.952, 1.23, 0.18, 0.18, 0.017).rotation.z = Math.PI / 4
  }
  batch(base)
  batch(locks)
  batch(gems)
  const glass = group(root, 0, 2.84, 0)
  mesh(glass, new T.CylinderGeometry(1.22, 1.22, 2.44, 64, 1, true), glassMaterial)
  for (const y of [-1.19, 1.19]) {
    flatRing(glass, brass, 0, y, 0, 1.226, 0.031)
    flatRing(glass, lit(0x82a8c1), 0, y * 0.967, 0, 1.222, 0.008)
  }
  const fracture = panel(glass, cracks, 0, 0, 1.229, 2.02, 2.26)
  const shards = group(root, 0, 2.72, 0)
  const bits = []
  for (let i = 0; i < 46; i++) {
    const o = mesh(shards, new T.TetrahedronGeometry(0.098), i % 3 ? lit(0xb3e4ff) : ivory)
    bits.push({ o, a: i * 2.411, h: Math.sin(i * 40), size: 0.22 + Math.random() })
  }
  const artGroup = group(root)
  const animate = artifact(artGroup, id)
  const hit = tube(root, new T.MeshBasicMaterial({ visible: false }), 0, 2, 0, 1.43, 4.15)
  hit.userData.id = id
  return {
    pivot,
    hit,
    root,
    update(time, open, detail, face) {
      artGroup.rotation.y = face
      animate(time, detail)
      glass.visible = locks.visible = open < 0.63
      gems.visible = !locks.visible
      glass.scale.setScalar(1 + Math.max(0, open - 0.36) * 0.52)
      fracture.visible = open > 0
      fracture.scale.setScalar(Math.min(1, open * 3))
      shards.visible = open > 0.31 && open < 1
      if (shards.visible) {
        const t = (open - 0.31) / 0.69
        for (const { o, a, h, size } of bits) {
          o.position.set(
            Math.sin(a) * (1.18 + t * size * 1.7),
            h + t * 0.93 - 3.2 * t * t,
            Math.cos(a) * (1.18 + t * 1.6),
          )
          o.rotation.set(t * 9, a + t * 3, a)
          o.scale.set((1 - t) * size, (1 - t) * size * 1.69, (1 - t) * size * 0.24)
        }
      }
    },
  }
}
