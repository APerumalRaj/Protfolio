import * as T from '../assets/three/three.module.min.js'
import {
  V,
  TAU,
  group,
  mesh,
  put,
  rod,
  tube,
  oval,
  box,
  ring,
  brass,
  bronze,
  lit,
  shadow,
  glow,
  batch,
} from './pieces.js'

const black = 0x0b0e19,
  ink = 0x182237,
  wool = 0x252c3a,
  stripe = 0x9aa9b4
const leather = 0x744023,
  strap = 0x44271c,
  skin = 0xe99559,
  red = 0xae2821
function head(parent) {
  const head = group(parent, 0, 1.746, 0.06)
  oval(head, skin, 0, 0.02, 0, 0.414, 0.416, 0.403)
  oval(head, black, 0, -0.136, 0.039, 0.428, 0.325, 0.403)
  oval(head, black, 0, 0.069, 0.013, 0.43, 0.164, 0.43)
  for (const k of [-1, 1]) {
    oval(head, skin, k * 0.393, -0.025, 0, 0.071, 0.107, 0.098)
    oval(head, 0x973d23, k * 0.435, -0.025, 0.009, 0.032, 0.057, 0.06)
    const face = group(head, 0, 0.024, 0)
    face.rotation.y = k * 0.45
    oval(face, 0x0c0c12, 0, 0.004, 0.407, 0.179, 0.151, 0.064)
    oval(face, skin, 0, 0, 0.434, 0.139, 0.098, 0.063)
    oval(face, 0xebe5c9, 0, -0.002, 0.466, 0.106, 0.077, 0.047)
    oval(face, black, -k * 0.021, 0, 0.504, 0.043, 0.06, 0.023)
    oval(face, lit(0xfffddb), -0.024, 0.021, 0.522, 0.014)
    rod(face, black, [-0.126 * k, 0.05, 0.49], [0.103 * k, 0.103, 0.467], 0.024, 0.032)
  }
  oval(head, skin, 0, -0.053, 0.441, 0.083, 0.06, 0.064)
  // Folded watch cap with raised knit ribs.
  oval(head, ink, -0.023, 0.272, -0.048, 0.46, 0.35, 0.465)
  oval(head, wool, 0, 0.224, 0, 0.502, 0.148, 0.492)
  tube(head, wool, 0, 0.22, 0, 0.488, 0.169, 0.487, 48)
  for (let j = 0; j < 56; j++) {
    const a = (j * TAU) / 56,
      x = Math.sin(a),
      z = Math.cos(a)
    oval(head, ink, 0.491 * x, 0.219, 0.482 * z, 0.017, 0.095, 0.017)
    rod(head, ink, [x * 0.462, 0.3, z * 0.46], [x * 0.26 - 0.03, 0.553, z * 0.26 - 0.04], 0.011, 0.006, 7)
  }
  for (const h of [0.125, 0.318]) ring(head, black, 0, h, 0, 0.476, 0.02).rotation.x = Math.PI / 2
  box(head, leather, -0.479, 0.206, 0.129, 0.03, 0.143, 0.124).rotation.y = 0.27
  batch(head)
  return head
}
function backpack(parent) {
  const bag = group(parent, 0, 0.959, -0.25)
  bag.rotation.x = -0.11
  oval(bag, strap, 0, 0.048, -0.071, 0.345, 0.426, 0.24)
  box(bag, leather, 0, 0, -0.104, 0.51, 0.546, 0.316)
  oval(bag, leather, 0, -0.081, -0.176, 0.314, 0.308, 0.168)
  oval(bag, 0xa75d2c, 0, 0.177, -0.159, 0.338, 0.218, 0.206)
  for (const sign of [-1, 1]) {
    rod(bag, strap, [0.185 * sign, -0.294, -0.268], [0.185 * sign, 0.275, -0.318], 0.03)
    box(bag, brass, sign * 0.186, 0.067, -0.353, 0.075, 0.09, 0.018)
    box(bag, strap, sign * 0.186, 0.067, -0.367, 0.042, 0.053, 0.01)
    rod(parent, leather, [0.2 * sign, 1.226, -0.31], [0.26 * sign, 1.328, 0.081], 0.053)
    rod(parent, strap, [0.26 * sign, 1.328, 0.081], [0.246 * sign, 0.793, 0.175], 0.036)
  }
  box(bag, bronze, 0, 0.192, -0.371, 0.136, 0.092, 0.02)
  box(bag, brass, 0, 0.192, -0.382, 0.099, 0.063, 0.012)
  batch(bag)
}
function sleeve(p, a, b, count, r) {
  for (let i = 0; i < count; i++) {
    const start = V(...a).lerp(V(...b), i / count),
      end = V(...a).lerp(V(...b), (i + 1.08) / count)
    rod(p, i % 2 === 0 ? ink : stripe, [...start], [...end], r, r * 0.98, 16)
  }
}
export function visitor(scene) {
  const pivot = group(scene)
  const feet = group(pivot)
  shadow(feet, 0, 0, 1.69, 1.04)
  const player = group(feet)
  const body = group(player)
  const face = head(body)
  const legs = []
  for (const k of [-1, 1]) {
    const leg = group(player, k * 0.15, 0.695, -0.053)
    const shin = group(leg, 0, -0.319, 0.057)
    rod(leg, ink, [0, 0.02, 0], [0, -0.32, 0.057], 0.155, 0.131)
    oval(leg, ink, 0, -0.305, 0.046, 0.131, 0.146, 0.133)
    rod(shin, ink, [0, -0.014, 0], [0, -0.23, -0.009], 0.132, 0.106)
    oval(shin, black, 0, -0.247, 0.063, 0.148, 0.127, 0.237)
    oval(shin, 0x312424, 0, -0.322, 0.061, 0.151, 0.05, 0.242)
    tube(shin, strap, 0, -0.15, 0, 0.14, 0.044)
    legs.push({ leg, shin, k })
  }
  oval(body, ink, 0, 0.687, 0.01, 0.33, 0.245, 0.263)
  tube(body, black, 0, 0.795, 0.026, 0.333, 0.123, 0.31)
  tube(body, strap, 0, 0.803, 0.021, 0.336, 0.069, 0.328)
  const chest = group(body, 0, 0.81, 0)
  chest.rotation.x = 0.153
  for (let j = 0; j < 6; j++)
    tube(
      chest,
      j % 2 === 0 ? ink : stripe,
      0,
      j * 0.085 + 0.043,
      0.037,
      0.309 - j * 0.005,
      0.087,
      0.305 - j * 0.005,
    )
  oval(body, ink, 0, 1.259, 0.096, 0.326, 0.122, 0.237)
  const arm = group(body, -0.25, 1.226, 0.093)
  sleeve(arm, [0, 0, 0], [-0.146, -0.23, 0.24], 4, 0.121)
  oval(arm, ink, -0.146, -0.215, 0.25, 0.119, 0.123, 0.115)
  sleeve(arm, [-0.146, -0.23, 0.24], [-0.126, -0.044, 0.537], 4, 0.109)
  const fist = group(arm, -0.12, -0.019, 0.606)
  oval(fist, black, 0, 0, 0, 0.144, 0.156, 0.122)
  oval(fist, ink, -0.065, 0.04, 0.059, 0.101, 0.075, 0.076)
  const free = group(body, 0.246, 1.207, 0.09)
  sleeve(free, [0, 0, 0], [0.15, -0.297, -0.128], 4, 0.113)
  sleeve(free, [0.15, -0.297, -0.128], [0.155, -0.468, 0.034], 3, 0.1)
  oval(free, black, 0.154, -0.498, 0.07, 0.127, 0.143, 0.124)
  backpack(body)
  oval(body, red, 0, 1.319, 0.104, 0.362, 0.112, 0.329)
  const scarf = group(body, -0.133, 1.32, -0.137)
  rod(scarf, red, [0, 0, 0], [-0.11, -0.049, -0.44], 0.067, 0.088, 6)
  rod(scarf, red, [-0.11, -0.049, -0.44], [-0.12, -0.165, -0.726], 0.085, 0.017, 6)

  const torch = group(scene)
  rod(torch, black, [0, 0, -0.173], [0, 0, 0.171], 0.084, 0.084)
  rod(torch, bronze, [0, 0, 0.131], [0, 0, 0.226], 0.093, 0.137)
  rod(torch, wool, [0, 0, 0.225], [0, 0, 0.34], 0.143, 0.143)
  ring(torch, brass, 0, 0, 0.34, 0.137, 0.018)
  rod(torch, lit(0xfff4bd), [0, 0, 0.34], [0, 0, 0.354], 0.122)
  glow(torch, 0xffd475, 0, 0, 0.382, 0.83, 0.83, 0.86)
  const lamp = put(scene, new T.SpotLight(0xffdfa2, 34, 19, 0.32, 0.61, 1.75))
  scene.add(lamp.target)
  const fill = put(scene, new T.PointLight(0xffbd73, 1.7, 3.4, 1.6))
  const volume = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    side: T.DoubleSide,
    uniforms: { strength: { value: 1 } },
    vertexShader: `
      varying vec3 local, n, eye;
      void main(){
        local=position;
        n=normalMatrix*normal;
        eye=-(modelViewMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec3 local, n, eye;
      uniform float strength;
      void main(){
        float t=clamp(local.z,0.,1.);
        float feather=smoothstep(.0,.65,abs(dot(normalize(n),normalize(eye))));
        float power=(1.-smoothstep(.02,1.,t))*(.29+.22*exp(-t*7.))*feather;
        gl_FragColor=vec4(1.,.818,.53,power*strength);
      }`,
  })
  const beam = group(torch, 0, 0, 0.34)
  {
    const geo = new T.CylinderGeometry(0.285, 0.026, 1, 48, 1, true)
    geo.rotateX(Math.PI / 2)
    geo.translate(0, 0, 0.5)
    mesh(beam, geo, volume)
  }
  const aim = V(0, 0, 0)
  return {
    pivot,
    feet,
    torch,
    update(angle, walk, phase, time, target, close, narrow) {
      pivot.rotation.y = angle
      feet.position.z = 11.53 - close * 0.92 + narrow * 0.42
      feet.scale.setScalar(0.91 - 0.21 * narrow)
      const turn = 1 - (1 - Math.abs(walk)) ** 3
      player.rotation.y = 2.04 + turn * (walk < 0 ? 2.65 : -0.46)
      face.rotation.y = -0.48 + Math.sin(time * 0.81) * 0.07 + turn * 0.42
      face.rotation.x = -0.25 + Math.cos(time * 0.85) * 0.031
      body.position.y = 0.018 * Math.sin(time * 2.15) + Math.abs(Math.sin(phase)) * 0.056 * Math.abs(walk)
      body.rotation.x = 0.09 * Math.abs(walk)
      arm.rotation.x = -0.12 - 0.025 * Math.sin(time * 1.8) + Math.sin(phase) * walk * 0.14
      free.rotation.x = 0.28 + Math.sin(phase) * walk * 0.54
      scarf.rotation.x = 0.07 * Math.sin(time * 3) + Math.abs(walk) * 0.37
      for (const { leg, shin, k } of legs) {
        leg.rotation.x = k * (-0.31 + Math.abs(walk) * (0.3 + 0.6 * Math.sin(phase))) - 0.02
        shin.rotation.x = 0.21 + Math.max(0, k * Math.cos(phase)) * 0.66 * Math.abs(walk)
      }
      fist.getWorldPosition(torch.position)
      aim.copy(target)
      torch.lookAt(aim)
      fill.position.copy(torch.position).add(V(0, 0.46, 0.46))
      lamp.position.copy(torch.position)
      lamp.target.position.copy(aim)
      beam.scale.setScalar(Math.min(8, torch.position.distanceTo(aim) + 0.2))
    },
  }
}
