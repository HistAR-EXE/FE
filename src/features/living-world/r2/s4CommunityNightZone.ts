import * as T from 'three'
import type {Kit} from '../../time-portal/tunnel3d/kit'
import {canvasTexture, ensureUv1, pbr} from './r2Assets'
import {createRigActor, type RigActor} from './r2Actors'
import {createBambooRootMound, createHurricaneLantern, createRubberSandal, createWovenScoopKi} from './cuChiCrafts'
import {createVietnameseOilLamp, type VietnameseOilLamp} from './vietnameseOilLamp'
import {batchCommunityScenery, limitCommunityPointLights} from './s4RenderBudget'

type IkActorEntry = {
 groupName: string
 wrap: T.Group
 actor: RigActor
 leftGoal: T.Object3D
 rightGoal: T.Object3D
 animate?: (t: number, reduced: boolean, alert: boolean) => void
 idle: string
}

/**
 * Levels the expanded S4 community & night-market square (|x| <= 8.8, z in [-6.6, +7.8]) to y = 0
 * and blends packed red-laterite courtyard earth into the surrounding village terrain so all mats,
 * stalls, stage benches, diorama structures, and 3D character sandals sit flush with zero gaps.
 */
export function sculptS4CourtyardTerrain(
 floor: T.Mesh,
 fallbackHeight: (x: number, z: number) => number,
): (x: number, z: number) => number {
 const s4Height = (x: number, z: number) => {
  const dx = Math.max(0, Math.abs(x) - 8.6)
  const dz = z < -6.4 ? -6.4 - z : z > 7.6 ? z - 7.6 : 0
  const edge = Math.hypot(dx, dz)
  const blend = T.MathUtils.smoothstep(edge, 0, 2.2)
  return T.MathUtils.lerp(0, fallbackHeight(x, z), blend)
 }

 const geo = floor.geometry
 const pos = geo.attributes.position as T.BufferAttribute | undefined
 const splat = geo.attributes.splat as T.BufferAttribute | undefined
 if (pos) {
  for (let i = 0; i < pos.count; i++) {
   const x = pos.getX(i)
   const z = pos.getZ(i)
   pos.setY(i, s4Height(x, z))
   if (splat && Math.abs(x) <= 9.2 && z >= -6.8 && z <= 8.0) {
    const dx = Math.max(0, Math.abs(x) - 7.8)
    const dz = z < -5.8 ? -5.8 - z : z > 7.0 ? z - 7.0 : 0
    const courtWeight = 1 - T.MathUtils.smoothstep(Math.hypot(dx, dz), 0, 1.8)
    if (courtWeight > 0.02) {
     const w0 = T.MathUtils.lerp(splat.getX(i), 0.08, courtWeight)
     const w1 = T.MathUtils.lerp(splat.getY(i), 0.64, courtWeight)
     const w2 = T.MathUtils.lerp(splat.getZ(i), 0.28, courtWeight)
     const sum = w0 + w1 + w2 || 1
     splat.setXYZ(i, w0 / sum, w1 / sum, w2 / sum)
    }
   }
  }
  pos.needsUpdate = true
  if (splat) splat.needsUpdate = true
  geo.computeVertexNormals()
  geo.computeBoundingBox()
  geo.computeBoundingSphere()
 }
 return s4Height
}

/**
 * Full 360° historical & cultural enrichment for S4 ("Khu sinh hoạt cộng đồng và văn nghệ"):
 * 1. North-Center (`A23_CAMPAIGN`): Reference-informed Củ Chi museum-style Cedar Falls Sand-Table Pavilion
 *    with 3-layer glowing subterranean tunnel cutaway wall, curved sky mural, river/forest relief,
 *    glowing green hamlet LEDs, protective viewing rail, and briefing cadre + observers (Photos 3, 4, 5).
 * 2. North-East (`A09`): Pitched palm-thatch Recruitment Hall with split-bamboo battens, wooden wall-bracket
 *    hurricane lantern (Photo 6), hung olive uniform + vertical wood-stock carbine on woven partition,
 *    3-panel carved mahogany Fatherland Altar (fruit plate, 3 cups, pink lotus incense bowl, betel plate,
 *    chrysanthemum porcelain vase, red incense tube), bamboo slat cot, spindle-back bamboo settee,
 *    mother & sister farewell scene, and eager solidarity youth line (Photo 2).
 * 3. North-West (`A07`): Thatch-roofed Liberation Cultural Troupe Stage with bamboo backstage wall,
 *    dressing/prop nook (fixing bare white back in Photo 7), duet singers, guitarist, bamboo flutist,
 *    and packed sedge-mat & bamboo-bench community audience clapping in rhythm.
 * 4. South & Wings (`A11` + `Chợ Quê`): Lantern-lit bamboo promenade posts (Photo 6), sweet-soup ("chè")
 *    & grilled-rice-paper/green-tea thatch stalls, shoulder-pole produce & bamboo-craft hawkers,
 *    tunnel-supply logistics corner, folk storytelling corner, trail signposts, and moonlit fireflies.
 */
export function buildS4CommunityNightWorld({
 scene,
 root,
 kit,
 heightAt,
 a07Watch,
 a07Chorus,
 a09Farewell,
 a11Browse,
 a11Connect,
 a23,
}: {
 scene: T.Scene
 root: T.Group
 kit: Kit
 heightAt: (x: number, z: number) => number
 a07Watch: T.Group
 a07Chorus: T.Group
 a09Farewell: T.Group
 a11Browse: T.Group
 a11Connect: T.Group
 a23: T.Group
}) {
 // Hide stray S2 clearing props from baseVillage so nothing pokes through A09's back wall or A23's diorama!
 const baseVillage = scene.getObjectByName('S2_R2_VILLAGE_LOOKDEV_CANDIDATE')
 if (baseVillage) {
  for (const child of baseVillage.children) {
   const cx = child.position.x
   const cz = child.position.z
   if (
    Math.hypot(cx + 4.4, cz + 3.1) < 0.45 ||
    Math.hypot(cx + 1.7, cz + 2.2) < 0.45 ||
    Math.hypot(cx + 3.8, cz + 2.6) < 0.45 ||
    Math.hypot(cx + 5.2, cz + 2.4) < 0.45 ||
    Math.hypot(cx + 5.55, cz + 3.35) < 0.45 ||
    Math.hypot(cx - 1.4, cz + 1.9) < 0.45 ||
    Math.hypot(cx - 2.4, cz + 3.6) < 0.45 ||
    Math.hypot(cx + 1.2, cz - 1.6) < 0.45
   ) {
    child.visible = false
   }
  }
 }
 // Hide the legacy flat slab roof on the A09 hall (`y ≈ 2.38`, tilted 0.12 rad); a true pitched thatch roof replaces it.
 root.traverse(o => {
  if ((o as T.Mesh).isMesh && Math.abs(o.position.y - 2.38) < 0.05 && Math.abs(o.rotation.x - 0.12) < 0.03) {
   o.visible = false
  }
 })

 const addMesh = (
  geo: T.BufferGeometry,
  mat: T.Material,
  parent: T.Object3D,
  pos?: [number, number, number],
  rot?: [number, number, number],
 ) => {
  const m = new T.Mesh(kit.track(geo), mat)
  if (pos) m.position.set(...pos)
  if (rot) m.rotation.set(...rot)
  m.castShadow = true
  m.receiveShadow = true
  parent.add(m)
  return m
 }

 const woodMat = pbr(kit, 'rough_wood', {repeat: [1.6, 1], color: '#7e5939'})
 const darkWoodMat = pbr(kit, 'rough_wood', {repeat: [1, 1], color: '#452919'})
 const postBarkMat = pbr(kit, 'bark_brown_01', {repeat: [1, 2.2], color: '#5c3824'})
 const bambooWovenMat = pbr(kit, 'bamboo_wall', {repeat: [2.4, 1.5], color: '#d8be84'})
 const bambooRibMat = kit.track(new T.MeshStandardMaterial({color: '#b89a60', roughness: 0.7}))
 const greenBambooMat = kit.track(new T.MeshStandardMaterial({color: '#5b7334', roughness: 0.62}))
 const thatchMat = pbr(kit, 'thatch_roof_angled', {repeat: [2.6, 1.8], side: T.DoubleSide, color: '#8e7752'})
 const clayPlasterMat = pbr(kit, 'clay_plaster', {repeat: [2, 1], color: '#bfa178'})
 const sedgeMatTex = kit.track(
  canvasTexture(256, 256, (c, w, h) => {
   c.fillStyle = '#c8ae75'
   c.fillRect(0, 0, w, h)
   for (let y = 0; y < h; y += 4) {
    c.fillStyle = y % 8 === 0 ? 'rgba(155,126,68,0.28)' : 'rgba(235,216,168,0.22)'
    c.fillRect(0, y, w, 2)
   }
   c.fillStyle = '#9e2c22'
   c.fillRect(0, 0, w, 10)
   c.fillRect(0, h - 10, w, 10)
   c.fillRect(18, 24, w - 36, 6)
   c.fillRect(18, h - 30, w - 36, 6)
  }),
 )
 const sedgeMat = kit.track(new T.MeshStandardMaterial({map: sedgeMatTex, roughness: 0.88}))
 const ceramicGlazeMat = kit.track(new T.MeshStandardMaterial({color: '#5b371e', roughness: 0.34}))
 const porcelainWhiteMat = kit.track(new T.MeshStandardMaterial({color: '#eef3f7', roughness: 0.24}))
 const clothSackMat = kit.track(new T.MeshStandardMaterial({color: '#bfb08e', roughness: 0.9}))
 const steelRailMat = kit.track(new T.MeshStandardMaterial({color: '#343b3e', roughness: 0.42, metalness: 0.62}))

 const extraOilLamps: VietnameseOilLamp[] = []
 const ikActors: IkActorEntry[] = []
 const ambientSeats = new T.Group()
 ambientSeats.name = 'S4_AMBIENT_SEATING'
 root.add(ambientSeats)
 const lanternLights: {light: T.PointLight; base: number; phase: number}[] = []

 const registerIkActor = (
  groupName: string,
  parent: T.Object3D,
  pos: [number, number, number],
  rotY: number,
  actorOpts: Parameters<typeof createRigActor>[2],
  leftLocal: [number, number, number],
  rightLocal: [number, number, number],
  opts?: {baseY?: number; animate?: (t: number, reduced: boolean, alert: boolean) => void},
 ) => {
  const wrap = new T.Group()
  wrap.name = groupName
  wrap.position.set(pos[0], pos[1], pos[2])
  wrap.rotation.y = rotY
  parent.add(wrap)
  // Quiet listeners rest one or both arms instead of repeating a two-handed gesture.
  const quietListener = /S4_(DIORAMA_OBSERVER|FAREWELL_|SOLIDARITY_YOUTH|BACKSTAGE_TROUPE)/.test(groupName)
  if (quietListener) {
   leftLocal = [0.20, actorOpts.height * 0.52, -0.02]
   rightLocal = ikActors.length % 2 ? [-0.20, actorOpts.height * 0.52, -0.02] : [-0.14, actorOpts.height * 0.59, 0.18]
  }
  if (groupName === 'S4_WEST_FOLK') {leftLocal = [0.13, 0.72, 0.04];rightLocal = [-0.13, 0.72, 0.04]}
  const actor = createRigActor(wrap, kit, {...actorOpts, idle: quietListener ? 'Idle_Loop' : actorOpts.idle, sample: true})
  actor.g.userData.motionSampleHz = 12
  // Sitting_Idle is a chair pose: supply a real seat below each courtyard sitter.
  if (actorOpts.idle?.startsWith('Sitting') && !['S4_STAGE_BAND', 'S4_WEST_FOLK'].includes(groupName)) {
   const seat = new T.Group()
   ambientSeats.add(seat)
   wrap.updateWorldMatrix(true, false);ambientSeats.updateWorldMatrix(true, false)
   new T.Matrix4().copy(ambientSeats.matrixWorld).invert().multiply(wrap.matrixWorld).decompose(seat.position, seat.quaternion, seat.scale)
   addMesh(new T.BoxGeometry(0.40, 0.045, 0.40), bambooRibMat, seat, [0, 0.39, -0.20])
   for (const x of [-0.15, 0.15]) for (const z of [-0.35, -0.05]) addMesh(new T.CylinderGeometry(0.019, 0.023, 0.37, 6), darkWoodMat, seat, [x, 0.185, z])
  }
  if (opts?.baseY) actor.g.position.y = opts.baseY
  actor.contact.visible = false
  const leftGoal = new T.Object3D()
  leftGoal.name = 'S4_LEFT_HAND_GOAL'
  leftGoal.position.set(...leftLocal)
  wrap.add(leftGoal)
  const rightGoal = new T.Object3D()
  rightGoal.name = 'S4_RIGHT_HAND_GOAL'
  rightGoal.position.set(...rightLocal)
  wrap.add(rightGoal)
  ikActors.push({groupName, wrap, actor, leftGoal, rightGoal, animate: opts?.animate, idle: quietListener ? 'Idle_Loop' : actorOpts.idle ?? 'Idle_Loop'})
  return {wrap, actor, leftGoal, rightGoal}
 }

 /**
  * Reference-informed wooden post-shelf bracket and glowing hurricane lantern (Photo 6).
  */
 const mountShelfHurricaneLantern = (
  parent: T.Object3D,
  pos: [number, number, number],
  rotY = 0,
  opts?: {intensity?: number; distance?: number; scale?: number},
 ) => {
  const bracket = new T.Group()
  bracket.name = 'S4_POST_LANTERN_BRACKET'
  bracket.position.set(...pos)
  bracket.rotation.y = rotY
  parent.add(bracket)
  // Horizontal weathered wooden shelf + angled timber brace + post cleat
  addMesh(new T.BoxGeometry(0.24, 0.022, 0.28), darkWoodMat, bracket, [0, 0, 0.14])
  addMesh(new T.BoxGeometry(0.045, 0.24, 0.032), darkWoodMat, bracket, [0, -0.11, 0.018])
  addMesh(new T.BoxGeometry(0.036, 0.24, 0.032), darkWoodMat, bracket, [0, -0.1, 0.11], [-0.72, 0, 0])
  // Small porcelain insulator knob & matchbox/lighter detail on shelf (Photo 6!)
  addMesh(
   new T.CylinderGeometry(0.014, 0.014, 0.034, 10).rotateX(Math.PI / 2),
   kit.track(new T.MeshStandardMaterial({color: '#d8c3a2', roughness: 0.55})),
   bracket,
   [-0.06, 0.035, 0.025],
  )
  addMesh(
   new T.BoxGeometry(0.048, 0.012, 0.018),
   kit.track(new T.MeshStandardMaterial({color: '#e8dfc8', roughness: 0.5})),
   bracket,
   [-0.075, 0.017, 0.16],
   [0, 0.35, 0],
  )
  const lantern = createHurricaneLantern(bracket, kit, [0.015, 0.011, 0.145], {
   scale: opts?.scale ?? 0.95,
   lit: true,
   intensity: 0,
  })
  const warmLight = new T.PointLight('#ffa84c', opts?.intensity ?? 1.75, opts?.distance ?? 5.6, 1.65)
  warmLight.position.set(0.015, 0.15, 0.15)
  bracket.add(warmLight)
  lanternLights.push({light: warmLight, base: opts?.intensity ?? 1.75, phase: pos[0] * 1.7 + pos[2] * 2.1})
  return {bracket, lantern, warmLight}
 }

 const buildPitchedThatchRoof = (
  parent: T.Object3D,
  width: number,
  depth: number,
  eaveY: number,
  rise: number,
  centerOffset: [number, number] = [0, 0],
 ) => {
  const roofGroup = new T.Group()
  roofGroup.position.set(centerOffset[0], 0, centerOffset[1])
  parent.add(roofGroup)
  const overX = 0.28
  const overZ = 0.32
  const halfD = depth / 2 + overZ
  const slopeLen = Math.hypot(halfD, rise)
  const pitch = Math.atan2(rise, halfD)
  for (const sg of [-1, 1] as const) {
   addMesh(
    ensureUv1(new T.BoxGeometry(width + overX * 2, 0.11, slopeLen)),
    thatchMat,
    roofGroup,
    [0, eaveY + rise / 2, (sg * halfD) / 2],
    [sg * pitch, 0, 0],
   )
   // Under-roof bamboo purlins ("đòn tay tre dưới mái lá" — Photos 2 & 6!)
   for (const frac of [0.25, 0.55, 0.85]) {
    addMesh(
     new T.CylinderGeometry(0.022, 0.024, width + overX * 1.7, 8).rotateZ(Math.PI / 2),
     darkWoodMat,
     roofGroup,
     [0, eaveY + rise * (1 - frac) - 0.05, sg * halfD * frac],
    )
   }
  }
  addMesh(
   ensureUv1(new T.CylinderGeometry(0.11, 0.11, width + overX * 2.05, 10)).rotateZ(Math.PI / 2),
   thatchMat,
   roofGroup,
   [0, eaveY + rise + 0.03, 0],
  )
  const gableShape = new T.Shape([new T.Vector2(-depth / 2, 0), new T.Vector2(depth / 2, 0), new T.Vector2(0, rise)])
  const gableGeo = ensureUv1(new T.ShapeGeometry(gableShape))
  for (const sx of [-1, 1] as const) {
   addMesh(gableGeo, bambooWovenMat, roofGroup, [sx * (width / 2), eaveY, 0], [0, Math.PI / 2, 0])
  }
  return roofGroup
 }

 // =========================================================================
 // 1. NORTH-CENTER: NHÀ SA BÀN CHIẾN DỊCH CEDAR FALLS & MẶT CẮT 3 TẦNG ĐỊA ĐẠO
 //    (Matches Reference Photos 3, 4, 5 & eliminates empty north background in Photo 7!)
 // =========================================================================
 // The pavilion sits north of the walk grid (world z ≈ -3.3 .. -5.8), between the stage backstage (west)
 // and the A09 hall roof (east), so no post or roof intersects neighbouring structures.
 const PAVILION_Z = -1.34
 const dioramaPavilion = new T.Group()
 dioramaPavilion.name = 'S4_CEDAR_FALLS_DIORAMA_PAVILION'
 dioramaPavilion.position.set(0, heightAt(0, -4.6), PAVILION_Z)
 root.add(dioramaPavilion)

 // Hide the tiny legacy 1.35m table inside `a23` while preserving its invisible interaction proxy at [0, -2.2]!
 for (const child of a23.children) {
  if ((child as T.Mesh).material && ((child as T.Mesh).material as T.Material).visible !== false) {
   child.visible = false
  }
 }
 // A23 interpretive lectern at the interaction point: slanted map board "BẢN ĐỒ BỐI CẢNH CEDAR FALLS 01/1967".
 const lecternMapTex = kit.track(
  canvasTexture(384, 256, (c, w, h) => {
   c.fillStyle = '#e9dfc4'
   c.fillRect(0, 0, w, h)
   c.strokeStyle = '#6b4a2b'
   c.lineWidth = 8
   c.strokeRect(4, 4, w - 8, h - 8)
   c.fillStyle = '#5c2418'
   c.textAlign = 'center'
   c.font = 'bold 22px "Segoe UI", Arial, sans-serif'
   c.fillText('BỐI CẢNH CEDAR FALLS · 01/1967', w / 2, 36)
   c.strokeStyle = '#2584d6'
   c.lineWidth = 9
   c.beginPath()
   c.moveTo(w * 0.62, 60)
   c.bezierCurveTo(w * 0.7, 120, w * 0.74, 170, w * 0.92, 232)
   c.stroke()
   c.fillStyle = 'rgba(182,60,44,0.32)'
   c.beginPath()
   c.moveTo(w * 0.55, 70)
   c.lineTo(w * 0.86, 96)
   c.lineTo(w * 0.7, 170)
   c.closePath()
   c.fill()
   c.fillStyle = '#2f6e2a'
   for (const [x, y] of [
    [0.26, 0.55],
    [0.36, 0.72],
    [0.18, 0.78],
   ] as const) {
    c.beginPath()
    c.arc(w * x, h * y, 7, 0, Math.PI * 2)
    c.fill()
   }
   c.fillStyle = '#3a2a1c'
   c.font = '15px "Segoe UI", Arial, sans-serif'
   c.fillText('Tam giác sắt · Bến Súc', w * 0.74, 200)
   c.fillText('Củ Chi · Bến Dược – Bến Đình', w * 0.3, 140)
   c.font = 'italic 13px "Segoe UI", Arial, sans-serif'
   c.fillText('Lớp diễn giải hiện đại · sơ đồ minh họa', w / 2, h - 16)
  }),
 )
 addMesh(new T.CylinderGeometry(0.035, 0.05, 0.9, 10), darkWoodMat, a23, [0, 0.45, 0])
 addMesh(new T.CylinderGeometry(0.2, 0.24, 0.04, 16), darkWoodMat, a23, [0, 0.02, 0])
 addMesh(
  new T.BoxGeometry(0.62, 0.42, 0.03),
  kit.track(new T.MeshStandardMaterial({map: lecternMapTex, roughness: 0.7})),
  a23,
  [0, 0.96, 0.02],
  [-0.95, 0, 0],
 )

 // Pavilion timber posts (x = ±1.85, local z = -2.26 .. -4.46) + pitched museum thatch roof + finished back facade
 for (const [px, pz] of [
  [-1.85, -2.26],
  [1.85, -2.26],
  [-1.85, -3.36],
  [1.85, -3.36],
  [-1.85, -4.46],
  [0, -4.46],
  [1.85, -4.46],
 ] as const) {
  addMesh(new T.CylinderGeometry(0.062, 0.074, 2.76, 10), postBarkMat, dioramaPavilion, [px, 1.38, pz])
 }
 buildPitchedThatchRoof(dioramaPavilion, 3.7, 2.2, 2.72, 0.72, [0, -3.36])
 mountShelfHurricaneLantern(dioramaPavilion, [-1.85, 1.62, -2.22], 0.25, {intensity: 1.65, distance: 5.5})
 mountShelfHurricaneLantern(dioramaPavilion, [1.85, 1.62, -2.22], -0.25, {intensity: 1.65, distance: 5.5})

 // Front overhead wooden title banner: "NHÀ SA BÀN · ĐỊA ĐẠO CỦ CHI & BỐI CẢNH CEDAR FALLS 01/1967"
 const dioramaHeaderTex = kit.track(
  canvasTexture(1024, 112, (c, w, h) => {
   c.fillStyle = '#5c2418'
   c.fillRect(0, 0, w, h)
   c.strokeStyle = '#dfba73'
   c.lineWidth = 6
   c.strokeRect(5, 5, w - 10, h - 10)
   c.fillStyle = '#fff5dc'
   c.textAlign = 'center'
   c.font = 'bold 26px "Segoe UI", Arial, sans-serif'
   c.fillText('SA BÀN ĐỊA ĐẠO CỦ CHI & CHIẾN DỊCH CEDAR FALLS (01/1967)', w / 2, 48)
   c.fillStyle = '#f2cf7e'
   c.font = '20px "Segoe UI", Arial, sans-serif'
   c.fillText('Mặt cắt 3 tầng hầm ngầm · Vùng Tam giác sắt & Đất thép Củ Chi', w / 2, 84)
  }),
 )
 addMesh(
  new T.BoxGeometry(3.4, 0.36, 0.04),
  kit.track(new T.MeshStandardMaterial({map: dioramaHeaderTex, roughness: 0.62})),
  dioramaPavilion,
  [0, 2.54, -2.18],
 )

 // Finished exterior back & side walls (z = -4.46) with bamboo ribs & historical wall board so North view (Photo 7!) looks rich!
 addMesh(ensureUv1(new T.BoxGeometry(3.7, 2.68, 0.06)), bambooWovenMat, dioramaPavilion, [0, 1.34, -4.46])
 for (const side of [-1, 1] as const) {
  addMesh(ensureUv1(new T.BoxGeometry(0.055, 2.68, 1.15)), bambooWovenMat, dioramaPavilion, [side * 1.85, 1.34, -3.88])
 }
 for (const ry of [0.45, 1.15, 1.85, 2.48]) {
  addMesh(new T.BoxGeometry(3.74, 0.035, 0.03), darkWoodMat, dioramaPavilion, [0, ry, -4.5])
 }
 const northBoardTex = kit.track(
  canvasTexture(512, 192, (c, w, h) => {
   c.fillStyle = '#334629'
   c.fillRect(0, 0, w, h)
   c.strokeStyle = '#d8be7d'
   c.lineWidth = 6
   c.strokeRect(6, 6, w - 12, h - 12)
   c.fillStyle = '#f8e6a2'
   c.textAlign = 'center'
   c.font = 'bold 26px "Segoe UI", Arial, sans-serif'
   c.fillText('ĐẤT THÉP THÀNH ĐỒNG CỦ CHI', w / 2, 54)
   c.fillStyle = '#eef2e6'
   c.font = '19px "Segoe UI", Arial, sans-serif'
   c.fillText('Hệ thống địa đạo nhiều tầng nối liền xóm ấp,', w / 2, 102)
   c.fillText('bếp Hoàng Cầm, giếng nước và trạm chăm sóc ngầm', w / 2, 136)
  }),
 )
 addMesh(
  new T.BoxGeometry(2.15, 0.78, 0.035),
  kit.track(new T.MeshStandardMaterial({map: northBoardTex, roughness: 0.7})),
  dioramaPavilion,
  [0, 1.52, -4.51],
  [0, Math.PI, 0],
 )

 // Protective museum viewing railing in front of the sand table (Photos 3 & 5 foreground!)
 for (const rx of [-1.7, -0.85, 0, 0.85, 1.7]) {
  addMesh(new T.CylinderGeometry(0.018, 0.02, 0.84, 8), steelRailMat, dioramaPavilion, [rx, 0.42, -1.96])
 }
 for (const ry of [0.46, 0.82]) {
  addMesh(new T.CylinderGeometry(0.016, 0.016, 3.44, 8).rotateZ(Math.PI / 2), steelRailMat, dioramaPavilion, [
   0,
   ry,
   -1.96,
  ])
 }

 // Large Sand-Table Base Cabinet & Relief Terrain Surface (local z = -2.12 .. -3.56, width = 3.5m, height = 0.66m)
 addMesh(new T.BoxGeometry(3.5, 0.64, 1.44), darkWoodMat, dioramaPavilion, [0, 0.32, -2.84])
 addMesh(new T.BoxGeometry(3.56, 0.05, 1.5), woodMat, dioramaPavilion, [0, 0.66, -2.84])

 const sandReliefTex = kit.track(
  canvasTexture(1024, 512, (c, w, h) => {
   // Pale sandy-clay Củ Chi & Iron Triangle terrain (matching Photos 3, 4, 5!)
   const bg = c.createLinearGradient(0, 0, 0, h)
   bg.addColorStop(0, '#a89f86')
   bg.addColorStop(0.55, '#c4bca6')
   bg.addColorStop(1, '#afa68e')
   c.fillStyle = bg
   c.fillRect(0, 0, w, h)
   // Subtle terrain contour & crater mottling
   for (let i = 0; i < 420; i++) {
    const x = ((i * 173) % 997) * (w / 997)
    const y = ((i * 293) % 491) * (h / 491)
    const r = 4 + (i % 14)
    c.fillStyle = i % 3 === 0 ? 'rgba(116,108,86,0.28)' : 'rgba(228,223,206,0.25)'
    c.beginPath()
    c.arc(x, y, r, 0, Math.PI * 2)
    c.fill()
   }
   // Winding vivid-blue Saigon River & Thị Tính River channels (Photo 5 bottom-right!)
   c.strokeStyle = '#2584d6'
   c.lineWidth = 22
   c.lineCap = 'round'
   c.beginPath()
   c.moveTo(w * 0.56, h * 0.14)
   c.bezierCurveTo(w * 0.64, h * 0.42, w * 0.72, h * 0.68, w * 0.96, h * 0.9)
   c.stroke()
   c.strokeStyle = '#4ca7f0'
   c.lineWidth = 10
   c.stroke()
   // Tributary branch
   c.strokeStyle = '#2c8ad9'
   c.lineWidth = 12
   c.beginPath()
   c.moveTo(w * 0.74, h * 0.62)
   c.quadraticCurveTo(w * 0.84, h * 0.42, w * 0.94, h * 0.28)
   c.stroke()
   // Red-earth village roads & Iron Triangle network lines
   c.strokeStyle = 'rgba(132,96,62,0.55)'
   c.lineWidth = 5
   c.beginPath()
   c.moveTo(w * 0.08, h * 0.76)
   c.quadraticCurveTo(w * 0.42, h * 0.52, w * 0.82, h * 0.78)
   c.moveTo(w * 0.24, h * 0.22)
   c.lineTo(w * 0.52, h * 0.85)
   c.stroke()
  }),
 )
 const reliefGeo = new T.PlaneGeometry(3.42, 1.36, 40, 18)
 reliefGeo.rotateX(-Math.PI / 2)
 const rPos = reliefGeo.attributes.position
 for (let i = 0; i < rPos.count; i++) {
  const rx = rPos.getX(i)
  const rz = rPos.getZ(i)
  const riverDip = rx > 0.25 && Math.abs(rz - (rx - 0.3) * 0.55) < 0.18 ? -0.018 : 0
  const hill = Math.sin(rx * 3.1) * Math.cos(rz * 4.2) * 0.018 + (rz < -0.35 ? 0.025 : 0)
  rPos.setY(i, hill + riverDip)
 }
 reliefGeo.computeVertexNormals()
 addMesh(
  reliefGeo,
  kit.track(new T.MeshStandardMaterial({map: sandReliefTex, roughness: 0.82})),
  dioramaPavilion,
  [0, 0.7, -2.84],
 )

 // Miniature forest foliage tufts, glowing emerald-green hamlet LED clusters, radar target square & place-name labels!
 const miniFoliageMat = kit.track(new T.MeshStandardMaterial({color: '#3f6e2a', roughness: 0.82}))
 const greenLedMat = kit.track(
  new T.MeshStandardMaterial({color: '#2aff68', emissive: '#18e858', emissiveIntensity: 2.2, roughness: 0.3}),
 )
 const amberFireMat = kit.track(
  new T.MeshStandardMaterial({color: '#ffae2b', emissive: '#ff6a00', emissiveIntensity: 2.4, roughness: 0.3}),
 )
 for (let f = 0; f < 46; f++) {
  const fx = -1.65 + ((f * 73) % 330) * 0.01
  const fz = -3.42 + ((f * 41) % 118) * 0.01
  const tuft = addMesh(new T.DodecahedronGeometry(0.028 + (f % 3) * 0.01, 0), miniFoliageMat, dioramaPavilion, [
   fx,
   0.72,
   fz,
  ])
  tuft.scale.set(1.3, 0.65, 1.1)
 }
 for (const [lx, lz] of [
  [-1.38, -2.52],
  [-1.05, -3.18],
  [-0.52, -2.68],
  [0.18, -2.55],
  [0.86, -2.62],
  [1.28, -3.08],
 ] as const) {
  for (let d = 0; d < 4; d++) {
   addMesh(new T.SphereGeometry(0.013, 8, 6), greenLedMat, dioramaPavilion, [
    lx + (d - 1.5) * 0.032,
    0.722,
    lz + ((d % 2) - 0.5) * 0.028,
   ])
  }
 }
 // Iconic black-and-white radial marker square + warm focal glow & translucent smoke wisp (Photo 3 & 4 center!)
 const markerSquareTex = kit.track(
  canvasTexture(64, 64, (c, w, h) => {
   c.fillStyle = '#222629'
   c.fillRect(0, 0, w, h)
   c.strokeStyle = '#eef2f5'
   c.lineWidth = 2.5
   c.strokeRect(3, 3, w - 6, h - 6)
   for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4
    c.beginPath()
    c.moveTo(w / 2, h / 2)
    c.lineTo(w / 2 + Math.cos(a) * w * 0.48, h / 2 + Math.sin(a) * h * 0.48)
    c.stroke()
   }
  }),
 )
 addMesh(
  new T.BoxGeometry(0.11, 0.11, 0.012),
  kit.track(new T.MeshStandardMaterial({map: markerSquareTex, roughness: 0.5})),
  dioramaPavilion,
  [0.06, 0.78, -3.14],
 )
 addMesh(new T.SphereGeometry(0.042, 10, 8), amberFireMat, dioramaPavilion, [-0.28, 0.72, -3.02]).scale.set(1.6, 0.55, 1.2)
 const smokeMat = kit.track(
  new T.MeshStandardMaterial({color: '#dfe5ec', transparent: true, opacity: 0.34, roughness: 0.95, depthWrite: false}),
 )
 const dioramaSmokePlumes: T.Mesh[] = []
 for (const [sx, sy, sz, sr] of [
  [-0.28, 0.84, -3.02, 0.085],
  [-0.24, 0.98, -3.05, 0.115],
  [-0.78, 0.88, -3.18, 0.095],
 ] as const) {
  const sp = new T.Mesh(kit.track(new T.SphereGeometry(sr, 10, 8)), smokeMat)
  sp.position.set(sx, sy, sz)
  sp.scale.set(1.15, 1.55, 0.85)
  dioramaPavilion.add(sp)
  dioramaSmokePlumes.push(sp)
 }

 // Place-name plaques on the relief map (BẾN ĐÌNH, BẾN DƯỢC, PHÚ HÒA ĐÔNG, NHUẬN ĐỨC, BẾN SÚC — Photos 3 & 4!)
 for (const [label, lx, lz] of [
  ['BẾN ĐÌNH', -0.45, -2.58],
  ['NHUẬN ĐỨC', -0.82, -2.38],
  ['BẾN DƯỢC', -0.95, -3.05],
  ['PHÚ HÒA ĐÔNG', 0.24, -2.46],
  ['BẾN SÚC', 0.98, -2.88],
 ] as const) {
  const tagTex = kit.track(
   canvasTexture(160, 40, (c, w, h) => {
    c.fillStyle = '#1f2326'
    c.fillRect(0, 0, w, h)
    c.strokeStyle = '#cbd4dc'
    c.lineWidth = 2
    c.strokeRect(2, 2, w - 4, h - 4)
    c.fillStyle = '#f5f8fa'
    c.textAlign = 'center'
    c.font = 'bold 19px "Segoe UI", Arial, sans-serif'
    c.fillText(label, w / 2, 27)
   }),
  )
  addMesh(
   new T.PlaneGeometry(0.24, 0.06),
   kit.track(new T.MeshStandardMaterial({map: tagTex, roughness: 0.55})),
   dioramaPavilion,
   [lx, 0.735, lz],
   [-0.95, 0, 0],
  )
 }

 // 2 Miniature Museum Scale-Model Helicopters suspended under the diorama ceiling (Photo 5 top-left!)
 for (const [hx, hy, hz, hrot] of [
  [-0.95, 2.22, -2.72, 0.42],
  [0.78, 2.28, -2.85, -0.36],
 ] as const) {
  const heli = new T.Group()
  heli.position.set(hx, hy, hz)
  heli.rotation.set(0.12, hrot, -0.08)
  dioramaPavilion.add(heli)
  const oliveMetal = kit.track(new T.MeshStandardMaterial({color: '#343d30', roughness: 0.48, metalness: 0.35}))
  addMesh(new T.SphereGeometry(0.065, 10, 8), oliveMetal, heli, [0, 0, 0]).scale.set(0.85, 0.78, 1.65)
  addMesh(new T.BoxGeometry(0.022, 0.024, 0.16), oliveMetal, heli, [0, 0.01, -0.14])
  addMesh(new T.BoxGeometry(0.28, 0.004, 0.018), steelRailMat, heli, [0, 0.062, 0])
  addMesh(new T.BoxGeometry(0.018, 0.004, 0.28), steelRailMat, heli, [0, 0.062, 0])
 }

 // ---- 3-LAYER GLOWING SUBTERRANEAN TUNNEL CUTAWAY WALL + SKY MURAL BACKDROP (Exact Photos 3, 4, 5!) ----
 // Recessed warm-golden glowing plane at z = -3.72, fronted by dark-ochre Củ Chi clay wall strips & tunnel silhouettes!
 const tunnelGlowTex = kit.track(
  canvasTexture(1024, 280, (c, w, h) => {
   const g = c.createLinearGradient(0, 0, 0, h)
   g.addColorStop(0, '#fff2b2')
   g.addColorStop(0.5, '#ffe284')
   g.addColorStop(1, '#f4c356')
   c.fillStyle = g
   c.fillRect(0, 0, w, h)
  }),
 )
 addMesh(
  new T.PlaneGeometry(3.46, 0.88),
  kit.track(
   new T.MeshStandardMaterial({
    map: tunnelGlowTex,
    emissive: '#ffd86b',
    emissiveIntensity: 1.25,
    roughness: 0.4,
   }),
  ),
  dioramaPavilion,
  [0, 1.14, -3.76],
 )

 // Painted Cutaway Clay Earth Mask with Carved Chambers, 3 Tunnel Levels & Miniature Guerrilla Silhouettes!
 const cutawayMaskTex = kit.track(
  canvasTexture(1536, 384, (c, w, h) => {
   // Solid ochre-brown Củ Chi clay wall
   const earthGrad = c.createLinearGradient(0, 0, 0, h)
   earthGrad.addColorStop(0, '#7c6938')
   earthGrad.addColorStop(0.55, '#6e5b2e')
   earthGrad.addColorStop(1, '#5d4b24')
   c.fillStyle = earthGrad
   c.fillRect(0, 0, w, h)
   for (let i = 0; i < 600; i++) {
    c.fillStyle = i % 2 === 0 ? 'rgba(92,74,34,0.25)' : 'rgba(154,132,76,0.2)'
    c.fillRect(((i * 197) % w), ((i * 131) % h), 8, 5)
   }

   // Punch out transparent windows for the glowing 3-layer chambers & tunnels!
   c.globalCompositeOperation = 'destination-out'
   c.fillStyle = '#000'
   // 1) Leftmost A-Frame Bunker ("Hầm chữ A") + U-bend tunnel
   c.beginPath()
   c.moveTo(95, 165)
   c.lineTo(145, 58)
   c.lineTo(195, 165)
   c.closePath()
   c.fill()
   c.fillRect(132, 160, 26, 95)
   c.fillRect(132, 232, 160, 34)
   c.fillRect(272, 178, 28, 86)

   // 2) Upper-left Hammock Chamber ("Hầm mắc võng") + Shaft
   c.fillRect(365, 56, 130, 68)
   c.fillRect(382, 124, 24, 62)
   c.fillRect(382, 164, 155, 30)
   c.fillRect(510, 148, 72, 68)
   c.fillRect(536, 216, 22, 118)

   // 3) Center Command & Meeting Room ("Hầm họp L2-B")
   c.fillRect(665, 54, 168, 76)
   c.fillRect(650, 218, 245, 34)

   // 4) Right 3-Tier Interconnected Tunnel Network + Kitchen/Medical Chamber (Photos 3, 4, 5 right half!)
   c.fillRect(1085, 56, 175, 72)
   // Tier 1 tunnel
   c.fillRect(870, 164, 380, 32)
   // Tier 2 tunnel
   c.fillRect(885, 242, 465, 32)
   // Tier 3 deep tunnel
   c.fillRect(920, 316, 495, 30)
   // Vertical trapdoor shafts connecting Tier 1 -> Tier 2 -> Tier 3
   c.fillRect(872, 164, 26, 90)
   c.fillRect(1135, 194, 24, 56)
   c.fillRect(1330, 242, 26, 104)

   // Draw crisp dark silhouettes of guerrillas, hammocks, meeting table & timbers over the glowing chambers!
   c.globalCompositeOperation = 'source-over'
   c.fillStyle = '#241f14'
   // A-frame rafters
   c.lineWidth = 8
   c.strokeStyle = '#382c18'
   c.beginPath()
   c.moveTo(100, 162)
   c.lineTo(145, 64)
   c.lineTo(190, 162)
   c.stroke()
   // Hammock curve in Chamber 2
   c.lineWidth = 5
   c.beginPath()
   c.moveTo(372, 76)
   c.quadraticCurveTo(430, 112, 488, 78)
   c.stroke()
   // Meeting table & seated cadres in Center Chamber
   c.fillRect(706, 106, 86, 8)
   c.fillRect(716, 114, 6, 16)
   c.fillRect(780, 114, 6, 16)
   for (const mx of [692, 728, 762, 798]) {
    c.beginPath()
    c.arc(mx, 88, 7, 0, Math.PI * 2)
    c.fill()
    c.fillRect(mx - 6, 96, 12, 32)
   }
   // Kitchen/Medical silhouettes in Right Chamber
   for (const kx of [1115, 1158, 1205, 1236]) {
    c.beginPath()
    c.arc(kx, 86, 7, 0, Math.PI * 2)
    c.fill()
    c.fillRect(kx - 7, 94, 14, 34)
   }
   // Crawling/crouching guerrilla silhouettes in Tier 1, Tier 2, Tier 3 tunnels!
   for (const [gx, gy] of [
    [212, 250],
    [546, 198],
    [715, 236],
    [795, 236],
    [945, 180],
    [1035, 180],
    [1185, 180],
    [1010, 258],
    [1220, 258],
    [1065, 332],
    [1290, 332],
   ] as const) {
    c.beginPath()
    c.arc(gx + 8, gy - 8, 5, 0, Math.PI * 2)
    c.fill()
    c.fillRect(gx - 8, gy - 4, 16, 9)
    c.fillRect(gx - 12, gy + 3, 9, 6)
   }
  }),
 )
 addMesh(
  new T.PlaneGeometry(3.48, 0.9),
  kit.track(
   new T.MeshStandardMaterial({
    map: cutawayMaskTex,
    transparent: true,
    alphaTest: 0.35,
    roughness: 0.86,
   }),
  ),
  dioramaPavilion,
  [0, 1.14, -3.58],
 )

 // Panoramic Battlefield Horizon & Blue Cumulus Sky Mural above the 3-layer cutaway wall (Photos 4 & 5!)
 const skyMuralTex = kit.track(
  canvasTexture(1024, 320, (c, w, h) => {
   const sky = c.createLinearGradient(0, 0, 0, h * 0.76)
   sky.addColorStop(0, '#2a6cb2')
   sky.addColorStop(0.55, '#5da0dc')
   sky.addColorStop(1, '#bad9f2')
   c.fillStyle = sky
   c.fillRect(0, 0, w, h * 0.78)
   // Painted white & soft-blue cumulus clouds
   for (let i = 0; i < 28; i++) {
    const cx = ((i * 193) % 980) + 20
    const cy = 28 + ((i * 67) % 155)
    c.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,0.58)' : 'rgba(225,240,255,0.42)'
    c.beginPath()
    c.ellipse(cx, cy, 55 + (i % 4) * 18, 22 + (i % 3) * 8, 0, 0, Math.PI * 2)
    c.fill()
   }
   // Horizon landscape & distant smoke wisps at bottom 22% (matching Photos 3, 4, 5!)
   c.fillStyle = '#7c8462'
   c.fillRect(0, h * 0.77, w, h * 0.23)
   for (let k = 0; k < 18; k++) {
    const sx = k * 58 + 18
    c.strokeStyle = k % 4 === 0 ? 'rgba(226,118,92,0.5)' : 'rgba(182,196,210,0.55)'
    c.lineWidth = 10
    c.beginPath()
    c.moveTo(sx, h * 0.96)
    c.quadraticCurveTo(sx - 14, h * 0.82, sx - 28, h * 0.68)
    c.stroke()
   }
  }),
 )
 addMesh(
  new T.PlaneGeometry(3.48, 1.02),
  kit.track(
   new T.MeshStandardMaterial({
    map: skyMuralTex,
    emissive: '#385d8a',
    emissiveIntensity: 0.28,
    roughness: 0.72,
   }),
  ),
  dioramaPavilion,
  [0, 2.09, -3.59],
 )
 const dioramaGlowLight = new T.PointLight('#ffe08c', 2.4, 5.8, 1.5)
 dioramaGlowLight.position.set(0, 1.35, -3.15)
 dioramaGlowLight.userData.communityLightPriority = 10
 dioramaPavilion.add(dioramaGlowLight)

 // Briefing Cadre holding a wooden pointer toward the sand table + 2 Observers standing in front of the viewing rail.
 // Positions are pavilion-local (world z = local z - 1.34); every figure turns toward the relief centre (world z ≈ -4.18).
 const brieferEntry = registerIkActor(
  'S4_DIORAMA_BRIEFER',
  dioramaPavilion,
  [-1.5, 0, -1.66],
  2.24,
  {
   body: 'male',
   height: 1.63,
   skin: '#bf906c',
   hair: 'Hair_SimpleParted',
   brows: true,
   hairColor: '#16120e',
   clothing: {top: '#4a5e34', bottom: '#384727', style: 'soldier', hat: 'taibeo', scarf: true, belt: true},
   idle: 'Idle_Talking_Loop',
  },
  [0.16, 1.02, 0.18],
  [-0.14, 1.12, 0.24],
  {
   animate: (t, reduced, alert) => {
    brieferEntry.rightGoal.position.y = alert || reduced ? 1.12 : 1.11 + Math.sin(t * 2.4) * 0.035
   },
  },
 )
 // Wooden map pointer stick extending forward and down from the briefer's right hand toward the relief.
 addMesh(
  new T.CylinderGeometry(0.006, 0.009, 0.62, 6),
  bambooRibMat,
  brieferEntry.wrap,
  [-0.14, 0.98, 0.52],
  [2.04, 0, 0],
 )

 registerIkActor(
  'S4_DIORAMA_OBSERVER',
  dioramaPavilion,
  [1.35, 0, -1.66],
  -2.31,
  {
   body: 'female',
   height: 1.55,
   skin: '#c49470',
   hair: 'Hair_Buns',
   hairColor: '#16120e',
   clothing: {top: '#32482c', bottom: '#1b1a18', hat: 'taibeo', scarf: true},
   idle: 'Idle_Loop',
  },
  [0.15, 0.98, 0.18],
  [-0.14, 1.16, 0.22],
 )
 registerIkActor(
  'S4_DIORAMA_OBSERVER',
  dioramaPavilion,
  [0.8, 0, -1.46],
  -2.58,
  {
   body: 'male',
   height: 1.61,
   skin: '#bd8d69',
   hair: 'Hair_SimpleParted',
   hairColor: '#171310',
   clothing: {top: '#3c2d23', bottom: '#1d1c1a', scarf: true},
   idle: 'Idle_Talking_Loop',
  },
  [0.16, 0.98, 0.16],
  [-0.16, 1.04, 0.2],
 )

 // =========================================================================
 // 2. NORTH-EAST: GIAN NHÀ ĐIỂM ĐĂNG KÝ TÒNG QUÂN & BÀN THỜ TỔ QUỐC (A09)
 //    (Exact Photo 2 & Photo 6 details + pitched thatch roof fixing Photo 7!)
 // =========================================================================
 const a09DetailGroup = new T.Group()
 a09DetailGroup.name = 'S4_A09_RECRUITMENT_DETAILS'
 a09DetailGroup.position.set(3.05, heightAt(3.05, -1.65), -1.65)
 root.add(a09DetailGroup)

 // Hide the old flat grey slab roof on A09 hall (`y ≈ 2.38`) and replace with a true pitched palm-thatch roof + purlins!
 root.traverse(o => {
  if ((o as T.Mesh).isMesh && Math.abs(o.position.y - 2.38) < 0.05 && Math.abs(o.rotation.x - 0.12) < 0.03) {
   o.visible = false
  }
 })
 buildPitchedThatchRoof(a09DetailGroup, 3.16, 2.86, 2.26, 0.68, [0.05, 0])

 // Exterior & interior split-bamboo trim battens ("nẹp tre ngang dọc") on A09 walls + north window shutter (fixes Photo 7!)
 for (const wy of [0.35, 1.12, 1.88, 2.22]) {
  addMesh(new T.BoxGeometry(3.0, 0.032, 0.085), bambooRibMat, a09DetailGroup, [0.05, wy, -1.32])
  addMesh(new T.BoxGeometry(0.085, 0.032, 2.78), bambooRibMat, a09DetailGroup, [1.48, wy, 0.02])
 }
 // Left plastered-clay partial wall with barred bamboo window + bamboo slat bed ("chõng tre" — Photo 2 far left!)
 addMesh(ensureUv1(new T.BoxGeometry(0.07, 2.22, 1.45)), clayPlasterMat, a09DetailGroup, [-1.42, 1.11, -0.62])
 for (let bar = -2; bar <= 2; bar++) {
  addMesh(new T.CylinderGeometry(0.008, 0.008, 0.42, 6), bambooRibMat, a09DetailGroup, [
   -1.42,
   1.56,
   -0.55 + bar * 0.075,
  ])
 }
 const bambooCot = new T.Group()
 bambooCot.position.set(-1.08, 0, -0.72)
 a09DetailGroup.add(bambooCot)
 addMesh(new T.BoxGeometry(0.58, 0.04, 1.12), bambooRibMat, bambooCot, [0, 0.36, 0])
 for (const [cx, cz] of [
  [-0.24, -0.48],
  [0.24, -0.48],
  [-0.24, 0.48],
  [0.24, 0.48],
 ] as const) {
  addMesh(new T.CylinderGeometry(0.024, 0.024, 0.36, 8), bambooRibMat, bambooCot, [cx, 0.18, cz])
 }

 // Vertical wood-stock rifle/carbine hung right beside the olive soldier shirt behind the recruiter (Photo 2!)
 const hungRifle = new T.Group()
 hungRifle.position.set(-0.16, 1.38, -1.25)
 hungRifle.rotation.z = -0.04
 a09DetailGroup.add(hungRifle)
 addMesh(
  new T.BoxGeometry(0.048, 0.36, 0.028),
  kit.track(new T.MeshStandardMaterial({color: '#5a3219', roughness: 0.58})),
  hungRifle,
  [0, -0.22, 0],
 )
 addMesh(new T.BoxGeometry(0.032, 0.34, 0.024), darkWoodMat, hungRifle, [0, 0.08, 0])
 addMesh(new T.CylinderGeometry(0.008, 0.01, 0.52, 8), steelRailMat, hungRifle, [0, 0.32, 0.006])
 addMesh(
  new T.BoxGeometry(0.016, 0.56, 0.006),
  kit.track(new T.MeshStandardMaterial({color: '#4c5436', roughness: 0.9})),
  hungRifle,
  [0.026, 0.04, 0],
 )

 // 3-Panel Carved Mahogany Altar Trim, Pink Lotus Incense Bowl, Green Betel Plate & Stretcher Bars (Photo 2 right!)
 const carvedAltarMat = kit.track(new T.MeshStandardMaterial({color: '#5e2317', roughness: 0.46}))
 const grainPanelMat = kit.track(new T.MeshStandardMaterial({color: '#7c3624', roughness: 0.42}))
 for (const px of [-0.31, 0, 0.31]) {
  addMesh(new T.BoxGeometry(0.25, 0.16, 0.022), grainPanelMat, a09DetailGroup, [0.68 + px, 0.91, -0.785])
 }
 for (const sx of [-0.44, 0.44]) {
  addMesh(new T.BoxGeometry(0.12, 0.22, 0.03), carvedAltarMat, a09DetailGroup, [0.68 + sx, 0.72, -0.8])
  addMesh(new T.BoxGeometry(0.04, 0.04, 0.42), carvedAltarMat, a09DetailGroup, [0.68 + sx, 0.22, -1.02])
 }
 addMesh(new T.BoxGeometry(0.92, 0.04, 0.04), carvedAltarMat, a09DetailGroup, [0.68, 0.22, -1.2])
 // Pink lotus incense bowl + glowing incense sticks + green plate of betel & areca ("đĩa trầu cau xanh" — Photo 2!)
 addMesh(
  new T.CylinderGeometry(0.038, 0.028, 0.048, 14),
  kit.track(new T.MeshStandardMaterial({color: '#e89ab0', roughness: 0.38})),
  a09DetailGroup,
  [0.68, 1.086, -1.0],
 )
 for (const ix of [-0.01, 0, 0.01]) {
  addMesh(
   new T.CylinderGeometry(0.0025, 0.0025, 0.11, 5),
   kit.track(new T.MeshStandardMaterial({color: '#c92a22', emissive: '#ff6a22', emissiveIntensity: 0.45})),
   a09DetailGroup,
   [0.68 + ix, 1.15, -1.0],
  )
 }
 addMesh(
  new T.CylinderGeometry(0.085, 0.06, 0.018, 14),
  kit.track(new T.MeshStandardMaterial({color: '#3c9838', roughness: 0.42})),
  a09DetailGroup,
  [0.83, 1.072, -0.96],
 )
 for (let b = 0; b < 4; b++) {
  addMesh(
   new T.SphereGeometry(0.022, 8, 6),
   kit.track(new T.MeshStandardMaterial({color: '#4e7d2c', roughness: 0.72})),
   a09DetailGroup,
   [0.83 + Math.cos(b * 1.5) * 0.028, 1.092, -0.96 + Math.sin(b * 1.5) * 0.025],
  )
 }

 // Hanging White-Shade Petromax Pressure Lantern + Front-Post Shelf Hurricane Lantern (Exact Photo 6!)
 const petromax = new T.Group()
 petromax.position.set(0.05, 2.04, -0.15)
 a09DetailGroup.add(petromax)
 addMesh(new T.CylinderGeometry(0.005, 0.005, 0.28, 6), bambooRibMat, petromax, [0, 0.18, 0])
 addMesh(
  new T.ConeGeometry(0.19, 0.055, 22, 1, true),
  kit.track(new T.MeshStandardMaterial({color: '#f5f6f8', roughness: 0.25, side: T.DoubleSide})),
  petromax,
  [0, 0.03, 0],
 )
 addMesh(
  new T.CylinderGeometry(0.058, 0.068, 0.08, 18),
  kit.track(new T.MeshStandardMaterial({color: '#b8c0c6', roughness: 0.28, metalness: 0.72})),
  petromax,
  [0, -0.14, 0],
 )
 const mantle = new T.Mesh(
  kit.track(new T.SphereGeometry(0.042, 12, 10)),
  kit.track(new T.MeshBasicMaterial({color: '#fff8de'})),
 )
 mantle.position.set(0, -0.035, 0)
 petromax.add(mantle)
 const petromaxLight = new T.PointLight('#fff1cf', 2.35, 6.2, 1.5)
 petromaxLight.position.set(0, -0.06, 0)
 petromaxLight.userData.communityLightPriority = 10
 petromax.add(petromaxLight)

 // Post-mounted wooden shelf + glowing hurricane lantern on the front-right & back-right posts of A09 (Photo 6!)
 mountShelfHurricaneLantern(a09DetailGroup, [1.46, 1.48, 1.38], 0, {intensity: 1.85, distance: 5.4, scale: 1.02})
 mountShelfHurricaneLantern(a09DetailGroup, [-1.4, 1.48, -1.35], Math.PI, {intensity: 1.4, distance: 4.8, scale: 0.92})

 // Spindle-back railings & wire teapot bail on `a09Farewell` bamboo settee & tea table (Photo 2 foreground!)
 for (let sp = -5; sp <= 5; sp++) {
  addMesh(new T.CylinderGeometry(0.009, 0.009, 0.34, 6), bambooRibMat, a09Farewell, [-0.82, 0.56, -0.15 + sp * 0.095])
 }
 for (const az of [-0.68, 0.38]) {
  addMesh(new T.CylinderGeometry(0.016, 0.016, 0.44, 7).rotateZ(Math.PI / 2), bambooRibMat, a09Farewell, [
   -0.62,
   0.56,
   az,
  ])
 }
 addMesh(new T.TorusGeometry(0.056, 0.004, 6, 16, Math.PI), steelRailMat, a09Farewell, [-0.18, 0.68, 0.06])
 for (const [cx, cz] of [
  [-0.04, 0.12],
  [0.05, 0.15],
 ] as const) {
  addMesh(new T.CylinderGeometry(0.02, 0.015, 0.032, 12), porcelainWhiteMat, a09Farewell, [cx, 0.558, cz])
 }

 // Mother & Sister by A09_FAREWELL ([4.18, -0.45] & [4.26, 0.22] — clear of [3.5, -0.5] & approach [3.0, -0.5]!)
 registerIkActor(
  'S4_FAREWELL_MOTHER',
  root,
  [4.18, heightAt(4.18, -0.45), -0.45],
  -1.65,
  {
   body: 'female',
   height: 1.52,
   skin: '#ba8b68',
   hair: 'Hair_Buns',
   hairColor: '#3a3532',
   clothing: {top: '#4a3326', bottom: '#191817', scarf: true},
   idle: 'Idle_Talking_Loop',
  },
  [0.14, 0.94, 0.2],
  [-0.14, 0.96, 0.22],
 )
 registerIkActor(
  'S4_FAREWELL_SISTER',
  root,
  [4.28, heightAt(4.28, 0.22), 0.22],
  -2.15,
  {
   body: 'female',
   height: 1.55,
   skin: '#c59672',
   hair: 'Hair_Buns',
   hairColor: '#16120e',
   clothing: {top: '#2e4c68', bottom: '#191817', scarf: true},
   idle: 'Idle_Loop',
  },
  [0.15, 0.96, 0.18],
  [-0.15, 1.02, 0.2],
 )

 // 3 Solidarity Youths queued excitedly on the east side of A09!
 for (const [yx, yz, yrot, topCol, body, headScarf] of [
  [5.20, -1.35, -1.42, '#54352a', 'female', true],
  [5.35, -1.98, -1.22, '#289844', 'male', false],
  [5.40, -0.65, -1.75, '#3b5878', 'male', true],
 ] as const) {
  registerIkActor(
   'S4_SOLIDARITY_YOUTH',
   root,
   [yx, heightAt(yx, yz), yz],
   yrot,
   {
    body,
    height: body === 'female' ? 1.54 : 1.63,
    skin: '#c2926e',
    hair: body === 'female' ? 'Hair_Buns' : 'Hair_SimpleParted',
    hairColor: '#16120e',
    clothing: {top: topCol, bottom: '#181716', headScarf, scarf: true},
    idle: 'Idle_Talking_Loop',
   },
   [0.18, body === 'female' ? 0.96 : 1.02, 0.16],
   [-0.16, body === 'female' ? 1.42 : 1.48, 0.2],
  )
 }

 // =========================================================================
 // 3. NORTH-WEST & WEST: SÂN KHẤU ĐOÀN VĂN CÔNG, HẬU TRƯỜNG & KHÁN GIẢ ĐÔNG VUI (A07)
 //    (Fixes bare white stage back in Photo 7 + packs audience mats in Photo 1!)
 // =========================================================================
 const stageGroup = new T.Group()
 stageGroup.name = 'S4_CULTURAL_STAGE_COMPLEX'
 a07Watch.add(stageGroup)

 // Stage platform, pleated olive curtains, white backdrop + NLF flag + red-gold proscenium header + pitched thatch roof!
 addMesh(
  new T.BoxGeometry(2.54, 0.18, 1.48),
  kit.track(new T.MeshStandardMaterial({color: '#2d312e', roughness: 0.86})),
  stageGroup,
  [0, 0.09, -0.14],
 )
 const curtainGreenMat = kit.track(new T.MeshStandardMaterial({color: '#5b7d38', roughness: 0.68, side: T.DoubleSide}))
 const valanceGreenMat = kit.track(new T.MeshStandardMaterial({color: '#739848', roughness: 0.64, side: T.DoubleSide}))
 for (const sx of [-1.22, 1.22]) {
  addMesh(new T.CylinderGeometry(0.042, 0.048, 2.48, 8), bambooRibMat, stageGroup, [sx, 1.24, -0.82])
  addMesh(new T.CylinderGeometry(0.038, 0.044, 2.48, 8), bambooRibMat, stageGroup, [sx, 1.24, 0.48])
  for (let pleat = 0; pleat < 4; pleat++) {
   const px = sx - Math.sign(sx) * (0.06 + pleat * 0.065)
   addMesh(new T.CylinderGeometry(0.036, 0.042, 2.32, 8), curtainGreenMat, stageGroup, [px, 1.18, 0.46])
  }
 }
 for (let v = -9; v <= 9; v++) {
  addMesh(new T.CylinderGeometry(0.058, 0.064, 0.4, 8), valanceGreenMat, stageGroup, [v * 0.12, 2.24, 0.48])
 }
 // Front white proscenium screen + NLF Flag + Stage Header Banner
 addMesh(
  new T.PlaneGeometry(2.42, 2.18),
  kit.track(new T.MeshStandardMaterial({color: '#ecebe4', roughness: 0.82})),
  stageGroup,
  [0, 1.26, -0.79],
 )
 // WOVEN BAMBOO BACKING WALL + PITCHED THATCH ROOF over the stage (eliminates bare white back in Photo 7!)
 addMesh(ensureUv1(new T.BoxGeometry(2.48, 2.28, 0.05)), bambooWovenMat, stageGroup, [0, 1.26, -0.84])
 for (const by of [0.42, 1.22, 1.98]) {
  addMesh(new T.BoxGeometry(2.54, 0.035, 0.075), darkWoodMat, stageGroup, [0, by, -0.85])
 }
 buildPitchedThatchRoof(stageGroup, 2.66, 1.62, 2.44, 0.56, [0, -0.16])

 const stageBannerTex = kit.track(
  canvasTexture(1024, 128, (c, w, h) => {
   c.fillStyle = '#b4231b'
   c.fillRect(0, 0, w, h)
   c.strokeStyle = '#f5d164'
   c.lineWidth = 4
   c.strokeRect(4, 4, w - 8, h - 8)
   c.fillStyle = '#fff5cf'
   c.textAlign = 'center'
   c.font = 'bold 28px "Segoe UI", Arial, sans-serif'
   c.fillText('ĐOÀN VĂN CÔNG GIẢI PHÓNG · TIẾNG HÁT ĐẤT THÉP', w / 2, 78)
  }),
 )
 addMesh(
  new T.BoxGeometry(2.26, 0.28, 0.03),
  kit.track(new T.MeshStandardMaterial({map: stageBannerTex, roughness: 0.6})),
  stageGroup,
  [0, 2.42, 0.61],
 )

 const stageFlagTex = kit.track(
  canvasTexture(256, 170, (c, w, h) => {
   c.fillStyle = '#cc2222'
   c.fillRect(0, 0, w, h / 2)
   c.fillStyle = '#2d8bd4'
   c.fillRect(0, h / 2, w, h / 2)
   c.fillStyle = '#f8d32d'
   c.beginPath()
   for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5
    const r = i % 2 === 0 ? 42 : 16
    const x = w / 2 + Math.cos(a) * r
    const y = h / 2 + Math.sin(a) * r
    if (i === 0) c.moveTo(x, y)
    else c.lineTo(x, y)
   }
   c.closePath()
   c.fill()
  }),
 )
 addMesh(
  new T.PlaneGeometry(0.68, 0.45),
  kit.track(new T.MeshStandardMaterial({map: stageFlagTex, roughness: 0.76})),
  stageGroup,
  [0.54, 1.64, -0.76],
 )
 const stageFoliageMat = kit.track(new T.MeshStandardMaterial({color: '#4e7731', roughness: 0.8}))
 for (const fx of [-0.78, -0.26, 0.26, 0.78]) {
  addMesh(new T.SphereGeometry(0.11, 8, 6), stageFoliageMat, stageGroup, [fx, 0.22, 0.56]).scale.set(1.3, 0.7, 0.9)
 }
 // Vintage chrome stand microphone at stage center!
 addMesh(new T.CylinderGeometry(0.11, 0.13, 0.025, 14), steelRailMat, stageGroup, [0.06, 0.19, 0.18])
 addMesh(new T.CylinderGeometry(0.01, 0.012, 1.18, 8), steelRailMat, stageGroup, [0.06, 0.78, 0.18])
 addMesh(new T.SphereGeometry(0.028, 10, 8), steelRailMat, stageGroup, [0.06, 1.38, 0.19])

 const stageSpot = new T.PointLight('#fff0cc', 2.85, 7.2, 1.45)
 stageSpot.position.set(0, 2.16, 0.35)
 stageSpot.userData.communityLightPriority = 10
 stageGroup.add(stageSpot)

 // Male soldier duet singer on stage (`y = 0.18`) with animated singing gesture IK!
 const duetEntry = registerIkActor(
  'S4_STAGE_PERFORMER',
  root,
  [-1.70, heightAt(-1.70, -2.0), -2.0],
  -0.18,
  {
   body: 'male',
   height: 1.62,
   skin: '#bf906c',
   hair: 'Hair_SimpleParted',
   hairColor: '#16120e',
   clothing: {top: '#526839', bottom: '#3d4e2a', style: 'soldier', hat: 'taibeo', scarf: true, belt: true},
   idle: 'Idle_Talking_Loop',
  },
  [0.16, 1.24, 0.2],
  [-0.16, 1.18, 0.22],
  {
   baseY: 0.18,
   animate: (t, reduced, alert) => {
    duetEntry.leftGoal.position.y = alert || reduced ? 1.24 : 1.24 + Math.sin(t * 2.8) * 0.045
   },
  },
 )

 // Stage-wing Band: Seated Acoustic Guitarist + Standing Bamboo Flutist (with full 2-hand IK!)
 addMesh(new T.CylinderGeometry(0.16, 0.18, 0.42, 12), darkWoodMat, root, [-4.02, 0.21, -2.02])
 const guitaristEntry = registerIkActor(
  'S4_STAGE_BAND',
  root,
  [-3.98, heightAt(-3.98, -1.88), -1.88],
  0.58,
  {
   body: 'male',
   height: 1.59,
   skin: '#bd8d69',
   hair: 'Hair_SimpleParted',
   hairColor: '#171310',
   clothing: {top: '#485b32', bottom: '#232420', style: 'soldier', scarf: true},
   idle: 'Sitting_Idle_Loop',
  },
  [0.18, 0.92, 0.04],
  [-0.1, 0.84, 0.02],
  {
   animate: (t, reduced, alert) => {
    guitaristEntry.rightGoal.position.y = alert || reduced ? 0.84 : 0.84 + Math.sin(t * 6.2) * 0.025
   },
  },
 )
 const guitar = new T.Group()
 guitar.position.set(0.04, 0.86, 0.05)
 guitar.rotation.set(0.08, 0.18, -0.34)
 guitaristEntry.wrap.add(guitar)
 addMesh(
  new T.CylinderGeometry(0.13, 0.15, 0.075, 16).rotateX(Math.PI / 2),
  kit.track(new T.MeshStandardMaterial({color: '#b57434', roughness: 0.45})),
  guitar,
 )
 addMesh(new T.BoxGeometry(0.36, 0.032, 0.024), darkWoodMat, guitar, [0.24, 0.04, 0.02])

 const flutistEntry = registerIkActor(
  'S4_STAGE_BAND',
  root,
  [-4.25, heightAt(-4.25, -2.48), -2.48],
  0.72,
  {
   body: 'female',
   height: 1.55,
   skin: '#c49470',
   hair: 'Hair_Buns',
   hairColor: '#16120e',
   clothing: {top: '#242220', bottom: '#181716', scarf: true},
   idle: 'Idle_Loop',
  },
  [0.14, 1.34, 0.2],
  [-0.08, 1.34, 0.2],
 )
 addMesh(
  new T.CylinderGeometry(0.011, 0.011, 0.44, 8).rotateZ(Math.PI / 2),
  bambooRibMat,
  flutistEntry.wrap,
  [0.08, 1.35, 0.21],
 )

 // Backstage Dressing & Prop Canopy behind the stage (`z = -2.85 .. -4.15`, visible in North view Photo 7!)
 const backstage = new T.Group()
 backstage.name = 'S4_STAGE_BACKSTAGE'
 backstage.position.set(-3.45, heightAt(-3.45, -3.45), -3.45)
 root.add(backstage)
 for (const [bx, bz] of [
  [-1.05, -0.55],
  [1.05, -0.55],
  [-1.05, 0.55],
  [1.05, 0.55],
 ] as const) {
  addMesh(new T.CylinderGeometry(0.038, 0.044, 2.08, 8), greenBambooMat, backstage, [bx, 1.04, bz])
 }
 addMesh(ensureUv1(new T.BoxGeometry(2.35, 0.08, 1.35)), thatchMat, backstage, [0, 2.1, 0], [-0.12, 0, 0])
 // Backstage prop table + oil lamp + bamboo costume rack with conical hats!
 addMesh(new T.BoxGeometry(0.96, 0.04, 0.52), woodMat, backstage, [-0.35, 0.68, -0.15])
 for (const lx of [-0.42, 0.42]) {
  for (const lz of [-0.2, 0.2]) {
   addMesh(new T.BoxGeometry(0.04, 0.68, 0.04), woodMat, backstage, [-0.35 + lx, 0.34, -0.15 + lz])
  }
 }
 extraOilLamps.push(
  createVietnameseOilLamp(backstage, kit, [-0.62, 0.7, -0.12], {
   scale: 0.78,
   intensity: 1.45,
   distance: 4.5,
   color: '#ffcf88',
  }),
 )
 addMesh(new T.CylinderGeometry(0.02, 0.02, 0.92, 7).rotateZ(Math.PI / 2), bambooRibMat, backstage, [0.58, 1.45, -0.25])
 for (const hx of [0.35, 0.8]) {
  addMesh(new T.ConeGeometry(0.19, 0.12, 14), bambooRibMat, backstage, [hx, 1.36, -0.22], [0.4, 0, 0])
 }
 registerIkActor(
  'S4_BACKSTAGE_TROUPE',
  backstage,
  [-0.35, 0, 0.28],
  Math.PI,
  {
   body: 'female',
   height: 1.54,
   skin: '#c59672',
   hair: 'Hair_Buns',
   hairColor: '#16120e',
   clothing: {top: '#6e2d35', bottom: '#191817', hat: 'non', scarf: true},
   idle: 'Idle_Talking_Loop',
  },
  [0.14, 0.96, 0.2],
  [-0.14, 0.98, 0.2],
 )
 registerIkActor(
  'S4_BACKSTAGE_TROUPE',
  backstage,
  [0.52, 0, 0.18],
  -2.35,
  {
   body: 'male',
   height: 1.6,
   skin: '#bc8e6b',
   hair: 'Hair_SimpleParted',
   hairColor: '#16120e',
   clothing: {top: '#475931', bottom: '#364425', style: 'soldier', scarf: true},
   idle: 'Idle_Loop',
  },
  [0.16, 1.02, 0.18],
  [-0.14, 1.12, 0.2],
 )

 // Packed Sedge-Mat & Bamboo-Bench Audience Cheering & Clapping (`A07_CHORUS` & West Courtyard!)
 // Keep [-3.0, -0.5] (`A07_CHORUS` approach) and [-3.8, -1.5] / [-3.0, -1.5] (`COMMUNITY_LABOR` route) 100% clear!
 addMesh(new T.BoxGeometry(1.52, 0.014, 1.08), sedgeMat, a07Chorus, [-0.42, 0.008, -0.48])
 addMesh(new T.BoxGeometry(1.75, 0.014, 1.32), sedgeMat, root, [-4.95, 0.008, -0.58])
 addMesh(new T.BoxGeometry(1.55, 0.014, 1.15), sedgeMat, root, [-4.85, 0.008, 0.85])
 // Extra bamboo bench behind the mats on the west side
 addMesh(new T.BoxGeometry(1.48, 0.045, 0.36), bambooRibMat, root, [-5.65, 0.38, 0.12], [0, 1.32, 0])
 for (const bz of [-0.52, 0.52]) {
  addMesh(new T.CylinderGeometry(0.026, 0.028, 0.38, 7), greenBambooMat, root, [
   -5.65 + Math.sin(1.32) * bz,
   0.19,
   0.12 + Math.cos(1.32) * bz,
  ])
 }
 // Pairs of rubber sandals slipped off neatly at the edge of the sedge mats!
 for (const [sx, sz, srot] of [
  [-4.12, 0.05, 0.4],
  [-4.22, 0.08, 0.45],
  [-5.62, -1.12, -0.3],
 ] as const) {
  const {group: sd} = createRubberSandal(kit, {leftFoot: sx < -4.5, scale: 0.88})
  sd.position.set(sx, 0.004, sz)
  sd.rotation.y = srot
  root.add(sd)
 }

 // 6 Seated Audience Members on Sedge Mats + 3 Standing/Clapping Audience Members around the perimeter!
 for (const [idx, [ax, az, arot, topCol, body, hat]] of (
  [
   [-4.18, -0.88, 0.42, '#4c3228', 'female', undefined],
   [-3.68, -1.02, 0.26, '#2d5c46', 'male', undefined],
   [-4.72, -0.82, 0.48, '#38291f', 'female', 'non'],
   [-5.18, -0.36, 0.62, '#2c4166', 'male', undefined],
   [-4.68, 0.62, 0.78, '#5a3a2e', 'female', undefined],
   [-5.16, 1.02, 0.84, '#475931', 'male', 'taibeo'],
  ] as const
 ).entries()) {
  const entry = registerIkActor(
   'S4_STAGE_AUDIENCE_SEATED',
   root,
   [ax, heightAt(ax, az), az],
   arot,
   {
    body,
    height: body === 'female' ? 1.52 : 1.59,
    skin: '#c2926e',
    hair: body === 'female' ? 'Hair_Buns' : 'Hair_SimpleParted',
    hairColor: '#16120e',
    clothing: {
     top: topCol,
     bottom: '#191817',
     hat,
     scarf: true,
     style: hat === 'taibeo' ? 'soldier' : undefined,
    },
    idle: 'Sitting_Idle_Loop',
   },
   [0.09, 0.86, 0.03],
   [-0.09, 0.86, 0.03],
   {
    animate: (t, reduced, alert) => {
     const listening = idx % 3 === 1 || alert
     const clap = listening || reduced ? 0.14 : 0.04 + Math.abs(Math.sin(t * 4.6 + idx * 0.7)) * 0.07
     entry.leftGoal.position.set(clap, listening ? 0.72 : 0.82, 0.04)
     entry.rightGoal.position.set(-clap, listening ? 0.72 : 0.82, 0.04)
    },
   },
  )
 }
 for (const [idx, [ax, az, arot, topCol, body, cape]] of (
  [
   [-5.75, -0.35, 0.68, '#485b32', 'male', true],
   [-5.78, 0.52, 0.88, '#2b3d24', 'female', false],
   [-4.78, 1.62, 0.95, '#3b2c22', 'male', false],
  ] as const
 ).entries()) {
  const entry = registerIkActor(
   'S4_STAGE_AUDIENCE_STANDING',
   root,
   [ax, heightAt(ax, az), az],
   arot,
   {
    body,
    height: body === 'female' ? 1.54 : 1.63,
    skin: '#bf906c',
    hair: body === 'female' ? 'Hair_Buns' : 'Hair_SimpleParted',
    hairColor: '#16120e',
    clothing: {
     top: topCol,
     bottom: cape ? '#384727' : '#1a1918',
     style: cape ? 'soldier' : undefined,
     hat: cape ? 'taibeo' : undefined,
     camoCape: cape,
     scarf: true,
     belt: cape,
    },
    idle: 'Idle_Loop',
   },
   [0.08, 1.08, 0.2],
   [-0.08, 1.08, 0.2],
   {
    animate: (t, reduced, alert) => {
     const clap = alert || reduced ? 0.08 : 0.05 + Math.abs(Math.sin(t * 4.6 + idx * 0.9)) * 0.06
     entry.leftGoal.position.x = clap
     entry.rightGoal.position.x = -clap
    },
   },
  )
 }

 // =========================================================================
 // 4. SOUTH COURTYARD & WINGS: PHIÊN CHỢ QUÊ ĐÊM TRĂNG, GÁNH HÀNG QUÀ QUÊ & ĐÈN BÃO
 //    (Fills the south foreground/background in Photos 1 & 7 with authentic folk life!)
 // =========================================================================
 const nightMarket = new T.Group()
 nightMarket.name = 'S4_CHO_QUE_NIGHT_MARKET_ZONE'
 root.add(nightMarket)

 // Upgrade A11_BROWSE ([-1.2, 1.2]) & A11_CONNECT ([1.2, 1.2]) with oil lamps, rice-paper stacks, banana bunches & herbal bundles!
 extraOilLamps.push(
  createVietnameseOilLamp(a11Browse, kit, [-0.48, 0.545, 0.24], {
   scale: 0.78,
   intensity: 1.55,
   distance: 4.8,
   color: '#ffd088',
  }),
 )
 extraOilLamps.push(
  createVietnameseOilLamp(a11Connect, kit, [0.48, 0.545, 0.24], {
   scale: 0.78,
   intensity: 1.55,
   distance: 4.8,
   color: '#ffd088',
  }),
 )
 // Woven basket tray of white Phú Hòa Đông rice paper + green banana hand on A11_BROWSE
 addMesh(new T.CylinderGeometry(0.19, 0.16, 0.03, 16), bambooRibMat, a11Browse, [0.32, 0.555, -0.14])
 for (let rp = 0; rp < 4; rp++) {
  addMesh(
   new T.CylinderGeometry(0.14, 0.14, 0.008, 16),
   kit.track(new T.MeshStandardMaterial({color: '#efe7cf', roughness: 0.86})),
   a11Browse,
   [0.32, 0.575 + rp * 0.01, -0.14],
  )
 }
 // Bundled white gauze / cloth rolls & dried medicinal herb packets on A11_CONNECT
 for (const hx of [-0.02, 0.12]) {
  addMesh(new T.CylinderGeometry(0.042, 0.042, 0.18, 12).rotateZ(Math.PI / 2), clothSackMat, a11Connect, [
   hx,
   0.585,
   -0.16,
  ])
 }

 // Lantern-Lit Bamboo & Redwood Market Promenade Posts flanking Chợ Quê gateway & South Market Avenue (Photo 6!)
 for (const [px, pz, rotY] of [
  [-1.95, 2.22, 0.4],
  [1.95, 2.22, -0.4],
  [-3.15, 3.85, 0.65],
  [3.15, 3.85, -0.65],
  [-3.05, 5.65, 0.85],
  [3.05, 5.65, -0.85],
 ] as const) {
  addMesh(new T.CylinderGeometry(0.058, 0.068, 2.55, 10), postBarkMat, nightMarket, [px, 1.275, pz])
  mountShelfHurricaneLantern(nightMarket, [px, 1.48, pz], rotY, {intensity: 1.65, distance: 5.5, scale: 0.96})
 }

 // ---- Booth 1 (South-West `[-3.85, 0, 4.15]`): Quán Chè Đậu Đen, Bánh Ít Lá Gai & Bánh Bò Nam Bộ ----
 const sweetSoupStall = new T.Group()
 sweetSoupStall.position.set(-3.85, heightAt(-3.85, 4.15), 4.15)
 sweetSoupStall.rotation.y = 0.68
 nightMarket.add(sweetSoupStall)
 for (const [sx, sz, sh] of [
  [-1.05, -0.65, 2.15],
  [1.05, -0.65, 2.15],
  [-1.05, 0.65, 1.88],
  [1.05, 0.65, 1.88],
 ] as const) {
  addMesh(new T.CylinderGeometry(0.038, 0.045, sh, 8), greenBambooMat, sweetSoupStall, [sx, sh / 2, sz])
 }
 addMesh(ensureUv1(new T.BoxGeometry(2.42, 0.09, 1.68)), thatchMat, sweetSoupStall, [0, 2.04, 0], [0.18, 0, 0])
 // Stall sign: "QUÁN CHÈ & BÁNH QUÊ"
 const cheSignTex = kit.track(
  canvasTexture(320, 72, (c, w, h) => {
   c.fillStyle = '#5c381e'
   c.fillRect(0, 0, w, h)
   c.strokeStyle = '#dfc17a'
   c.lineWidth = 4
   c.strokeRect(4, 4, w - 8, h - 8)
   c.fillStyle = '#fff5dc'
   c.textAlign = 'center'
   c.font = 'bold 25px "Segoe UI", Arial, sans-serif'
   c.fillText('QUÁN CHÈ & BÁNH QUÊ', w / 2, 46)
  }),
 )
 addMesh(
  new T.BoxGeometry(1.38, 0.26, 0.028),
  kit.track(new T.MeshStandardMaterial({map: cheSignTex, roughness: 0.68})),
  sweetSoupStall,
  [0, 1.86, 0.68],
 )
 // Bamboo serving table, clay charcoal brazier, big simmering sweet-soup pot & banana-leaf bánh ít pyramids!
 addMesh(new T.BoxGeometry(1.48, 0.045, 0.66), bambooRibMat, sweetSoupStall, [0, 0.54, 0.12])
 for (const lx of [-0.64, 0.64]) {
  for (const lz of [-0.24, 0.24]) {
   addMesh(new T.CylinderGeometry(0.024, 0.024, 0.54, 8), bambooRibMat, sweetSoupStall, [lx, 0.27, 0.12 + lz])
  }
 }
 addMesh(new T.CylinderGeometry(0.18, 0.15, 0.16, 14), clayPlasterMat, sweetSoupStall, [-0.42, 0.64, 0.08])
 addMesh(
  new T.SphereGeometry(0.09, 8, 6),
  kit.track(new T.MeshStandardMaterial({color: '#ff6a18', emissive: '#ff4800', emissiveIntensity: 1.8})),
  sweetSoupStall,
  [-0.42, 0.6, 0.08],
 )
 addMesh(new T.CylinderGeometry(0.19, 0.16, 0.22, 16), ceramicGlazeMat, sweetSoupStall, [-0.42, 0.8, 0.08])
 // Tray of green banana-leaf pyramid cakes ("bánh ít lá gai") + porcelain bowls
 addMesh(new T.CylinderGeometry(0.22, 0.19, 0.03, 16), bambooRibMat, sweetSoupStall, [0.18, 0.58, 0.1])
 const leafGreenMat = kit.track(new T.MeshStandardMaterial({color: '#3f6e28', roughness: 0.68}))
 for (let b = 0; b < 6; b++) {
  addMesh(new T.ConeGeometry(0.048, 0.075, 4), leafGreenMat, sweetSoupStall, [
   0.18 + ((b % 3) - 1) * 0.08,
   0.63,
   0.1 + (Math.floor(b / 3) - 0.5) * 0.08,
  ])
 }
 for (const bx of [0.48, 0.58]) {
  addMesh(new T.CylinderGeometry(0.045, 0.028, 0.045, 12), porcelainWhiteMat, sweetSoupStall, [bx, 0.585, 0.16])
 }
 extraOilLamps.push(
  createVietnameseOilLamp(sweetSoupStall, kit, [0.56, 0.565, -0.08], {
   scale: 0.78,
   intensity: 1.5,
   distance: 4.8,
   color: '#ffd18a',
  }),
 )

 // Sweet-soup vendor seated behind table + 2 villagers seated on low wooden stools enjoying bowls of chè!
 addMesh(new T.CylinderGeometry(0.14, 0.16, 0.36, 10), darkWoodMat, sweetSoupStall, [-0.15, 0.18, -0.45])
 registerIkActor(
  'S4_MARKET_VENDOR',
  sweetSoupStall,
  [-0.15, 0, -0.32],
  0,
  {
   body: 'female',
   height: 1.53,
   skin: '#c2926e',
   hair: 'Hair_Buns',
   hairColor: '#171310',
   clothing: {top: '#4a3125', bottom: '#181716', hat: 'non', scarf: true},
   idle: 'Sitting_Idle_Loop',
  },
  [0.14, 0.84, 0.04],
  [-0.14, 0.88, 0.05],
 )
 for (const [cx, cz, crot, topCol, body] of [
  [-0.38, 0.82, Math.PI - 0.25, '#2f4863', 'male'],
  [0.36, 0.86, Math.PI + 0.22, '#5e382c', 'female'],
 ] as const) {
  addMesh(new T.CylinderGeometry(0.14, 0.16, 0.36, 10), darkWoodMat, sweetSoupStall, [cx, 0.18, cz + 0.14])
  const guest = registerIkActor(
   'S4_MARKET_PATRON',
   sweetSoupStall,
   [cx, 0, cz],
   crot,
   {
    body,
    height: body === 'female' ? 1.52 : 1.6,
    skin: '#bf906c',
    hair: body === 'female' ? 'Hair_Buns' : 'Hair_SimpleParted',
    hairColor: '#16120e',
    clothing: {top: topCol, bottom: '#191817', scarf: true},
    idle: 'Sitting_Idle_Loop',
   },
   [0.08, 0.86, 0.04],
   [-0.08, 0.86, 0.04],
  )
  addMesh(new T.CylinderGeometry(0.048, 0.03, 0.048, 12), porcelainWhiteMat, guest.wrap, [0, 0.86, 0.05])
 }

 // ---- Booth 2 (South-East `[3.85, 0, 4.05]`): Quán Nước Chè Xanh, Khoai Mì Nóng & Bánh Tráng Nướng Củ Chi ----
 const teaGrillStall = new T.Group()
 teaGrillStall.position.set(3.85, heightAt(3.85, 4.05), 4.05)
 teaGrillStall.rotation.y = -0.68
 nightMarket.add(teaGrillStall)
 for (const [sx, sz, sh] of [
  [-1.05, -0.65, 2.15],
  [1.05, -0.65, 2.15],
  [-1.05, 0.65, 1.88],
  [1.05, 0.65, 1.88],
 ] as const) {
  addMesh(new T.CylinderGeometry(0.038, 0.045, sh, 8), greenBambooMat, teaGrillStall, [sx, sh / 2, sz])
 }
 addMesh(ensureUv1(new T.BoxGeometry(2.42, 0.09, 1.68)), thatchMat, teaGrillStall, [0, 2.04, 0], [0.18, 0, 0])
 const teaSignTex = kit.track(
  canvasTexture(340, 72, (c, w, h) => {
   c.fillStyle = '#364d28'
   c.fillRect(0, 0, w, h)
   c.strokeStyle = '#e0c47c'
   c.lineWidth = 4
   c.strokeRect(4, 4, w - 8, h - 8)
   c.fillStyle = '#faf3dd'
   c.textAlign = 'center'
   c.font = 'bold 23px "Segoe UI", Arial, sans-serif'
   c.fillText('NƯỚC CHÈ XANH · KHOAI MÌ CỦ CHI', w / 2, 45)
  }),
 )
 addMesh(
  new T.BoxGeometry(1.52, 0.26, 0.028),
  kit.track(new T.MeshStandardMaterial({map: teaSignTex, roughness: 0.68})),
  teaGrillStall,
  [0, 1.86, 0.68],
 )
 addMesh(new T.BoxGeometry(1.48, 0.045, 0.66), bambooRibMat, teaGrillStall, [0, 0.54, 0.12])
 for (const lx of [-0.64, 0.64]) {
  for (const lz of [-0.24, 0.24]) {
   addMesh(new T.CylinderGeometry(0.024, 0.024, 0.54, 8), bambooRibMat, teaGrillStall, [lx, 0.27, 0.12 + lz])
  }
 }
 // Glowing charcoal stove grilling sesame rice paper + tray of peeled white steamed cassava + earthenware tea kettle!
 addMesh(new T.CylinderGeometry(0.17, 0.14, 0.14, 14), clayPlasterMat, teaGrillStall, [0.38, 0.63, 0.1])
 addMesh(
  new T.CylinderGeometry(0.14, 0.14, 0.02, 14),
  kit.track(new T.MeshStandardMaterial({color: '#ff6e1a', emissive: '#ff4400', emissiveIntensity: 1.9})),
  teaGrillStall,
  [0.38, 0.7, 0.1],
 )
 addMesh(
  new T.CylinderGeometry(0.13, 0.13, 0.008, 16),
  kit.track(new T.MeshStandardMaterial({color: '#eddab0', roughness: 0.85})),
  teaGrillStall,
  [0.38, 0.725, 0.1],
 )
 addMesh(new T.CylinderGeometry(0.22, 0.19, 0.03, 16), bambooRibMat, teaGrillStall, [-0.12, 0.58, 0.12])
 const cassavaMat = kit.track(new T.MeshStandardMaterial({color: '#f4eedc', roughness: 0.78}))
 for (let c = 0; c < 6; c++) {
  addMesh(new T.CylinderGeometry(0.022, 0.026, 0.12, 8).rotateZ(Math.PI / 2), cassavaMat, teaGrillStall, [
   -0.12 + ((c % 3) - 1) * 0.06,
   0.615,
   0.12 + (Math.floor(c / 3) - 0.5) * 0.065,
  ])
 }
 addMesh(new T.CylinderGeometry(0.09, 0.11, 0.18, 14), ceramicGlazeMat, teaGrillStall, [-0.48, 0.65, 0.06])
 extraOilLamps.push(
  createVietnameseOilLamp(teaGrillStall, kit, [-0.54, 0.565, 0.24], {
   scale: 0.78,
   intensity: 1.5,
   distance: 4.8,
   color: '#ffcf86',
  }),
 )

 addMesh(new T.CylinderGeometry(0.14, 0.16, 0.36, 10), darkWoodMat, teaGrillStall, [0.22, 0.18, -0.45])
 registerIkActor(
  'S4_MARKET_VENDOR',
  teaGrillStall,
  [0.22, 0, -0.32],
  0,
  {
   body: 'female',
   height: 1.52,
   skin: '#ba8b68',
   hair: 'Hair_Buns',
   hairColor: '#2c2622',
   clothing: {top: '#242220', bottom: '#181716', scarf: true},
   idle: 'Sitting_Idle_Loop',
  },
  [0.14, 0.84, 0.04],
  [-0.12, 0.86, 0.05],
 )
 // Bamboo bench in front of tea stall with 2 Liaison Guerrillas drinking bowls of green tea!
 addMesh(new T.BoxGeometry(1.18, 0.042, 0.34), bambooRibMat, teaGrillStall, [-0.08, 0.38, 0.96])
 for (const bx of [-0.46, 0.46]) {
  addMesh(new T.CylinderGeometry(0.024, 0.024, 0.38, 7), greenBambooMat, teaGrillStall, [-0.08 + bx, 0.19, 0.96])
 }
 for (const [gx, cape, body] of [
  [-0.36, true, 'male'],
  [0.22, false, 'female'],
 ] as const) {
  const gTea = registerIkActor(
   'S4_TEA_GUERRILLA',
   teaGrillStall,
   [gx, 0, 0.82],
   Math.PI,
   {
    body,
    height: body === 'male' ? 1.62 : 1.54,
    skin: '#bf906c',
    hair: body === 'male' ? 'Hair_SimpleParted' : 'Hair_Buns',
    hairColor: '#16120e',
    clothing: {
     top: body === 'male' ? '#485b32' : '#32482c',
     bottom: '#2b3620',
     style: 'soldier',
     hat: 'taibeo',
     camoCape: cape,
     scarf: true,
     belt: true,
    },
    idle: 'Sitting_Idle_Loop',
   },
   [0.09, 0.86, 0.04],
   [-0.09, 0.86, 0.04],
  )
  addMesh(new T.CylinderGeometry(0.042, 0.028, 0.044, 12), porcelainWhiteMat, gTea.wrap, [0, 0.86, 0.05])
 }

 // ---- Center-South Shoulder-Pole Hawker ("Gánh hàng nông sản & đan lát") & Market Shoppers (`z = 4.95`, safely south of walk grid!) ----
 const hawkerSpot = new T.Group()
 hawkerSpot.position.set(1.65, heightAt(1.65, 5.25), 5.25)
 nightMarket.add(hawkerSpot)
 addMesh(new T.BoxGeometry(1.65, 0.014, 1.25), sedgeMat, hawkerSpot, [0, 0.008, 0])
 // Bamboo carrying pole ("đòn gánh tre") + twin overflowing rattan baskets of jackfruit, coconuts & woven scoops!
 addMesh(new T.BoxGeometry(1.42, 0.022, 0.048), bambooRibMat, hawkerSpot, [0, 0.42, -0.18], [0, 0.22, 0])
 const yellowRimMat = kit.track(new T.MeshStandardMaterial({color: '#e5c73b', roughness: 0.68}))
 for (const side of [-0.58, 0.58] as const) {
  addMesh(new T.CylinderGeometry(0.24, 0.16, 0.16, 16), bambooRibMat, hawkerSpot, [side, 0.09, -0.18])
  addMesh(new T.TorusGeometry(0.24, 0.015, 6, 18).rotateX(Math.PI / 2), yellowRimMat, hawkerSpot, [side, 0.17, -0.18])
  for (let r = 0; r < 3; r++) {
   const a = (r / 3) * Math.PI * 2
   addMesh(new T.CylinderGeometry(0.004, 0.004, 0.28, 5), bambooRibMat, hawkerSpot, [
    side + Math.cos(a) * 0.14,
    0.29,
    -0.18 + Math.sin(a) * 0.14,
   ])
  }
  for (let fr = 0; fr < 4; fr++) {
   addMesh(
    new T.SphereGeometry(0.075, 10, 8),
    kit.track(new T.MeshStandardMaterial({color: fr % 2 === 0 ? '#5b842d' : '#d6a12a', roughness: 0.72})),
    hawkerSpot,
    [side + ((fr % 2) - 0.5) * 0.11, 0.2, -0.18 + (Math.floor(fr / 2) - 0.5) * 0.1],
   )
  }
 }
 const kiScoop = createWovenScoopKi(kit, 0.92)
 kiScoop.position.set(0.32, 0.02, 0.36)
 kiScoop.rotation.y = -0.55
 hawkerSpot.add(kiScoop)
 extraOilLamps.push(
  createVietnameseOilLamp(hawkerSpot, kit, [-0.18, 0.015, 0.28], {
   scale: 0.85,
   pedestal: true,
   reservoirColor: '#1f6a48',
   intensity: 1.65,
   distance: 5.0,
   color: '#ffd088',
  }),
 )

 registerIkActor(
  'S4_HAWKER_PAIR',
  hawkerSpot,
  [-0.08, 0, -0.52],
  0.18,
  {
   body: 'female',
   height: 1.54,
   skin: '#c3936f',
   hair: 'Hair_Buns',
   hairColor: '#16120e',
   clothing: {top: '#38291f', bottom: '#191817', hat: 'non', scarf: true},
   idle: 'Idle_Talking_Loop',
  },
  [0.16, 0.94, 0.2],
  [-0.16, 0.98, 0.22],
 )
 const shopper = registerIkActor(
  'S4_HAWKER_PAIR',
  hawkerSpot,
  [0.36, 0, 0.72],
  Math.PI - 0.35,
  {
   body: 'female',
   height: 1.55,
   skin: '#c59672',
   hair: 'Hair_Buns',
   hairColor: '#16120e',
   clothing: {top: '#683442', bottom: '#191817', scarf: true},
   idle: 'Idle_Talking_Loop',
  },
  [0.18, 0.94, 0.18],
  [-0.14, 1.02, 0.2],
 )
 // Woven market basket held in shopper's left hand!
 addMesh(new T.CylinderGeometry(0.14, 0.1, 0.13, 14), bambooRibMat, shopper.wrap, [0.19, 0.86, 0.19])

 // ---- East Wing Logistics & Water-Jar Station (`[5.25, 0, 1.45]`): Tổ hậu cần gói lương thực & kệ lu sành da lươn ----
 const eastLogistics = new T.Group()
 eastLogistics.name = 'S4_EAST_LOGISTICS_NOOK'
 eastLogistics.position.set(5.25, heightAt(5.25, 1.45), 1.45)
 eastLogistics.rotation.y = -1.45
 nightMarket.add(eastLogistics)
 addMesh(new T.BoxGeometry(1.52, 0.05, 0.88), woodMat, eastLogistics, [0, 0.42, 0])
 for (const lx of [-0.66, 0.66]) {
  for (const lz of [-0.36, 0.36]) {
   addMesh(new T.BoxGeometry(0.055, 0.42, 0.055), darkWoodMat, eastLogistics, [lx, 0.21, lz])
  }
 }
 // Stacked cloth grain sacks & tied supply parcels for L1-C / L3-B + glazed Củ Chi water jars ("lu sành da lươn")
 for (const [sx, sy, sz] of [
  [-0.38, 0.54, -0.08],
  [-0.35, 0.7, -0.06],
  [0.18, 0.54, 0.04],
 ] as const) {
  addMesh(new T.BoxGeometry(0.42, 0.17, 0.3), clothSackMat, eastLogistics, [sx, sy, sz]).scale.set(1, 0.92, 1)
 }
 for (const jx of [1.05, 1.52]) {
  const jarProfile = [
   [0, 0],
   [0.16, 0],
   [0.24, 0.24],
   [0.22, 0.46],
   [0.15, 0.58],
   [0.17, 0.62],
  ].map(([a, b]) => new T.Vector2(a, b))
  addMesh(new T.LatheGeometry(jarProfile, 18), ceramicGlazeMat, eastLogistics, [jx, 0, -0.15])
  addMesh(new T.CylinderGeometry(0.18, 0.18, 0.025, 16), woodMat, eastLogistics, [jx, 0.63, -0.15])
 }
 createHurricaneLantern(eastLogistics, kit, [0.54, 0.445, 0.22], {scale: 0.92, lit: true, intensity: 1.2, distance: 4.2})
 registerIkActor(
  'S4_LOGISTICS_TEAM',
  eastLogistics,
  [-0.12, 0, 0.66],
  Math.PI,
  {
   body: 'male',
   height: 1.62,
   skin: '#bd8d69',
   hair: 'Hair_SimpleParted',
   hairColor: '#16120e',
   clothing: {top: '#475931', bottom: '#364425', style: 'soldier', hat: 'taibeo', scarf: true, belt: true},
   idle: 'Idle_Talking_Loop',
  },
  [0.14, 0.92, 0.22],
  [-0.14, 0.92, 0.22],
 )
 registerIkActor(
  'S4_LOGISTICS_TEAM',
  eastLogistics,
  [0.52, 0, 0.68],
  Math.PI + 0.32,
  {
   body: 'female',
   height: 1.54,
   skin: '#c49470',
   hair: 'Hair_Buns',
   hairColor: '#16120e',
   clothing: {top: '#36281f', bottom: '#191817', scarf: true},
   idle: 'Idle_Loop',
  },
  [0.14, 0.94, 0.2],
  [-0.14, 0.96, 0.2],
 )

 // ---- West Wing Bamboo Clump & Folk Storytelling Bench (`[-5.35, 0, 2.55]`) ----
 const westFolk = new T.Group()
 westFolk.name = 'S4_WEST_FOLK_CORNER'
 westFolk.position.set(-5.35, heightAt(-5.35, 2.55), 2.55)
 westFolk.rotation.y = 0.92
 nightMarket.add(westFolk)
 const folkBamboo = createBambooRootMound(kit, 10)
 folkBamboo.position.set(-0.85, 0, -0.65)
 folkBamboo.scale.setScalar(1.05)
 westFolk.add(folkBamboo)
 addMesh(new T.BoxGeometry(1.26, 0.045, 0.48), bambooRibMat, westFolk, [0.15, 0.38, 0])
 for (const bx of [-0.52, 0.52]) {
  for (const bz of [-0.18, 0.18]) {
   addMesh(new T.CylinderGeometry(0.024, 0.024, 0.38, 7), greenBambooMat, westFolk, [0.15 + bx, 0.19, bz])
  }
 }
 extraOilLamps.push(
  createVietnameseOilLamp(westFolk, kit, [0.88, 0.015, 0.18], {
   scale: 0.85,
   pedestal: true,
   intensity: 1.5,
   distance: 4.6,
   color: '#ffd088',
  }),
 )
 registerIkActor(
  'S4_WEST_FOLK',
  westFolk,
  [-0.12, 0, 0.14],
  0,
  {
   body: 'male',
   height: 1.58,
   skin: '#b88966',
   hair: 'Hair_SimpleParted',
   hairColor: '#48423e',
   clothing: {top: '#2b2622', bottom: '#181716', scarf: true},
   idle: 'Sitting_Idle_Loop',
  },
  [0.14, 0.86, 0.04],
  [-0.14, 0.88, 0.04],
 )
 registerIkActor(
  'S4_WEST_FOLK',
  westFolk,
  [0.44, 0, 0.14],
  -0.24,
  {
   body: 'male',
   height: 1.56,
   skin: '#c2926e',
   hair: 'Hair_SimpleParted',
   hairColor: '#16120e',
   clothing: {top: '#38546e', bottom: '#1a1918'},
   idle: 'Sitting_Idle_Loop',
  },
  [0.12, 0.84, 0.03],
  [-0.12, 0.84, 0.03],
 )

 // Lush Bamboo Clumps framing the North-East, North-West & South Market Perimeter + Lit Wooden Trail Signposts!
 for (const [cx, cz] of [
  [-5.85, -3.85],
  [5.85, -3.65],
  [-5.95, 5.45],
  [5.95, 5.45],
 ] as const) {
  const clump = createBambooRootMound(kit, 11)
  clump.position.set(cx, heightAt(cx, cz), cz)
  clump.scale.setScalar(1.12)
  nightMarket.add(clump)
 }

 const makeTrailSignpost = (x: number, z: number, rotY: number, line1: string, line2: string) => {
  const tex = kit.track(
   canvasTexture(304, 96, (c, w, h) => {
    c.fillStyle = '#533924'
    c.fillRect(0, 0, w, h)
    c.strokeStyle = '#cbb074'
    c.lineWidth = 4
    c.strokeRect(4, 4, w - 8, h - 8)
    c.fillStyle = '#faf3e1'
    c.font = 'bold 20px "Segoe UI", Arial, sans-serif'
    c.textAlign = 'center'
    c.fillText(line1, w / 2, 39)
    c.font = '16px "Segoe UI", Arial, sans-serif'
    c.fillText(line2, w / 2, 69)
   }),
  )
  const sp = new T.Group()
  sp.position.set(x, heightAt(x, z), z)
  sp.rotation.y = rotY
  nightMarket.add(sp)
  addMesh(new T.CylinderGeometry(0.032, 0.038, 1.48, 8), darkWoodMat, sp, [0, 0.74, 0])
  addMesh(
   new T.BoxGeometry(0.76, 0.24, 0.028),
   kit.track(new T.MeshStandardMaterial({map: tex, roughness: 0.76})),
   sp,
   [0, 1.32, 0.02],
  )
 }
 makeTrailSignpost(-4.15, -1.55, 1.45, '← VỀ XÓM NGHỀ TRUYỀN THỐNG', 'LÒ BÁNH TRÁNG & GIÃ GẠO (S2)')
 makeTrailSignpost(-4.15, 1.55, 1.35, '← RA ĐỒNG RUỘNG ĐÊM TRĂNG', 'ĐAN TRE & ĐÀO ĐỊA ĐẠO (S3)')

 // Moonlit Fireflies drifting gently around the bamboo groves & Chợ Quê lanterns!
 const fireflyCount = 42
 const fireflyPos = new Float32Array(fireflyCount * 3)
 const fireflyBase: [number, number, number, number][] = []
 for (let i = 0; i < fireflyCount; i++) {
  const a = (i / fireflyCount) * Math.PI * 2
  const rad = 4.4 + (i % 5) * 0.95
  const fx = Math.cos(a) * rad
  const fy = 0.65 + (i % 4) * 0.45
  const fz = Math.sin(a) * rad + 0.6
  fireflyBase.push([fx, fy, fz, i * 0.83])
  fireflyPos[i * 3] = fx
  fireflyPos[i * 3 + 1] = fy
  fireflyPos[i * 3 + 2] = fz
 }
 const fireflyGeo = kit.track(new T.BufferGeometry())
 const fireflyAttr = new T.BufferAttribute(fireflyPos, 3)
 fireflyGeo.setAttribute('position', fireflyAttr)
 const fireflies = new T.Points(
  fireflyGeo,
  kit.track(new T.PointsMaterial({color: '#eaff8c', size: 0.075, transparent: true, opacity: 0.85})),
 )
 nightMarket.add(fireflies)

 // =========================================================================
 // Existing A07/A09/A11/A23 stations remain the interaction owners.
 const renderBudget = batchCommunityScenery(
  [dioramaPavilion, a09DetailGroup, stageGroup, backstage, nightMarket, ambientSeats],
  kit,
  [...ikActors.map(item => item.wrap), ...dioramaSmokePlumes, ...extraOilLamps.map(lamp => lamp.flame)],
 )
 const lightBudget = limitCommunityPointLights(scene, 8)
 root.userData.communityScene = {classification: 'RECONSTRUCTED', actors: ikActors.length, renderBudget, lightBudget}
 let previousAlert: boolean | undefined
 const vL = new T.Vector3()
 const vR = new T.Vector3()
 const actorWorld = new T.Vector3()

 return {
  update: (t: number, reduced: boolean, alert: boolean, hidden = false, player?: readonly [number, number] | null) => {
   if (hidden) return
   if (previousAlert !== alert) {
    for (const item of ikActors) {
     item.actor.setIdle(alert ? (item.idle.startsWith('Sitting') ? 'Sitting_Idle_Loop' : 'Idle_Loop') : item.idle)
     if (alert) item.actor.setTalking(false)
    }
    previousAlert = alert
   }
   petromaxLight.intensity = alert ? 1.35 : reduced ? 2.35 : 2.32 + Math.sin(t * 9.2) * 0.08
   dioramaGlowLight.intensity = alert ? 1.55 : reduced ? 2.4 : 2.35 + Math.sin(t * 5.4) * 0.12
   stageSpot.intensity = alert ? 1.45 : reduced ? 2.85 : 2.8 + Math.sin(t * 6.8) * 0.1

   for (const ll of lanternLights) {
    ll.light.intensity = alert
     ? ll.base * 0.68
     : reduced
       ? ll.base
       : ll.base * (0.94 + Math.sin(t * 8.4 + ll.phase) * 0.06)
   }

   for (const lamp of extraOilLamps) {
    lamp.update(t, reduced || alert)
   }

   if (!reduced && !alert) {
    for (let i = 0; i < dioramaSmokePlumes.length; i++) {
     const sp = dioramaSmokePlumes[i]
     sp.position.y = (i === 1 ? 0.98 : 0.85) + Math.sin(t * 1.2 + i * 1.4) * 0.035
     sp.rotation.y = t * 0.25 + i
    }
    for (let i = 0; i < fireflyCount; i++) {
     const [bx, by, bz, ph] = fireflyBase[i]
     fireflyPos[i * 3] = bx + Math.sin(t * 0.82 + ph) * 0.36
     fireflyPos[i * 3 + 1] = by + Math.sin(t * 1.35 + ph * 1.6) * 0.18
     fireflyPos[i * 3 + 2] = bz + Math.cos(t * 0.74 + ph) * 0.34
    }
    fireflyAttr.needsUpdate = true
   }

   for (const item of ikActors) {
    item.animate?.(t, reduced, alert)
    item.wrap.updateWorldMatrix(true, false)
    actorWorld.setFromMatrixPosition(item.wrap.matrixWorld)
    item.actor.g.userData.motionSampleHz = Math.hypot(actorWorld.x - (player?.[0] ?? 0), actorWorld.z - (player?.[1] ?? 0)) < 3 ? 24 : 12
    item.leftGoal.getWorldPosition(vL)
    item.rightGoal.getWorldPosition(vR)
    item.actor.grip(vL, vR)
   }
  },
 }
}
