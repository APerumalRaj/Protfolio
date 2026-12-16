import * as T from '../assets/three/three.module.min.js'

export const TAU = 2 * Math.PI
export const V = (x, y, z) => new T.Vector3(x, y, z)
export const gold = 0xcd8e42,
  stone = 0x243147,
  dark = 0x0e1828,
  trim = 0x425573
const cache = new Map()
function memo(key, build) {
  if (!cache.has(key)) cache.set(key, build())
  return cache.get(key)
}
export const lit = (color) => memo('lit' + color, () => new T.MeshBasicMaterial({ color }))
export const metal = (color) =>
  memo(
    'metal' + color,
    () =>
      new T.MeshPhongMaterial({
        color,
        specular: 0xffe5ba,
        shininess: 55,
        emissive: color,
        emissiveIntensity: 0.11,
      }),
  )
export const brass = metal(gold),
  bronze = metal(0x795333)
export const matte = (color) =>
  memo('matte' + color, () => new T.MeshPhongMaterial({ color, specular: 0x111624, shininess: 15 }))
export function put(root, o, x = 0, y = 0, z = 0) {
  o.position.set(x, y, z)
  root.add(o)
  return o
}
export const group = (root, ...xyz) => put(root, new T.Group(), ...xyz)
export const mesh = (root, geo, mat, ...xyz) =>
  put(root, new T.Mesh(geo, mat.isMaterial ? mat : matte(mat)), ...xyz)
const cube = new T.BoxGeometry()
const small = new T.SphereGeometry(1, 7, 5)
const ball = new T.SphereGeometry(1, 16, 11)
export function box(p, m, x, y, z, w, h, d) {
  const o = mesh(p, cube, m, x, y, z)
  o.scale.set(w, h, d)
  return o
}
export function oval(p, m, x, y, z, w, h = w, d = w) {
  const o = mesh(p, w < 0.05 ? small : ball, m, x, y, z)
  o.scale.set(w, h, d)
  return o
}
export function tube(p, m, x, y, z, r, h, top = r, n = 32) {
  const g = memo('t' + [top / r, n], () => new T.CylinderGeometry(top / r, 1, 1, n))
  const o = mesh(p, g, m, x, y, z)
  o.scale.set(r, h, r)
  return o
}
export function rod(p, m, a, b, r, s = r, n = 12) {
  const v = V(...b).sub(V(...a))
  const center = V(...a)
    .add(V(...b))
    .multiplyScalar(0.5)
  const o = tube(p, m, ...center, r, v.length(), s, n)
  o.quaternion.setFromUnitVectors(V(0, 1, 0), v.normalize())
  return o
}
export function ring(p, m, x, y, z, r, w = 0.012, arc = TAU) {
  const g = memo('ring' + [r, w, arc], () => new T.TorusGeometry(r, w, 6, 48, arc))
  return mesh(p, g, m, x, y, z)
}
export function flatRing(p, m, x, y, z, r, w) {
  const o = ring(p, m, x, y, z, r, w)
  o.rotation.x = -Math.PI / 2
  return o
}
export function art(width, height, paint) {
  const c = document.createElement('canvas')
  c.width = width
  c.height = height
  paint(c.getContext('2d'), width, height)
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}
export function panel(p, map, x, y, z, w, h, opacity = 1) {
  const mat = new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, opacity })
  const item = mesh(p, new T.PlaneGeometry(w, h), mat, x, y, z)
  return item
}
const glowTexture = art(128, 128, (g) => {
  const a = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  for (const [k, v] of [
    [0, 1],
    [0.12, 0.6],
    [0.36, 0.21],
    [0.66, 0.055],
    [1, 0],
  ])
    a.addColorStop(k, 'rgba(255,255,255,' + v + ')')
  g.fillStyle = a
  g.fillRect(0, 0, 128, 128)
})
export function glow(p, color, x, y, z, w, h = w, opacity = 0.7) {
  const material = new T.SpriteMaterial({
    map: glowTexture,
    color,
    blending: T.AdditiveBlending,
    transparent: true,
    depthWrite: false,
    opacity,
  })
  const o = put(p, new T.Sprite(material), x, y, z)
  o.scale.set(w, h, 1)
  return o
}
const shade = art(128, 128, (g) => {
  const a = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  a.addColorStop(0, '#000')
  a.addColorStop(0.38, '#000d')
  a.addColorStop(1, '#0000')
  g.fillStyle = a
  g.fillRect(0, 0, 128, 128)
})
export function shadow(p, x, z, w, h, opacity = 0.95) {
  const o = panel(p, shade, x, 0.015, z, w, h, opacity)
  o.rotation.x = -Math.PI / 2
  return o
}
// Combine identical static parts in a local coordinate frame.
export function batch(root) {
  root.updateWorldMatrix(true, true)
  const inv = root.matrixWorld.clone().invert(),
    sets = new Map()
  root.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || o.material.transparent) return
    const key = o.geometry.id + '/' + o.material.id
    if (!sets.has(key)) sets.set(key, [])
    sets.get(key).push(o)
  })
  for (const parts of sets.values()) {
    if (parts.length < 3) continue
    const { geometry, material } = parts[0]
    const inst = new T.InstancedMesh(geometry, material, parts.length)
    parts.forEach((part, i) => {
      inst.setMatrixAt(i, new T.Matrix4().multiplyMatrices(inv, part.matrixWorld))
      part.removeFromParent()
    })
    root.add(inst)
  }
}
