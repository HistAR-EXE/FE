import * as T from 'three'
import type {Kit} from '../../time-portal/tunnel3d/kit'
import {canvasTexture, cardClump, ensureUv1, leafCard, pbr, place} from './r2Assets'
import {createRigActor, type RigActor} from './r2Actors'
import {createVietnameseOilLamp, type VietnameseOilLamp} from './vietnameseOilLamp'

export type S1PerimeterRuntime = {
 update: (
  t: number,
  dt: number,
  state: {
   reduced: boolean
   alert: boolean
   active: string | null
   player: [number, number] | null
  },
 ) => void
}

/**
 * Builds the living 1967 Cu Chi Forest Base Perimeter (S1) inspired by official heritage references
 * [R01] UNESCO Tentative List #7038 & [R02] Cục Di sản văn hóa (Di tích quốc gia đặc biệt Địa đạo Củ Chi):
 * 1. Bundled bamboo base gateway ("Cổng tre khu căn cứ") with painted slogan banner & fluttering Liberation flag
 * 2. Palm-thatch guerrilla sentry & liaison post ("Chốt trực gác du kích & giao liên") with timber guardrail & sunken shelter
 * 3. Moss-rimmed zigzag communication trench ("Giao thông hào chữ Z phủ rêu xanh"), crossing slab & thatched A-frame bunker
 * 4. Camouflaged laterite termite-mound ventilation shaft ("Ụ mối thông hơi ngụy trang") bridging S1 -> L1-B (Q2)
 * 5. Cordoned sharpened *tầm vông* bamboo perimeter exhibit ("Rào tầm vông cảnh giới", safe/non-violent educational context)
 * 6. Dense overarching *tầm vông* bamboo groves, dappled forest sunbeams, sentry/patrol/supply actors
 */
export function buildS1ForestPerimeter(
 root: T.Group,
 kit: Kit,
 heightAt: (x: number, z: number) => number,
 targets: Record<string, T.Object3D>,
 liaison: RigActor,
): S1PerimeterRuntime {
 const barkMat = pbr(kit, 'bark_brown_01', {repeat: [1, 2], color: '#5b4836'})
 const woodMat = pbr(kit, 'rough_wood', {repeat: [1.5, 1], color: '#7a5d3f'})
 const plankMat = pbr(kit, 'raw_plank_wall', {repeat: [1.2, 0.8], color: '#7b6248'})
 const earthBermMat = pbr(kit, 'red_laterite_soil_stones', {repeat: [2.2, 2.2], color: '#8d6c4d'})
 const darkEarthMat = pbr(kit, 'red_dirt_mud_01', {repeat: [1.8, 1.8], color: '#3b291c'})

 let texSeed = 48271
 const nextRand = () => ((texSeed = (texSeed * 1664525 + 1013904223) >>> 0) / 4294967296)

 // Green tầm vông culm texture
 const bambooCulmTex = kit.track(
  canvasTexture(64, 512, (ctx, w, h) => {
   const g = ctx.createLinearGradient(0, 0, w, 0)
   g.addColorStop(0, '#556431')
   g.addColorStop(0.48, '#829349')
   g.addColorStop(1, '#475428')
   ctx.fillStyle = g
   ctx.fillRect(0, 0, w, h)
   for (let y = 0; y < h; y += 96) {
    ctx.fillStyle = 'rgba(48, 42, 20, 0.85)'
    ctx.fillRect(0, y, w, 6)
    ctx.fillStyle = 'rgba(186, 198, 120, 0.34)'
    ctx.fillRect(0, y + 6, w, 4)
   }
  }),
 )
 bambooCulmTex.wrapS = bambooCulmTex.wrapT = T.RepeatWrapping
 bambooCulmTex.repeat.set(1, 4)
 const bambooCulmMat = kit.track(new T.MeshStandardMaterial({map: bambooCulmTex, roughness: 0.58}))

 // Dry seasoned bamboo texture (bundled gateway pillars, rafters, stakes)
 const dryBambooTex = kit.track(
  canvasTexture(64, 256, (ctx, w, h) => {
   const g = ctx.createLinearGradient(0, 0, w, 0)
   g.addColorStop(0, '#967e52')
   g.addColorStop(0.5, '#c2a673')
   g.addColorStop(1, '#806941')
   ctx.fillStyle = g
   ctx.fillRect(0, 0, w, h)
   for (let y = 0; y < h; y += 64) {
    ctx.fillStyle = 'rgba(72, 54, 30, 0.75)'
    ctx.fillRect(0, y, w, 5)
   }
  }),
 )
 dryBambooTex.wrapS = dryBambooTex.wrapT = T.RepeatWrapping
 dryBambooTex.repeat.set(1, 3)
 const dryBambooMat = kit.track(new T.MeshStandardMaterial({map: dryBambooTex, roughness: 0.68}))

 // Natural woven dry palm-leaf / straw thatch texture (matching Photos 1 & 4)
 const palmThatchTex = kit.track(
  canvasTexture(256, 256, (c, w, h) => {
   c.fillStyle = '#756142'
   c.fillRect(0, 0, w, h)
   for (let i = 0; i < 2400; i++) {
    const x = nextRand() * w
    const y = nextRand() * h
    const len = 10 + nextRand() * 24
    const shade = nextRand()
    c.strokeStyle =
     shade > 0.66
      ? 'rgba(156, 134, 94, 0.62)'
      : shade > 0.33
        ? 'rgba(98, 79, 51, 0.65)'
        : 'rgba(64, 50, 32, 0.58)'
    c.lineWidth = 1 + nextRand() * 1.4
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(x + (nextRand() - 0.5) * 4, y + len)
    c.stroke()
   }
   for (let row = 32; row < h; row += 42) {
    c.fillStyle = 'rgba(46, 35, 21, 0.28)'
    c.fillRect(0, row, w, 3)
   }
  }),
 )
 palmThatchTex.wrapS = palmThatchTex.wrapT = T.RepeatWrapping
 palmThatchTex.repeat.set(3, 2)
 const roofThatchMat = kit.track(new T.MeshStandardMaterial({map: palmThatchTex, roughness: 0.95, side: T.DoubleSide}))

 // Fine-grained velvety emerald/chartreuse moss over damp Cu Chi clay (matching Photos 5 & 6)
 const mossWallTex = kit.track(
  canvasTexture(256, 256, (c, w, h) => {
   c.fillStyle = '#6c5c47'
   c.fillRect(0, 0, w, h)
   for (let i = 0; i < 2600; i++) {
    const x = nextRand() * w
    const y = nextRand() * h
    const r = 1.2 + nextRand() * 4.8
    // Top of wall (low y) has richer velvety green moss; lower wall blends into damp grey-brown earth
    const mossProb = 0.88 - (y / h) * 0.42
    if (nextRand() < mossProb) {
     const gr = 108 + Math.floor(nextRand() * 58)
     const rd = 58 + Math.floor(nextRand() * 36)
     const bl = 26 + Math.floor(nextRand() * 22)
     c.fillStyle = `rgba(${rd}, ${gr}, ${bl}, 0.68)`
    } else {
     const d = 72 + Math.floor(nextRand() * 36)
     c.fillStyle = `rgba(${d + 14}, ${d + 4}, ${d - 10}, 0.58)`
    }
    c.beginPath()
    c.arc(x, y, r, 0, Math.PI * 2)
    c.fill()
   }
  }),
 )
 mossWallTex.wrapS = mossWallTex.wrapT = T.RepeatWrapping
 mossWallTex.repeat.set(3.5, 1.2)
 const mossWallMat = kit.track(new T.MeshStandardMaterial({map: mossWallTex, roughness: 0.94}))

 // Weathered sandy-ochre Cu Chi termite clay texture with rain streaks & dark lichen flecks (matching Photo 3!)
 const termiteClayTex = kit.track(
  canvasTexture(256, 256, (c, w, h) => {
   const g = c.createLinearGradient(0, 0, 0, h)
   g.addColorStop(0, '#a88c67')
   g.addColorStop(0.55, '#967954')
   g.addColorStop(1, '#7d6243')
   c.fillStyle = g
   c.fillRect(0, 0, w, h)
   // Vertical rain-wash streaks & organic lichen/soil mottling
   for (let i = 0; i < 900; i++) {
    const x = nextRand() * w
    const y = nextRand() * h
    const pick = nextRand()
    if (pick > 0.78) {
     c.fillStyle = 'rgba(52, 46, 36, 0.34)'
     c.fillRect(x, y, 2 + nextRand() * 4, 8 + nextRand() * 22)
    } else if (pick > 0.62) {
     c.fillStyle = 'rgba(92, 108, 62, 0.24)'
     c.beginPath()
     c.arc(x, y, 2 + nextRand() * 5, 0, Math.PI * 2)
     c.fill()
    } else {
     c.fillStyle = pick > 0.3 ? 'rgba(186, 158, 118, 0.25)' : 'rgba(104, 78, 52, 0.28)'
     c.fillRect(x, y, 3, 3)
    }
   }
  }),
 )
 const termiteClayMat = kit.track(new T.MeshStandardMaterial({map: termiteClayTex, roughness: 0.93}))

 const addShadowMesh = (mesh: T.Mesh, parent: T.Object3D) => {
  mesh.castShadow = true
  mesh.receiveShadow = true
  parent.add(mesh)
  return mesh
 }

 const makeTargetStation = (id: string, x: number, z: number, anchorY = 0.9) => {
  const g = new T.Group()
  g.name = id
  g.position.set(x, heightAt(x, z), z)
  root.add(g)
  const proxy = new T.Mesh(
   kit.track(new T.BoxGeometry(1.05, 1.35, 1.05)),
   kit.memo('r2-s1-exhibit-proxy', () => new T.MeshBasicMaterial({visible: false})),
  )
  proxy.position.y = 0.68
  g.add(proxy)
  g.userData.interactionAnchor = new T.Vector3(0, anchorY, 0)
  targets[id] = g
  return g
 }

 const oilLamps: VietnameseOilLamp[] = []

 // =========================================================================
 // 1. NORTHERN BAMBOO LIBERATION GATEWAY ("CỔNG TRE KHU CĂN CỨ" — PHOTO 2)
 // =========================================================================
 const gateGroup = makeTargetStation('S1_BASE_GATE', -0.35, -3.55, 1.65)
 const archVisual = new T.Group()
 archVisual.position.set(0, 0, -0.75)
 gateGroup.add(archVisual)

 const culmRadius = 0.042
 const pillarHeight = 2.95
 const culmGeo = kit.track(new T.CylinderGeometry(culmRadius * 0.92, culmRadius, pillarHeight, 8))
 const collarGeo = kit.track(new T.TorusGeometry(0.145, 0.022, 6, 16))
 collarGeo.rotateX(Math.PI / 2)

 for (const side of [-1, 1] as const) {
  const pillar = new T.Group()
  pillar.position.set(side * 1.96, 0, 0)
  archVisual.add(pillar)

  const offsets: [number, number][] = [[0, 0]]
  for (let k = 0; k < 6; k++) {
   const a = (k / 6) * Math.PI * 2
   offsets.push([Math.cos(a) * 0.092, Math.sin(a) * 0.092])
  }
  for (const [ox, oz] of offsets) {
   const m = addShadowMesh(new T.Mesh(culmGeo, dryBambooMat), pillar)
   m.position.set(ox, pillarHeight * 0.5, oz)
  }
  for (const ry of [0.45, 1.35, 2.25, 2.78]) {
   const ring = addShadowMesh(new T.Mesh(collarGeo, dryBambooMat), pillar)
   ring.position.y = ry
  }
 }

 const bannerTex = kit.track(
  canvasTexture(1024, 224, (ctx, w, h) => {
   const bg = ctx.createLinearGradient(0, 0, w, h)
   bg.addColorStop(0, '#2d6e66')
   bg.addColorStop(0.5, '#398178')
   bg.addColorStop(1, '#275f59')
   ctx.fillStyle = bg
   ctx.fillRect(0, 0, w, h)

   ctx.strokeStyle = 'rgba(232, 245, 236, 0.28)'
   ctx.lineWidth = 5
   ctx.strokeRect(10, 10, w - 20, h - 20)

   ctx.fillStyle = '#f7faf4'
   ctx.textAlign = 'center'
   ctx.textBaseline = 'middle'
   ctx.font = 'bold 42px "Segoe UI", Arial, sans-serif'
   ctx.fillText('TOÀN DÂN ĐOÀN KẾT CHỐNG QUÂN XÂM LƯỢC', w / 2, h * 0.34)
   ctx.font = 'bold 40px "Segoe UI", Arial, sans-serif'
   ctx.fillText('GIẢI PHÓNG MIỀN NAM THỐNG NHẤT ĐẤT NƯỚC', w / 2, h * 0.71)
  }),
 )
 const bannerFrontMat = kit.track(new T.MeshStandardMaterial({map: bannerTex, roughness: 0.62}))
 const bannerBoard = addShadowMesh(
  new T.Mesh(kit.track(ensureUv1(new T.BoxGeometry(4.52, 0.64, 0.08))), [
   woodMat,
   woodMat,
   woodMat,
   woodMat,
   bannerFrontMat,
   bannerFrontMat,
  ]),
  archVisual,
 )
 bannerBoard.position.set(0, 2.98, 0.04)

 const flagPole = addShadowMesh(
  new T.Mesh(kit.track(new T.CylinderGeometry(0.018, 0.024, 1.25, 8)), dryBambooMat),
  archVisual,
 )
 flagPole.position.set(0, 3.68, 0)

 const flagTex = kit.track(
  canvasTexture(256, 170, (ctx, w, h) => {
   ctx.fillStyle = '#c92a2a'
   ctx.fillRect(0, 0, w, h / 2)
   ctx.fillStyle = '#2488d8'
   ctx.fillRect(0, h / 2, w, h / 2)
   ctx.fillStyle = '#f6cb2f'
   ctx.beginPath()
   const cx = w * 0.5
   const cy = h * 0.5
   const outerR = h * 0.27
   const innerR = outerR * 0.39
   for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR
    const a = -Math.PI / 2 + (i * Math.PI) / 5
    const px = cx + Math.cos(a) * r
    const py = cy + Math.sin(a) * r
    if (i === 0) ctx.moveTo(px, py)
    else ctx.lineTo(px, py)
   }
   ctx.closePath()
   ctx.fill()
  }),
 )
 const flagGeo = kit.track(new T.PlaneGeometry(0.78, 0.52, 12, 6))
 flagGeo.translate(0.39, 0, 0)
 const flagBaseX = new Float32Array(flagGeo.attributes.position.count)
 for (let i = 0; i < flagBaseX.length; i++) flagBaseX[i] = flagGeo.attributes.position.getX(i)
 const flagMesh = new T.Mesh(
  flagGeo,
  kit.track(new T.MeshStandardMaterial({map: flagTex, roughness: 0.72, side: T.DoubleSide})),
 )
 flagMesh.position.set(0.01, 3.98, 0)
 flagMesh.castShadow = true
 archVisual.add(flagMesh)

 // =========================================================================
 // 2. WESTERN GUERRILLA SENTRY & LIAISON POST ("CHỐT TRỰC GÁC DU KÍCH" — PHOTO 1)
 // =========================================================================
 const sentryPost = new T.Group()
 sentryPost.name = 'S1_SENTRY_SHELTER_COMPLEX'
 sentryPost.position.set(-3.65, heightAt(-3.65, 0.18), 0.18)
 sentryPost.rotation.y = 0.32
 root.add(sentryPost)

 for (const [px, pz, ph] of [
  [-0.95, -1.08, 2.16],
  [0.95, -1.08, 2.16],
  [-0.95, 0, 2.02],
  [0.95, 0, 2.02],
  [-0.95, 1.08, 1.86],
  [0.95, 1.08, 1.86],
 ] as const) {
  const post = addShadowMesh(new T.Mesh(kit.track(new T.CylinderGeometry(0.052, 0.064, ph, 8)), barkMat), sentryPost)
  post.position.set(px, ph * 0.5, pz)
 }
 for (const rz of [-0.95, -0.45, 0.05, 0.55, 1.02]) {
  const purlin = addShadowMesh(
   new T.Mesh(kit.track(new T.CylinderGeometry(0.026, 0.028, 2.26, 8)), dryBambooMat),
   sentryPost,
  )
  purlin.rotation.z = Math.PI / 2
  purlin.position.set(0, 2.0 - rz * 0.14, rz)
 }
 const mainRoof = addShadowMesh(new T.Mesh(kit.track(new T.BoxGeometry(2.38, 0.09, 2.55)), roofThatchMat), sentryPost)
 mainRoof.position.set(0, 2.06, 0)
 mainRoof.rotation.x = 0.14
 const eaveFringe = addShadowMesh(
  new T.Mesh(kit.track(new T.BoxGeometry(2.44, 0.04, 0.34)), roofThatchMat),
  sentryPost,
 )
 eaveFringe.position.set(0, 1.86, 1.22)
 eaveFringe.rotation.x = 0.38

 // Rustic wooden pole guardrail & sunken shelter pit beside the sentry post (Photo 1 left background)
 const pitGroup = new T.Group()
 pitGroup.position.set(-1.12, 0, -0.35)
 sentryPost.add(pitGroup)
 const pitVoid = new T.Mesh(
  kit.track(new T.BoxGeometry(1.05, 0.55, 1.35)),
  kit.track(new T.MeshBasicMaterial({color: '#110c08'})),
 )
 pitVoid.position.y = -0.26
 pitGroup.add(pitVoid)
 const pitCover = addShadowMesh(new T.Mesh(kit.track(ensureUv1(new T.BoxGeometry(1.12, 0.08, 0.85))), plankMat), pitGroup)
 pitCover.position.set(0, 0.06, -0.22)
 for (const [fx, fz] of [[-0.58, -0.72], [0.58, -0.72], [-0.58, 0.68], [0.58, 0.68]] as const) {
  const fPost = addShadowMesh(new T.Mesh(kit.track(new T.CylinderGeometry(0.042, 0.048, 0.86, 8)), barkMat), pitGroup)
  fPost.position.set(fx, 0.42, fz)
 }
 for (const ry of [0.28, 0.54, 0.78]) {
  const railBack = addShadowMesh(new T.Mesh(kit.track(new T.CylinderGeometry(0.028, 0.03, 1.22, 7)), barkMat), pitGroup)
  railBack.rotation.z = Math.PI / 2
  railBack.position.set(0, ry, -0.72)
  const railSide = addShadowMesh(new T.Mesh(kit.track(new T.CylinderGeometry(0.028, 0.03, 1.44, 7)), barkMat), pitGroup)
  railSide.rotation.x = Math.PI / 2
  railSide.position.set(-0.58, ry, -0.02)
 }
 place(sentryPost, 'wicker_basket_01', [-0.68, 0, -0.82], {scale: 0.78, rotY: 0.5})
 const crate = addShadowMesh(new T.Mesh(kit.track(ensureUv1(new T.BoxGeometry(0.42, 0.34, 0.36))), woodMat), sentryPost)
 crate.position.set(0.66, 0.17, -0.78)
 oilLamps.push(
  createVietnameseOilLamp(sentryPost, kit, [0.66, 0.34, -0.78], {
   scale: 0.78,
   intensity: 1.45,
   distance: 4.5,
   decay: 1.6,
   color: '#ffd08a',
  }),
 )

 // Male Guerrilla Sentry Fighter ("Chiến sĩ du kích trực gác" — Photo 1 right figure)
 const sentry = createRigActor(root, kit, {
  body: 'male',
  height: 1.66,
  skin: '#bc8d69',
  hair: 'Hair_SimpleParted',
  brows: true,
  hairColor: '#15110d',
  clothing: {
   top: '#495c31',
   bottom: '#3b4a28',
   style: 'soldier',
   hat: 'taibeo',
   scarf: true,
   camoCape: true,
   belt: true,
   canteen: true,
  },
  idle: 'Idle_Loop',
  sample: true,
 })
 sentry.g.position.set(-3.52, heightAt(-3.52, -0.42), -0.42)
 sentry.g.rotation.y = 1.28
 sentry.g.userData.interactionBone = sentry.g.getObjectByName('spine_03')
 targets.NPC_SENTRY = sentry.g

 // =========================================================================
 // 3. CAMOUFLAGED TERMITE-MOUND VENTILATION SHAFT ("Ụ MỐI THÔNG HƠI" — PHOTO 3)
 // =========================================================================
 const termiteStation = makeTargetStation('S1_TERMITE_VENT', -0.42, -2.82, 0.55)
 const moundGroup = new T.Group()
 termiteStation.add(moundGroup)

 // Single cohesive sculpted sandy-ochre termite mound with vertical weathered clay ridges & recessed oval aperture
 const moundGeo = new T.SphereGeometry(0.54, 42, 28)
 const mPos = moundGeo.attributes.position
 for (let i = 0; i < mPos.count; i++) {
  const ox = mPos.getX(i)
  const oy = mPos.getY(i)
  const oz = mPos.getZ(i)
  if (oy <= -0.02) {
   // Flatten skirt onto forest floor with organic irregular perimeter
   const ang = Math.atan2(oz, ox)
   const skirt = 1.05 + Math.sin(ang * 3 + 0.4) * 0.12 + Math.cos(ang * 5 - 0.8) * 0.08
   mPos.setXYZ(i, ox * skirt, -0.02, oz * skirt)
   continue
  }
  const hNorm = T.MathUtils.clamp((oy + 0.02) / 0.56, 0, 1)
  const ang = Math.atan2(oz, ox)
  // Taper upward into a rounded weathered earthen dome with natural vertical rain-erosion flutes
  const taper = 1.08 * Math.pow(1 - hNorm * 0.72, 0.85)
  const flutes =
   1 +
   Math.sin(ang * 4 + 0.6) * 0.12 * (1 - hNorm * 0.45) +
   Math.cos(ang * 7 - hNorm * 3.2) * 0.065 * (1 - hNorm * 0.3) +
   Math.sin(ang * 11 + 1.1) * 0.028
  const nx = ox * taper * flutes
  let ny = hNorm * 0.62
  let nz = oz * taper * flutes * 0.92

  // Carve a natural recessed horizontal ventilation opening into the upper-front clay slope (no artificial torus ring!)
  const dx = (nx - 0.01) / 0.095
  const dy = (ny - 0.42) / 0.055
  const r2 = dx * dx + dy * dy
  if (nz > 0.04 && r2 < 2.2) {
   const indent = Math.exp(-r2 * 1.15) * 0.14
   nz -= indent
   ny -= indent * 0.12
  }
  mPos.setXYZ(i, nx, ny, nz)
 }
 moundGeo.computeVertexNormals()
 ensureUv1(moundGeo)
 addShadowMesh(new T.Mesh(kit.track(moundGeo), termiteClayMat), moundGroup)

 // Deep pitch-dark inner ventilation throat tucked cleanly behind the carved clay recess
 const ventInterior = new T.Mesh(
  kit.track(new T.SphereGeometry(0.072, 14, 10).scale(1.18, 0.58, 0.85)),
  kit.track(new T.MeshBasicMaterial({color: '#070503'})),
 )
 ventInterior.position.set(0.01, 0.415, 0.125)
 ventInterior.rotation.x = -0.18
 moundGroup.add(ventInterior)

 // =========================================================================
 // 4. MOSS-RIMMED ZIGZAG COMMUNICATION TRENCH, FOOTBRIDGE & A-FRAME BUNKER (PHOTOS 4, 5, 6)
 // =========================================================================
 makeTargetStation('S1_TRENCH_BUNKER', 3.45, -0.52, 0.68)
 const trenchSystem = new T.Group()
 trenchSystem.name = 'S1_ZIGZAG_TRENCH_AND_BUNKER'
 root.add(trenchSystem)

 // Build sloped outer earthen berm + velvety mossy inner vertical trench walls (matching Photos 5 & 6)
 const buildTrenchSegment = (x0: number, z0: number, x1: number, z1: number) => {
  const dx = x1 - x0
  const dz = z1 - z0
  const len = Math.hypot(dx, dz)
  const midX = (x0 + x1) * 0.5
  const midZ = (z0 + z1) * 0.5
  const yaw = Math.atan2(dx, dz)

  const seg = new T.Group()
  seg.position.set(midX, heightAt(midX, midZ), midZ)
  seg.rotation.y = yaw
  trenchSystem.add(seg)

  // Deep dark trench floor with sandy clay bottom
  const channelFloor = new T.Mesh(
   kit.track(ensureUv1(new T.BoxGeometry(0.42, 0.03, len + 0.06))),
   darkEarthMat,
  )
  channelFloor.position.y = 0.012
  channelFloor.receiveShadow = true
  seg.add(channelFloor)

  for (const side of [-1, 1] as const) {
   // Gentle outer sandy-clay berm blending smoothly down into terrain
   const outerBerm = addShadowMesh(
    new T.Mesh(kit.track(ensureUv1(new T.CylinderGeometry(0.22, 0.34, len + 0.04, 8).rotateX(Math.PI / 2))), earthBermMat),
    seg,
   )
   outerBerm.scale.set(1.15, 0.42, 1)
   outerBerm.position.set(side * 0.46, 0.075, 0)

   // Steep inner mossy trench wall & rounded mossy lip
   const innerWall = addShadowMesh(
    new T.Mesh(kit.track(ensureUv1(new T.BoxGeometry(0.14, 0.24, len + 0.04))), mossWallMat),
    seg,
   )
   innerWall.position.set(side * 0.26, 0.115, 0)
   innerWall.rotation.z = -side * 0.1

   const mossLip = addShadowMesh(
    new T.Mesh(kit.track(ensureUv1(new T.CylinderGeometry(0.085, 0.105, len + 0.04, 8).rotateX(Math.PI / 2))), mossWallMat),
    seg,
   )
   mossLip.scale.set(1.2, 0.55, 1)
   mossLip.position.set(side * 0.30, 0.215, 0)
  }
 }

 const trenchNodes: [number, number][] = [
  [4.35, -2.55],
  [3.88, -1.25],
  [4.48, 0.05],
  [3.92, 1.35],
 ]
 for (let i = 0; i < trenchNodes.length - 1; i++) {
  buildTrenchSegment(trenchNodes[i][0], trenchNodes[i][1], trenchNodes[i + 1][0], trenchNodes[i + 1][1])
 }
 // Smooth mossy clay corner knuckles at zigzag bends
 for (const [nx, nz] of trenchNodes) {
  const ny = heightAt(nx, nz)
  for (const side of [-1, 1] as const) {
   const knuckle = addShadowMesh(
    new T.Mesh(kit.track(ensureUv1(new T.SphereGeometry(0.22, 12, 8).scale(1.1, 0.55, 1.1))), mossWallMat),
    trenchSystem,
   )
   knuckle.position.set(nx + side * 0.32, ny + 0.12, nz)
  }
 }

 // Weathered sandy-grey crossing slab / footbridge spanning the middle trench bend (Photo 6!)
 const slabTex = kit.track(
  canvasTexture(256, 256, (c, w, h) => {
   c.fillStyle = '#9c8d77'
   c.fillRect(0, 0, w, h)
   // Sandy footprints & red-tan dust across the center of the crossing slab + mossy edges
   for (let i = 0; i < 900; i++) {
    const x = nextRand() * w
    const y = nextRand() * h
    const edge = Math.min(y, h - y) / h
    c.fillStyle =
     edge < 0.12 && nextRand() > 0.4
      ? 'rgba(84, 124, 42, 0.52)'
      : nextRand() > 0.45
        ? 'rgba(182, 152, 116, 0.38)'
        : 'rgba(118, 104, 88, 0.32)'
    c.beginPath()
    c.arc(x, y, 2 + nextRand() * 6, 0, Math.PI * 2)
    c.fill()
   }
  }),
 )
 const slabMat = kit.track(new T.MeshStandardMaterial({map: slabTex, roughness: 0.9}))
 const bridgeSlab = addShadowMesh(
  new T.Mesh(kit.track(ensureUv1(new T.BoxGeometry(1.12, 0.065, 0.76))), slabMat),
  trenchSystem,
 )
 bridgeSlab.position.set(4.18, heightAt(4.18, -0.60) + 0.235, -0.60)
 bridgeSlab.rotation.y = -0.42

 // Thatched A-Frame Bunker Shelter ("Hầm chữ A mái lá" — Photo 4!) tucked at [5.65, -0.95]
 const aBunker = new T.Group()
 aBunker.position.set(5.65, heightAt(5.65, -0.95), -0.95)
 aBunker.rotation.y = -0.3
 trenchSystem.add(aBunker)

 // Raised oval earthen collar around sunken bunker entrance (matching Photo 4!)
 const pitRim = addShadowMesh(
  new T.Mesh(kit.track(ensureUv1(new T.TorusGeometry(0.58, 0.16, 10, 24).rotateX(Math.PI / 2).scale(0.88, 0.65, 1.38))), earthBermMat),
  aBunker,
 )
 pitRim.position.y = 0.06
 const bunkerPit = new T.Mesh(
  kit.track(new T.CylinderGeometry(0.42, 0.38, 0.08, 18).scale(0.92, 1, 1.48)),
  kit.track(new T.MeshBasicMaterial({color: '#110c08'})),
 )
 bunkerPit.position.y = 0.03
 aBunker.add(bunkerPit)

 // Recessed timber A-frame brace rafters inside the pit mouth
 for (const rz of [-0.36, 0.18]) {
  for (const side of [-1, 1] as const) {
   const rafter = addShadowMesh(new T.Mesh(kit.track(new T.CylinderGeometry(0.03, 0.034, 0.62, 7)), barkMat), aBunker)
   rafter.position.set(side * 0.17, 0.20, rz)
   rafter.rotation.z = side * 0.56
  }
 }

 // 4 rustic peeled-wood support posts + bamboo purlins + shaggy palm-thatch gable roof (Photo 4)
 for (const [px, pz] of [[-0.68, -0.78], [0.68, -0.78], [-0.68, 0.78], [0.68, 0.78]] as const) {
  const p = addShadowMesh(new T.Mesh(kit.track(new T.CylinderGeometry(0.042, 0.052, 1.56, 8)), barkMat), aBunker)
  p.position.set(px, 0.78, pz)
 }
 for (const side of [-1, 1] as const) {
  for (const py of [1.56, 1.76]) {
   const purlin = addShadowMesh(
    new T.Mesh(kit.track(new T.CylinderGeometry(0.022, 0.024, 1.88, 7).rotateX(Math.PI / 2)), dryBambooMat),
    aBunker,
   )
   purlin.position.set(side * (py === 1.56 ? 0.62 : 0.28), py, 0)
  }
  const slope = addShadowMesh(new T.Mesh(kit.track(new T.BoxGeometry(1.06, 0.065, 1.98)), roofThatchMat), aBunker)
  slope.position.set(side * 0.42, 1.74, 0)
  slope.rotation.z = -side * 0.44
 }
 const aRidge = addShadowMesh(
  new T.Mesh(kit.track(new T.CylinderGeometry(0.065, 0.065, 2.02, 8).rotateX(Math.PI / 2)), dryBambooMat),
  aBunker,
 )
 aRidge.position.set(0, 1.94, 0)

 // =========================================================================
 // 5. CORDONED SHARPENED BAMBOO STAKES EXHIBIT ("RÀO TẦM VÔNG CẢNH GIỚI" — PHOTO 7)
 // =========================================================================
 const bambooDefenseStation = makeTargetStation('S1_BAMBOO_DEFENSE', -3.88, -2.18, 0.55)
 const defensePatch = new T.Group()
 // Tucked northwest behind bamboo cordon so it stays outside the walkable clearing & sentry post sightline
 defensePatch.position.set(-0.92, 0, -0.62)
 defensePatch.rotation.y = 0.26
 bambooDefenseStation.add(defensePatch)

 // Soft alpha-feathered pale sandy soil patch blending naturally into forest floor (matching Photo 7!)
 const sandPatchTex = kit.track(
  canvasTexture(256, 256, (c, w, h) => {
   const rg = c.createRadialGradient(w / 2, h / 2, 18, w / 2, h / 2, w * 0.48)
   rg.addColorStop(0, 'rgba(186, 158, 120, 0.92)')
   rg.addColorStop(0.68, 'rgba(168, 138, 100, 0.78)')
   rg.addColorStop(1, 'rgba(142, 112, 78, 0)')
   c.fillStyle = rg
   c.fillRect(0, 0, w, h)
   for (let i = 0; i < 450; i++) {
    const x = 32 + nextRand() * (w - 64)
    const y = 32 + nextRand() * (h - 64)
    c.fillStyle = nextRand() > 0.78 ? 'rgba(92, 128, 54, 0.48)' : 'rgba(128, 98, 66, 0.35)'
    c.fillRect(x, y, 3, 2)
   }
  }),
 )
 const sandyPatch = new T.Mesh(
  kit.track(new T.PlaneGeometry(2.35, 1.85).rotateX(-Math.PI / 2)),
  kit.track(new T.MeshStandardMaterial({map: sandPatchTex, transparent: true, roughness: 0.95, depthWrite: false})),
 )
 sandyPatch.position.y = 0.014
 sandyPatch.receiveShadow = true
 defensePatch.add(sandyPatch)

 // Instanced angled sharpened tầm vông stakes (strictly visual/educational behind cordon rail!)
 const stakeGeo = kit.track(new T.ConeGeometry(0.015, 0.48, 7))
 stakeGeo.translate(0, 0.24, 0)
 const stakeCount = 28
 const stakeIM = new T.InstancedMesh(stakeGeo, dryBambooMat, stakeCount)
 stakeIM.castShadow = true
 const m4 = new T.Matrix4()
 for (let i = 0; i < stakeCount; i++) {
  const row = Math.floor(i / 7)
  const col = i % 7
  const sx = -0.68 + col * 0.22 + (nextRand() - 0.5) * 0.08
  const sz = -0.42 + row * 0.28 + (nextRand() - 0.5) * 0.08
  const q = new T.Quaternion().setFromEuler(
   new T.Euler(0.56 + (nextRand() - 0.5) * 0.1, 0.25 + (nextRand() - 0.5) * 0.18, -0.38),
  )
  const scale = 0.82 + nextRand() * 0.38
  m4.compose(new T.Vector3(sx, 0.01, sz), q, new T.Vector3(1, scale, 1))
  stakeIM.setMatrixAt(i, m4)
 }
 stakeIM.computeBoundingSphere()
 defensePatch.add(stakeIM)

 // Low bamboo safety cordon rail between player path and perimeter exhibit
 for (const pz of [-0.62, 0.62]) {
  const cPost = addShadowMesh(
   new T.Mesh(kit.track(new T.CylinderGeometry(0.032, 0.038, 0.62, 7)), dryBambooMat),
   defensePatch,
  )
  cPost.position.set(0.88, 0.31, pz)
 }
 for (const ry of [0.28, 0.52]) {
  const cRail = addShadowMesh(
   new T.Mesh(kit.track(new T.CylinderGeometry(0.02, 0.02, 1.38, 7).rotateX(Math.PI / 2)), dryBambooMat),
   defensePatch,
  )
  cRail.position.set(0.88, ry, 0)
 }

 // =========================================================================
 // 6. LUSH OVERARCHING TẦM VÔNG BAMBOO GROVES, SUNBEAMS & AMBIENT ACTORS
 // =========================================================================
 const stemUnitGeo = kit.track(new T.CylinderGeometry(0.034, 0.052, 1, 7))
 const leafClumpGeo = kit.track(cardClump(2.05))
 const bambooLeafMat = kit.track(
  new T.MeshStandardMaterial({
   map: leafCard('bamboo', 0.22, 37),
   color: '#dceab8',
   alphaTest: 0.45,
   side: T.DoubleSide,
   roughness: 0.74,
  }),
 )
 // Northern groves flank wider behind the gateway pillars so the slogan banner stays 100% crisp & unobstructed!
 const groveCenters: [number, number][] = [
  [-3.65, -4.85],
  [2.95, -4.85],
  [-5.85, -1.75],
  [-5.65, 1.95],
  [6.05, -2.45],
  [6.15, 0.85],
 ]
 const stemMatrices: T.Matrix4[] = []
 const leafMatrices: T.Matrix4[] = []
 for (const [gx, gz] of groveCenters) {
  for (let i = 0; i < 11; i++) {
   const a = nextRand() * Math.PI * 2
   const r = nextRand() * 0.88
   const bx = gx + Math.cos(a) * r
   const bz = gz + Math.sin(a) * r
   const h = 6.2 + nextRand() * 3.2
   const leanX = (bx > 0 ? -0.11 : 0.11) + (nextRand() - 0.5) * 0.08
   const leanZ = (bz < 0 ? 0.08 : -0.06) + (nextRand() - 0.5) * 0.08
   const q = new T.Quaternion().setFromEuler(new T.Euler(leanZ, 0, -leanX))
   const base = new T.Vector3(bx, heightAt(bx, bz), bz)
   stemMatrices.push(
    new T.Matrix4().compose(
     base.clone().add(new T.Vector3(0, h * 0.5, 0).applyQuaternion(q)),
     q,
     new T.Vector3(1, h, 1),
    ),
   )
   for (let k = 0; k < 5; k++) {
    leafMatrices.push(
     new T.Matrix4().compose(
      base
       .clone()
       .add(new T.Vector3((nextRand() - 0.5) * 0.85, h * (0.62 + k * 0.095), (nextRand() - 0.5) * 0.85).applyQuaternion(q)),
      new T.Quaternion().setFromEuler(new T.Euler(nextRand() * 0.5, nextRand() * 6.28, nextRand() * 0.5)),
      new T.Vector3().setScalar(0.75 + nextRand() * 0.52),
     ),
    )
   }
  }
 }
 const groveStemIM = new T.InstancedMesh(stemUnitGeo, bambooCulmMat, stemMatrices.length)
 stemMatrices.forEach((mat, idx) => groveStemIM.setMatrixAt(idx, mat))
 groveStemIM.castShadow = true
 groveStemIM.computeBoundingSphere()
 root.add(groveStemIM)

 const groveLeafIM = new T.InstancedMesh(leafClumpGeo, bambooLeafMat, leafMatrices.length)
 leafMatrices.forEach((mat, idx) => groveLeafIM.setMatrixAt(idx, mat))
 groveLeafIM.castShadow = true
 groveLeafIM.computeBoundingSphere()
 root.add(groveLeafIM)

 // Soft dappled golden forest sunbeams slanting through canopy (0 extra scene lights!)
 const beamGeo = kit.track(new T.ConeGeometry(1.15, 7.5, 12, 1, true))
 const beamMat = kit.track(
  new T.MeshBasicMaterial({
   color: '#ffe9b3',
   transparent: true,
   opacity: 0.048,
   depthWrite: false,
   blending: T.AdditiveBlending,
   side: T.DoubleSide,
  }),
 )
 for (const [bx, bz] of [[-1.6, -1.8], [1.9, -0.8], [-0.2, 1.1]] as const) {
  const ray = new T.Mesh(beamGeo, beamMat)
  ray.position.set(bx + 1.1, 3.4, bz + 0.65)
  ray.rotation.set(0.22, 0, -0.34)
  root.add(ray)
 }

 // Ambient Guerrilla Scout standing watch on firm ground beside the northern zigzag trench bend (clear of roof!)
 const trenchScout = createRigActor(root, kit, {
  body: 'male',
  height: 1.63,
  skin: '#b88966',
  hair: 'Hair_SimpleParted',
  hairColor: '#16120e',
  clothing: {
   top: '#23211e',
   bottom: '#1b1917',
   style: 'baba',
   hat: 'taibeo',
   scarf: true,
   camoCape: true,
   belt: true,
  },
  idle: 'Idle_Loop',
  sample: true,
 })
 trenchScout.g.position.set(3.48, heightAt(3.48, -1.85), -1.85)
 trenchScout.g.rotation.y = -0.58

 // Ambient Supply Villager near the northern bamboo gateway tending woven supply baskets
 const supplyVillager = createRigActor(root, kit, {
  body: 'female',
  height: 1.54,
  skin: '#c3936f',
  hair: 'Hair_Buns',
  hairColor: '#14100d',
  clothing: {
   top: '#382a20',
   bottom: '#1c1a18',
   style: 'baba',
   hat: 'non',
   scarf: true,
  },
  idle: 'Fixing_Kneeling',
  sample: true,
 })
 supplyVillager.g.position.set(1.42, heightAt(1.42, -3.95), -3.95)
 supplyVillager.g.rotation.y = -0.45
 place(root, 'wicker_basket_01', [1.05, heightAt(1.05, -3.72), -3.72], {scale: 0.82, rotY: 0.9})
 place(root, 'wicker_basket_02', [1.62, heightAt(1.62, -3.65), -3.65], {scale: 0.72, rotY: 2.1})

 return {
  update: (t, _dt, st) => {
   const {reduced, alert, active, player} = st

   if (!reduced) {
    const pos = flagGeo.attributes.position
    for (let i = 0; i < pos.count; i++) {
     const x = flagBaseX[i]
     const u = x / 0.78
     pos.setZ(i, Math.sin(t * 3.4 - u * 4.5) * 0.045 * u)
    }
    pos.needsUpdate = true
   }

   beamMat.opacity = alert ? 0.022 : reduced ? 0.045 : 0.045 + Math.sin(t * 0.9) * 0.01

   sentry.g.userData.ambientReaction = alert ? 'LISTENING' : 'ROUTINE'
   trenchScout.g.userData.ambientReaction = alert ? 'LISTENING' : 'ROUTINE'
   supplyVillager.g.userData.ambientReaction = alert ? 'LISTENING' : 'ROUTINE'

   const talkingSentry = !alert && active === 'NPC_SENTRY'
   const talkingLiaison = !alert && active === 'NPC_LIAISON'
   sentry.setTalking(talkingSentry)
   sentry.setCrouch(alert)
   trenchScout.setCrouch(alert)

   const distToSentry = player ? Math.hypot(player[0] - sentry.g.position.x, player[1] - sentry.g.position.z) : 99
   const distToLiaison = player ? Math.hypot(player[0] - liaison.g.position.x, player[1] - liaison.g.position.z) : 99

   if (player && (talkingSentry || distToSentry < 2.8)) {
    sentry.g.rotation.y = Math.atan2(player[0] - sentry.g.position.x, player[1] - sentry.g.position.z)
   } else if (!reduced && !alert) {
    sentry.g.rotation.y = 1.28 + Math.sin(t * 0.55) * 0.18
   }

   if (!reduced && !alert) {
    trenchScout.g.rotation.y = -0.58 + Math.sin(t * 0.45 + 1.2) * 0.22
   }

   // Iconic Photo-1 right-hand salute to nón tai bèo brim when the player approaches the sentry post!
   sentry.salute?.(!alert && !talkingSentry && distToSentry < 2.85)
   liaison.salute?.(!alert && !talkingLiaison && distToLiaison < 2.65)
   liaison.setCrouch(alert)

   for (const lamp of oilLamps) lamp.update(t, reduced)
  },
 }
}
