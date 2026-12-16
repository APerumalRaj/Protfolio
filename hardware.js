import * as T from './assets/three/three.module.min.js'

const PI = Math.PI
const turn = PI * 2
const meshes = new Map()
const materials = new Map()
const solid = (color) => {
  if (!materials.has(color)) materials.set(color, new T.MeshBasicMaterial({ color }))
  return materials.get(color)
}
function mesh(parent, geometry, material, x = 0, y = 0, z = 0) {
  const item = new T.Mesh(geometry, material)
  item.position.set(x, y, z)
  parent.add(item)
  return item
}

// Analytic strip lights in world space. The bright bands move across every
// curved bevel with the camera, without downloading an HDR environment map.
function alloy(base, polish) {
  return new T.ShaderMaterial({
    uniforms: { base: { value: new T.Color(base) }, polish: { value: polish } },
    vertexShader: `
      varying vec3 n, eye, local;
      void main() {
        vec4 vertex = vec4(position,1.);
        #ifdef USE_INSTANCING
          vertex = instanceMatrix * vertex;
        #endif
        vec4 world = modelMatrix * vertex;
        local = position;
        n = mat3(modelMatrix) * normal;
        eye = cameraPosition - world.xyz;
        gl_Position = projectionMatrix * viewMatrix * world;
      }`,
    fragmentShader: `
      varying vec3 n, eye, local;
      uniform vec3 base;
      uniform float polish;
      float strip(float v,float w) { return exp(-abs(v)/w); }
      void main(){
        vec3 N = normalize(n), V = normalize(eye), R = reflect(-V,N);
        float f = pow(1.-abs(dot(N,V)),3.);
        float diff = max(0., dot(N,normalize(vec3(-.65,1.,.35))));
        float grain = fract(sin(dot(floor(local*430.),vec3(12.99,78.21,9.18)))*531.7);
        vec3 c = base * (.32+diff*.87+grain*.055);
        vec3 light = vec3(.56,.78,1.)*(.014+.07*max(R.y,0.));
        light += vec3(.66,.81,1.)*(strip(R.y-.36,.055)*.72 + strip(R.y+.62,.24)*.34);
        light += vec3(.64,.88,1.)*strip(R.x+.56*R.y-.44,.14)*.47;
        light += vec3(.06,.91,1.)*strip(R.y+.88,.08)*.76;
        light += vec3(.05,.42,1.)*strip(R.z+.15,.16);
        c += light*(polish+f*.46) + vec3(.20,.95,1.)*f*.20;
        gl_FragColor = vec4(c,1.);
        #include <colorspace_fragment>
      }`,
  })
}
const graphite = alloy(0x101b26, 0.041),
  black = alloy(0x070c14, 0.012)
const steel = alloy(0x27344a, 0.38),
  brushed = alloy(0x172534, 0.12)

function outline(size) {
  const s = new T.Shape()
  const r = size / 2,
    k = Math.min(0.23, r * 0.19)
  s.moveTo(-r + k, -r)
  s.lineTo(r - k, -r)
  s.lineTo(r, -r + k)
  s.lineTo(r, r - k)
  s.lineTo(r - k, r)
  s.lineTo(-r + k, r)
  s.lineTo(-r, r - k)
  s.lineTo(-r, -r + k)
  s.closePath()
  return s
}
function plate(group, size, y, h, bevel, material) {
  const key = [size, h, bevel].join()
  if (!meshes.has(key)) {
    const g = new T.ExtrudeGeometry(outline(size - 2 * bevel), {
      depth: h - bevel * 2,
      bevelSize: bevel,
      bevelThickness: bevel,
      bevelSegments: 4,
    })
    g.rotateX(-PI / 2)
    g.translate(0, bevel - h / 2, 0)
    meshes.set(key, g)
  }
  return mesh(group, meshes.get(key), material, 0, y, 0)
}

// A printed circuit and engraved markings on the lid, mapped onto the 3D face.
function circuitMap() {
  const surface = document.createElement('canvas')
  surface.width = surface.height = 1024
  const g = surface.getContext('2d')
  g.translate(512, 512)
  g.lineWidth = 2
  function stroke(coords, color, width = 2) {
    g.beginPath()
    coords.forEach(([x, y]) => g.lineTo(x, y))
    g.strokeStyle = color
    g.lineWidth = width
    g.stroke()
  }
  for (let side = 0; side < 4; side++) {
    stroke(
      [
        [-392, 451],
        [392, 451],
        [451, 392],
      ],
      '#6a8295',
      2,
    )
    stroke(
      [
        [-386, 442],
        [386, 442],
        [442, 386],
      ],
      '#3a596b',
      2,
    )
    for (let i = -9; i <= 9; i++) {
      const x = i * 21,
        end = 332 + Math.cos(i * 1.85) * 50
      stroke(
        [
          [x, 202],
          [x, 245],
          [x * 1.42, 245 + Math.abs(x) * 0.42],
          [x * 1.42, end],
        ],
        i % 5 === 0 ? '#40b6b5' : '#345268',
        2,
      )
      g.fillStyle = '#628e9e'
      g.beginPath()
      g.arc(x * 1.42, end, 3, 0, turn)
      g.fill()
    }
    for (let i = 0; i < 16; i++) {
      g.fillStyle = i < 4 ? '#85ffea' : '#7293a7'
      g.fillRect(-119 + i * 15, 403, 5, 14)
    }
    for (let i = 0; i < 8; i++)
      stroke(
        [
          [220 + i * 14, 284],
          [284 + i * 14, 348],
        ],
        '#36536b',
        4,
      )
    g.rotate(PI / 2)
  }
  const map = new T.CanvasTexture(surface)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}
const screw = new T.CylinderGeometry(0.071, 0.071, 0.018, 16)
const hex = new T.CylinderGeometry(0.037, 0.037, 0.022, 6)
const pcb = new T.MeshBasicMaterial({ map: circuitMap(), transparent: true })
const logo = new T.BufferGeometry().setFromPoints(
  [
    [-0.48, 0.25],
    [0, 0.53],
    [0.48, 0.25],
    [0, -0.03],
    [-0.48, 0.25],
    [-0.48, 0.05],
    [0, -0.23],
    [0.48, 0.05],
    [-0.48, -0.15],
    [0, -0.43],
    [0.48, -0.15],
  ].map(([x, z]) => new T.Vector3(x, 0, z)),
)
function lid(group, light) {
  mesh(group, new T.PlaneGeometry(3.2, 3.2), pcb, 0, 0.219, 0).rotation.x = -PI / 2
  plate(group, 1.49, 0.22, 0.028, 0.009, steel)
  plate(group, 1.43, 0.235, 0.023, 0.006, light)
  plate(group, 1.41, 0.265, 0.07, 0.021, black)
  plate(group, 1.31, 0.301, 0.013, 0.005, graphite)
  // Layered chevrons, made from individual milled bars.
  const mark = new T.Group()
  group.add(mark)
  mark.rotation.y = 0.65
  const points = logo.getAttribute('position')
  for (let j of [0, 1, 2, 3, 5, 6, 8, 9]) {
    const a = new T.Vector3().fromBufferAttribute(points, j)
    const b = new T.Vector3().fromBufferAttribute(points, j + 1)
    const bar = mesh(
      mark,
      new T.BoxGeometry(a.distanceTo(b) + 0.018, 0.023, 0.07),
      light,
      (a.x + b.x) / 2,
      0.323,
      (a.z + b.z) / 2,
    )
    bar.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x)
  }
  for (let x of [-1.18, 1.18])
    for (let z of [-1.18, 1.18]) {
      mesh(group, screw, steel, x, 0.224, z)
      mesh(group, hex, solid(0x07101a), x, 0.226, z)
    }
}

const box = new T.BoxGeometry()
function detail(group, material, positions) {
  const parts = new T.InstancedMesh(box, material, positions.length)
  const m = new T.Matrix4()
  positions.forEach(([x, y, z, w, h, d], j) =>
    parts.setMatrixAt(j, m.makeScale(w, h, d).setPosition(x, y, z)),
  )
  group.add(parts)
}
function faces(group, index, light) {
  const fins = [],
    slots = [],
    leds = []
  for (let k = 0; k < 4; k++) {
    const add = (list, x, y, z, w, h, d) => {
      const sign = k >= 2 ? -1 : 1
      list.push(k % 2 ? [z * sign, y, -x * sign, d, h, w] : [x * sign, y, z * sign, w, h, d])
    }
    const count = index % 2 ? 28 : 13
    const step = index % 2 ? 0.079 : 0.085
    for (let j = 0; j < count; j++) {
      add(fins, -1.19 + j * step, 0, 1.618, step * 0.36, 0.183, 0.035)
    }
    if (index % 2 === 0) {
      add(slots, 0.49, 0, 1.617, 0.84, 0.115, 0.04)
      add(leds, 0.49, 0, 1.64, 0.75, 0.025, 0.01)
    }
    for (let j = 0; j < 3; j++) add(leds, 1.04 + j * 0.105, 0, 1.629, 0.052, 0.057, 0.021)
  }
  detail(group, steel, fins)
  detail(group, solid(0x020914), slots)
  detail(group, light, leds)
}
export function makeLayer(index) {
  const group = new T.Group()
  const light = new T.MeshBasicMaterial({ color: 0x6effed })
  const glass = new T.MeshBasicMaterial({
    color: 0x00fff5,
    transparent: true,
    opacity: 0.15,
    blending: T.AdditiveBlending,
    depthWrite: false,
  })
  plate(group, 3.24, 0, 0.41, 0.075, graphite)
  plate(group, 3.245, -0.126, 0.044, 0.015, brushed)
  plate(group, 3.245, 0.133, 0.053, 0.017, steel)
  plate(group, 3.18, 0.18, 0.064, 0.017, black)
  if (index === 0) lid(group, light)
  else {
    plate(group, 2.96, 0.21, 0.028, 0.009, brushed)
    plate(group, 2.84, 0.227, 0.022, 0.006, black)
    plate(group, 2.66, 0.24, 0.019, 0.005, light)
    plate(group, 2.62, 0.252, 0.021, 0.007, graphite)
    plate(group, 1.76, 0.27, 0.048, 0.017, steel)
    plate(group, 1.71, 0.294, 0.015, 0.006, black)
    const bars = []
    for (let j = 0; j <= index; j++) bars.push([0.17 * (j - index / 2), 0.312, 0, 0.073, 0.024, 0.71])
    detail(group, light, bars)
  }
  if (index < 4) {
    plate(group, 3.05, -0.212, 0.052, 0.017, steel)
    plate(group, 2.99, -0.262, 0.066, 0.018, light)
    plate(group, 3.03, -0.29, 0.128, 0.025, glass)
    plate(group, 2.86, -0.318, 0.056, 0.012, black)
  }
  faces(group, index, light)
  return { group, light, glass }
}
