import * as T from 'three'
import type {Kit} from '../../time-portal/tunnel3d/kit'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

export type ChronoCompanionInput = {
 time: number
 dt: number
 zone: string
 playerPosition: readonly [number, number]
 playerHeading: number
 moving: boolean
 cameraPosition: T.Vector3
 reducedMotion: boolean
 talking?: boolean
 cue?: boolean
 departing?: boolean
 hatch?: string
 firstPerson?: boolean
 viewingModel?: boolean
 passageActive?: boolean
 terrainHeight?: (x: number, z: number) => number
 insideVolume?: ((x: number, y: number, z: number) => boolean) | null
}

/** Preserves smooth vertex normals across indexed primitives before converting for batch merging. */
function ensureSmoothUv(geometry: T.BufferGeometry): T.BufferGeometry {
 if (!geometry.attributes.normal) geometry.computeVertexNormals()
 const nonIndexed = geometry.index ? geometry.toNonIndexed() : geometry
 if (nonIndexed !== geometry) geometry.dispose()
 const count = nonIndexed.attributes.position.count
 if (!nonIndexed.attributes.uv || nonIndexed.attributes.uv.count !== count) {
  nonIndexed.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(count * 2), 2))
 }
 return nonIndexed
}

/** Computes crisp flat per-triangle normals for diamond-faceted emblems. */
function ensureFacetedUv(geometry: T.BufferGeometry): T.BufferGeometry {
 const nonIndexed = geometry.index ? geometry.toNonIndexed() : geometry
 if (nonIndexed !== geometry) geometry.dispose()
 nonIndexed.computeVertexNormals()
 const count = nonIndexed.attributes.position.count
 if (!nonIndexed.attributes.uv || nonIndexed.attributes.uv.count !== count) {
  nonIndexed.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(count * 2), 2))
 }
 return nonIndexed
}

function mergeSmoothBatch(parts: T.BufferGeometry[]): T.BufferGeometry {
 const normalized = parts.map(ensureSmoothUv)
 const merged = mergeGeometries(normalized, false)
 normalized.forEach(g => g.dispose())
 if (!merged) throw new Error('Failed to merge smooth Chrono geometry batch')
 return merged
}

/** 4-pointed diamond-faceted star emblem with sharp central ridges (matches all 5 reference sheets). */
function createFacetedFourStar(
 upLen: number,
 downLen: number,
 sideLen: number,
 waist: number,
 frontPeakZ: number,
 backPeakZ: number,
 edgeZ = 0,
): T.BufferGeometry {
 const pts: [number, number, number][] = [
  [0, upLen, edgeZ],
  [waist, waist, edgeZ],
  [sideLen, 0, edgeZ],
  [waist, -waist, edgeZ],
  [0, -downLen, edgeZ],
  [-waist, -waist, edgeZ],
  [-sideLen, 0, edgeZ],
  [-waist, waist, edgeZ],
 ]
 const positions: number[] = []
 const frontApex: [number, number, number] = [0, 0, frontPeakZ]
 const backApex: [number, number, number] = [0, 0, -backPeakZ]
 for (let i = 0; i < 8; i++) {
  const a = pts[i]
  const b = pts[(i + 1) % 8]
  positions.push(
   frontApex[0], frontApex[1], frontApex[2],
   b[0], b[1], b[2],
   a[0], a[1], a[2],
  )
  positions.push(
   backApex[0], backApex[1], backApex[2],
   a[0], a[1], a[2],
   b[0], b[1], b[2],
  )
 }
 const geo = new T.BufferGeometry()
 geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
 return ensureFacetedUv(geo)
}

/**
 * Build a crisp 4-faceted diamond gem (square rotated 45°) for the rear cape clasp (sheet 3).
 * Uses non-indexed flat triangle normals so all 4 facets catch directional light cleanly.
 */
function createFacetedDiamond(
 halfW: number,
 halfH: number,
 frontPeak: number,
 backDepth: number,
): T.BufferGeometry {
 const pts: [number, number][] = [
  [0, halfH],
  [halfW, 0],
  [0, -halfH],
  [-halfW, 0],
 ]
 const tris: number[] = []
 const pushTri = (a: [number, number, number], b: [number, number, number], c: [number, number, number]) => {
  tris.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2])
 }
 for (let i = 0; i < 4; i++) {
  const [x0, y0] = pts[i]
  const [x1, y1] = pts[(i + 1) % 4]
  pushTri([0, 0, frontPeak], [x1, y1, 0], [x0, y0, 0])
  pushTri([0, 0, -backDepth], [x0, y0, 0], [x1, y1, 0])
 }
 const geo = new T.BufferGeometry()
 geo.setAttribute('position', new T.Float32BufferAttribute(tris, 3))
 return ensureFacetedUv(geo)
}

/**
 * True 3D arched wing-cape half (`side = -1 | 1`) matching all 5 design sheets:
 * - Sweeps from the rear diamond clasp over the shoulders out to a graceful pointed wingtip (`u = 1`).
 * - `upperBlue`: arches proudly over the top shoulder & upper back (seen as a bold royal-blue shoulder sweep from front
 *   and crescent upper-back mantle in rear sheet 3).
 * - `underGold`: forms the lush golden-amber under-canopy & lower scalloped waves (seen from front in sheets 1, 2, 5,
 *   side in sheet 4, and lower wave folds in rear sheet 3).
 */
function createSculptedCapeHalf(side: -1 | 1, layer: 'upperBlue' | 'underGold'): T.BufferGeometry {
 const uSteps = 18
 const vSteps = 10

 const evaluatePoint = (u: number, v: number, isUpperSurface: boolean): [number, number, number] => {
  const uEff = layer === 'upperBlue' ? u * 0.98 : u
  const x = side * (0.022 + Math.pow(uEff, 0.88) * 0.605)

  // Base shoulder curve from collar out to sleek downward-curving wingtip
  const baseTopY = -0.068 + Math.sin(uEff * Math.PI * 0.62) * 0.064 - Math.pow(uEff, 1.85) * 0.300
  const tipPinch = Math.pow(1 - uEff, 0.66)
  const wave = Math.sin(uEff * Math.PI * 2.45 - 0.32) * 0.062 * Math.sin(uEff * Math.PI)
  const fullBottomY = baseTopY - (0.178 + Math.sin(uEff * Math.PI * 0.78) * 0.145) * tipPinch + wave * tipPinch

  // Lift the blue shoulder mantle above the gold lining so a bold royal-blue arch frames the shoulders from the front!
  const blueShoulderLift = (Math.sin(uEff * Math.PI * 0.82) * 0.052 + 0.018 * (1 - uEff))
  const topY = layer === 'upperBlue' ? baseTopY + blueShoulderLift : baseTopY
  const bottomY = layer === 'upperBlue' ? T.MathUtils.lerp(topY, fullBottomY, 0.62) : fullBottomY
  const y = T.MathUtils.lerp(topY, bottomY, v)

  const vGlobal = layer === 'upperBlue' ? v * 0.60 : 0.08 + v * 0.92
  // Keep collar root (`u < 0.22`) tucked forward of the rear diamond clasp (`z = -0.172`) so the clasp sits cleanly on top!
  const rootFactor = Math.min(1, uEff * 4.2)
  const canopyDepth = Math.sin(vGlobal * Math.PI * 0.82) * 0.078 * tipPinch * rootFactor
  const fluteZ = Math.cos(uEff * Math.PI * 2.45 - 0.2) * 0.036 * vGlobal * Math.sin(uEff * Math.PI)
  // Blue upper crest curls forward ONLY along its top lip (v near 0), then stays strictly behind (-Z) the gold lining
  // so there is zero blue/gold surface intersection near the outer wingtips!
  const blueLipZ = layer === 'upperBlue' ? Math.pow(1 - v, 2.6) * 0.024 * tipPinch - v * 0.018 : 0
  const baseZ = -0.128 - canopyDepth - uEff * 0.036 + vGlobal * 0.056 + fluteZ + blueLipZ

  const thickness = 0.021 * tipPinch + 0.005
  const normalY = layer === 'upperBlue'
   ? (isUpperSurface ? thickness * 0.72 : 0.004)
   : (isUpperSurface ? -0.004 : -thickness * 0.68)
  const normalZ = layer === 'upperBlue'
   ? (isUpperSurface ? -thickness * 0.65 : -0.008)
   : (isUpperSurface ? 0.006 : thickness * 0.62)
  return [x, y + normalY, baseZ + normalZ]
 }

 const cols = uSteps + 1
 const rows = vSteps + 1
 const totalTop = cols * rows
 const positions = new Float32Array(totalTop * 2 * 3)

 const writeVertex = (idx: number, p: [number, number, number]) => {
  positions[idx * 3] = p[0]
  positions[idx * 3 + 1] = p[1]
  positions[idx * 3 + 2] = p[2]
 }

 for (let iu = 0; iu <= uSteps; iu++) {
  const u = iu / uSteps
  for (let iv = 0; iv <= vSteps; iv++) {
   const v = iv / vSteps
   const idx = iu * rows + iv
   writeVertex(idx, evaluatePoint(u, v, true))
   writeVertex(totalTop + idx, evaluatePoint(u, v, false))
  }
 }

 const indices: number[] = []
 const pushQuad = (a: number, b: number, c: number, d: number) => {
  if (side === 1) {
   indices.push(a, c, b, a, d, c)
  } else {
   indices.push(a, b, c, a, c, d)
  }
 }

 for (let iu = 0; iu < uSteps; iu++) {
  for (let iv = 0; iv < vSteps; iv++) {
   const a = iu * rows + iv
   const b = iu * rows + (iv + 1)
   const c = (iu + 1) * rows + (iv + 1)
   const d = (iu + 1) * rows + iv
   // Outer/top surface
   pushQuad(a, b, c, d)
   // Inner/bottom surface (reversed winding)
   pushQuad(totalTop + a, totalTop + d, totalTop + c, totalTop + b)
  }
 }
 // Stitch perimeter rims
 for (let iu = 0; iu < uSteps; iu++) {
  const a0 = iu * rows
  const b0 = (iu + 1) * rows
  pushQuad(a0, b0, totalTop + b0, totalTop + a0)

  const a1 = iu * rows + vSteps
  const b1 = (iu + 1) * rows + vSteps
  pushQuad(a1, totalTop + a1, totalTop + b1, b1)
 }
 for (let iv = 0; iv < vSteps; iv++) {
  const a0 = iv
  const b0 = iv + 1
  pushQuad(a0, totalTop + a0, totalTop + b0, b0)

  const a1 = uSteps * rows + iv
  const b1 = uSteps * rows + iv + 1
  pushQuad(a1, b1, totalTop + b1, totalTop + a1)
 }

 const geo = new T.BufferGeometry()
 geo.setAttribute('position', new T.BufferAttribute(positions, 3))
 geo.setIndex(indices)
 geo.computeVertexNormals()
 return ensureSmoothUv(geo)
}

/** Smoothly shaded curved V-chevron band projected onto rounded surfaces (chest or forehead). */
function createSmoothChevron(opts: {
 width: number
 topY: number
 apexY: number
 bandHeight: number
 lift: number
 depth: number
 radiusFn: (x: number, y: number) => [number, number, number]
}): T.BufferGeometry {
 const steps = 14
 const cols = steps * 2 + 1
 const positions = new Float32Array(cols * 4 * 3)
 const setV = (idx: number, p: [number, number, number]) => {
  positions[idx * 3] = p[0]
  positions[idx * 3 + 1] = p[1]
  positions[idx * 3 + 2] = p[2]
 }

 for (let i = -steps; i <= steps; i++) {
  const col = i + steps
  const t = i / steps
  // Smooth rounding only at exact center tip so vertex normals stay crisp yet smooth along arms
  const vFactor = 1 - Math.abs(t)
  const x = t * opts.width
  const yUpper = opts.topY - vFactor * (opts.topY - opts.apexY)
  const yLower = yUpper - opts.bandHeight
  const pTop = opts.radiusFn(x, yUpper)
  const pBot = opts.radiusFn(x, yLower)
  setV(col * 4 + 0, [pTop[0], pTop[1], pTop[2] + opts.lift])
  setV(col * 4 + 1, [pBot[0], pBot[1], pBot[2] + opts.lift])
  setV(col * 4 + 2, [pTop[0], pTop[1], pTop[2] - opts.depth])
  setV(col * 4 + 3, [pBot[0], pBot[1], pBot[2] - opts.depth])
 }

 const indices: number[] = []
 const quad = (a: number, b: number, c: number, d: number) => {
  indices.push(a, b, c, a, c, d)
 }
 for (let c = 0; c < cols - 1; c++) {
  const ft0 = c * 4 + 0, fb0 = c * 4 + 1, bt0 = c * 4 + 2, bb0 = c * 4 + 3
  const ft1 = (c + 1) * 4 + 0, fb1 = (c + 1) * 4 + 1, bt1 = (c + 1) * 4 + 2, bb1 = (c + 1) * 4 + 3
  quad(ft0, fb0, fb1, ft1)
  quad(ft0, ft1, bt1, bt0)
  quad(fb0, bb0, bb1, fb1)
 }
 quad(0, 2, 3, 1)
 const last = (cols - 1) * 4
 quad(last + 0, last + 1, last + 3, last + 2)

 const geo = new T.BufferGeometry()
 geo.setAttribute('position', new T.BufferAttribute(positions, 3))
 geo.setIndex(indices)
 geo.computeVertexNormals()
 return ensureSmoothUv(geo)
}

/** Prominent ice-blue cheek triangle projected cleanly onto the curved cheek surface. */
function createCheekTriangle(side: -1 | 1): T.BufferGeometry {
 const project = (x: number, y: number): [number, number, number] => {
  const nx = x / 0.296
  const ny = (y - 0.205) / 0.272
  const nz = Math.sqrt(Math.max(0.06, 1 - nx * nx - ny * ny))
  return [x, y, 0.02 + nz * 0.250 + 0.005]
 }
 const a = project(side * 0.162, 0.125)
 const b = project(side * 0.252, 0.142)
 const c = project(side * 0.222, 0.064)
 const positions = side === 1 ? [...a, ...c, ...b] : [...a, ...b, ...c]
 const geo = new T.BufferGeometry()
 geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
 geo.computeVertexNormals()
 return ensureSmoothUv(geo)
}

/** Joyful open D/U-shaped smile projected onto the curved lower face (replaces oval O-mouth). */
function createHappySmileGeometry(): {mouth: T.BufferGeometry; tongue: T.BufferGeometry} {
 const mouthShape = new T.Shape()
 mouthShape.moveTo(-0.066, 0.120)
 mouthShape.quadraticCurveTo(0, 0.106, 0.066, 0.120)
 mouthShape.bezierCurveTo(0.072, 0.032, -0.072, 0.032, -0.066, 0.120)

 const mouthGeo = new T.ExtrudeGeometry(mouthShape, {
  depth: 0.014,
  bevelEnabled: false,
  curveSegments: 16,
 })
 // Project vertices onto the spherical face contour so the smile curves naturally in 3D
 const pos = mouthGeo.attributes.position
 for (let i = 0; i < pos.count; i++) {
  const x = pos.getX(i)
  const y = pos.getY(i)
  const zLocal = pos.getZ(i)
  const nx = x / 0.296
  const ny = (y - 0.205) / 0.272
  const nz = Math.sqrt(Math.max(0.08, 1 - nx * nx - ny * ny))
  pos.setZ(i, 0.02 + nz * 0.244 + zLocal * 0.65)
 }
 mouthGeo.computeVertexNormals()

 // Cute rounded pink tongue nestled inside the lower half of the U-smile
 const tongueShape = new T.Shape()
 tongueShape.moveTo(-0.044, 0.066)
 tongueShape.quadraticCurveTo(0, 0.092, 0.044, 0.066)
 tongueShape.bezierCurveTo(0.036, 0.040, -0.036, 0.040, -0.044, 0.066)
 const tongueGeo = new T.ExtrudeGeometry(tongueShape, {
  depth: 0.010,
  bevelEnabled: false,
  curveSegments: 12,
 })
 const tPos = tongueGeo.attributes.position
 for (let i = 0; i < tPos.count; i++) {
  const x = tPos.getX(i)
  const y = tPos.getY(i)
  const zLocal = tPos.getZ(i)
  const nx = x / 0.296
  const ny = (y - 0.205) / 0.272
  const nz = Math.sqrt(Math.max(0.08, 1 - nx * nx - ny * ny))
  tPos.setZ(i, 0.02 + nz * 0.247 + zLocal * 0.65)
 }
 tongueGeo.computeVertexNormals()

 return {
  mouth: ensureSmoothUv(mouthGeo),
  tongue: ensureSmoothUv(tongueGeo),
 }
}

/** Exact outer radius of the plump chibi torso at height `y` in `[-0.328, -0.015]`. */
function torsoRadiiAt(y: number): {rx: number; rz: number} {
 const pts: [number, number][] = [
  [-0.328, 0.010],
  [-0.315, 0.105],
  [-0.260, 0.166],
  [-0.180, 0.178],
  [-0.100, 0.162],
  [-0.035, 0.132],
  [-0.012, 0.065],
 ]
 let r = pts[0][1]
 for (let i = 0; i < pts.length - 1; i++) {
  const [y0, r0] = pts[i]
  const [y1, r1] = pts[i + 1]
  if (y >= y0 && y <= y1) {
   const t = (y - y0) / (y1 - y0)
   r = T.MathUtils.lerp(r0, r1, t)
   break
  }
 }
 if (y > pts[pts.length - 1][0]) r = pts[pts.length - 1][1]
 return {rx: r * 1.03, rz: r * 0.86}
}

export function createChronoMascot(kit: Pick<Kit, 'track'>) {
 const group = new T.Group()
 group.name = 'TimeLens-Chrono'
 group.userData.identity = 'CHRONO_REFERENCE_BLUE_WHITE_GOLD'

 const matShell = kit.track(new T.MeshStandardMaterial({
  color: '#f9fbff',
  roughness: 0.24,
  metalness: 0.02,
  emissive: '#dce9ff',
  emissiveIntensity: 0.05,
 }))
 const matBlue = kit.track(new T.MeshStandardMaterial({
  color: '#0856d8',
  roughness: 0.26,
  metalness: 0.07,
  emissive: '#042875',
  emissiveIntensity: 0.10,
 }))
 const matGold = kit.track(new T.MeshStandardMaterial({
  color: '#ffaa00',
  roughness: 0.28,
  metalness: 0.12,
  emissive: '#9c5200',
  emissiveIntensity: 0.14,
 }))
 const matNavy = kit.track(new T.MeshStandardMaterial({
  color: '#051536',
  roughness: 0.22,
  metalness: 0.05,
 }))
 const matIce = kit.track(new T.MeshStandardMaterial({
  color: '#9fd0ff',
  roughness: 0.28,
  metalness: 0.02,
  emissive: '#5ca4eb',
  emissiveIntensity: 0.07,
 }))
 const matCyan = kit.track(new T.MeshStandardMaterial({
  color: '#18c8ff',
  roughness: 0.16,
  metalness: 0.04,
  emissive: '#0da8ff',
  emissiveIntensity: 0.38,
 }))
 const matSmile = kit.track(new T.MeshStandardMaterial({
  color: '#84111f',
  roughness: 0.48,
  metalness: 0.02,
 }))
 const matTongue = kit.track(new T.MeshStandardMaterial({
  color: '#ff6676',
  roughness: 0.34,
  metalness: 0.02,
  emissive: '#661420',
  emissiveIntensity: 0.08,
 }))
 const matGlint = kit.track(new T.MeshStandardMaterial({
  color: '#ffffff',
  roughness: 0.08,
  metalness: 0.0,
  emissive: '#ffffff',
  emissiveIntensity: 0.40,
 }))

 const bodyPivot = new T.Group()
 bodyPivot.name = 'chrono-body-pivot'
 group.add(bodyPivot)

 const headPivot = new T.Group()
 headPivot.name = 'chrono-head-pivot'
 headPivot.position.set(0, 0.02, 0)
 bodyPivot.add(headPivot)

 // =========================================================================
 // 1. HEAD, HELMET HOOD, 4-POINTED STAR CREST, EAR PODS & EXPRESSIVE FACE
 // =========================================================================
 const headShellParts: T.BufferGeometry[] = []
 const headBlueParts: T.BufferGeometry[] = []
 const headGoldParts: T.BufferGeometry[] = []
 const headNavyParts: T.BufferGeometry[] = []
 const headIceParts: T.BufferGeometry[] = []

 // Inner white vinyl face recessed smoothly inside the astronaut hood
 headShellParts.push(new T.SphereGeometry(1, 28, 20).scale(0.296, 0.272, 0.248).translate(0, 0.205, 0.02))

 // Outer astronaut helmet hood with clean recessed visor lip (no bulky chin donut!)
 const hoodLathePts: T.Vector2[] = []
 const openAngle = 0.96 // Wide, open, cute face window
 const hoodSteps = 16
 for (let i = 0; i <= hoodSteps; i++) {
  const theta = Math.PI - (i / hoodSteps) * (Math.PI - openAngle)
  hoodLathePts.push(new T.Vector2(Math.sin(theta), Math.cos(theta)))
 }
 for (let j = 1; j <= 5; j++) {
  const a = (j / 5) * Math.PI
  const rBase = Math.sin(openAngle) - 0.018 * (1 - Math.cos(a))
  const zBase = Math.cos(openAngle) + 0.016 * Math.sin(a)
  hoodLathePts.push(new T.Vector2(rBase, zBase))
 }
 const hoodGeo = new T.LatheGeometry(hoodLathePts, 32)
 hoodGeo.rotateX(Math.PI / 2)
 hoodGeo.scale(0.332, 0.306, 0.288)
 hoodGeo.translate(0, 0.206, 0.004)
 headShellParts.push(hoodGeo)

 // Gold brow arch & dark navy inner recessed liner along upper visor rim
 const goldBrowArch = new T.TorusGeometry(0.268, 0.0155, 10, 32, Math.PI * 0.92)
 goldBrowArch.rotateZ(Math.PI * 0.04)
 goldBrowArch.scale(1.03, 0.92, 0.56)
 goldBrowArch.translate(0, 0.204, 0.176)
 headGoldParts.push(goldBrowArch)

 const navyInnerLiner = new T.TorusGeometry(0.256, 0.0135, 8, 28, Math.PI * 0.86)
 navyInnerLiner.rotateZ(Math.PI * 0.07)
 navyInnerLiner.scale(1.02, 0.90, 0.55)
 navyInnerLiner.translate(0, 0.200, 0.170)
 headNavyParts.push(navyInnerLiner)

 // Smooth ice-blue V forehead crest tucked cleanly underneath the dark inner liner & behind eyebrows
 const projectForehead = (x: number, y: number): [number, number, number] => {
  const nx = T.MathUtils.clamp(x / 0.296, -0.92, 0.92)
  const ny = T.MathUtils.clamp((y - 0.205) / 0.272, -0.92, 0.92)
  const nz = Math.sqrt(Math.max(0.08, 1 - nx * nx - ny * ny))
  return [x, y, 0.02 + nz * 0.248]
 }
 headIceParts.push(
  createSmoothChevron({
   width: 0.144,
   topY: 0.388,
   apexY: 0.282,
   bandHeight: 0.072,
   lift: 0.0028,
   depth: 0.006,
   radiusFn: projectForehead,
  }),
 )

 // Prominent ice-blue cheek triangles
 for (const side of [-1, 1] as const) {
  headIceParts.push(createCheekTriangle(side))
 }

 // Iconic 4-pointed diamond-faceted golden crown star + royal-blue beveled rim:
 const starTiltX = -0.24
 const frontStarGold = createFacetedFourStar(0.212, 0.164, 0.184, 0.056, 0.048, 0.046)
 frontStarGold.rotateX(starTiltX)
 frontStarGold.translate(0, 0.448, 0.166)

 const frontStarBlue = createFacetedFourStar(0.226, 0.184, 0.204, 0.065, 0.022, 0.010)
 frontStarBlue.rotateX(starTiltX)
 frontStarBlue.translate(0, 0.444, 0.164)

 // Flush rear helmet star tail (sheet 3): apex stays strictly below the helmet dome silhouette (y < 0.502 < 0.512)
 // so it is 100% occluded by the helmet in Front / 3-4 / Side views while completing the full star on the Back!
 const rearTiltX = 0.44
 const rearStarGold = createFacetedFourStar(0.152, 0.192, 0.162, 0.050, 0.004, 0.044)
 rearStarGold.rotateX(rearTiltX)
 rearStarGold.translate(0, 0.366, -0.232)

 const rearStarBlue = createFacetedFourStar(0.168, 0.218, 0.178, 0.058, 0.006, 0.022)
 rearStarBlue.rotateX(rearTiltX)
 rearStarBlue.translate(0, 0.360, -0.224)

 // Concentric 3-tier ear pods (Left & Right)
 for (const side of [-1, 1] as const) {
  const earTiltZ = -side * Math.PI * 0.5
  const earYawY = side * 0.07
  const placeEarPart = (geo: T.BufferGeometry, offsetX: number) => {
   geo.rotateZ(earTiltZ)
   geo.rotateY(earYawY)
   geo.translate(side * offsetX, 0.202, 0.012)
   return geo
  }
  headBlueParts.push(placeEarPart(new T.CylinderGeometry(0.144, 0.154, 0.046, 24), 0.322))
  const blueRim = new T.TorusGeometry(0.144, 0.015, 8, 24)
  blueRim.rotateY(Math.PI / 2)
  blueRim.translate(side * 0.340, 0.202, 0.013)
  headBlueParts.push(blueRim)

  headShellParts.push(placeEarPart(new T.CylinderGeometry(0.120, 0.134, 0.038, 24), 0.356))
  const whiteRim = new T.TorusGeometry(0.120, 0.013, 8, 24)
  whiteRim.rotateY(Math.PI / 2)
  whiteRim.translate(side * 0.372, 0.202, 0.014)
  headShellParts.push(whiteRim)

  headGoldParts.push(placeEarPart(new T.CylinderGeometry(0.095, 0.110, 0.032, 22), 0.386))
  const goldEarRing = new T.TorusGeometry(0.094, 0.013, 8, 22)
  goldEarRing.rotateY(Math.PI / 2)
  goldEarRing.translate(side * 0.399, 0.202, 0.015)
  headGoldParts.push(goldEarRing)

  const earButton = new T.SphereGeometry(0.070, 18, 14)
  earButton.scale(0.52, 0.95, 0.95)
  earButton.translate(side * 0.406, 0.202, 0.016)
  headBlueParts.push(earButton)

  // Expressive floating eyebrows (sit proudly in front of the forehead V-visor)
  const brow = new T.TorusGeometry(0.044, 0.0092, 8, 16, Math.PI * 0.72)
  brow.rotateZ(Math.PI * 0.14 - side * 0.14)
  brow.rotateY(side * 0.24)
  brow.scale(1.06, 0.65, 0.85)
  brow.translate(side * 0.108, 0.312, 0.238)
  headNavyParts.push(brow)
 }

 // Happy U-Smile & Pink Tongue
 const {mouth: smileGeo, tongue: tongueGeo} = createHappySmileGeometry()
 const smileMesh = new T.Mesh(kit.track(smileGeo), matSmile)
 smileMesh.name = 'chrono-smile'
 headPivot.add(smileMesh)

 const tongueMesh = new T.Mesh(kit.track(tongueGeo), matTongue)
 tongueMesh.name = 'chrono-tongue'
 headPivot.add(tongueMesh)

 // Multi-layer 3D Glossy Eyes (Large chibi proportions + glowing lower cyan crescent + crisp glints + seamless wink)
 const eyesGroup = new T.Group()
 eyesGroup.name = 'chrono-eyes-group'
 headPivot.add(eyesGroup)

 const eyeOpenGroups: T.Group[] = []
 const eyeClosedMeshes: T.Mesh[] = []

 for (const side of [-1, 1] as const) {
  const eyeSocket = new T.Group()
  eyeSocket.position.set(side * 0.106, 0.194, 0.239)
  eyeSocket.rotation.y = side * 0.19
  eyeSocket.rotation.x = -0.03
  eyesGroup.add(eyeSocket)

  const openEye = new T.Group()
  eyeSocket.add(openEye)
  eyeOpenGroups.push(openEye)

  // White sclera base (large, round expressive mascot proportions)
  openEye.add(
   new T.Mesh(
    kit.track(ensureSmoothUv(new T.SphereGeometry(0.079, 20, 14).scale(0.94, 1.05, 0.32))),
    matShell,
   ),
  )

  // Deep royal-blue outer iris
  openEye.add(
   new T.Mesh(
    kit.track(ensureSmoothUv(new T.SphereGeometry(0.067, 20, 14).scale(0.92, 1.04, 0.28).translate(-side * 0.003, -0.002, 0.012))),
    matBlue,
   ),
  )

  // Luminous cyan lower iris crescent
  openEye.add(
   new T.Mesh(
    kit.track(ensureSmoothUv(new T.SphereGeometry(0.058, 18, 12).scale(0.90, 0.84, 0.25).translate(-side * 0.003, -0.012, 0.017))),
    matCyan,
   ),
  )

  // Upper lash frame + large deep-navy pupil core merged into 1 draw call
  const lashArc = new T.TorusGeometry(0.077, 0.0108, 8, 22, Math.PI * 1.02)
  lashArc.rotateZ(-Math.PI * 0.01)
  lashArc.scale(0.95, 1.05, 0.52)
  lashArc.translate(0, 0.005, 0.012)

  const pupilGeo = new T.SphereGeometry(0.048, 18, 14)
   .scale(0.91, 1.03, 0.24)
   .translate(-side * 0.003, 0.006, 0.022)
  const pupilAndLash = new T.Mesh(kit.track(mergeSmoothBatch([lashArc, pupilGeo])), matNavy)
  if (side === 1) pupilAndLash.name = 'chrono-eyes'
  openEye.add(pupilAndLash)

  // Dual specular catchlights
  const glintBig = new T.SphereGeometry(0.0185, 12, 10).scale(0.95, 1.06, 0.35).translate(-0.019, 0.027, 0.031)
  const glintSmall = new T.SphereGeometry(0.0085, 10, 8).scale(1, 1, 0.35).translate(0.020, -0.019, 0.030)
  openEye.add(new T.Mesh(kit.track(mergeSmoothBatch([glintBig, glintSmall])), matGlint))

  // Seamless happy curved wink arch built along a smooth 3D Bezier curve with exact endpoint caps (sheet 5!)
  const winkCurve = new T.QuadraticBezierCurve3(
   new T.Vector3(-0.058, -0.012, 0.018),
   new T.Vector3(0, 0.042, 0.028),
   new T.Vector3(0.058, -0.006, 0.018),
  )
  const winkTube = new T.TubeGeometry(winkCurve, 18, 0.0135, 8, false)
  const pStart = winkCurve.getPoint(0)
  const pEnd = winkCurve.getPoint(1)
  const capL = new T.SphereGeometry(0.0132, 8, 8).translate(pStart.x, pStart.y, pStart.z)
  const capR = new T.SphereGeometry(0.0132, 8, 8).translate(pEnd.x, pEnd.y, pEnd.z)
  const winkMesh = new T.Mesh(kit.track(mergeSmoothBatch([winkTube, capL, capR])), matNavy)
  winkMesh.visible = false
  eyeSocket.add(winkMesh)
  eyeClosedMeshes.push(winkMesh)
 }

 // =========================================================================
 // 2. TORSO, UNBROKEN 3-LAYER V-COLLAR & REAR DIAMOND CLASP
 // =========================================================================
 const torsoShellParts: T.BufferGeometry[] = []
 const torsoBlueParts: T.BufferGeometry[] = []
 const torsoGoldParts: T.BufferGeometry[] = []
 const torsoIceParts: T.BufferGeometry[] = []

 const torsoProfile = [
  new T.Vector2(0.001, -0.328),
  new T.Vector2(0.105, -0.315),
  new T.Vector2(0.166, -0.260),
  new T.Vector2(0.178, -0.180),
  new T.Vector2(0.162, -0.100),
  new T.Vector2(0.132, -0.035),
  new T.Vector2(0.065, -0.012),
  new T.Vector2(0.001, -0.010),
 ]
 const torsoLathe = new T.LatheGeometry(torsoProfile, 28)
 torsoLathe.scale(1.03, 1, 0.86)
 torsoShellParts.push(torsoLathe)

 const projectChest = (x: number, y: number): [number, number, number] => {
  const {rx, rz} = torsoRadiiAt(y)
  const nx = T.MathUtils.clamp(x / Math.max(0.05, rx), -0.94, 0.94)
  const nz = Math.sqrt(Math.max(0.06, 1 - nx * nx))
  return [x, y, nz * rz]
 }

 // Unbroken, crisp 3-tier raised V-chest insignia (Gold -> White -> Royal Blue)
 torsoGoldParts.push(
  createSmoothChevron({
   width: 0.108,
   topY: -0.038,
   apexY: -0.148,
   bandHeight: 0.034,
   lift: 0.011,
   depth: 0.008,
   radiusFn: projectChest,
  }),
 )
 torsoShellParts.push(
  createSmoothChevron({
   width: 0.134,
   topY: -0.040,
   apexY: -0.188,
   bandHeight: 0.032,
   lift: 0.010,
   depth: 0.008,
   radiusFn: projectChest,
  }),
 )
 torsoBlueParts.push(
  createSmoothChevron({
   width: 0.162,
   topY: -0.042,
   apexY: -0.242,
   bandHeight: 0.042,
   lift: 0.013,
   depth: 0.008,
   radiusFn: projectChest,
  }),
 )

 // Rear-only collar & lower-back trim (strictly on -Z back side, never poking through front!)
 const projectBack = (x: number, y: number): [number, number, number] => {
  const {rx, rz} = torsoRadiiAt(y)
  const nx = T.MathUtils.clamp(x / Math.max(0.05, rx), -0.92, 0.92)
  const nz = Math.sqrt(Math.max(0.06, 1 - nx * nx))
  return [x, y, -nz * rz]
 }
 torsoIceParts.push(
  createSmoothChevron({
   width: 0.142,
   topY: -0.045,
   apexY: -0.072,
   bandHeight: 0.022,
   lift: -0.008,
   depth: -0.005,
   radiusFn: projectBack,
  }),
 )

 // Faceted 4-sided Gold + Royal-Blue Diamond Cape Clasp mounted ON TOP OF the center-back cape collar seam (sheet 3!)
 const claspGold = createFacetedDiamond(0.068, 0.078, 0.030, 0.012)
 claspGold.rotateY(Math.PI)
 claspGold.translate(0, -0.088, -0.172)

 const claspBlue = createFacetedDiamond(0.084, 0.094, 0.016, 0.022)
 claspBlue.rotateY(Math.PI)
 claspBlue.translate(0, -0.088, -0.162)

 // Merge Head & Torso batches (preserving faceted normals on stars/clasp and smooth normals elsewhere)
 const mergeMixed = (smoothParts: T.BufferGeometry[], facetedParts: T.BufferGeometry[] = []) => {
  const all = [...smoothParts.map(ensureSmoothUv), ...facetedParts]
  const merged = mergeGeometries(all, false)
  all.forEach(g => g.dispose())
  if (!merged) throw new Error('Failed to merge mixed Chrono batch')
  return merged
 }

 const headShellMesh = new T.Mesh(kit.track(mergeMixed(headShellParts)), matShell)
 headShellMesh.name = 'chrono-shell'
 headPivot.add(headShellMesh)

 const headBlueMesh = new T.Mesh(kit.track(mergeMixed(headBlueParts, [frontStarBlue, rearStarBlue])), matBlue)
 headBlueMesh.name = 'chrono-blue'
 headPivot.add(headBlueMesh)

 const headGoldMesh = new T.Mesh(kit.track(mergeMixed(headGoldParts, [frontStarGold, rearStarGold])), matGold)
 headGoldMesh.name = 'chrono-gold'
 headPivot.add(headGoldMesh)

 const headNavyMesh = new T.Mesh(kit.track(mergeMixed(headNavyParts)), matNavy)
 headNavyMesh.name = 'chrono-brows'
 headPivot.add(headNavyMesh)

 const headIceMesh = new T.Mesh(kit.track(mergeMixed(headIceParts)), matIce)
 headIceMesh.name = 'chrono-markings'
 headPivot.add(headIceMesh)

 const torsoShellMesh = new T.Mesh(kit.track(mergeMixed(torsoShellParts)), matShell)
 torsoShellMesh.name = 'chrono-torso-shell'
 bodyPivot.add(torsoShellMesh)

 const torsoBlueMesh = new T.Mesh(kit.track(mergeMixed(torsoBlueParts, [claspBlue])), matBlue)
 torsoBlueMesh.name = 'chrono-torso-blue'
 bodyPivot.add(torsoBlueMesh)

 const torsoGoldMesh = new T.Mesh(kit.track(mergeMixed(torsoGoldParts, [claspGold])), matGold)
 torsoGoldMesh.name = 'chrono-torso-gold'
 bodyPivot.add(torsoGoldMesh)

 const torsoIceMesh = new T.Mesh(kit.track(mergeMixed(torsoIceParts)), matIce)
 torsoIceMesh.name = 'chrono-torso-ice'
 bodyPivot.add(torsoIceMesh)

 // =========================================================================
 // 3. DUAL-LAYER 3D SCULPTED WING CAPE (ROYAL-BLUE CANOPY + GOLDEN LINING)
 // =========================================================================
 const capePivots: T.Group[] = []
 for (const side of [-1, 1] as const) {
  const capePivot = new T.Group()
  capePivot.name = side === -1 ? 'chrono-cape-r' : 'chrono-cape-l'
  capePivot.position.set(side * 0.02, -0.065, -0.115)
  bodyPivot.add(capePivot)

  const upperGeo = createSculptedCapeHalf(side, 'upperBlue')
  upperGeo.translate(-side * 0.02, 0.065, 0.115)
  capePivot.add(new T.Mesh(kit.track(upperGeo), matBlue))

  const underGeo = createSculptedCapeHalf(side, 'underGold')
  underGeo.translate(-side * 0.02, 0.065, 0.115)
  capePivot.add(new T.Mesh(kit.track(underGeo), matGold))

  capePivots.push(capePivot)
 }

 // =========================================================================
 // 4. ARTICULATED ARMS WITH SCALLOPED CUFFS, MITTENS & POINTING GESTURE
 // =========================================================================
 const armPivots: T.Group[] = []
 let pointingFingerMesh: T.Mesh | null = null
 for (const side of [-1, 1] as const) {
  const armPivot = new T.Group()
  armPivot.name = side === -1 ? 'chrono-arm-r' : 'chrono-arm-l'
  armPivot.position.set(side * 0.145, -0.072, 0.018)
  bodyPivot.add(armPivot)

  const sleeveParts: T.BufferGeometry[] = [
   new T.CapsuleGeometry(0.052, 0.095, 8, 14)
    .rotateZ(side * -Math.PI * 0.42)
    .translate(side * 0.078, 0.012, 0.01),
  ]
  for (const angle of [-0.55, 0, 0.55]) {
   const petal = new T.SphereGeometry(0.027, 10, 8)
   petal.scale(1.25, 0.72, 0.72)
   petal.translate(
    side * 0.132,
    0.020 + Math.sin(angle) * 0.035,
    0.012 + Math.cos(angle) * 0.032,
   )
   sleeveParts.push(petal)
  }
  armPivot.add(new T.Mesh(kit.track(mergeSmoothBatch(sleeveParts)), matShell))

  const mittenParts: T.BufferGeometry[] = [
   new T.SphereGeometry(0.064, 16, 12)
    .scale(1.18, 0.88, 0.82)
    .rotateZ(side * 0.12)
    .translate(side * 0.192, 0.026, 0.016),
   new T.SphereGeometry(0.032, 12, 10)
    .scale(0.95, 1.28, 0.85)
    .rotateZ(-side * 0.45)
    .translate(side * 0.162, 0.068, 0.038),
  ]
  armPivot.add(new T.Mesh(kit.track(mergeSmoothBatch(mittenParts)), matBlue))

  if (side === 1) {
   // Sculpted raised index finger pointing clearly upward in front of cheek during wink/cue pose (sheet 5!)
   const fingerGeo = new T.CapsuleGeometry(0.027, 0.082, 8, 12)
   fingerGeo.rotateZ(0.28)
   fingerGeo.rotateX(-0.18)
   fingerGeo.translate(0.198, 0.102, 0.048)
   pointingFingerMesh = new T.Mesh(kit.track(ensureSmoothUv(fingerGeo)), matBlue)
   pointingFingerMesh.visible = false
   armPivot.add(pointingFingerMesh)
  }

  armPivots.push(armPivot)
 }

 // =========================================================================
 // 5. ARTICULATED ROUNDED ASTRONAUT BOOTS
 // =========================================================================
 const legPivots: T.Group[] = []
 for (const side of [-1, 1] as const) {
  const legPivot = new T.Group()
  legPivot.name = side === -1 ? 'chrono-leg-r' : 'chrono-leg-l'
  legPivot.position.set(side * 0.078, -0.275, 0.008)
  bodyPivot.add(legPivot)

  const bootGeo = new T.CapsuleGeometry(0.068, 0.085, 10, 16)
   .scale(0.96, 1.05, 0.98)
   .rotateZ(-side * 0.08)
   .translate(0, -0.088, 0)
  legPivot.add(new T.Mesh(kit.track(ensureSmoothUv(bootGeo)), matBlue))
  legPivots.push(legPivot)
 }

 // =========================================================================
 // 6. AERODYNAMIC CYAN FLIGHT STREAKS (SHEET 4)
 // =========================================================================
 const streakParts: T.BufferGeometry[] = [
  new T.CapsuleGeometry(0.020, 0.30, 6, 10).rotateX(Math.PI / 2).rotateY(0.18).translate(-0.34, 0.19, -0.34),
  new T.CapsuleGeometry(0.017, 0.28, 6, 10).rotateX(Math.PI / 2).rotateY(0.18).translate(-0.28, -0.18, -0.38),
  new T.CapsuleGeometry(0.014, 0.24, 6, 10).rotateX(Math.PI / 2).rotateY(0.18).translate(-0.20, -0.33, -0.34),
 ]
 const flightStreaks = new T.Mesh(kit.track(mergeSmoothBatch(streakParts)), matCyan)
 flightStreaks.name = 'chrono-flight-streaks'
 flightStreaks.visible = false
 bodyPivot.add(flightStreaks)

 armPivots[0].rotation.set(0.06, -0.12, -0.18)
 armPivots[1].rotation.set(0.06, 0.12, 0.18)
 group.scale.setScalar(0.66)

 // =========================================================================
 // 7. COMPANION SPATIAL FOLLOW & EXPRESSIVE ANIMATION CONTROLLER
 // =========================================================================
 const state = {
  initialized: false,
  lastZone: '',
  pos: new T.Vector3(),
  vel: new T.Vector3(),
  yaw: 0,
  pitch: 0,
  roll: 0,
  flyBlend: 0,
  cueBlend: 0,
 }
 const desiredPos = new T.Vector3()
 const toCamera = new T.Vector3()
 const toPlayer = new T.Vector3()

 const updateCompanion = (input: ChronoCompanionInput) => {
  const {
   time: t,
   dt,
   zone,
   playerPosition,
   playerHeading,
   moving,
   cameraPosition,
   reducedMotion,
   talking = false,
   cue = false,
   departing = false,
   hatch,
   firstPerson = false,
   viewingModel = false,
   passageActive = false,
   terrainHeight,
   insideVolume,
  } = input

  const isUnderground = zone.startsWith('L')
  const isMemorial = zone === 'S5'
  const isRoom = zone === 'L1-C' || zone === 'L2-B' || zone === 'L2-C' || zone === 'L3-B' || zone === 'L3-C'
  const isModelChamber = zone === 'L2-D' || zone === 'L3-D'

  const camDistToPlayer = Math.hypot(
   cameraPosition.x - playerPosition[0],
   cameraPosition.z - playerPosition[1],
  )
  const hidden =
   viewingModel ||
   passageActive ||
   departing ||
   (!firstPerson && isUnderground && !isRoom && !isModelChamber && camDistToPlayer < 0.68)

  if (hidden) {
   group.visible = false
   return
  }

  const targetScale = isUnderground
   ? firstPerson
     ? isRoom || isModelChamber
       ? 0.36
       : 0.25
     : isRoom || isModelChamber
       ? 0.42
       : 0.31
   : isMemorial
     ? 0.56
     : 0.64
  const stepDt = Math.min(0.1, Math.max(0.001, dt))
  group.scale.setScalar(
   state.initialized && state.lastZone === zone
    ? T.MathUtils.lerp(group.scale.x, targetScale, Math.min(1, stepDt * 6))
    : targetScale,
  )

  const sinH = Math.sin(playerHeading)
  const cosH = Math.cos(playerHeading)
  // In first-person underground view, Chrono scouts ahead-right in front of the player's gaze so the companion
  // remains visible throughout tunnels & chambers without blocking center-screen targets!
  const sideDist = firstPerson
   ? isRoom || isModelChamber
     ? 0.52
     : 0.22
   : isUnderground
     ? isRoom || isModelChamber
       ? 0.52
       : 0.30
     : 0.78
  const fwdDist = firstPerson
   ? isRoom || isModelChamber
     ? 1.42
     : 1.02
   : isUnderground
     ? isRoom || isModelChamber
       ? 0.28
       : 0.42
     : moving
       ? 0.35
       : 0.22

  let anchorX = playerPosition[0] - cosH * sideDist + sinH * fwdDist
  let anchorZ = playerPosition[1] + sinH * sideDist + cosH * fwdDist
  if (zone === 'S0' && !moving && Math.hypot(playerPosition[0], playerPosition[1] - 2) < 1.2) {
   anchorX = playerPosition[0] - 0.78
   anchorZ = playerPosition[1] + 0.28
  }
  if (zone === 'S1' && hatch === 'DESCENDING') {
   anchorX = 1.95
   anchorZ = -1.95
  }

  const groundY = !isUnderground && terrainHeight ? terrainHeight(anchorX, anchorZ) : 0
  const baseHoverY = isUnderground
   ? firstPerson
     ? isRoom || isModelChamber
       ? 1.04
       : 0.88
     : isRoom || isModelChamber
       ? 1.18
       : 0.96
   : isMemorial
     ? groundY + 1.36
     : groundY + 1.52
  const bobAmp = reducedMotion ? 0 : isMemorial ? 0.018 : isUnderground ? 0.025 : 0.055
  const bobY = Math.sin(t * (isMemorial ? 1.4 : 2.3)) * bobAmp

  desiredPos.set(anchorX, baseHoverY + bobY, anchorZ)

  if (isUnderground && insideVolume && !insideVolume(desiredPos.x, desiredPos.y, desiredPos.z)) {
   let placed = false
   if (firstPerson) {
    // Try scouting straighter ahead or opposite side while keeping >= 0.65m ahead of the first-person lens
    for (const [fScale, sScale] of [[0.9, 0.35], [0.85, -0.45], [0.72, 0], [0.56, 0]] as const) {
     const tx = playerPosition[0] - cosH * (sideDist * sScale) + sinH * (fwdDist * fScale)
     const tz = playerPosition[1] + sinH * (sideDist * sScale) + cosH * (fwdDist * fScale)
     if (insideVolume(tx, desiredPos.y, tz)) {
      desiredPos.set(tx, desiredPos.y, tz)
      placed = true
      break
     }
    }
    if (!placed) {
     group.visible = false
     return
    }
   } else {
    for (const r of [0.55, 0.32, 0.16]) {
     const tx = T.MathUtils.lerp(playerPosition[0], anchorX, r)
     const tz = T.MathUtils.lerp(playerPosition[1], anchorZ, r)
     const ty = T.MathUtils.lerp(0.88, desiredPos.y, r)
     if (insideVolume(tx, ty, tz)) {
      desiredPos.set(tx, ty, tz)
      placed = true
      break
     }
    }
    if (!placed) desiredPos.set(playerPosition[0], 0.92, playerPosition[1])
   }
  }
  group.visible = true

  if (!state.initialized || state.lastZone !== zone) {
   state.initialized = true
   state.lastZone = zone
   state.pos.copy(desiredPos)
   state.vel.set(0, 0, 0)
   toCamera.subVectors(cameraPosition, state.pos)
   state.yaw = Math.atan2(toCamera.x, toCamera.z)
  } else {
   const followRate = reducedMotion ? 14 : moving ? 6.5 : 4.2
   const alpha = 1 - Math.exp(-followRate * stepDt)
   state.vel.subVectors(desiredPos, state.pos)
   state.pos.addScaledVector(state.vel, alpha)
  }
  group.position.copy(state.pos)

  toCamera.subVectors(cameraPosition, state.pos)
  const camYaw = Math.atan2(toCamera.x, toCamera.z)
  toPlayer.set(playerPosition[0] - state.pos.x, 0, playerPosition[1] - state.pos.z)
  const playerYaw = toPlayer.lengthSq() > 1e-4 ? Math.atan2(toPlayer.x, toPlayer.z) : camYaw

  let targetYaw: number
  if (moving) {
   const moveDelta = Math.atan2(Math.sin(camYaw - playerHeading), Math.cos(camYaw - playerHeading))
   targetYaw = playerHeading + T.MathUtils.clamp(moveDelta * 0.25, -0.45, 0.45)
  } else if (cue || talking) {
   const pDelta = Math.atan2(Math.sin(playerYaw - camYaw), Math.cos(playerYaw - camYaw))
   targetYaw = camYaw + T.MathUtils.clamp(pDelta * 0.28, -0.38, 0.38)
  } else {
   const pDelta = Math.atan2(Math.sin(playerYaw - camYaw), Math.cos(playerYaw - camYaw))
   const idleSway = reducedMotion || isMemorial ? 0 : Math.sin(t * 0.85) * 0.18
   targetYaw = camYaw + T.MathUtils.clamp(pDelta * 0.35, -0.52, 0.52) + idleSway
  }

  const yawDiff = Math.atan2(Math.sin(targetYaw - state.yaw), Math.cos(targetYaw - state.yaw))
  state.yaw += yawDiff * Math.min(1, stepDt * (moving ? 7 : 4.5))
  group.rotation.set(0, state.yaw, 0)

  const wantFly = moving && !reducedMotion ? 1 : 0
  const wantCue = (cue || talking) && !moving && !isMemorial ? 1 : 0
  state.flyBlend += (wantFly - state.flyBlend) * Math.min(1, stepDt * 6)
  state.cueBlend += (wantCue - state.cueBlend) * Math.min(1, stepDt * 6)

  const targetPitch = state.flyBlend * 0.34 + (reducedMotion ? 0 : Math.cos(t * 2.3) * 0.025)
  const targetRoll = T.MathUtils.clamp(-yawDiff * 0.35 - state.flyBlend * 0.12, -0.32, 0.32) * (reducedMotion ? 0 : 1)
  state.pitch += (targetPitch - state.pitch) * Math.min(1, stepDt * 7)
  state.roll += (targetRoll - state.roll) * Math.min(1, stepDt * 7)
  bodyPivot.rotation.set(state.pitch, 0, state.roll)

  const headTiltZ = reducedMotion || isMemorial
   ? 0
   : state.cueBlend * -0.13 + Math.sin(t * 1.6) * 0.04 * (1 - state.flyBlend)
  const headPitchX = -state.pitch * 0.58 + (zone === 'S1' && hatch === 'DESCENDING' ? 0.35 : 0)
  const headYawY = reducedMotion ? 0 : Math.sin(t * 1.15) * 0.07 * (1 - state.flyBlend)
  headPivot.rotation.set(headPitchX, headYawY, headTiltZ)

  // Eye blink + playful wink (sheet 5)
  const blinkCycle = t % 4.1
  const isBlinking = !reducedMotion && blinkCycle > 3.94
  const isWinking = state.cueBlend > 0.55 && !isMemorial
  eyeOpenGroups[0].visible = !isBlinking
  eyeClosedMeshes[0].visible = isBlinking
  eyeOpenGroups[1].visible = !(isBlinking || isWinking)
  eyeClosedMeshes[1].visible = isBlinking || isWinking

  if (pointingFingerMesh) pointingFingerMesh.visible = state.cueBlend > 0.5
  const wave = reducedMotion ? 0 : Math.sin(t * 3.1) * 0.07
  if (isMemorial) {
   // Respectful lowered arms in memorial S5 (note: arm[0] extends along -X so +Z rotation lowers it!)
   armPivots[0].rotation.set(0.12, 0.22, 0.58)
   armPivots[1].rotation.set(0.12, -0.22, -0.58)
  } else {
   // Right arm (armPivots[0], extends along -X: negative Z lifts UP, positive Z lowers DOWN to hip!)
   const rIdleZ = -0.16 + wave
   const rCueZ = 0.64 // Lowered onto right hip (sheet 5!)
   const rFlyZ = 0.28 // Tucked dynamically in flight (sheet 4!)
   const rZ = state.flyBlend > 0.2
    ? T.MathUtils.lerp(rIdleZ, rFlyZ, state.flyBlend)
    : T.MathUtils.lerp(rIdleZ, rCueZ, state.cueBlend)
   const rY = state.flyBlend > 0.2
    ? T.MathUtils.lerp(-0.08, 0.32, state.flyBlend)
    : T.MathUtils.lerp(-0.08, 0.44, state.cueBlend)
   armPivots[0].rotation.set(0.10, rY, rZ)

   // Left arm (armPivots[1], extends along +X: positive Z lifts UP, negative Y swings FORWARD in front of cheek!)
   const lIdleZ = 0.16 - wave
   const lCueZ = 0.24 + (reducedMotion ? 0 : Math.sin(t * 5.0) * 0.04)
   const lFlyZ = 0.46
   const lZ = state.flyBlend > 0.2
    ? T.MathUtils.lerp(lIdleZ, lFlyZ, state.flyBlend)
    : T.MathUtils.lerp(lIdleZ, lCueZ, state.cueBlend)
   const lY = state.flyBlend > 0.2
    ? T.MathUtils.lerp(0.08, -0.52, state.flyBlend)
    : T.MathUtils.lerp(0.08, -0.92, state.cueBlend)
   const lX = T.MathUtils.lerp(0.04, -0.14, Math.max(state.flyBlend, state.cueBlend))
   armPivots[1].rotation.set(lX, lY, lZ)
  }

  // Dual-wing 3D cape flutter
  const capeFlutter = reducedMotion ? 0 : Math.sin(t * (moving ? 7.5 : 3.2)) * (isMemorial ? 0.02 : moving ? 0.10 : 0.05)
  const capeLift = state.flyBlend * 0.14
  capePivots[0].rotation.set(capeLift, 0.06 + capeFlutter, -capeFlutter * 0.5)
  capePivots[1].rotation.set(capeLift, -0.06 - capeFlutter, capeFlutter * 0.5)

  // Floating boots swing
  const legSwing = reducedMotion ? 0 : Math.sin(t * (moving ? 6.5 : 2.4)) * (isMemorial ? 0.02 : 0.08)
  const legTrail = state.flyBlend * 0.34
  legPivots[0].rotation.set(legTrail + legSwing, 0, 0.04)
  legPivots[1].rotation.set(legTrail - legSwing, 0, -0.04)

  flightStreaks.visible = !reducedMotion && state.flyBlend > 0.45
 }

 group.userData.updateCompanion = updateCompanion
 return group
}
