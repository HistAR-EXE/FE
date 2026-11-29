import * as T from 'three'
import type {Kit} from '../../time-portal/tunnel3d/kit'
import {canvasTexture, leafCard, cardClump, pbr} from './r2Assets'
import {createRigActor, type RigActor} from './r2Actors'
import {createHurricaneLantern, createRubberSandal} from './cuChiCrafts'
import {createVietnameseOilLamp, type VietnameseOilLamp} from './vietnameseOilLamp'

type FlameNode = {
 outer: T.Mesh
 inner: T.Mesh
 light?: T.PointLight
 baseIntensity: number
 phase: number
}

type TwoHandRig = {
 actor: RigActor
 wrap: T.Object3D
 leftGoal: T.Object3D
 rightGoal: T.Object3D
 animate?: (t: number, reduced: boolean, alert: boolean) => void
}

/**
 * Builds the complete, historically grounded 360° "Đêm Trăng Chiến Khu Củ Chi" environment for S3:
 * 1. Depressed flooded rice paddy basin (zero dry dirt bumps!), grassy bunds, arching golden rice & young seedlings
 * 2. Flaming bamboo torches, wading guerrillas planting rice, anatomical Southern water buffalo & flute herdboy
 * 3. Authentic natural-straw sedge-mat bamboo weaving (A05) matching archival Củ Chi night-tour craft scene
 * 4. Real sunken timber-shored Củ Chi tunnel excavation shaft (uHole), subterranean hoe digger & bamboo tripod hoist (A06)
 * 5. Liberation Night Information Pavilion with hurricane lantern, bulletin reader, chalkboards & tin megaphone
 * 6. Foreground Guerrilla & Liberation Soldier Cultural Gathering (acoustic guitar, bamboo clappers, flute, steamed cassava, parachute hammock & trail signposts)
 */
export function buildS3MoonlitNightLife({
 root,
 floor,
 kit,
 heightAt,
 targets,
 a05Strips,
 a05Weave,
 a06Dig,
}: {
 root: T.Group
 floor: T.Mesh
 kit: Kit
 heightAt: (x: number, z: number) => number
 targets: Record<string, T.Object3D>
 a05Strips: T.Group
 a05Weave: T.Group
 a06Dig: T.Group
}) {
 let seed = 19640318
 const rand = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296)

 const flames: FlameNode[] = []
 const extraLamps: VietnameseOilLamp[] = []
 const ikActors: TwoHandRig[] = []

 const addMesh = (geo: T.BufferGeometry, mat: T.Material, parent: T.Object3D, pos?: [number, number, number]) => {
  const m = new T.Mesh(kit.track(geo), mat)
  if (pos) m.position.set(...pos)
  m.castShadow = true
  m.receiveShadow = true
  parent.add(m)
  return m
 }

 // =========================================================================
 // 0. CARVE FLOODED PADDY BASIN & REAL SUNKEN TUNNEL EXCAVATION SHAFT IN TERRAIN
 // =========================================================================
 const floorPos = floor.geometry.attributes.position as T.BufferAttribute
 for (let i = 0; i < floorPos.count; i++) {
  const vx = floorPos.getX(i)
  const vz = floorPos.getZ(i)
  const vy = floorPos.getY(i)
  if (vz < -4.08 && vz > -20.2 && Math.abs(vx) < 18.5) {
   const inSouth = 1 - T.MathUtils.smoothstep(vz, -4.65, -4.08)
   const inNorth = T.MathUtils.smoothstep(vz, -20.0, -17.2)
   const inEastWest = 1 - T.MathUtils.smoothstep(Math.abs(vx), 15.2, 18.2)
   const paddyDepthFactor = inSouth * inNorth * inEastWest
   floorPos.setY(i, T.MathUtils.lerp(vy, -0.32, paddyDepthFactor))
  } else if (vz > 0.5 && vz < 8.5 && Math.abs(vx) < 9.5) {
   // Gently level the southern village gathering clearing so mats, benches & signposts sit flush on earth
   const southFlat = (1 - T.MathUtils.smoothstep(vz, 6.2, 8.4)) * (1 - T.MathUtils.smoothstep(Math.abs(vx), 6.8, 9.2))
   floorPos.setY(i, T.MathUtils.lerp(vy, -0.02, southFlat))
  }
 }
 floorPos.needsUpdate = true
 floor.geometry.computeVertexNormals()

 // Open a real 1.08m × 1.16m timber-shored subterranean tunnel shaft behind A06_DIG ([2.85, -2.08])!
 const holeUniform = floor.userData.hole as {value: T.Vector4} | undefined
 if (holeUniform) {
  holeUniform.value.set(2.85, -2.08, 0.54, 0.58)
 }

 // Shared materials
 const darkWoodMat = kit.track(new T.MeshStandardMaterial({color: '#4e3622', roughness: 0.78}))
 const warmWoodMat = kit.track(new T.MeshStandardMaterial({color: '#7d5b3a', roughness: 0.8}))
 const weatheredBlockMat = kit.track(new T.MeshStandardMaterial({color: '#7d7366', roughness: 0.9}))
 const bambooMat = kit.track(new T.MeshStandardMaterial({color: '#bfa167', roughness: 0.72}))
 const rattanWhiteMat = kit.track(new T.MeshStandardMaterial({color: '#e5dcc8', roughness: 0.74}))
 const greenBambooMat = kit.track(new T.MeshStandardMaterial({color: '#566d34', roughness: 0.62}))
 const thatchMat = pbr(kit, 'thatch_roof_angled', {repeat: [2.5, 1.8], side: T.DoubleSide})
 const dikeGrassMat = kit.track(new T.MeshStandardMaterial({color: '#42592b', roughness: 0.92}))
 const earthDikeMat = pbr(kit, 'red_dirt_mud_01', {repeat: [6, 1], color: '#6b4d35'})
 const redLateriteMat = pbr(kit, 'red_laterite_soil_stones', {repeat: [2, 2], color: '#7d4d32'})
 const yellowRimMat = kit.track(new T.MeshStandardMaterial({color: '#dfc13a', roughness: 0.68}))
 const seedlingGreenMat = kit.track(new T.MeshStandardMaterial({color: '#6ca636', roughness: 0.72}))
 const ripeRiceGoldMat = kit.track(new T.MeshStandardMaterial({color: '#d8aa42', roughness: 0.74}))
 const ironToolMat = kit.track(new T.MeshStandardMaterial({color: '#494e50', roughness: 0.46, metalness: 0.62}))
 const flameOuterMat = kit.track(
  new T.MeshBasicMaterial({color: '#ff7b24', transparent: true, opacity: 0.9, depthWrite: false}),
 )
 const flameInnerMat = kit.track(
  new T.MeshBasicMaterial({color: '#ffe38e', transparent: true, opacity: 0.96, depthWrite: false}),
 )

 // =========================================================================
 // 1. FULL MOON HALO & DRIFTING COUNTRYSIDE FIREFLIES (NORTH PADDY + SOUTH GROVE)
 // =========================================================================
 const moonHaloTex = kit.track(
  canvasTexture(128, 128, (c, w, h) => {
   const g = c.createRadialGradient(w / 2, h / 2, 6, w / 2, h / 2, w / 2)
   g.addColorStop(0, 'rgba(235, 246, 255, 0.95)')
   g.addColorStop(0.28, 'rgba(205, 228, 250, 0.42)')
   g.addColorStop(0.65, 'rgba(150, 190, 230, 0.12)')
   g.addColorStop(1, 'rgba(120, 160, 210, 0)')
   c.fillStyle = g
   c.fillRect(0, 0, w, h)
  }),
 )
 const moonHalo = new T.Sprite(
  kit.track(new T.SpriteMaterial({map: moonHaloTex, transparent: true, depthWrite: false, fog: false})),
 )
 moonHalo.position.set(-16, 13.5, -82)
 moonHalo.scale.set(16, 16, 1)
 root.add(moonHalo)

 const fireflyCount = 48
 const fireflyBase: [number, number, number, number][] = []
 const fireflyPos = new Float32Array(fireflyCount * 3)
 for (let i = 0; i < fireflyCount; i++) {
  const southHalf = i >= 34
  const fx = (rand() - 0.5) * 20
  const fy = 0.45 + rand() * 1.65
  const fz = southHalf ? 2.4 + rand() * 4.4 : -3.2 - rand() * 9.8
  fireflyBase.push([fx, fy, fz, rand() * Math.PI * 2])
  fireflyPos.set([fx, fy, fz], i * 3)
 }
 const fireflyGeo = kit.track(new T.BufferGeometry())
 const fireflyAttr = new T.BufferAttribute(fireflyPos, 3)
 fireflyGeo.setAttribute('position', fireflyAttr)
 const fireflies = new T.Points(
  fireflyGeo,
  kit.track(
   new T.PointsMaterial({
    map: moonHaloTex,
    color: '#e5f77c',
    size: 0.24,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.92,
    alphaTest: 0.02,
    blending: T.AdditiveBlending,
    depthWrite: false,
   }),
  ),
 )
 root.add(fireflies)

 // =========================================================================
 // 2. CONTINUOUS FLOODED RICE PADDIES, GRASSY BUNDS, GOLDEN PANICLES & SEEDLINGS
 // =========================================================================
 const paddyGroup = new T.Group()
 paddyGroup.name = 'S3_MOONLIT_PADDY_TERRACES'
 root.add(paddyGroup)

 // Single seamless reflective water surface over the depressed -0.32m paddy basin (ZERO dry dirt patches!)
 const paddyWater = new T.Mesh(
  kit.track(new T.PlaneGeometry(34, 14.2)),
  kit.track(new T.MeshStandardMaterial({color: '#1d3647', roughness: 0.08, metalness: 0.34})),
 )
 paddyWater.rotation.x = -Math.PI / 2
 paddyWater.position.set(0, 0.035, -11.2)
 paddyWater.receiveShadow = true
 paddyGroup.add(paddyWater)

 // Raised earthen & grassy bunds ("bờ mẫu") dividing the flooded plots cleanly from y = -0.30 up to y = 0.22
 addMesh(new T.BoxGeometry(28.2, 0.08, 0.64), dikeGrassMat, paddyGroup, [0, 0.23, -4.1])
 addMesh(new T.BoxGeometry(30, 0.5, 0.74), earthDikeMat, paddyGroup, [0, -0.04, -8.95])
 addMesh(new T.BoxGeometry(30, 0.08, 0.62), dikeGrassMat, paddyGroup, [0, 0.22, -8.95])
 addMesh(new T.BoxGeometry(30, 0.48, 0.72), earthDikeMat, paddyGroup, [0, -0.05, -14.6])
 addMesh(new T.BoxGeometry(30, 0.07, 0.58), dikeGrassMat, paddyGroup, [0, 0.2, -14.6])
 for (const bx of [-5.2, 4.85]) {
  addMesh(new T.BoxGeometry(0.68, 0.48, 10.6), earthDikeMat, paddyGroup, [bx, -0.05, -9.35])
  addMesh(new T.BoxGeometry(0.56, 0.08, 10.6), dikeGrassMat, paddyGroup, [bx, 0.21, -9.35])
 }

 // Natural wild grass tufts softening the paddy bund edges
 const bundGrassGeo = kit.geo('s3-bund-grass', () => {
  const g = cardClump(0.36)
  g.translate(0, 0.16, 0)
  return g
 })
 const bundGrassMat = kit.track(
  new T.MeshStandardMaterial({
   map: leafCard('bamboo', 0.22, 77),
   color: '#5c8236',
   alphaTest: 0.42,
   side: T.DoubleSide,
   roughness: 0.88,
  }),
 )
 const bundGrassPts: [number, number, number, number][] = []
 for (let i = 0; i < 120; i++) {
  const which = i % 3
  const gx = (rand() - 0.5) * 22
  const gz = which === 0 ? -4.1 + (rand() - 0.5) * 0.44 : which === 1 ? -8.95 + (rand() - 0.5) * 0.42 : -14.6 + (rand() - 0.5) * 0.4
  bundGrassPts.push([gx, 0.21, gz, rand() * 6.28])
 }
 const bundGrassIM = new T.InstancedMesh(bundGrassGeo, bundGrassMat, bundGrassPts.length)
 const m4 = new T.Matrix4()
 const q = new T.Quaternion()
 bundGrassPts.forEach(([gx, gy, gz, rot], i) => {
  q.setFromEuler(new T.Euler(0, rot, 0))
  m4.compose(new T.Vector3(gx, gy, gz), q, new T.Vector3(0.85, 0.7 + (i % 3) * 0.15, 0.85))
  bundGrassIM.setMatrixAt(i, m4)
 })
 paddyGroup.add(bundGrassIM)

 // Gracefully arched ripening golden rice stalks & drooping panicles along the left & right banks
 const stalkCurve = new T.CatmullRomCurve3([
  new T.Vector3(0, 0, 0),
  new T.Vector3(0.02, 0.24, 0.04),
  new T.Vector3(0.07, 0.44, 0.12),
  new T.Vector3(0.14, 0.52, 0.22),
 ])
 const stalkGeo = kit.geo('s3-arched-rice-stalk', () => new T.TubeGeometry(stalkCurve, 7, 0.012, 5, false))
 const earGeo = kit.geo('s3-drooping-rice-panicle', () => {
  const panicleCurve = new T.CatmullRomCurve3([
   new T.Vector3(0.11, 0.49, 0.18),
   new T.Vector3(0.17, 0.48, 0.27),
   new T.Vector3(0.22, 0.41, 0.34),
  ])
  return new T.TubeGeometry(panicleCurve, 6, 0.022, 6, false)
 })
 const ripeLocations: [number, number, number, number][] = []
 for (let i = 0; i < 180; i++) {
  const side = i < 110 ? -1 : 1
  const rx = side < 0 ? -9.2 + rand() * 5.6 : 2.3 + rand() * 6.0
  const rz = -3.82 - rand() * 0.55
  ripeLocations.push([rx, 0.22, rz, rand() * 6.28])
 }
 const stalkIM = new T.InstancedMesh(stalkGeo, seedlingGreenMat, ripeLocations.length)
 const earIM = new T.InstancedMesh(earGeo, ripeRiceGoldMat, ripeLocations.length)
 ripeLocations.forEach(([rx, ry, rz, yaw], idx) => {
  q.setFromEuler(new T.Euler(0, yaw, 0))
  const sc = 0.86 + (idx % 4) * 0.09
  m4.compose(new T.Vector3(rx, ry, rz), q, new T.Vector3(sc, sc, sc))
  stalkIM.setMatrixAt(idx, m4)
  earIM.setMatrixAt(idx, m4)
 })
 stalkIM.castShadow = true
 paddyGroup.add(stalkIM, earIM)

 // Neat flooded rows of young green transplanted rice seedlings ("mạ non vừa cấy") emerging from the water
 const tuftGeo = kit.geo('s3-seedling-tuft', () => {
  const g = cardClump(0.32)
  g.translate(0, 0.15, 0)
  return g
 })
 const tuftMat = kit.track(
  new T.MeshStandardMaterial({
   map: leafCard('bamboo', 0.22, 43),
   color: '#8ad149',
   alphaTest: 0.42,
   side: T.DoubleSide,
   roughness: 0.78,
  }),
 )
 const seedlingPts: [number, number, number][] = []
 for (let gz = -4.68; gz > -8.48; gz -= 0.38) {
  for (let gx = -4.75; gx <= 4.45; gx += 0.36) {
   if (gx > -2.85 && gx < -1.45 && gz > -5.9 && gz < -4.5) continue
   if (gx > -0.25 && gx < 1.15 && gz > -6.3 && gz < -4.8) continue
   seedlingPts.push([gx + (rand() - 0.5) * 0.05, 0.032, gz + (rand() - 0.5) * 0.05])
  }
 }
 for (let gz = -9.52; gz > -14.1; gz -= 0.5) {
  for (let gx = -8.5; gx <= 7.5; gx += 0.5) {
   seedlingPts.push([gx + (rand() - 0.5) * 0.08, 0.032, gz + (rand() - 0.5) * 0.08])
  }
 }
 const seedlingIM = new T.InstancedMesh(tuftGeo, tuftMat, seedlingPts.length)
 seedlingPts.forEach(([sx, sy, sz], i) => {
  q.setFromEuler(new T.Euler(0, (i * 1.7) % 6.28, 0))
  m4.compose(new T.Vector3(sx, sy, sz), q, new T.Vector3(0.86, 0.8 + (i % 3) * 0.12, 0.86))
  seedlingIM.setMatrixAt(i, m4)
 })
 paddyGroup.add(seedlingIM)

 // =========================================================================
 // 3. FLAMING BAMBOO TORCHES ("ĐUỐC ỐNG TRE ĐÊM TRĂNG")
 // =========================================================================
 const glowDiscTex = kit.track(
  canvasTexture(64, 64, (c, w, h) => {
   const g = c.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2)
   g.addColorStop(0, 'rgba(255, 184, 88, 0.58)')
   g.addColorStop(0.5, 'rgba(255, 136, 40, 0.2)')
   g.addColorStop(1, 'rgba(255, 110, 20, 0)')
   c.fillStyle = g
   c.fillRect(0, 0, w, h)
  }),
 )
 const waterReflectMat = kit.track(
  new T.MeshBasicMaterial({map: glowDiscTex, transparent: true, depthWrite: false}),
 )

 const createBambooTorch = (
  x: number,
  y: number,
  z: number,
  height = 1.08,
  withLight = true,
  waterReflectZ?: number,
 ) => {
  const tg = new T.Group()
  tg.position.set(x, y, z)
  paddyGroup.add(tg)
  addMesh(new T.CylinderGeometry(0.024, 0.028, height, 8), greenBambooMat, tg, [0, height * 0.5, 0])
  addMesh(new T.CylinderGeometry(0.034, 0.026, 0.09, 8), darkWoodMat, tg, [0, height + 0.02, 0])
  const outer = new T.Mesh(kit.geo('s3-torch-outer', () => new T.ConeGeometry(0.052, 0.22, 8)), flameOuterMat)
  outer.position.set(0, height + 0.15, 0)
  tg.add(outer)
  const inner = new T.Mesh(kit.geo('s3-torch-inner', () => new T.ConeGeometry(0.03, 0.14, 7)), flameInnerMat)
  inner.position.set(0, height + 0.12, 0)
  tg.add(inner)
  const halo = new T.Sprite(
   kit.track(
    new T.SpriteMaterial({
     map: glowDiscTex,
     color: '#ffaa4c',
     transparent: true,
     opacity: 0.8,
     blending: T.AdditiveBlending,
     depthWrite: false,
    }),
   ),
  )
  halo.position.set(0, height + 0.15, 0)
  halo.scale.set(0.56, 0.68, 1)
  tg.add(halo)

  let light: T.PointLight | undefined
  if (withLight) {
   light = new T.PointLight('#ff9844', 2.55, 8.2, 1.5)
   light.position.set(0, height + 0.22, 0)
   tg.add(light)
  }
  if (waterReflectZ !== undefined) {
   const refl = new T.Mesh(
    kit.geo('s3-water-refl', () => new T.PlaneGeometry(1.4, 2.3).rotateX(-Math.PI / 2)),
    waterReflectMat,
   )
   refl.position.set(x, 0.04, waterReflectZ)
   paddyGroup.add(refl)
  }
  flames.push({outer, inner, light, baseIntensity: 2.55, phase: flames.length * 1.45})
 }

 createBambooTorch(-4.35, 0.22, -4.08, 1.06, true, -5.25)
 createBambooTorch(-1.45, 0.22, -4.08, 1.12, true, -5.25)
 createBambooTorch(1.75, 0.22, -4.08, 1.08, true, -5.25)
 createBambooTorch(4.25, 0.18, -3.85, 1.05, false)
 createBambooTorch(-2.85, 0.22, -8.95, 1.12, true, -7.8)
 createBambooTorch(1.45, 0.22, -8.95, 1.1, false, -7.8)

 // =========================================================================
 // 4. PADDY TRANSPLANTERS WITH FANNED SEEDLING SHEAVES & CHANT VILLAGERS
 // =========================================================================
 const makeSeedlingBundle = () => {
  const b = new T.Group()
  // Natural fanned sheaf of 7 slender green rice seedlings tied at waist above muddy root ball!
  for (let k = 0; k < 7; k++) {
   const ang = (k / 7) * Math.PI * 2
   const spread = k === 0 ? 0 : 0.18
   const blade = addMesh(new T.ConeGeometry(0.011, 0.24, 5), seedlingGreenMat, b, [
    Math.cos(ang) * 0.014,
    0.08,
    Math.sin(ang) * 0.014,
   ])
   blade.rotation.set(Math.sin(ang) * spread, 0, -Math.cos(ang) * spread)
  }
  addMesh(new T.TorusGeometry(0.026, 0.005, 5, 12).rotateX(Math.PI / 2), yellowRimMat, b, [0, 0.005, 0])
  const roots = addMesh(new T.SphereGeometry(0.034, 7, 6), earthDikeMat, b, [0, -0.04, 0])
  roots.scale.set(1, 1.15, 1)
  return b
 }

 const spawnTransplanter = (
  x: number,
  z: number,
  rotY: number,
  body: 'male' | 'female',
  top: string,
  hat: 'taibeo' | 'non' | undefined,
  scarf: boolean,
  phase: number,
 ) => {
  const wrap = new T.Group()
  wrap.position.set(x, -0.13, z)
  wrap.rotation.y = rotY
  paddyGroup.add(wrap)

  // Concentric water ripple rings right on the 0.035m water surface (`-0.13 + 0.168 = 0.038`)!
  const ripple = new T.Mesh(
   kit.geo('s3-ankle-ripple', () => new T.RingGeometry(0.17, 0.27, 22).rotateX(-Math.PI / 2)),
   kit.track(new T.MeshBasicMaterial({color: '#92bdd4', transparent: true, opacity: 0.34, depthWrite: false})),
  )
  ripple.position.y = 0.168
  wrap.add(ripple)

  const actor = createRigActor(wrap, kit, {
   body,
   height: body === 'female' ? 1.54 : 1.62,
   skin: '#bf8f6b',
   hair: body === 'female' ? 'Hair_Buns' : 'Hair_SimpleParted',
   hairColor: '#16120e',
   clothing: {top, bottom: '#1b1a18', hat, scarf},
   idle: 'Crouch_Idle_Loop',
   sample: true,
  })
  actor.contact.visible = false
  actor.g.rotation.x = 0.36

  const bundle = makeSeedlingBundle()
  bundle.position.set(0.17, 0.55, 0.3)
  bundle.rotation.set(0.55, 0, -0.25)
  wrap.add(bundle)

  const leftGoal = new T.Object3D()
  leftGoal.position.set(0.17, 0.55, 0.3)
  wrap.add(leftGoal)

  const rightGoal = new T.Object3D()
  rightGoal.position.set(-0.14, 0.48, 0.35)
  wrap.add(rightGoal)

  ikActors.push({
   actor,
   wrap,
   leftGoal,
   rightGoal,
   animate: (t, reduced, alert) => {
    const dip = reduced || alert ? 0 : Math.sin(t * 2.6 + phase) * 0.05
    rightGoal.position.y = 0.48 + dip
    actor.g.rotation.x = alert ? 0.06 : 0.36 - dip * 0.3
   },
  })
 }

 spawnTransplanter(-2.15, -5.05, 0.38, 'female', '#52342a', 'taibeo', true, 0)
 spawnTransplanter(0.48, -5.35, -0.42, 'female', '#6c383b', undefined, true, 2.1)
 spawnTransplanter(-0.85, -6.95, 0.18, 'female', '#3d2b22', 'non', false, 4.0)

 // Woman on the grassy dike in rose-magenta áo bà ba holding fanned seedling sheaf naturally at waist height
 const dikeRoseWrap = new T.Group()
 dikeRoseWrap.position.set(-3.45, 0.22, -4.08)
 dikeRoseWrap.rotation.y = 0.95
 paddyGroup.add(dikeRoseWrap)
 const dikeRoseWoman = createRigActor(dikeRoseWrap, kit, {
  body: 'female',
  height: 1.55,
  skin: '#c69672',
  hair: 'Hair_Buns',
  hairColor: '#15110d',
  clothing: {top: '#9e2b56', bottom: '#191817', scarf: false},
  idle: 'Idle_Loop',
  sample: true,
 })
 dikeRoseWoman.contact.visible = false
 const roseBundle = makeSeedlingBundle()
 roseBundle.position.set(0.02, 1.07, 0.23)
 roseBundle.rotation.set(0.35, 0, -0.85)
 dikeRoseWrap.add(roseBundle)
 const dikeRoseLeft = new T.Object3D()
 dikeRoseLeft.position.set(0.14, 1.08, 0.22)
 dikeRoseWrap.add(dikeRoseLeft)
 const dikeRoseRight = new T.Object3D()
 dikeRoseRight.position.set(-0.1, 1.06, 0.23)
 dikeRoseWrap.add(dikeRoseRight)
 ikActors.push({actor: dikeRoseWoman, wrap: dikeRoseWrap, leftGoal: dikeRoseLeft, rightGoal: dikeRoseRight})

 // Young woman chant responder ("hò đối đáp") beside A10_CHANT on the dike
 const chantPartner = createRigActor(paddyGroup, kit, {
  body: 'female',
  height: 1.54,
  skin: '#c2936f',
  hair: 'Hair_Buns',
  hairColor: '#16120e',
  clothing: {top: '#4e3429', bottom: '#181716', hat: 'non', scarf: true},
  idle: 'Idle_Talking_Loop',
  sample: true,
 })
 chantPartner.g.position.set(1.55, heightAt(1.55, -2.55), -2.55)
 chantPartner.g.rotation.y = -0.55

 // =========================================================================
 // 5. GOLDEN STRAW STACK, GOURD TRELLIS & ANATOMICAL WATER BUFFALO WITH FLUTE HERDBOY
 // =========================================================================
 const strawArea = new T.Group()
 strawArea.position.set(-6.55, 0.2, -4.45)
 paddyGroup.add(strawArea)

 const strawTex = kit.track(
  canvasTexture(256, 256, (c, w, h) => {
   c.fillStyle = '#bd9442'
   c.fillRect(0, 0, w, h)
   for (let i = 0; i < 1800; i++) {
    const x = rand() * w
    const y = rand() * h
    c.strokeStyle = rand() > 0.45 ? 'rgba(226, 186, 98, 0.65)' : 'rgba(136, 98, 38, 0.55)'
    c.lineWidth = 1.3
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(x + (rand() - 0.5) * 6, y + 14 + rand() * 18)
    c.stroke()
   }
  }),
 )
 strawTex.wrapS = strawTex.wrapT = T.RepeatWrapping
 strawTex.repeat.set(3, 2)
 const strawMat = kit.track(new T.MeshStandardMaterial({map: strawTex, roughness: 0.92}))

 const strawProfile = [
  [0, 0],
  [0.98, 0],
  [1.06, 0.55],
  [0.92, 1.25],
  [0.58, 1.88],
  [0.18, 2.28],
  [0, 2.36],
 ].map(([x, y]) => new T.Vector2(x, y))
 addMesh(new T.LatheGeometry(strawProfile, 24), strawMat, strawArea, [0, 0, 0])
 addMesh(new T.CylinderGeometry(0.036, 0.045, 2.85, 8), bambooMat, strawArea, [0, 1.42, 0])

 // Bamboo gourd trellis ("giàn bầu bí xanh")
 const trellis = new T.Group()
 trellis.position.set(1.65, 0, 0.15)
 strawArea.add(trellis)
 for (const [tx, tz] of [[-0.65, -0.45], [0.65, -0.45], [-0.65, 0.45], [0.65, 0.45]] as const) {
  addMesh(new T.CylinderGeometry(0.028, 0.034, 1.88, 7), greenBambooMat, trellis, [tx, 0.94, tz])
 }
 for (let r = -2; r <= 2; r++) {
  addMesh(
   new T.CylinderGeometry(0.016, 0.016, 1.55, 6).rotateZ(Math.PI / 2),
   bambooMat,
   trellis,
   [0, 1.88, r * 0.22],
  )
 }
 const gourdMat = kit.track(new T.MeshStandardMaterial({color: '#9ec45a', roughness: 0.62}))
 for (let gIdx = 0; gIdx < 5; gIdx++) {
  const gx = -0.42 + gIdx * 0.22
  const gz = ((gIdx % 2) - 0.5) * 0.36
  addMesh(new T.SphereGeometry(0.18, 8, 6), dikeGrassMat, trellis, [gx, 1.92, gz]).scale.set(1.4, 0.4, 1.2)
  addMesh(new T.CylinderGeometry(0.028, 0.046, 0.24, 10), gourdMat, trellis, [gx, 1.68, gz])
 }

 // Two villagers in sky-blue & indigo áo bà ba chatting on the dike beside the straw stack
 for (const [vx, vz, vrot, topCol] of [
  [-0.55, 0.85, 0.45, '#2b78ad'],
  [0.12, 0.88, -0.35, '#315296'],
 ] as const) {
  const vActor = createRigActor(strawArea, kit, {
   body: 'female',
   height: 1.53,
   skin: '#c39470',
   hair: 'Hair_Buns',
   hairColor: '#16120e',
   clothing: {top: topCol, bottom: '#181716', scarf: false},
   idle: 'Idle_Talking_Loop',
   sample: true,
  })
  vActor.g.position.set(vx, 0, vz)
  vActor.g.rotation.y = vrot
  vActor.contact.visible = false
 }

 // Anatomical Southern Black Water Buffalo ("Con trâu Nam Bộ") standing on the raised grassy mid-dike!
 const buffaloGroup = new T.Group()
 buffaloGroup.position.set(-0.95, 0.22, -8.95)
 buffaloGroup.rotation.y = 1.38
 paddyGroup.add(buffaloGroup)

 const buffaloHideMat = kit.track(new T.MeshStandardMaterial({color: '#2c3035', roughness: 0.62, metalness: 0.08}))
 const buffaloMuzzleMat = kit.track(new T.MeshStandardMaterial({color: '#202327', roughness: 0.5}))
 const hornMat = kit.track(new T.MeshStandardMaterial({color: '#191b1f', roughness: 0.42}))

 // Sculpted ribcage, shoulder hump, hindquarters & sloped neck with dewlap
 const ribcage = addMesh(new T.SphereGeometry(0.42, 18, 14), buffaloHideMat, buffaloGroup, [0, 0.88, 0.02])
 ribcage.scale.set(0.84, 0.86, 1.48)
 const shoulderHump = addMesh(new T.SphereGeometry(0.36, 16, 12), buffaloHideMat, buffaloGroup, [0, 0.96, 0.46])
 shoulderHump.scale.set(0.82, 0.94, 0.95)
 const hindquarters = addMesh(new T.SphereGeometry(0.37, 16, 12), buffaloHideMat, buffaloGroup, [0, 0.9, -0.48])
 hindquarters.scale.set(0.82, 0.88, 0.92)
 const neck = addMesh(new T.CylinderGeometry(0.18, 0.26, 0.46, 12), buffaloHideMat, buffaloGroup, [0, 0.94, 0.74])
 neck.rotation.x = 1.18

 // 4 articulated two-segment anatomical legs (thigh/upper + hock/cannon + cloven hoof)
 for (const [lx, lz, isFront] of [
  [-0.21, 0.48, true],
  [0.21, 0.48, true],
  [-0.22, -0.5, false],
  [0.22, -0.5, false],
 ] as const) {
  const upper = addMesh(
   new T.CylinderGeometry(isFront ? 0.1 : 0.12, 0.068, 0.44, 10),
   buffaloHideMat,
   buffaloGroup,
   [lx, 0.58, lz],
  )
  upper.rotation.x = isFront ? 0.06 : -0.1
  const shank = addMesh(new T.CylinderGeometry(0.058, 0.046, 0.4, 9), buffaloHideMat, buffaloGroup, [
   lx,
   0.22,
   lz + (isFront ? 0.02 : -0.04),
  ])
  shank.rotation.x = isFront ? -0.04 : 0.08
  addMesh(new T.CylinderGeometry(0.054, 0.062, 0.06, 9), hornMat, buffaloGroup, [
   lx,
   0.03,
   lz + (isFront ? 0.03 : -0.02),
  ])
 }

 // Swishing buffalo tail at rear
 const tailCurve = new T.CatmullRomCurve3([
  new T.Vector3(0, 0.94, -0.82),
  new T.Vector3(0.04, 0.68, -0.94),
  new T.Vector3(0.08, 0.42, -0.9),
 ])
 addMesh(new T.TubeGeometry(tailCurve, 8, 0.016, 6, false), buffaloHideMat, buffaloGroup)

 // Sculpted head, broad muzzle, ears & wide sweeping crescent horns
 const bufHead = new T.Group()
 bufHead.position.set(0, 0.96, 0.94)
 buffaloGroup.add(bufHead)
 addMesh(new T.SphereGeometry(0.19, 14, 12), buffaloHideMat, bufHead, [0, 0.02, 0.04]).scale.set(0.88, 0.82, 1.15)
 const muzzle = addMesh(new T.BoxGeometry(0.21, 0.15, 0.24), buffaloMuzzleMat, bufHead, [0, -0.04, 0.2])
 muzzle.rotation.x = 0.18
 for (const side of [-1, 1] as const) {
  const ear = addMesh(new T.SphereGeometry(0.075, 8, 6), buffaloHideMat, bufHead, [side * 0.2, 0.03, -0.02])
  ear.scale.set(1.35, 0.42, 0.65)
  ear.rotation.z = -side * 0.28
  const hornCurve = new T.CatmullRomCurve3([
   new T.Vector3(side * 0.13, 0.08, 0.02),
   new T.Vector3(side * 0.38, 0.09, -0.06),
   new T.Vector3(side * 0.48, 0.19, -0.24),
   new T.Vector3(side * 0.35, 0.3, -0.35),
  ])
  addMesh(new T.TubeGeometry(hornCurve, 14, 0.03, 8, false), hornMat, bufHead)
 }

 // Herdboy ("mục đồng") seated astride the buffalo playing a bamboo flute ("sáo trúc")
 // Note: r2Actors grounds sandals to actor.g.position.y vs worldY, so keep herdboyWrap at world y = 0 and set herdboy.g.position.y = 1.02!
 const herdboyWrap = new T.Group()
 herdboyWrap.position.set(0, -0.22, 0.04)
 buffaloGroup.add(herdboyWrap)
 const herdboy = createRigActor(herdboyWrap, kit, {
  body: 'male',
  height: 1.32,
  skin: '#be8e6a',
  hair: 'Hair_SimpleParted',
  hairColor: '#16120e',
  clothing: {top: '#3d2c22', bottom: '#191817', hat: 'non'},
  idle: 'Sitting_Idle_Loop',
  sample: true,
 })
 herdboy.g.position.set(0, 1.02, 0)
 herdboy.contact.visible = false
 addMesh(
  new T.CylinderGeometry(0.008, 0.008, 0.34, 7).rotateZ(Math.PI / 2),
  bambooMat,
  herdboyWrap,
  [-0.04, 1.68, 0.16],
 )
 const hbLeft = new T.Object3D()
 hbLeft.position.set(0.08, 1.66, 0.15)
 herdboyWrap.add(hbLeft)
 const hbRight = new T.Object3D()
 hbRight.position.set(-0.07, 1.67, 0.16)
 herdboyWrap.add(hbRight)
 ikActors.push({actor: herdboy, wrap: herdboyWrap, leftGoal: hbLeft, rightGoal: hbRight})

 // =========================================================================
 // 6. AUTHENTIC NATURAL-STRAW SEDGE-MAT BAMBOO WEAVING ON A05 (EXACT MATCH TO IMAGE 2)
 // =========================================================================
 const sedgeMatTex = kit.track(
  canvasTexture(512, 512, (c, w, h) => {
   c.fillStyle = '#b79c68'
   c.fillRect(0, 0, w, h)
   // Fine natural herringbone/twill woven rush-straw texture ("chiếu cói mộc đan khít")
   for (let y = 0; y < h; y += 4) {
    for (let x = 0; x < w; x += 8) {
     const shift = ((y / 4) % 2) * 4
     c.fillStyle = (x + y) % 16 === 0 ? '#c7ae7a' : '#a68b58'
     c.fillRect((x + shift) % w, y, 6, 3)
    }
   }
   // Subtle stitched straw hem along natural edges (no garish red border!)
   c.fillStyle = 'rgba(138, 110, 66, 0.55)'
   c.fillRect(0, 0, w, 6)
   c.fillRect(0, h - 6, w, 6)
   c.fillRect(0, 0, 6, h)
   c.fillRect(w - 6, 0, 6, h)
  }),
 )
 sedgeMatTex.wrapS = sedgeMatTex.wrapT = T.RepeatWrapping
 sedgeMatTex.repeat.set(2, 2)
 const sedgeMatMaterial = kit.track(new T.MeshStandardMaterial({map: sedgeMatTex, roughness: 0.9}))

 // Twin overlapping natural straw sedge mats bridging A05_STRIPS and A05_WEAVE (Image 2!)
 const matRight = addMesh(new T.BoxGeometry(1.78, 0.014, 1.44), sedgeMatMaterial, a05Strips, [-0.96, 0.012, 0.58])
 matRight.rotation.y = 0.08
 const matMain = addMesh(new T.BoxGeometry(1.76, 0.016, 1.42), sedgeMatMaterial, a05Strips, [0, 0.018, 0])
 matMain.rotation.y = -0.03

 // Small weathered grey-brown wooden block ("đòn gỗ mộc thấp") right under NPC_WEAVER's seat (Image 2!)
 addMesh(new T.BoxGeometry(0.24, 0.095, 0.17), weatheredBlockMat, a05Strips, [0, 0.058, -0.58])

 // Short cream-white pillar wax candle on the front-left of the sedge mat + scattered thin bamboo splints (Image 2!)
 const candleGroup = new T.Group()
 candleGroup.position.set(0.36, 0.026, 0.44)
 a05Strips.add(candleGroup)
 addMesh(
  new T.CylinderGeometry(0.028, 0.03, 0.095, 16),
  kit.track(
   new T.MeshStandardMaterial({color: '#faf4e4', roughness: 0.36, emissive: '#5a4320', emissiveIntensity: 0.35}),
  ),
  candleGroup,
  [0, 0.048, 0],
 )
 const candleOuter = new T.Mesh(
  kit.geo('s3-candle-outer', () => new T.ConeGeometry(0.016, 0.055, 8)),
  flameOuterMat,
 )
 candleOuter.position.set(0, 0.122, 0)
 candleGroup.add(candleOuter)
 const candleInner = new T.Mesh(
  kit.geo('s3-candle-inner', () => new T.ConeGeometry(0.009, 0.036, 7)),
  flameInnerMat,
 )
 candleInner.position.set(0, 0.114, 0)
 candleGroup.add(candleInner)
 const candleHalo = new T.Sprite(
  kit.track(
   new T.SpriteMaterial({
    map: glowDiscTex,
    color: '#ffd07a',
    transparent: true,
    opacity: 0.72,
    blending: T.AdditiveBlending,
    depthWrite: false,
   }),
  ),
 )
 candleHalo.position.set(0, 0.122, 0)
 candleHalo.scale.set(0.24, 0.28, 1)
 candleGroup.add(candleHalo)
 const candleLight = new T.PointLight('#ffcf7c', 1.35, 3.4, 1.7)
 candleLight.position.set(0, 0.17, 0)
 candleGroup.add(candleLight)
 flames.push({outer: candleOuter, inner: candleInner, light: candleLight, baseIntensity: 1.35, phase: 0.7})

 // Pair of slipped-off black dép râu cao su resting casually at the back-right edge of the mat (Image 2!)
 for (const [sIdx, sx, sz, srot] of [
  [0, -0.68, -0.54, 0.48],
  [1, -0.53, -0.58, 0.16],
 ] as const) {
  const s = createRubberSandal(kit, {withStraps: true, leftFoot: sIdx === 0, scale: 0.86}).group
  s.position.set(sx, 0.026, sz)
  s.rotation.y = srot
  a05Strips.add(s)
 }

 // Authentic flat sheaves & loose fanned-out thin 3mm bamboo splints ("bó nan tre vót mảnh" — NO thick cylinders!)
 const makeThinSplintSheaf = (parent: T.Object3D, x: number, y: number, z: number, rotY: number) => {
  const sh = new T.Group()
  sh.position.set(x, y, z)
  sh.rotation.y = rotY
  parent.add(sh)
  for (let s = 0; s < 14; s++) {
   const strip = addMesh(new T.BoxGeometry(0.68, 0.003, 0.01), bambooMat, sh, [
    (s % 3) * 0.015,
    (s % 4) * 0.0032,
    (s - 6.5) * 0.011,
   ])
   strip.rotation.y = (s - 6.5) * 0.022
  }
 }
 makeThinSplintSheaf(a05Strips, 0.48, 0.028, 0.08, 0.34)
 makeThinSplintSheaf(a05Strips, 0.64, 0.024, 0.46, -0.18)
 makeThinSplintSheaf(a05Weave, -0.18, 0.028, 0.36, -0.42)

 // Unfinished wide round bamboo winnowing tray ("vành nong / nia tròn đan mắt cáo mảnh" — Image 2 foreground-right!)
 const nongTray = new T.Group()
 nongTray.position.set(-0.26, 0.038, 0.56)
 nongTray.rotation.set(0.05, 0.25, -0.04)
 a05Weave.add(nongTray)
 addMesh(new T.TorusGeometry(0.31, 0.014, 8, 28).rotateX(Math.PI / 2), bambooMat, nongTray, [0, 0.014, 0])
 for (let k = -7; k <= 7; k++) {
  const halfChord = Math.sqrt(Math.max(0.01, 0.3 * 0.3 - k * 0.036 * (k * 0.036))) * 1.92
  addMesh(new T.BoxGeometry(halfChord, 0.0025, 0.01), bambooMat, nongTray, [0, 0.006, k * 0.036])
  addMesh(new T.BoxGeometry(0.01, 0.0025, halfChord), bambooMat, nongTray, [k * 0.036, 0.009, 0])
 }

 // Stacked deep bamboo baskets with golden bamboo rims ("thúng tre cạp vành vàng") + nested small rattan-lashed strainers ("rổ cạp mây trắng")!
 for (let stack = 0; stack < 2; stack++) {
  const by = 0.08 + stack * 0.11
  addMesh(new T.CylinderGeometry(0.24, 0.15, 0.17, 20), bambooMat, a05Weave, [-0.58, by, -0.28])
  addMesh(new T.TorusGeometry(0.24, 0.015, 7, 22).rotateX(Math.PI / 2), yellowRimMat, a05Weave, [
   -0.58,
   by + 0.085,
   -0.28,
  ])
 }
 for (let rStack = 0; rStack < 2; rStack++) {
  const ry = 0.055 + rStack * 0.055
  addMesh(new T.CylinderGeometry(0.145, 0.09, 0.09, 16), bambooMat, a05Weave, [-0.46, ry, 0.06])
  addMesh(new T.TorusGeometry(0.145, 0.011, 6, 18).rotateX(Math.PI / 2), rattanWhiteMat, a05Weave, [
   -0.46,
   ry + 0.045,
   0.06,
  ])
 }

 // =========================================================================
 // 7. LIBERATION NIGHT INFORMATION PAVILION ("TRẠM THÔNG TIN LOA TAY & BẢNG ĐEN")
 // =========================================================================
 const infoPavilion = new T.Group()
 infoPavilion.name = 'S3_LIBERATION_INFO_PAVILION'
 infoPavilion.position.set(6.25, heightAt(6.25, -2.55), -2.55)
 infoPavilion.rotation.y = -1.25
 root.add(infoPavilion)

 addMesh(
  new T.BoxGeometry(4.5, 0.22, 2.75),
  kit.track(new T.MeshStandardMaterial({color: '#8e7d67', roughness: 0.94})),
  infoPavilion,
  [0, 0.11, 0],
 )
 for (const [px, pz] of [
  [-2.05, -1.18],
  [0, -1.18],
  [2.05, -1.18],
  [-2.05, 1.18],
  [-0.25, 1.18],
  [2.05, 1.18],
 ] as const) {
  addMesh(new T.CylinderGeometry(0.068, 0.08, 2.22, 9), darkWoodMat, infoPavilion, [px, 1.32, pz])
 }
 for (const [rx, rw] of [
  [-1.15, 1.65],
  [1.22, 1.55],
 ] as const) {
  addMesh(new T.CylinderGeometry(0.022, 0.022, rw, 7).rotateZ(Math.PI / 2), bambooMat, infoPavilion, [rx, 0.92, 1.18])
  addMesh(new T.CylinderGeometry(0.018, 0.018, rw, 7).rotateZ(Math.PI / 2), bambooMat, infoPavilion, [rx, 0.54, 1.18])
 }
 addMesh(new T.CylinderGeometry(0.055, 0.055, 0.34, 9).rotateZ(Math.PI / 2), bambooMat, infoPavilion, [
  -2.08,
  1.48,
  1.24,
 ])

 for (const side of [-1, 1] as const) {
  const slope = addMesh(new T.BoxGeometry(5.05, 0.14, 1.92), thatchMat, infoPavilion, [0, 2.68, side * 0.74])
  slope.rotation.x = side * 0.46
 }
 addMesh(new T.CylinderGeometry(0.12, 0.12, 5.1, 8).rotateZ(Math.PI / 2), thatchMat, infoPavilion, [0, 3.16, 0])
 const pavLight = new T.PointLight('#ffdf9e', 3.1, 7.2, 1.5)
 pavLight.position.set(0.15, 2.15, 0.45)
 infoPavilion.add(pavLight)

 const nlfFlagTex = kit.track(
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
  kit.track(new T.MeshStandardMaterial({map: nlfFlagTex, roughness: 0.78, side: T.DoubleSide})),
  infoPavilion,
  [0.32, 2.02, -0.92],
 )

 const makeChalkboard = (x: number, z: number, rotY: number, heading: string, lines: string[]) => {
  const tex = kit.track(
   canvasTexture(384, 256, (c, w, h) => {
    c.fillStyle = '#1f2624'
    c.fillRect(0, 0, w, h)
    c.strokeStyle = '#755436'
    c.lineWidth = 10
    c.strokeRect(5, 5, w - 10, h - 10)
    c.fillStyle = '#f4f2e8'
    c.font = 'bold 25px "Segoe UI", Arial, sans-serif'
    c.textAlign = 'center'
    c.fillText(heading, w / 2, 44)
    c.strokeStyle = 'rgba(244, 242, 232, 0.55)'
    c.lineWidth = 2
    c.beginPath()
    c.moveTo(48, 56)
    c.lineTo(w - 48, 56)
    c.stroke()
    c.textAlign = 'left'
    c.font = '18px "Segoe UI", Arial, sans-serif'
    lines.forEach((ln, idx) => {
     c.fillText(ln, 24, 92 + idx * 34)
    })
   }),
  )
  const bg = new T.Group()
  bg.position.set(x, 1.34, z)
  bg.rotation.y = rotY
  infoPavilion.add(bg)
  addMesh(new T.PlaneGeometry(1.26, 0.84), kit.track(new T.MeshStandardMaterial({map: tex, roughness: 0.72})), bg)
  addMesh(new T.BoxGeometry(1.3, 0.88, 0.03), darkWoodMat, bg, [0, 0, -0.02])
 }

 makeChalkboard(0.32, -0.88, 0, 'THÔNG BÁO', [
  '• Đêm hội tòng quân xã Phú Mỹ Hưng',
  '• Lịch trực gác & cấy lúa đêm trăng',
  '• Đón đoàn văn công về biểu diễn',
  '• Bà con giữ kín ánh đèn khi có động',
 ])
 makeChalkboard(1.52, -0.58, -0.32, 'TIẾN ĐỘ ĐÀO ĐỊA ĐẠO', [
  '• Ấp Bến Đình: hoàn thành 420m hầm',
  '• Ấp Phú Hòa: nối thông hào chữ Z',
  '• Tổ đan sọt & rèn cuốc vượt mức',
  '• Quyết giữ vững vùng giải phóng!',
 ])

 addMesh(new T.BoxGeometry(1.05, 0.045, 0.62), bambooMat, infoPavilion, [-1.18, 0.76, -0.18])
 for (const [lx, lz] of [[-1.62, -0.42], [-0.74, -0.42], [-1.62, 0.06], [-0.74, 0.06]] as const) {
  addMesh(new T.CylinderGeometry(0.024, 0.024, 0.54, 7), bambooMat, infoPavilion, [lx, 0.49, lz])
 }

 const lanternHolder = createRigActor(infoPavilion, kit, {
  body: 'male',
  height: 1.63,
  skin: '#be8f6b',
  hair: 'Hair_SimpleParted',
  hairColor: '#16120e',
  clothing: {top: '#5f696e', bottom: '#191817', headScarf: true},
  idle: 'Idle_Loop',
  sample: true,
 })
 lanternHolder.g.position.set(-1.12, 0.22, 0.48)
 lanternHolder.g.rotation.y = 0.72
 lanternHolder.contact.visible = false
 createHurricaneLantern(infoPavilion, kit, [-0.84, 1.38, 0.6], {scale: 0.88, lit: true, intensity: 1.6, distance: 4.2})
 const lhLeft = new T.Object3D()
 lhLeft.position.set(-0.84, 1.58, 0.6)
 infoPavilion.add(lhLeft)
 const lhRight = new T.Object3D()
 lhRight.position.set(-1.26, 1.06, 0.56)
 infoPavilion.add(lhRight)
 ikActors.push({actor: lanternHolder, wrap: infoPavilion, leftGoal: lhLeft, rightGoal: lhRight})

 const bulletinReader = createRigActor(infoPavilion, kit, {
  body: 'male',
  height: 1.64,
  skin: '#c0906c',
  hair: 'Hair_SimpleParted',
  hairColor: '#15110d',
  clothing: {top: '#1f1e1c', bottom: '#181716', scarf: true},
  idle: 'Idle_Talking_Loop',
  sample: true,
 })
 bulletinReader.g.position.set(-0.46, 0.22, 0.52)
 bulletinReader.g.rotation.y = 0.1
 bulletinReader.contact.visible = false
 const paperSheet = addMesh(
  new T.BoxGeometry(0.28, 0.21, 0.012),
  kit.track(new T.MeshStandardMaterial({color: '#dfd2b2', roughness: 0.88})),
  infoPavilion,
  [-0.46, 1.38, 0.82],
 )
 paperSheet.rotation.x = -0.32
 const brLeft = new T.Object3D()
 brLeft.position.set(-0.33, 1.36, 0.8)
 infoPavilion.add(brLeft)
 const brRight = new T.Object3D()
 brRight.position.set(-0.59, 1.36, 0.8)
 infoPavilion.add(brRight)
 ikActors.push({actor: bulletinReader, wrap: infoPavilion, leftGoal: brLeft, rightGoal: brRight})

 const megaphoneWrap = new T.Group()
 megaphoneWrap.position.set(1.74, 0.22, 0.56)
 megaphoneWrap.rotation.y = -1.18
 infoPavilion.add(megaphoneWrap)
 const megaphoneCaller = createRigActor(megaphoneWrap, kit, {
  body: 'female',
  height: 1.56,
  skin: '#c49571',
  hair: 'Hair_Buns',
  hairColor: '#15110d',
  clothing: {top: '#1d1c1a', bottom: '#171615', headScarf: true},
  idle: 'Idle_Talking_Loop',
  sample: true,
 })
 megaphoneCaller.contact.visible = false
 const megaphone = addMesh(
  new T.CylinderGeometry(0.032, 0.12, 0.72, 18, 1, true).rotateX(Math.PI / 2),
  kit.track(new T.MeshStandardMaterial({color: '#34383b', roughness: 0.42, metalness: 0.58, side: T.DoubleSide})),
  megaphoneWrap,
  [0, 1.38, 0.36],
 )
 megaphone.rotation.x = -0.24
 const mcLeft = new T.Object3D()
 mcLeft.position.set(0.09, 1.26, 0.22)
 megaphoneWrap.add(mcLeft)
 const mcRight = new T.Object3D()
 mcRight.position.set(-0.08, 1.32, 0.28)
 megaphoneWrap.add(mcRight)
 ikActors.push({actor: megaphoneCaller, wrap: megaphoneWrap, leftGoal: mcLeft, rightGoal: mcRight})

 // =========================================================================
 // 8. REAL SUNKEN TIMBER-SHORED TUNNEL SHAFT, SUBTERRANEAN DIGGER & TRIPOD HOIST (A06)
 // =========================================================================
 const tunnelShaft = new T.Group()
 tunnelShaft.name = 'S3_TUNNEL_EXCAVATION_SHAFT'
 tunnelShaft.position.set(2.85, heightAt(2.85, -2.08), -2.08)
 root.add(tunnelShaft)

 const shaftWallMat = kit.track(
  new T.MeshStandardMaterial({color: '#694129', roughness: 0.96, side: T.DoubleSide}),
 )
 // Subterranean earthen shaft lining + bottom floor (carved 1.22m into the earth through uHole!)
 addMesh(new T.BoxGeometry(1.08, 1.24, 0.06), shaftWallMat, tunnelShaft, [0, -0.62, -0.58])
 addMesh(new T.BoxGeometry(1.08, 1.24, 0.06), shaftWallMat, tunnelShaft, [0, -0.62, 0.58])
 addMesh(new T.BoxGeometry(0.06, 1.24, 1.16), shaftWallMat, tunnelShaft, [-0.54, -0.62, 0])
 addMesh(new T.BoxGeometry(0.06, 1.24, 1.16), shaftWallMat, tunnelShaft, [0.54, -0.62, 0])
 addMesh(new T.PlaneGeometry(1.12, 1.2).rotateX(-Math.PI / 2), redLateriteMat, tunnelShaft, [0, -1.22, 0])

 // Carved arched horizontal Củ Chi tunnel gallery ("ngách địa đạo ăn ngang dưới lòng đất") on north wall of pit!
 const galleryArch = new T.Mesh(
  kit.track(new T.CylinderGeometry(0.36, 0.38, 0.85, 14, 1, false, 0, Math.PI)),
  kit.track(new T.MeshBasicMaterial({color: '#090604', side: T.DoubleSide})),
 )
 galleryArch.rotation.set(Math.PI / 2, 0, Math.PI / 2)
 galleryArch.position.set(0.05, -0.98, -0.78)
 tunnelShaft.add(galleryArch)
 addMesh(
  new T.CircleGeometry(0.36, 16, 0, Math.PI),
  kit.track(new T.MeshBasicMaterial({color: '#070503'})),
  tunnelShaft,
  [0.05, -1.02, -0.54],
 )

 // Timber shoring collar & corner posts bracing the shaft mouth ("khung kèo gỗ chống sập miệng hầm")
 for (const [fx, fz, fw, fd] of [
  [0, -0.58, 1.24, 0.1],
  [0, 0.58, 1.24, 0.1],
  [-0.56, 0, 0.1, 1.22],
  [0.56, 0, 0.1, 1.22],
 ] as const) {
  addMesh(new T.BoxGeometry(fw, 0.11, fd), darkWoodMat, tunnelShaft, [fx, 0.04, fz])
 }
 for (const [cx, cz] of [[-0.49, -0.51], [0.49, -0.51], [-0.49, 0.51], [0.49, 0.51]] as const) {
  addMesh(new T.CylinderGeometry(0.036, 0.04, 1.28, 7), darkWoodMat, tunnelShaft, [cx, -0.58, cz])
 }

 // Slanted 6-rung bamboo ladder descending into the shaft on the west wall
 const ladderGroup = new T.Group()
 ladderGroup.position.set(-0.34, -0.52, 0.12)
 ladderGroup.rotation.z = -0.22
 tunnelShaft.add(ladderGroup)
 for (const lz of [-0.15, 0.15]) {
  addMesh(new T.CylinderGeometry(0.018, 0.02, 1.56, 7), bambooMat, ladderGroup, [0, 0, lz])
 }
 for (let r = -3; r <= 2; r++) {
  addMesh(new T.CylinderGeometry(0.013, 0.013, 0.32, 6).rotateX(Math.PI / 2), bambooMat, ladderGroup, [
   0.01,
   r * 0.24 + 0.1,
   0,
  ])
 }

 // Glowing traditional Vietnamese oil lamp inside a carved clay wall niche illuminating the underground digger!
 addMesh(new T.BoxGeometry(0.18, 0.03, 0.16), darkWoodMat, tunnelShaft, [0.44, -0.44, -0.18])
 extraLamps.push(
  createVietnameseOilLamp(tunnelShaft, kit, [0.42, -0.42, -0.18], {
   scale: 0.78,
   intensity: 2.3,
   distance: 4.2,
   decay: 1.4,
   color: '#ffd084',
  }),
 )

 // Guerrilla Tunnel Digger standing waist-deep DOWN INSIDE the pit (g.position.y = -0.88) swinging a short Củ Chi tunnel hoe!
 const pitDiggerWrap = new T.Group()
 pitDiggerWrap.position.set(0.06, 0, 0.16)
 pitDiggerWrap.rotation.y = Math.PI
 tunnelShaft.add(pitDiggerWrap)
 const pitDigger = createRigActor(pitDiggerWrap, kit, {
  body: 'male',
  height: 1.62,
  skin: '#bc8d69',
  hair: 'Hair_SimpleParted',
  hairColor: '#16120e',
  clothing: {top: '#1e1d1b', bottom: '#171615', hat: 'taibeo', scarf: true},
  idle: 'Crouch_Idle_Loop',
  sample: true,
 })
 pitDigger.g.position.set(0, -0.88, 0)
 pitDigger.contact.visible = false
 pitDigger.g.rotation.x = 0.22

 const pitHoe = new T.Group()
 pitHoe.position.set(0, -0.03, 0.32)
 pitDiggerWrap.add(pitHoe)
 addMesh(
  new T.CylinderGeometry(0.015, 0.017, 0.56, 8).rotateX(Math.PI / 2),
  warmWoodMat,
  pitHoe,
  [0, 0, 0.06],
 )
 const pitHoeBlade = addMesh(new T.BoxGeometry(0.11, 0.16, 0.018), ironToolMat, pitHoe, [0, -0.07, 0.32])
 pitHoeBlade.rotation.x = 0.28
 const pdLeft = new T.Object3D()
 pdLeft.position.set(0.06, -0.02, 0.26)
 pitDiggerWrap.add(pdLeft)
 const pdRight = new T.Object3D()
 pdRight.position.set(-0.06, -0.06, 0.31)
 pitDiggerWrap.add(pdRight)
 ikActors.push({
  actor: pitDigger,
  wrap: pitDiggerWrap,
  leftGoal: pdLeft,
  rightGoal: pdRight,
  animate: (t, reduced, alert) => {
   const swing = reduced || alert ? 0 : Math.sin(t * 3.4) * 0.045
   pdRight.position.y = -0.06 + swing
   pdRight.position.z = 0.31 - swing * 0.5
   pitHoe.position.y = -0.03 + swing
   pitHoe.rotation.x = -swing * 2.8
  },
 })

 // 3-Pole Bamboo Tripod Windlass ("khung tời tre ba chân kéo sọt đất") straddling the shaft mouth!
 for (const [bx, bz, tx, tz] of [
  [-0.72, 0.62, -0.04, 0.02],
  [0.74, 0.58, 0.04, 0.02],
  [0.08, -0.78, 0, -0.04],
 ] as const) {
  const start = new T.Vector3(bx, 0, bz)
  const end = new T.Vector3(tx, 1.72, tz)
  const mid = start.clone().add(end).multiplyScalar(0.5)
  const pole = addMesh(new T.CylinderGeometry(0.024, 0.032, start.distanceTo(end), 8), greenBambooMat, tunnelShaft)
  pole.position.copy(mid)
  pole.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), end.clone().sub(start).normalize())
 }
 // Rope lashing at tripod apex + suspended woven soil basket rising out of the shaft!
 addMesh(new T.TorusGeometry(0.065, 0.016, 6, 14).rotateX(Math.PI / 2), bambooMat, tunnelShaft, [0, 1.62, 0])
 addMesh(new T.CylinderGeometry(0.007, 0.007, 1.36, 6), bambooMat, tunnelShaft, [0, 0.94, 0])
 const hoistedBasket = new T.Group()
 hoistedBasket.position.set(0, 0.22, 0)
 tunnelShaft.add(hoistedBasket)
 addMesh(new T.CylinderGeometry(0.18, 0.12, 0.16, 16), bambooMat, hoistedBasket, [0, 0, 0])
 addMesh(new T.TorusGeometry(0.18, 0.013, 6, 18).rotateX(Math.PI / 2), yellowRimMat, hoistedBasket, [0, 0.08, 0])
 addMesh(new T.SphereGeometry(0.155, 10, 8), redLateriteMat, hoistedBasket, [0, 0.07, 0]).scale.set(1, 0.45, 1)

 // Organic matte crumbly red-laterite spoil clods & small pebbles around east & south-east rim (NO smooth brown cylinder!)
 const looseClayMat = kit.track(new T.MeshStandardMaterial({color: '#8f5b3c', roughness: 0.98, flatShading: true}))
 for (const [mx, mz, rx, ry, rz] of [
  [0.84, 0.18, 0.44, 0.17, 0.36],
  [0.66, 0.56, 0.36, 0.14, 0.32],
  [0.98, 0.48, 0.34, 0.13, 0.3],
  [0.78, -0.28, 0.4, 0.16, 0.34],
  [0.26, 0.78, 0.32, 0.12, 0.26],
  [-0.14, 0.74, 0.28, 0.1, 0.24],
 ] as const) {
  const clod = addMesh(new T.DodecahedronGeometry(1, 0), looseClayMat, tunnelShaft, [mx, ry * 0.38, mz])
  clod.scale.set(rx, ry, rz)
  clod.rotation.set(mx * 0.6, mz * 1.4, 0.22)
 }
 // Spare short-handled Củ Chi tunnel hoe resting naturally against the fresh spoil clods
 const spareHoe = new T.Group()
 spareHoe.position.set(0.78, 0.24, 0.34)
 spareHoe.rotation.set(0.35, -0.6, 0.68)
 tunnelShaft.add(spareHoe)
 addMesh(new T.CylinderGeometry(0.016, 0.018, 0.62, 8), warmWoodMat, spareHoe)
 addMesh(new T.BoxGeometry(0.12, 0.018, 0.16), ironToolMat, spareHoe, [0.06, -0.28, 0]).rotation.z = -1.25

 // Clear wooden marker sign beside A06_DIG so players immediately recognize the night tunnel excavation pit!
 const shaftSignTex = kit.track(
  canvasTexture(256, 96, (c, w, h) => {
   c.fillStyle = '#4a321f'
   c.fillRect(0, 0, w, h)
   c.strokeStyle = '#c8a668'
   c.lineWidth = 4
   c.strokeRect(4, 4, w - 8, h - 8)
   c.fillStyle = '#f7f1df'
   c.font = 'bold 22px "Segoe UI", Arial, sans-serif'
   c.textAlign = 'center'
   c.fillText('MIỆNG HẦM ĐỊA ĐẠO', w / 2, 38)
   c.font = '17px "Segoe UI", Arial, sans-serif'
   c.fillText('Tổ đào hầm & tản đất đêm', w / 2, 68)
  }),
 )
 const shaftSign = new T.Group()
 shaftSign.position.set(-0.76, 0, 0.72)
 shaftSign.rotation.y = -0.38
 tunnelShaft.add(shaftSign)
 addMesh(new T.CylinderGeometry(0.02, 0.024, 0.72, 7), darkWoodMat, shaftSign, [0, 0.36, 0])
 addMesh(
  new T.BoxGeometry(0.54, 0.21, 0.024),
  kit.track(new T.MeshStandardMaterial({map: shaftSignTex, roughness: 0.76})),
  shaftSign,
  [0, 0.68, 0.015],
 )
 // Unused a06Dig param kept linked for station anchoring
 a06Dig.userData.tunnelShaft = tunnelShaft

 // Citizen-laborer with bamboo shoulder pole & twin soil baskets ("đòn gánh đôi thúng đất sét") at [4.85, -0.65]
 const poleCarrier = new T.Group()
 poleCarrier.position.set(4.85, heightAt(4.85, -0.65), -0.65)
 poleCarrier.rotation.y = -0.85
 root.add(poleCarrier)
 const carrierActor = createRigActor(poleCarrier, kit, {
  body: 'female',
  height: 1.55,
  skin: '#bf906c',
  hair: 'Hair_Buns',
  hairColor: '#16120e',
  clothing: {top: '#22201e', bottom: '#181716', hat: 'non', scarf: true},
  idle: 'Idle_Loop',
  sample: true,
 })
 carrierActor.contact.visible = false
 addMesh(new T.CylinderGeometry(0.018, 0.018, 1.48, 8).rotateZ(Math.PI / 2), bambooMat, poleCarrier, [0, 1.28, 0.04])
 for (const sx of [-0.66, 0.66]) {
  addMesh(new T.CylinderGeometry(0.21, 0.14, 0.16, 16), bambooMat, poleCarrier, [sx, 0.68, 0.04])
  addMesh(new T.TorusGeometry(0.21, 0.014, 6, 18).rotateX(Math.PI / 2), yellowRimMat, poleCarrier, [sx, 0.76, 0.04])
  addMesh(new T.SphereGeometry(0.17, 10, 7), redLateriteMat, poleCarrier, [sx, 0.75, 0.04]).scale.set(1, 0.4, 1)
  for (const rz of [-0.12, 0.12]) {
   addMesh(new T.CylinderGeometry(0.005, 0.005, 0.56, 5), bambooMat, poleCarrier, [sx, 1.02, 0.04 + rz])
  }
 }

 // =========================================================================
 // 9. FOREGROUND SOLDIER & GUERRILLA CULTURAL GATHERING (FILLING SOUTH CLEARING z = +1.5..+6.2!)
 // =========================================================================
 const southCulture = new T.Group()
 southCulture.name = 'S3_GUERRILLA_CULTURE_CIRCLE'
 root.add(southCulture)

 // (9A) South-East Music & Steamed Cassava Circle ([2.15, 4.15] — open semicircle facing north-west!)
 const musicCircle = new T.Group()
 musicCircle.position.set(2.15, -0.02, 4.15)
 southCulture.add(musicCircle)

 const campMat1 = addMesh(new T.BoxGeometry(1.95, 0.016, 1.52), sedgeMatMaterial, musicCircle, [-0.15, 0.016, -0.08])
 campMat1.rotation.y = 0.22
 const campMat2 = addMesh(new T.BoxGeometry(1.65, 0.015, 1.32), sedgeMatMaterial, musicCircle, [1.18, 0.015, 0.28])
 campMat2.rotation.y = -0.35

 // Low round bamboo tray ("mẹt khoai mì Củ Chi chấm muối mè & ấm nước chè xanh") + warm oil lamp & hurricane lantern!
 const cassavaTray = new T.Group()
 cassavaTray.position.set(0.18, 0.03, -0.12)
 musicCircle.add(cassavaTray)
 addMesh(new T.CylinderGeometry(0.32, 0.3, 0.028, 22), bambooMat, cassavaTray, [0, 0.014, 0])
 addMesh(new T.TorusGeometry(0.32, 0.013, 6, 24).rotateX(Math.PI / 2), yellowRimMat, cassavaTray, [0, 0.028, 0])
 // Banana leaf liner + white peeled steamed cassava pieces ("khoai mì luộc") + sesame salt saucer + green enamel teapot!
 addMesh(new T.CircleGeometry(0.26, 18).rotateX(-Math.PI / 2), dikeGrassMat, cassavaTray, [0, 0.03, 0])
 const cassavaMat = kit.track(new T.MeshStandardMaterial({color: '#f4eedb', roughness: 0.72}))
 for (const [kx, kz, krot] of [
  [-0.09, -0.05, 0.3],
  [-0.02, -0.09, -0.4],
  [-0.11, 0.05, 1.1],
  [0.02, 0.02, 0.8],
  [-0.04, 0.1, -0.2],
 ] as const) {
  const rootPiece = addMesh(
   new T.CylinderGeometry(0.024, 0.028, 0.12, 8).rotateZ(Math.PI / 2),
   cassavaMat,
   cassavaTray,
   [kx, 0.05, kz],
  )
  rootPiece.rotation.y = krot
 }
 // Sesame-salt dish ("chén muối mè") & olive enamel teapot + bamboo cups
 addMesh(new T.CylinderGeometry(0.048, 0.036, 0.022, 14), rattanWhiteMat, cassavaTray, [0.12, 0.04, -0.06])
 addMesh(
  new T.CylinderGeometry(0.062, 0.072, 0.12, 14),
  kit.track(new T.MeshStandardMaterial({color: '#4e6840', roughness: 0.36, metalness: 0.25})),
  cassavaTray,
  [0.14, 0.09, 0.09],
 )
 for (const [cx, cz] of [[0.03, 0.16], [0.21, -0.01], [-0.18, 0.14]] as const) {
  addMesh(new T.CylinderGeometry(0.022, 0.02, 0.048, 10), bambooMat, cassavaTray, [cx, 0.052, cz])
 }

 extraLamps.push(
  createVietnameseOilLamp(musicCircle, kit, [-0.36, 0.028, -0.42], {
   scale: 0.92,
   reservoirColor: '#1d3b24',
   intensity: 2.5,
   distance: 6.8,
   decay: 1.5,
   color: '#ffcf86',
  }),
 )
 createHurricaneLantern(musicCircle, kit, [0.78, 0.028, -0.35], {
  scale: 0.92,
  lit: true,
  intensity: 2.1,
  distance: 6.2,
 })

 // 1. Liberation Soldier Acoustic Guitarist seated on a wooden stump (nón tai bèo + khăn rằn + áo choàng vải dù!)
 addMesh(new T.CylinderGeometry(0.18, 0.21, 0.4, 12), darkWoodMat, musicCircle, [-0.68, 0.2, 0.42])
 const campGuitarWrap = new T.Group()
 campGuitarWrap.position.set(-0.68, 0, 0.42)
 campGuitarWrap.rotation.y = 2.48
 musicCircle.add(campGuitarWrap)
 const campGuitarist = createRigActor(campGuitarWrap, kit, {
  body: 'male',
  height: 1.63,
  skin: '#bf8f6b',
  hair: 'Hair_SimpleParted',
  hairColor: '#16120e',
  clothing: {
   top: '#4a5d33',
   bottom: '#3a4928',
   style: 'soldier',
   hat: 'taibeo',
   scarf: true,
   camoCape: true,
   belt: true,
  },
  idle: 'Sitting_Idle_Loop',
  sample: true,
 })
 campGuitarist.contact.visible = false
 const fieldGuitar = new T.Group()
 fieldGuitar.position.set(0.04, 0.84, 0.04)
 fieldGuitar.rotation.set(0.12, 0.18, -0.26)
 campGuitarWrap.add(fieldGuitar)
 addMesh(
  new T.CylinderGeometry(0.13, 0.15, 0.075, 16).rotateX(Math.PI / 2),
  kit.track(new T.MeshStandardMaterial({color: '#b87432', roughness: 0.42})),
  fieldGuitar,
 )
 addMesh(new T.CircleGeometry(0.042, 14), darkWoodMat, fieldGuitar, [0, 0.01, 0.04])
 addMesh(new T.BoxGeometry(0.38, 0.032, 0.022), darkWoodMat, fieldGuitar, [0.24, 0.05, 0.01])
 const cgLeft = new T.Object3D()
 cgLeft.position.set(0.22, 0.9, 0.05)
 campGuitarWrap.add(cgLeft)
 const cgRight = new T.Object3D()
 cgRight.position.set(-0.06, 0.84, 0.07)
 campGuitarWrap.add(cgRight)
 ikActors.push({
  actor: campGuitarist,
  wrap: campGuitarWrap,
  leftGoal: cgLeft,
  rightGoal: cgRight,
  animate: (t, reduced, alert) => {
   cgRight.position.y = 0.84 + (reduced || alert ? 0 : Math.sin(t * 6.4) * 0.025)
  },
 })

 // 2. Female Guerrilla Singer in black áo bà ba, khăn rằn & nón tai bèo tapping bamboo rhythm clappers ("thanh phách tre")!
 const campSingerWrap = new T.Group()
 campSingerWrap.position.set(0.32, 0, 0.78)
 campSingerWrap.rotation.y = 2.95
 musicCircle.add(campSingerWrap)
 const campSinger = createRigActor(campSingerWrap, kit, {
  body: 'female',
  height: 1.56,
  skin: '#c59672',
  hair: 'Hair_Buns',
  hairColor: '#15110d',
  clothing: {top: '#1e1d1b', bottom: '#171615', hat: 'taibeo', scarf: true, belt: true},
  idle: 'Idle_Talking_Loop',
  sample: true,
 })
 campSinger.contact.visible = false
 const clapperL = addMesh(new T.BoxGeometry(0.022, 0.014, 0.19), bambooMat, campSingerWrap, [0.06, 1.13, 0.24])
 const clapperR = addMesh(new T.BoxGeometry(0.022, 0.014, 0.19), bambooMat, campSingerWrap, [-0.06, 1.14, 0.24])
 const csLeft = new T.Object3D()
 csLeft.position.set(0.07, 1.12, 0.23)
 campSingerWrap.add(csLeft)
 const csRight = new T.Object3D()
 csRight.position.set(-0.07, 1.14, 0.23)
 campSingerWrap.add(csRight)
 ikActors.push({
  actor: campSinger,
  wrap: campSingerWrap,
  leftGoal: csLeft,
  rightGoal: csRight,
  animate: (t, reduced, alert) => {
   const tap = reduced || alert ? 0.04 : 0.025 + Math.abs(Math.sin(t * 4.2)) * 0.045
   csLeft.position.x = tap + 0.03
   csRight.position.x = -tap - 0.03
   clapperL.position.x = tap + 0.02
   clapperR.position.x = -tap - 0.02
  },
 })

 // 3. Guerrilla Bamboo Flutist seated on rustic bamboo bench on the east arc
 const eastBench = new T.Group()
 eastBench.position.set(1.25, 0, 0.35)
 eastBench.rotation.y = -2.35
 musicCircle.add(eastBench)
 addMesh(new T.BoxGeometry(1.18, 0.045, 0.34), bambooMat, eastBench, [0, 0.38, 0])
 for (const bx of [-0.46, 0.46]) {
  addMesh(new T.CylinderGeometry(0.026, 0.028, 0.38, 7), greenBambooMat, eastBench, [bx, 0.19, 0])
 }
 const campFluteWrap = new T.Group()
 campFluteWrap.position.set(0, 0, 0)
 eastBench.add(campFluteWrap)
 const campFlutist = createRigActor(campFluteWrap, kit, {
  body: 'male',
  height: 1.62,
  skin: '#be8e6a',
  hair: 'Hair_SimpleParted',
  hairColor: '#16120e',
  clothing: {top: '#4e3529', bottom: '#181716', scarf: true, headScarf: true},
  idle: 'Sitting_Idle_Loop',
  sample: true,
 })
 campFlutist.contact.visible = false
 addMesh(
  new T.CylinderGeometry(0.009, 0.009, 0.38, 8).rotateZ(Math.PI / 2),
  bambooMat,
  campFluteWrap,
  [0.04, 0.98, 0.01],
 )
 const cfLeft = new T.Object3D()
 cfLeft.position.set(0.12, 0.96, 0.0)
 campFluteWrap.add(cfLeft)
 const cfRight = new T.Object3D()
 cfRight.position.set(-0.04, 0.97, 0.01)
 campFluteWrap.add(cfRight)
 ikActors.push({actor: campFlutist, wrap: campFluteWrap, leftGoal: cfLeft, rightGoal: cfRight})

 // 4. Two Liberation Soldiers / Guerrillas seated on low wood blocks on the sedge mat clapping hands in rhythm!
 for (const [cx, cz, crot, isSoldier, phase] of [
  [-0.85, -0.35, 1.42, true, 0],
  [1.08, -0.38, -1.65, false, 1.6],
 ] as const) {
  addMesh(new T.BoxGeometry(0.28, 0.34, 0.24), warmWoodMat, musicCircle, [cx, 0.17, -0.12 + cz])
  const clWrap = new T.Group()
  clWrap.position.set(cx, 0, cz)
  clWrap.rotation.y = crot
  musicCircle.add(clWrap)
  const clActor = createRigActor(clWrap, kit, {
   body: isSoldier ? 'male' : 'female',
   height: isSoldier ? 1.62 : 1.54,
   skin: '#c1916d',
   hair: isSoldier ? 'Hair_SimpleParted' : 'Hair_Buns',
   hairColor: '#16120e',
   clothing: isSoldier
    ? {top: '#485b32', bottom: '#394828', style: 'soldier', hat: 'taibeo', scarf: true, belt: true}
    : {top: '#2e4c78', bottom: '#191817', scarf: true},
   idle: 'Sitting_Idle_Loop',
   sample: true,
  })
  clActor.contact.visible = false
  const clL = new T.Object3D()
  clL.position.set(0.05, 0.88, 0.03)
  clWrap.add(clL)
  const clR = new T.Object3D()
  clR.position.set(-0.05, 0.88, 0.03)
  clWrap.add(clR)
  ikActors.push({
   actor: clActor,
   wrap: clWrap,
   leftGoal: clL,
   rightGoal: clR,
   animate: (t, reduced, alert) => {
    const gap = reduced || alert ? 0.05 : 0.02 + Math.abs(Math.sin(t * 4.2 + phase)) * 0.055
    clL.position.x = gap
    clR.position.x = -gap
   },
  })
 }

 // (9B) South-West Guerrilla Rest Post: Military Parachute Hammock ("võng dù"), Rucksack Rack & Comrades Listening!
 const westRest = new T.Group()
 westRest.position.set(-3.15, -0.02, 4.35)
 southCulture.add(westRest)

 // Camouflaged palm-thatch lean-to & two sturdy bamboo/timber posts slinging an olive parachute hammock!
 for (const hx of [-1.15, 1.15]) {
  addMesh(new T.CylinderGeometry(0.058, 0.072, 2.18, 9), darkWoodMat, westRest, [hx, 1.09, 0.35])
 }
 const leanRoof = addMesh(new T.BoxGeometry(2.75, 0.12, 1.65), thatchMat, westRest, [0, 2.08, 0.35])
 leanRoof.rotation.x = 0.28
 const hammockCurve = new T.CatmullRomCurve3([
  new T.Vector3(-1.08, 1.28, 0.35),
  new T.Vector3(-0.52, 0.74, 0.35),
  new T.Vector3(0, 0.62, 0.35),
  new T.Vector3(0.52, 0.74, 0.35),
  new T.Vector3(1.08, 1.28, 0.35),
 ])
 const hammockMesh = addMesh(
  new T.TubeGeometry(hammockCurve, 18, 0.16, 10, false),
  kit.track(new T.MeshStandardMaterial({color: '#465831', roughness: 0.78})),
  westRest,
 )
 hammockMesh.scale.set(1, 0.38, 1.45)

 // Bamboo field gear rack ("giá tre treo ba-lô con cóc & bi-đông")
 const gearRack = new T.Group()
 gearRack.position.set(-1.68, 0, -0.15)
 gearRack.rotation.y = 0.42
 westRest.add(gearRack)
 for (const gx of [-0.42, 0.42]) {
  addMesh(new T.CylinderGeometry(0.024, 0.028, 1.22, 7), greenBambooMat, gearRack, [gx, 0.61, 0])
 }
 addMesh(new T.CylinderGeometry(0.02, 0.02, 1.02, 7).rotateZ(Math.PI / 2), bambooMat, gearRack, [0, 1.12, 0])
 for (const rx of [-0.22, 0.2]) {
  // Olive canvas rucksack ("ba-lô con cóc") + canteen
  addMesh(
   new T.BoxGeometry(0.26, 0.3, 0.16),
   kit.track(new T.MeshStandardMaterial({color: '#55663b', roughness: 0.86})),
   gearRack,
   [rx, 0.88, 0.04],
  )
  addMesh(
   new T.CylinderGeometry(0.045, 0.045, 0.14, 10),
   kit.track(new T.MeshStandardMaterial({color: '#3f522c', roughness: 0.55})),
   gearRack,
   [rx + 0.12, 0.84, 0.1],
  )
 }

 // Bamboo bench with two liaison guerrillas sitting & enjoying the music across the village path!
 const westBench = new T.Group()
 westBench.position.set(0.35, 0, -0.48)
 westBench.rotation.y = 2.18
 westRest.add(westBench)
 addMesh(new T.BoxGeometry(1.24, 0.045, 0.34), bambooMat, westBench, [0, 0.38, 0])
 for (const bx of [-0.48, 0.48]) {
  addMesh(new T.CylinderGeometry(0.026, 0.028, 0.38, 7), greenBambooMat, westBench, [bx, 0.19, 0])
 }
 extraLamps.push(
  createVietnameseOilLamp(westRest, kit, [1.08, 0.02, -0.45], {
   scale: 0.88,
   intensity: 1.9,
   distance: 5.5,
   decay: 1.55,
   color: '#ffd088',
  }),
 )
 for (const [sx, body, topCol, cape] of [
  [-0.28, 'male', '#485b32', true],
  [0.3, 'female', '#22201e', false],
 ] as const) {
  const listener = createRigActor(westBench, kit, {
   body,
   height: body === 'male' ? 1.63 : 1.54,
   skin: '#c0906c',
   hair: body === 'male' ? 'Hair_SimpleParted' : 'Hair_Buns',
   hairColor: '#16120e',
   clothing:
    body === 'male'
     ? {top: topCol, bottom: '#394828', style: 'soldier', hat: 'taibeo', scarf: true, camoCape: cape, belt: true}
     : {top: topCol, bottom: '#181716', hat: 'taibeo', scarf: true},
   idle: 'Sitting_Idle_Loop',
   sample: true,
  })
  listener.g.position.set(sx, 0, 0)
  listener.contact.visible = false
 }

 // Bamboo clumps & lit wooden directional trail signposts framing the east/west village trails for effortless navigation!
 for (const [bx, bz] of [[-5.65, 3.85], [5.45, 3.95]] as const) {
  const clump = new T.Group()
  clump.position.set(bx, -0.02, bz)
  southCulture.add(clump)
  for (let c = 0; c < 8; c++) {
   const a = (c / 8) * Math.PI * 2
   const culm = addMesh(new T.CylinderGeometry(0.032, 0.044, 4.6 + (c % 3) * 0.7, 7), greenBambooMat, clump, [
    Math.cos(a) * 0.34,
    2.3,
    Math.sin(a) * 0.34,
   ])
   culm.rotation.set(Math.sin(a) * 0.08, 0, -Math.cos(a) * 0.08)
  }
 }

 const makeTrailSignpost = (x: number, z: number, rotY: number, line1: string, line2: string) => {
  const tex = kit.track(
   canvasTexture(288, 96, (c, w, h) => {
    c.fillStyle = '#533924'
    c.fillRect(0, 0, w, h)
    c.strokeStyle = '#cbb074'
    c.lineWidth = 4
    c.strokeRect(4, 4, w - 8, h - 8)
    c.fillStyle = '#faf3e1'
    c.font = 'bold 21px "Segoe UI", Arial, sans-serif'
    c.textAlign = 'center'
    c.fillText(line1, w / 2, 39)
    c.font = '17px "Segoe UI", Arial, sans-serif'
    c.fillText(line2, w / 2, 69)
   }),
  )
  const sp = new T.Group()
  sp.position.set(x, heightAt(x, z), z)
  sp.rotation.y = rotY
  southCulture.add(sp)
  addMesh(new T.CylinderGeometry(0.032, 0.038, 1.48, 8), darkWoodMat, sp, [0, 0.74, 0])
  addMesh(
   new T.BoxGeometry(0.72, 0.24, 0.028),
   kit.track(new T.MeshStandardMaterial({map: tex, roughness: 0.76})),
   sp,
   [0, 1.32, 0.02],
  )
 }
 makeTrailSignpost(-4.15, 1.55, 1.35, '← LỐI VỀ BÌA RỪNG (S1)', '← XÓM NGHỀ BÁNH TRÁNG (S2)')
 makeTrailSignpost(4.15, 1.55, -1.35, 'SÂN VĂN NGHỆ & CHỢ QUÊ →', 'ĐIỂM ĐĂNG KÝ TÒNG QUÂN (S4) →')

 // =========================================================================
 // 10. S3 INTERACTIVE FIELD EXHIBIT PROXIES (ALL 100% WALKABLE ON 0.5M S3 GRID!)
 // =========================================================================
 const makeS3Exhibit = (id: string, x: number, z: number, anchorY = 0.95) => {
  const g = new T.Group()
  g.name = id
  g.position.set(x, heightAt(x, z), z)
  root.add(g)
  const proxy = new T.Mesh(
   kit.track(new T.BoxGeometry(0.95, 1.2, 0.95)),
   kit.track(new T.MeshBasicMaterial({visible: false})),
  )
  proxy.position.y = 0.6
  g.add(proxy)
  g.userData.interactionAnchor = new T.Vector3(0, anchorY, 0)
  targets[id] = g
 }
 makeS3Exhibit('S3_MOONLIT_PADDY_TORCHES', -1.8, -3.4, 0.95)
 makeS3Exhibit('S3_LIBERATION_INFO_PAVILION', 4.4, -2.4, 1.1)
 makeS3Exhibit('S3_GUERRILLA_CAMPFIRE_SONG', 1.5, 3.2, 1.0)

 const vA = new T.Vector3()
 const vB = new T.Vector3()

 return {
  update: (t: number, reduced: boolean, alert: boolean) => {
   for (const fl of flames) {
    if (reduced) {
     fl.outer.scale.set(1, 1, 1)
     fl.inner.scale.set(1, 1, 1)
     if (fl.light) fl.light.intensity = fl.baseIntensity
    } else {
     const flick = 0.88 + Math.sin(t * 11.5 + fl.phase) * 0.1 + Math.cos(t * 17.3 + fl.phase) * 0.06
     fl.outer.scale.set(1, flick, 1)
     fl.outer.rotation.z = Math.sin(t * 7.2 + fl.phase) * 0.09
     fl.inner.scale.set(1, 0.92 + Math.cos(t * 14 + fl.phase) * 0.08, 1)
     if (fl.light) fl.light.intensity = fl.baseIntensity * (alert ? 0.65 : flick)
    }
   }

   for (const lamp of extraLamps) {
    lamp.update(t, reduced)
   }

   if (!reduced) {
    for (let i = 0; i < fireflyCount; i++) {
     const [bx, by, bz, ph] = fireflyBase[i]
     fireflyPos[i * 3] = bx + Math.sin(t * 0.85 + ph) * 0.42
     fireflyPos[i * 3 + 1] = by + Math.sin(t * 1.45 + ph * 1.7) * 0.22
     fireflyPos[i * 3 + 2] = bz + Math.cos(t * 0.72 + ph) * 0.38
    }
    fireflyAttr.needsUpdate = true
    bufHead.rotation.x = Math.sin(t * 0.9) * 0.05
    bufHead.rotation.y = Math.cos(t * 0.65) * 0.07
    hoistedBasket.position.y = 0.22 + Math.sin(t * 1.5) * 0.05
   }

   infoPavilion.updateWorldMatrix(true, true)
   for (const item of ikActors) {
    item.animate?.(t, reduced, alert)
    item.wrap.updateWorldMatrix(true, true)
    item.leftGoal.getWorldPosition(vA)
    item.rightGoal.getWorldPosition(vB)
    item.actor.grip(vA, vB)
   }
  },
 }
}

/**
 * Enriches S4 ("Khu sinh hoạt cộng đồng và văn nghệ") with authentic "Trăng chiến khu" night details:
 * - Liberation Cultural Troupe proscenium stage with pleated olive-green drapes, white NLF flag backdrop,
 *   stage lights, duet soldier singer, acoustic guitarist & seated mat audience
 * - Hanging white-shade Petromax pressure lantern ("đèn măng-xông") & youth solidarity volunteers in the recruitment hall
 */
export function buildS4NightCultureEnhancements({
 scene,
 root,
 kit,
 heightAt,
 a07Watch,
 a07Chorus,
}: {
 scene: T.Scene
 root: T.Group
 kit: Kit
 heightAt: (x: number, z: number) => number
 a07Watch: T.Group
 a07Chorus: T.Group
}) {
 const baseVillage = scene.getObjectByName('S2_R2_VILLAGE_LOOKDEV_CANDIDATE')
 if (baseVillage) {
  for (const child of baseVillage.children) {
   const cx = child.position.x
   const cz = child.position.z
   if (
    Math.hypot(cx + 4.4, cz + 3.1) < 0.35 ||
    Math.hypot(cx + 1.7, cz + 2.2) < 0.35 ||
    Math.hypot(cx + 3.8, cz + 2.6) < 0.35
   ) {
    child.visible = false
   }
  }
 }

 const addMesh = (geo: T.BufferGeometry, mat: T.Material, parent: T.Object3D, pos?: [number, number, number]) => {
  const m = new T.Mesh(kit.track(geo), mat)
  if (pos) m.position.set(...pos)
  m.castShadow = true
  m.receiveShadow = true
  parent.add(m)
  return m
 }

 const bambooMat = kit.track(new T.MeshStandardMaterial({color: '#b89b63', roughness: 0.72}))
 const curtainGreenMat = kit.track(
  new T.MeshStandardMaterial({color: '#5b7d38', roughness: 0.68, side: T.DoubleSide}),
 )
 const valanceGreenMat = kit.track(
  new T.MeshStandardMaterial({color: '#739848', roughness: 0.64, side: T.DoubleSide}),
 )
 const backdropWhiteMat = kit.track(
  new T.MeshStandardMaterial({color: '#ecebe4', roughness: 0.82, side: T.DoubleSide}),
 )
 const sedgeMat = kit.track(new T.MeshStandardMaterial({color: '#bfa36e', roughness: 0.88}))

 addMesh(
  new T.BoxGeometry(2.44, 0.18, 1.42),
  kit.track(new T.MeshStandardMaterial({color: '#2d312e', roughness: 0.86})),
  a07Watch,
  [0, 0.088, -0.14],
 )
 for (const sx of [-1.18, 1.18]) {
  addMesh(new T.CylinderGeometry(0.036, 0.042, 2.38, 8), bambooMat, a07Watch, [sx, 1.19, -0.78])
  addMesh(new T.CylinderGeometry(0.034, 0.04, 2.38, 8), bambooMat, a07Watch, [sx, 1.19, 0.48])
  for (let pleat = 0; pleat < 4; pleat++) {
   const px = sx - Math.sign(sx) * (0.06 + pleat * 0.065)
   addMesh(new T.CylinderGeometry(0.036, 0.042, 2.28, 8), curtainGreenMat, a07Watch, [px, 1.16, 0.46])
  }
 }
 for (let v = -9; v <= 9; v++) {
  addMesh(new T.CylinderGeometry(0.058, 0.064, 0.42, 8), valanceGreenMat, a07Watch, [v * 0.115, 2.18, 0.48])
 }
 addMesh(new T.PlaneGeometry(2.36, 2.15), backdropWhiteMat, a07Watch, [0, 1.24, -0.78])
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
  new T.PlaneGeometry(0.66, 0.44),
  kit.track(new T.MeshStandardMaterial({map: stageFlagTex, roughness: 0.76})),
  a07Watch,
  [0.52, 1.62, -0.75],
 )
 const stageFoliageMat = kit.track(new T.MeshStandardMaterial({color: '#4e7731', roughness: 0.8}))
 for (const fx of [-0.68, -0.22, 0.22, 0.68]) {
  addMesh(new T.SphereGeometry(0.11, 8, 6), stageFoliageMat, a07Watch, [fx, 0.22, 0.56]).scale.set(1.3, 0.7, 0.9)
 }
 const stageSpot = new T.PointLight('#fff0cc', 2.8, 6.5, 1.5)
 stageSpot.position.set(0, 2.12, 0.25)
 a07Watch.add(stageSpot)

 const duetSinger = createRigActor(a07Watch, kit, {
  body: 'male',
  height: 1.62,
  skin: '#bf906c',
  hair: 'Hair_SimpleParted',
  hairColor: '#16120e',
  clothing: {top: '#526839', bottom: '#3d4e2a', style: 'soldier', hat: 'taibeo', scarf: true, belt: true},
  idle: 'Idle_Talking_Loop',
  sample: true,
 })
 duetSinger.g.position.set(0.46, 0.18, -0.08)
 duetSinger.g.rotation.y = -0.18
 duetSinger.contact.visible = false

 const guitarist = createRigActor(a07Watch, kit, {
  body: 'male',
  height: 1.58,
  skin: '#bd8d69',
  hair: 'Hair_SimpleParted',
  hairColor: '#171310',
  clothing: {top: '#5e564c', bottom: '#1b1a18'},
  idle: 'Sitting_Idle_Loop',
  sample: true,
 })
 guitarist.g.position.set(-1.62, 0, -0.15)
 guitarist.g.rotation.y = 0.52
 guitarist.contact.visible = false
 const guitar = new T.Group()
 guitar.position.set(-1.52, 0.66, 0.04)
 guitar.rotation.set(0.15, 0.52, -0.32)
 a07Watch.add(guitar)
 addMesh(
  new T.CylinderGeometry(0.13, 0.15, 0.075, 16).rotateX(Math.PI / 2),
  kit.track(new T.MeshStandardMaterial({color: '#b57434', roughness: 0.45})),
  guitar,
 )
 addMesh(new T.BoxGeometry(0.36, 0.032, 0.024), bambooMat, guitar, [0.24, 0.04, 0.02])

 addMesh(new T.BoxGeometry(1.55, 0.016, 1.15), sedgeMat, a07Chorus, [-0.55, 0.012, -0.58])
 for (const [ax, az, arot, topCol, body] of [
  [-0.78, -0.45, 0.35, '#4c3228', 'female'],
  [-0.28, -0.68, 0.22, '#2d5c46', 'male'],
 ] as const) {
  const aud = createRigActor(a07Chorus, kit, {
   body,
   height: 1.52,
   skin: '#c2926e',
   hair: body === 'female' ? 'Hair_Buns' : 'Hair_SimpleParted',
   hairColor: '#16120e',
   clothing: {top: topCol, bottom: '#191817', scarf: body === 'female'},
   idle: 'Sitting_Idle_Loop',
   sample: true,
  })
  aud.g.position.set(ax, -0.04, az)
  aud.g.rotation.y = arot
  aud.contact.visible = false
 }

 const petromax = new T.Group()
 petromax.position.set(3.05, heightAt(3.05, -1.65) + 2.06, -1.52)
 root.add(petromax)
 addMesh(new T.CylinderGeometry(0.005, 0.005, 0.28, 6), bambooMat, petromax, [0, 0.18, 0])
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
 const petromaxLight = new T.PointLight('#fff1cf', 2.4, 6.2, 1.5)
 petromaxLight.position.set(0, -0.06, 0)
 petromax.add(petromaxLight)

 const raisedYouths: {actor: RigActor; left: T.Object3D; right: T.Object3D}[] = []
 for (const [yx, yz, yrot, topCol, body, headScarf] of [
  [3.92, -1.35, -1.35, '#54352a', 'female', true],
  [4.12, -1.88, -1.18, '#289844', 'male', false],
 ] as const) {
  const yWrap = new T.Group()
  yWrap.name = 'S4_SOLIDARITY_YOUTH'
  yWrap.position.set(yx, heightAt(yx, yz), yz)
  yWrap.rotation.y = yrot
  root.add(yWrap)
  const ya = createRigActor(yWrap, kit, {
   body,
   height: body === 'female' ? 1.54 : 1.63,
   skin: '#c2926e',
   hair: body === 'female' ? 'Hair_Buns' : 'Hair_SimpleParted',
   hairColor: '#16120e',
   clothing: {top: topCol, bottom: '#181716', headScarf},
   idle: 'Idle_Talking_Loop',
   sample: true,
  })
  ya.contact.visible = false
  const lG = new T.Object3D()
  lG.position.set(0.19, body === 'female' ? 0.96 : 1.02, 0.14)
  yWrap.add(lG)
  const rG = new T.Object3D()
  rG.position.set(-0.16, body === 'female' ? 1.44 : 1.52, 0.2)
  yWrap.add(rG)
  raisedYouths.push({actor: ya, left: lG, right: rG})
 }

 const vL = new T.Vector3()
 const vR = new T.Vector3()

 return {
  update: (t: number, reduced: boolean, alert: boolean) => {
   petromaxLight.intensity = alert ? 1.4 : reduced ? 2.4 : 2.35 + Math.sin(t * 9.2) * 0.08
   for (const ry of raisedYouths) {
    ry.left.getWorldPosition(vL)
    ry.right.getWorldPosition(vR)
    ry.actor.grip(vL, vR)
   }
  },
 }
}
