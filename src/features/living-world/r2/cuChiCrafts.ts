import * as T from 'three'
import type {Kit} from '../../time-portal/tunnel3d/kit'

function makeCraftCanvasTex(
 kit: Kit,
 w: number,
 h: number,
 draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
) {
 if (typeof document === 'undefined') return null
 const c = document.createElement('canvas')
 c.width = w
 c.height = h
 const ctx = c.getContext('2d')
 if (ctx) draw(ctx, w, h)
 const tex = new T.CanvasTexture(c)
 tex.colorSpace = T.SRGBColorSpace
 return kit.track(tex)
}

/**
 * Classic weathered teal/seafoam-green metal hurricane lantern ("đèn bão khung sắt xanh ngọc")
 * seen on the Cu Chi cobbler workbench and self-reliant forge shelves.
 */
export function createHurricaneLantern(
 parent: T.Object3D,
 kit: Kit,
 at: [number, number, number],
 opts: {scale?: number; lit?: boolean; intensity?: number; distance?: number} = {},
) {
 const {scale = 1, lit = true, intensity = 0.85, distance = 2.8} = opts
 const g = new T.Group()
 g.name = 'cu-chi-hurricane-lantern'
 g.position.set(...at)
 g.scale.setScalar(scale)
 parent.add(g)

 const paintedMetal = (base: string) => {
  const map = makeCraftCanvasTex(kit, 256, 256, (ctx, w, h) => {
   let seed = 41891
   const rand = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296)
   ctx.fillStyle = base
   ctx.fillRect(0, 0, w, h)
   for (let i = 0; i < 2300; i++) {
    const x = rand() * w, y = rand() * h, size = 0.5 + rand() * 2.4
    ctx.fillStyle = i % 5 === 0 ? 'rgba(92,66,43,.32)' : 'rgba(224,218,190,.24)'
    ctx.fillRect(x, y, size, size * (0.5 + rand()))
   }
   for (let i = 0; i < 28; i++) {
    const x = rand() * w, y = rand() * h
    ctx.strokeStyle = 'rgba(210,207,181,.38)'
    ctx.lineWidth = 0.5 + rand()
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x + rand() * 7, y + 2 + rand() * 15);ctx.stroke()
   }
  })
  return new T.MeshStandardMaterial({color: map ? '#ffffff' : base, map, roughness: 0.8, metalness: 0.18})
 }
 const tealMat = kit.memo(
  'craft-lantern-teal',
  () => paintedMetal('#4f9e86'),
 )
 const darkTealMat = kit.memo(
  'craft-lantern-teal-dark',
  () => paintedMetal('#397562'),
 )
 const wireMat = kit.memo(
  'craft-lantern-wire',
  () => new T.MeshStandardMaterial({color: '#73827c', roughness: 0.52, metalness: 0.45}),
 )
 const glassMat = kit.memo(
  'craft-lantern-glass',
  () =>
   new T.MeshStandardMaterial({
    color: '#e8efec',
    transparent: true,
    opacity: 0.52,
    roughness: 0.22,
    depthWrite: false,
   }),
 )

 const add = (geo: T.BufferGeometry, mat: T.Material, pos?: [number, number, number]) => {
  const m = new T.Mesh(kit.track(geo), mat)
  if (pos) m.position.set(...pos)
  m.castShadow = true
  g.add(m)
  return m
 }

 // Fuel tank base & stepped burner collar
 add(new T.CylinderGeometry(0.068, 0.076, 0.042, 20), tealMat, [0, 0.021, 0])
 add(new T.CylinderGeometry(0.046, 0.066, 0.022, 18), darkTealMat, [0, 0.053, 0])
 add(new T.CylinderGeometry(0.038, 0.042, 0.018, 16), darkTealMat, [0, 0.072, 0])

 // Bulging frosted hurricane glass globe
 const globeProfile = [
  [0.036, 0.08],
  [0.058, 0.115],
  [0.064, 0.155],
  [0.054, 0.195],
  [0.038, 0.222],
 ].map(([x, y]) => new T.Vector2(x, y))
 const globe = add(new T.LatheGeometry(globeProfile, 20), glassMat)
 globe.castShadow = false

 // Top chimney stack & vented cap
 add(new T.CylinderGeometry(0.042, 0.04, 0.036, 18), tealMat, [0, 0.24, 0])
 add(new T.CylinderGeometry(0.054, 0.046, 0.016, 18), darkTealMat, [0, 0.264, 0])
 add(new T.CylinderGeometry(0.036, 0.048, 0.018, 16), tealMat, [0, 0.281, 0])

 // Twin curved side air tubes & wire globe guards
 for (const side of [-1, 1] as const) {
  const curve = new T.CatmullRomCurve3([
   new T.Vector3(side * 0.062, 0.038, 0),
   new T.Vector3(side * 0.082, 0.11, 0),
   new T.Vector3(side * 0.078, 0.205, 0),
   new T.Vector3(side * 0.044, 0.252, 0),
  ])
  add(new T.TubeGeometry(curve, 14, 0.0085, 7, false), tealMat)
 }
 for (const gy of [0.115, 0.175]) {
  const ring = add(new T.TorusGeometry(0.066, 0.0026, 6, 22), wireMat, [0, gy, 0])
  ring.rotation.x = Math.PI / 2
 }
 const bail = add(new T.TorusGeometry(0.086, 0.0028, 6, 24, Math.PI), wireMat, [0, 0.23, 0])
 bail.rotation.z = 0

 if (lit) {
  const wick = new T.Mesh(
   kit.geo('craft-lantern-wick', () => new T.SphereGeometry(0.015, 10, 8)),
   kit.memo('craft-lantern-wick-mat', () => new T.MeshBasicMaterial({color: '#ffd68a'})),
  )
  wick.scale.set(0.75, 1.45, 0.75)
  wick.position.set(0, 0.115, 0)
  g.add(wick)
  if (intensity > 0) {
   const light = new T.PointLight('#ffcf84', intensity, distance, 1.8)
   light.position.set(0, 0.14, 0)
   g.add(light)
  }
 }
 return g
}

/**
 * Authentic Cu Chi recycled-tire rubber sandal ("dép râu cao su"):
 * - Contoured foot sole with beveled heel, transverse tread grip grooves & exposed canvas-cord ply edge
 * - Optional 4-strap crossed forefoot + ankle/heel back-strap assembly (matching reference close-up)
 */
export function createRubberSandal(
 kit: Kit,
 opts: {withStraps?: boolean; leftFoot?: boolean; scale?: number} = {},
): {group: T.Group; straps: T.Group} {
 const {withStraps = true, leftFoot = true, scale = 1} = opts
 const group = new T.Group()
 group.scale.set(leftFoot ? scale : -scale, scale, scale)

 const rubberMat = kit.memo(
  'craft-sandal-rubber',
  () => new T.MeshStandardMaterial({color: '#222220', roughness: 0.78}),
 )
 const strapRubberMat = kit.memo(
  'craft-sandal-strap-rubber',
  () => new T.MeshStandardMaterial({color: '#1b1c1a', roughness: 0.62, side: T.DoubleSide}),
 )
 const grooveMat = kit.memo(
  'craft-sandal-groove',
  () => new T.MeshStandardMaterial({color: '#32332e', roughness: 0.88}),
 )
 const canvasPlyMat = kit.memo(
  'craft-sandal-ply',
  () => new T.MeshStandardMaterial({color: '#8f8878', roughness: 0.92}),
 )

 // Contoured sole silhouette (toe at +Z, heel at -Z)
 const soleGeo = kit.geo('craft-sandal-sole-layer', () => {
  const sh = new T.Shape()
  sh.moveTo(0, -0.132)
  sh.bezierCurveTo(0.044, -0.132, 0.048, -0.085, 0.042, -0.025)
  sh.bezierCurveTo(0.039, 0.015, 0.056, 0.058, 0.052, 0.102)
  sh.bezierCurveTo(0.046, 0.132, 0.018, 0.142, 0, 0.142)
  sh.bezierCurveTo(-0.024, 0.142, -0.048, 0.126, -0.05, 0.092)
  sh.bezierCurveTo(-0.052, 0.048, -0.038, 0.008, -0.04, -0.032)
  sh.bezierCurveTo(-0.044, -0.088, -0.042, -0.132, 0, -0.132)
  const g = new T.ExtrudeGeometry(sh, {depth: 0.0085, bevelEnabled: true, bevelThickness: 0.0018, bevelSize: 0.0015, bevelSegments: 1, curveSegments: 16})
  g.rotateX(Math.PI / 2)
  return g
 })

 const bottomLayer = new T.Mesh(soleGeo, rubberMat)
 bottomLayer.position.y = 0.009
 bottomLayer.castShadow = true
 group.add(bottomLayer)

 // Exposed tire canvas-cord ply middle layer around perimeter (signature detail in Photos 1 & 2!)
 const plyLayer = new T.Mesh(soleGeo, canvasPlyMat)
 plyLayer.scale.set(1.018, 0.52, 1.012)
 plyLayer.position.y = 0.0138
 group.add(plyLayer)

 const topLayer = new T.Mesh(soleGeo, rubberMat)
 topLayer.position.y = 0.0215
 topLayer.castShadow = true
 group.add(topLayer)

 // Transverse anti-slip tread ribs across the footbed
 const ribGeo = kit.geo('craft-sandal-rib', () => new T.BoxGeometry(0.082, 0.0024, 0.0065))
 for (let i = -5; i <= 5; i++) {
  const z = i * 0.021
  const wScale = z > 0.02 ? 1.08 : z < -0.04 ? 0.86 : 0.92
  const rib = new T.Mesh(ribGeo, grooveMat)
  rib.scale.x = wScale
  rib.position.set(0, 0.023, z)
  group.add(rib)
 }

 // 4-strap inner-tube assembly (crossed toe X-straps + instep strap + curved heel strap)
 const straps = new T.Group()
 straps.visible = withStraps
 group.add(straps)

 const makeFlatStrap = (pts: [number, number, number][], width = 0.019) => {
  const curve = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)))
  const frames = curve.computeFrenetFrames(18, false)
  const pos: number[] = []
  const idx: number[] = []
  for (let i = 0; i <= 18; i++) {
   const pt = curve.getPointAt(i / 18)
   const binorm = frames.binormals[i]
   for (const s of [-0.5, 0.5]) {
    pos.push(pt.x + binorm.x * width * s, pt.y + binorm.y * width * s, pt.z + binorm.z * width * s)
   }
   if (i > 0) {
    const n = i * 2
    idx.push(n - 2, n - 1, n, n - 1, n + 1, n)
   }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  const m = new T.Mesh(kit.track(g), strapRubberMat)
  m.castShadow = true
  straps.add(m)
 }

 // Crossed forefoot straps (Photo 2 foreground X-straps)
 makeFlatStrap([
  [-0.044, 0.015, 0.095],
  [-0.018, 0.048, 0.072],
  [0.018, 0.05, 0.046],
  [0.046, 0.015, 0.025],
 ])
 makeFlatStrap([
  [0.045, 0.015, 0.098],
  [0.016, 0.052, 0.074],
  [-0.018, 0.048, 0.048],
  [-0.044, 0.015, 0.026],
 ])
 // High instep arch strap + curved back heel strap ("quai hậu")
 makeFlatStrap([
  [-0.041, 0.015, -0.022],
  [-0.022, 0.062, -0.032],
  [0.022, 0.062, -0.032],
  [0.041, 0.015, -0.022],
 ])
 makeFlatStrap(
  [
   [-0.039, 0.022, -0.028],
   [-0.044, 0.056, -0.082],
   [0, 0.06, -0.128],
   [0.044, 0.056, -0.082],
   [0.039, 0.022, -0.028],
  ],
  0.016,
 )

 return {group, straps}
}

/**
 * Heavy military/truck tire with aggressive raised outer tread lugs ("vỏ lốp xe tải gai răng cưa").
 */
export function createLuggedTruckTire(kit: Kit, radius = 0.3, tube = 0.086): T.Group {
 const g = new T.Group()
 const tireMat = kit.memo(
  'craft-lug-tire-mat',
  () => new T.MeshStandardMaterial({color: '#232220', roughness: 0.86}),
 )
 const lugMat = kit.memo(
  'craft-lug-block-mat',
  () => new T.MeshStandardMaterial({color: '#1b1a18', roughness: 0.9}),
 )
 const carcass = new T.Mesh(
  kit.geo(`craft-tire-torus-${radius}-${tube}`, () => new T.TorusGeometry(radius, tube, 12, 28)),
  tireMat,
 )
 carcass.castShadow = true
 g.add(carcass)

 const lugGeo = kit.geo('craft-tire-lug-box', () => new T.BoxGeometry(0.042, 0.028, tube * 1.65))
 const lugCount = 20
 for (let i = 0; i < lugCount; i++) {
  const a = (i / lugCount) * Math.PI * 2
  const lug = new T.Mesh(lugGeo, lugMat)
  lug.position.set(Math.cos(a) * (radius + tube * 0.82), Math.sin(a) * (radius + tube * 0.82), 0)
  lug.rotation.z = a + Math.PI / 2
  lug.castShadow = true
  g.add(lug)
 }
 return g
}

/**
 * Curved cut segment of notched truck-tire tread resting on the cobbler's bench (Photo 1 center-back).
 */
export function createCutTireLugArch(kit: Kit): T.Group {
 const g = new T.Group()
 const rubberMat = kit.memo(
  'craft-lug-tire-mat',
  () => new T.MeshStandardMaterial({color: '#232220', roughness: 0.86}),
 )
 const arc = new T.Mesh(
  kit.geo('craft-cut-tire-arc', () => new T.TorusGeometry(0.22, 0.038, 8, 16, Math.PI * 0.72)),
  rubberMat,
 )
 arc.rotation.z = Math.PI * 0.14
 arc.castShadow = true
 g.add(arc)
 const toothGeo = kit.geo('craft-cut-tire-tooth', () => new T.BoxGeometry(0.032, 0.026, 0.095))
 for (let i = 0; i < 7; i++) {
  const a = Math.PI * (0.18 + i * 0.105)
  const tooth = new T.Mesh(toothGeo, rubberMat)
  tooth.position.set(Math.cos(a) * 0.252, Math.sin(a) * 0.252, 0)
  tooth.rotation.z = a + Math.PI / 2
  tooth.castShadow = true
  g.add(tooth)
 }
 return g
}

/**
 * Authentic Southern Vietnamese woven bamboo earth-scoop basket ("chiếc ki / ky đan tre xúc đất" — Photo 7):
 * flat open front lip, curved woven hood-shaped back & sides, bound rattan rim, and arched top handle.
 */
export function createWovenScoopKi(kit: Kit, scale = 1): T.Group {
 const g = new T.Group()
 g.name = 'cu-chi-woven-scoop-ki'
 g.scale.setScalar(scale)

 const weaveTex = makeCraftCanvasTex(kit, 128, 128, (c, w, h) => {
  c.fillStyle = '#7e6340'
  c.fillRect(0, 0, w, h)
  for (let y = 0; y < h; y += 8) {
   c.fillStyle = (y / 8) % 2 === 0 ? '#8c704a' : '#6c5233'
   c.fillRect(0, y, w, 6)
  }
  for (let x = 0; x < w; x += 16) {
   c.fillStyle = 'rgba(52, 36, 18, 0.35)'
   c.fillRect(x, 0, 3, h)
  }
 })
 if (weaveTex) {
  weaveTex.wrapS = weaveTex.wrapT = T.RepeatWrapping
  weaveTex.repeat.set(3, 3)
 }

 const kiMat = kit.track(
  new T.MeshStandardMaterial({
   color: weaveTex ? '#ffffff' : '#7e6340',
   map: weaveTex ?? undefined,
   roughness: 0.88,
   side: T.DoubleSide,
  }),
 )
 const rimMat = kit.memo(
  'craft-ki-rim',
  () => new T.MeshStandardMaterial({color: '#5c4326', roughness: 0.8}),
 )

 // Parametric scoop shell: u in [-1..1] across width, v in [0..1] from open front lip (+Z) to rounded back (-Z)
 const scoopGeo = kit.geo('craft-scoop-ki-shell', () => {
  const nu = 20
  const nv = 14
  const pos: number[] = []
  const uv: number[] = []
  const idx: number[] = []
  for (let iv = 0; iv <= nv; iv++) {
   const kv = iv / nv // 0 = front flat lip, 1 = back wall
   const halfW = 0.185 * (1 - kv * 0.22)
   const z = 0.17 - kv * 0.34
   const wallHeight = 0.02 + Math.pow(kv, 0.75) * 0.175
   for (let iu = 0; iu <= nu; iu++) {
    const u = (iu / nu) * 2 - 1 // -1..1
    const sideLift = Math.pow(Math.abs(u), 2.1) * wallHeight
    const backLift = kv > 0.72 ? ((kv - 0.72) / 0.28) * (1 - u * u) * 0.145 : 0
    const x = u * halfW * (1 - 0.12 * Math.pow(Math.abs(u), 3) * kv)
    const y = sideLift + backLift + kv * 0.015
    pos.push(x, y, z)
    uv.push((u + 1) * 0.5, kv)
    if (iv > 0 && iu > 0) {
     const n = iv * (nu + 1) + iu
     idx.push(n, n - 1, n - (nu + 2), n, n - (nu + 2), n - (nu + 1))
    }
   }
  }
  const bg = new T.BufferGeometry()
  bg.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  bg.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  bg.setIndex(idx)
  bg.computeVertexNormals()
  return bg
 })
 const shell = new T.Mesh(scoopGeo, kiMat)
 shell.castShadow = true
 g.add(shell)

 // Bound U-shaped rattan rim around left -> back -> right edge
 const rimCurve = new T.CatmullRomCurve3([
  new T.Vector3(-0.185, 0.022, 0.17),
  new T.Vector3(-0.162, 0.145, 0.0),
  new T.Vector3(-0.128, 0.195, -0.155),
  new T.Vector3(0, 0.185, -0.172),
  new T.Vector3(0.128, 0.195, -0.155),
  new T.Vector3(0.162, 0.145, 0.0),
  new T.Vector3(0.185, 0.022, 0.17),
 ])
 const rimMesh = new T.Mesh(kit.track(new T.TubeGeometry(rimCurve, 24, 0.009, 7, false)), rimMat)
 rimMesh.castShadow = true
 g.add(rimMesh)

 // Twisted rattan carry handle arching across the middle so an actor can carry it cleanly from y ~ 0.30
 const handleCurve = new T.CatmullRomCurve3([
  new T.Vector3(-0.158, 0.135, 0.01),
  new T.Vector3(-0.085, 0.275, 0.02),
  new T.Vector3(0, 0.31, 0.02),
  new T.Vector3(0.085, 0.275, 0.02),
  new T.Vector3(0.158, 0.135, 0.01),
 ])
 const handleMesh = new T.Mesh(kit.track(new T.TubeGeometry(handleCurve, 18, 0.0065, 6, false)), rimMat)
 handleMesh.castShadow = true
 g.add(handleMesh)

 return g
}

/**
 * Dense Củ Chi "bụi tầm vông gốc rễ xù xì" (Photo 7):
 * gnarled mossy rootstock mound with cut culm stubs, dry culm sheaths, and tall segmented green bamboo culms.
 */
export function createBambooRootMound(kit: Kit, stemCount = 18, heightScale = 1): T.Group {
 const g = new T.Group()
 g.name = 'cu-chi-gnarled-bamboo-clump'

 let seed = 713670
 const rand = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296)

 const rootSoilMat = kit.memo(
  'craft-bamboo-root-soil',
  () => new T.MeshStandardMaterial({color: '#6b5c3e', roughness: 0.95}),
 )
 const mossMat = kit.memo(
  'craft-bamboo-root-moss',
  () => new T.MeshStandardMaterial({color: '#556335', roughness: 0.92}),
 )
 const culmMat = kit.memo(
  'craft-bamboo-culm-green',
  () => new T.MeshStandardMaterial({color: '#526a32', roughness: 0.58}),
 )
 const nodeMat = kit.memo(
  'craft-bamboo-node-ring',
  () => new T.MeshStandardMaterial({color: '#9c9665', roughness: 0.76}),
 )
 const leafMat = kit.memo(
  'craft-bamboo-canopy-leaf',
  () => new T.MeshStandardMaterial({color: '#4e752c', roughness: 0.75}),
 )

 // Fibrous gnarled root mound (~0.82m tall)
 const coreMound = new T.Mesh(
  kit.geo('craft-bamboo-mound-core', () => new T.ConeGeometry(0.72, 0.88, 14)),
  rootSoilMat,
 )
 coreMound.position.y = 0.38
 coreMound.castShadow = true
 g.add(coreMound)

 const lumpGeo = kit.geo('craft-bamboo-root-lump', () => new T.DodecahedronGeometry(0.18, 1))
 for (let i = 0; i < 18; i++) {
  const a = (i / 18) * Math.PI * 2 + rand() * 0.3
  const r = 0.32 + rand() * 0.34
  const y = 0.1 + rand() * 0.48
  const lump = new T.Mesh(lumpGeo, i % 3 === 0 ? mossMat : rootSoilMat)
  lump.position.set(Math.cos(a) * r, y, Math.sin(a) * r)
  lump.scale.set(0.9 + rand() * 0.5, 0.7 + rand() * 0.6, 0.9 + rand() * 0.4)
  lump.rotation.set(rand(), rand(), rand())
  lump.castShadow = true
  g.add(lump)
 }

 // Cut lower culm stubs around the rootstock (authentic detail in Photo 7!)
 const stubGeo = kit.geo('craft-bamboo-stub', () => new T.CylinderGeometry(0.028, 0.034, 0.42, 7))
 for (let i = 0; i < 8; i++) {
  const a = (i / 8) * Math.PI * 2 + 0.2
  const stub = new T.Mesh(stubGeo, nodeMat)
  stub.position.set(Math.cos(a) * 0.48, 0.36 + (i % 2) * 0.14, Math.sin(a) * 0.48)
  stub.rotation.set(Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25)
  stub.castShadow = true
  g.add(stub)
 }

 // Tall segmented green tầm vông culms + overhead leafy canopy clusters
 const culmGeo = kit.geo('craft-bamboo-tall-stem', () => new T.CylinderGeometry(0.026, 0.04, 1, 8))
 const ringGeo = kit.geo('craft-bamboo-ring', () => new T.TorusGeometry(0.036, 0.006, 5, 12).rotateX(Math.PI / 2))
 const frondGeo = kit.geo('craft-bamboo-frond', () => new T.SphereGeometry(0.32, 8, 6))

 for (let i = 0; i < stemCount; i++) {
  const a = (i / stemCount) * Math.PI * 2 + rand() * 0.25
  const r = 0.08 + rand() * 0.38
  const h = (3.6 + rand() * 1.6) * heightScale
  const lean = 0.04 + r * 0.18
  const stemGroup = new T.Group()
  stemGroup.position.set(Math.cos(a) * r, 0.35, Math.sin(a) * r)
  stemGroup.rotation.set(Math.sin(a) * lean, 0, -Math.cos(a) * lean)
  g.add(stemGroup)

  const culm = new T.Mesh(culmGeo, culmMat)
  culm.scale.y = h
  culm.position.y = h * 0.5
  culm.castShadow = true
  stemGroup.add(culm)

  for (let n = 1; n <= 5; n++) {
   const ring = new T.Mesh(ringGeo, nodeMat)
   ring.position.y = (n / 6) * h
   stemGroup.add(ring)
  }

  if (i % 2 === 0) {
   const frond = new T.Mesh(frondGeo, leafMat)
   frond.position.set(0, h - 0.25, 0.12)
   frond.scale.set(1.5, 0.65, 1.35)
   frond.castShadow = true
   stemGroup.add(frond)
  }
 }

 return g
}
