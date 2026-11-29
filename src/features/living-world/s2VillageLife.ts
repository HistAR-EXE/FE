import * as T from 'three'
import type {Kit} from '../time-portal/tunnel3d/kit'
import {createKhanRanTexture} from './r2/costumeTextures'
import {
 createBambooRootMound,
 createHurricaneLantern,
 createWovenScoopKi,
} from './r2/cuChiCrafts'

type S2VillageActor = {
 g: T.Object3D
 left: T.Object3D
 right: T.Object3D
 legs: T.Object3D[]
 reach: (target: T.Vector3 | null) => void
 contact: T.Object3D
 grip?: (l: T.Vector3 | null, r: T.Vector3 | null) => void
 setIdle?: (clip: string) => void
 setCrouch?: (on: boolean) => void
 setTalking?: (on: boolean) => void
}

export type S2VillagePersonFactory = (
 color: string,
 scarf: boolean,
 role: 'avatar' | 'partner' | 'helper' | 'winnower' | 'crafter' | 'cobbler',
 parent: T.Object3D,
) => S2VillageActor

function makeCanvasTex(kit: Kit, w: number, h: number, draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void) {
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
 * Builds the authentic Phú Hòa Đông / Củ Chi Rice-Paper Steamer Complex (A03_BATTER & A03_SPREAD),
 * multi-rack bamboo sun-drying hurdles ("giàn xào phơi bánh tráng"), and the bustling Liberated Zone
 * village perimeter ("Khu tái hiện Vùng giải phóng Củ Chi": 3-bay tiled wooden house & alarm bell,
 * palm-thatch house with bamboo bed & secret indoor tunnel hatch, earthenware jar & produce sheds,
 * two-wheeled ox-cart with golden Southern oxen, and communal houses).
 */
export function buildS2VillageLife({
 root,
 live,
 kit,
 person,
 a03Batter,
 a03Spread,
 targets,
 groundAt,
}: {
 root: T.Group
 live: T.Group
 kit: Kit
 person: S2VillagePersonFactory
 a03Batter: T.Group
 a03Spread: T.Group
 targets: Record<string, T.Object3D>
 groundAt: (x: number, z: number) => number
}) {
 let seed = 19670128
 const rand = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296)

 // ---- Shared procedural heritage textures ----
 // 1. Woven crisscross bamboo lattice texture for rice-paper drying hurdles ("phên / liếp tre đan mắt cáo" — Photo 3)
 const latticeTex = makeCanvasTex(kit, 256, 256, (ctx, w, h) => {
  ctx.clearRect(0, 0, w, h)
  const step = 24
  for (let y = 0; y < h; y += step) {
   ctx.fillStyle = (y / step) % 2 === 0 ? '#caa96e' : '#b89558'
   ctx.fillRect(0, y + 3, w, 14)
   ctx.fillStyle = 'rgba(92, 66, 34, 0.35)'
   ctx.fillRect(0, y + 15, w, 2)
  }
  for (let x = 0; x < w; x += step) {
   ctx.fillStyle = (x / step) % 2 === 0 ? '#d5b57a' : '#c09d60'
   ctx.fillRect(x + 3, 0, 14, h)
   // Over-under weave shadow
   for (let y = 0; y < h; y += step * 2) {
    ctx.fillStyle = 'rgba(84, 58, 28, 0.28)'
    ctx.fillRect(x + 3, y + (((x / step) % 2) * step), 14, 4)
   }
  }
 })
 latticeTex.wrapS = latticeTex.wrapT = T.RepeatWrapping
 latticeTex.repeat.set(5, 2.4)
 const latticeMat = kit.track(
  new T.MeshStandardMaterial({map: latticeTex, alphaTest: 0.4, side: T.DoubleSide, roughness: 0.84}),
 )

 // 2. Translucent round Cu Chi rice-paper texture with subtle woven bamboo imprint (Photos 3 & 5)
 const ricePaperTex = makeCanvasTex(kit, 128, 128, (ctx, w, h) => {
  ctx.clearRect(0, 0, w, h)
  const rg = ctx.createRadialGradient(w / 2, h / 2, 6, w / 2, h / 2, w * 0.48)
  rg.addColorStop(0, 'rgba(252, 249, 240, 0.96)')
  rg.addColorStop(0.78, 'rgba(245, 239, 224, 0.92)')
  rg.addColorStop(0.96, 'rgba(238, 230, 210, 0.82)')
  rg.addColorStop(1, 'rgba(238, 230, 210, 0)')
  ctx.fillStyle = rg
  ctx.beginPath()
  ctx.arc(w / 2, h / 2, w * 0.48, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = 'rgba(196, 174, 132, 0.24)'
  ctx.lineWidth = 2
  for (let i = -w; i < w * 2; i += 14) {
   ctx.beginPath()
   ctx.moveTo(i, 0)
   ctx.lineTo(i + h, h)
   ctx.stroke()
   ctx.beginPath()
   ctx.moveTo(i, h)
   ctx.lineTo(i + h, 0)
   ctx.stroke()
  }
 })
 const ricePaperMat = kit.track(
  new T.MeshStandardMaterial({
   map: ricePaperTex,
   transparent: true,
   alphaTest: 0.15,
   roughness: 0.55,
   side: T.DoubleSide,
  }),
 )

 // 3. Clay furnace plaster, bamboo culm, shaggy palm thatch, yin-yang roof tiles & paneled wood doors
 const bambooCulmMat = kit.track(new T.MeshStandardMaterial({color: '#b79a62', roughness: 0.72}))
 const greenBambooMat = kit.track(new T.MeshStandardMaterial({color: '#6e8243', roughness: 0.62}))
 const darkTimberMat = kit.track(new T.MeshStandardMaterial({color: '#4a3221', roughness: 0.68}))
 const warmWoodMat = kit.track(new T.MeshStandardMaterial({color: '#7c5838', roughness: 0.76}))
 const eelGlazeMat = kit.track(new T.MeshStandardMaterial({color: '#6b3e1e', roughness: 0.24, metalness: 0.08}))
 const terracottaMat = kit.track(new T.MeshStandardMaterial({color: '#b56e48', roughness: 0.82}))
 const clayFurnaceMat = kit.track(new T.MeshStandardMaterial({color: '#8a7e6e', roughness: 0.94}))
 const sootMat = kit.track(new T.MeshStandardMaterial({color: '#241d18', roughness: 0.96}))
 const emberMat = kit.track(new T.MeshBasicMaterial({color: '#ff6a1f'}))

 const thatchTex = makeCanvasTex(kit, 256, 256, (c, w, h) => {
  c.fillStyle = '#7e6948'
  c.fillRect(0, 0, w, h)
  for (let i = 0; i < 2200; i++) {
   const x = rand() * w
   const y = rand() * h
   c.strokeStyle = rand() > 0.5 ? 'rgba(154, 132, 92, 0.6)' : 'rgba(68, 53, 34, 0.58)'
   c.lineWidth = 1.2
   c.beginPath()
   c.moveTo(x, y)
   c.lineTo(x + (rand() - 0.5) * 4, y + 12 + rand() * 20)
   c.stroke()
  }
 })
 thatchTex.wrapS = thatchTex.wrapT = T.RepeatWrapping
 thatchTex.repeat.set(3, 2)
 const thatchMat = kit.track(new T.MeshStandardMaterial({map: thatchTex, roughness: 0.95, side: T.DoubleSide}))

 const wovenWallTex = makeCanvasTex(kit, 256, 256, (c, w, h) => {
  c.fillStyle = '#bfa36f'
  c.fillRect(0, 0, w, h)
  for (let y = 0; y < h; y += 12) {
   c.fillStyle = (y / 12) % 2 === 0 ? '#cdb17c' : '#ae915d'
   c.fillRect(0, y, w, 10)
  }
  for (let x = 0; x < w; x += 32) {
   c.fillStyle = 'rgba(86, 62, 34, 0.35)'
   c.fillRect(x, 0, 4, h)
  }
 })
 wovenWallTex.wrapS = wovenWallTex.wrapT = T.RepeatWrapping
 wovenWallTex.repeat.set(3, 2)
 const wovenWallMat = kit.track(new T.MeshStandardMaterial({map: wovenWallTex, roughness: 0.88, side: T.DoubleSide}))

 const tileRoofTex = makeCanvasTex(kit, 256, 256, (c, w, h) => {
  c.fillStyle = '#8f472d'
  c.fillRect(0, 0, w, h)
  for (let x = 0; x < w; x += 24) {
   c.fillStyle = 'rgba(58, 28, 18, 0.45)'
   c.fillRect(x, 0, 5, h)
   c.fillStyle = 'rgba(178, 98, 66, 0.45)'
   c.fillRect(x + 6, 0, 10, h)
  }
  for (let y = 0; y < h; y += 22) {
   c.fillStyle = 'rgba(44, 24, 15, 0.38)'
   c.fillRect(0, y, w, 3)
  }
 })
 tileRoofTex.wrapS = tileRoofTex.wrapT = T.RepeatWrapping
 tileRoofTex.repeat.set(5, 3)
 const tileRoofMat = kit.track(new T.MeshStandardMaterial({map: tileRoofTex, roughness: 0.78, side: T.DoubleSide}))

 const woodPanelTex = makeCanvasTex(kit, 256, 256, (c, w, h) => {
  c.fillStyle = '#522c18'
  c.fillRect(0, 0, w, h)
  for (let col = 0; col < 4; col++) {
   const x0 = col * 64 + 6
   c.strokeStyle = '#31180b'
   c.lineWidth = 4
   c.strokeRect(x0, 10, 52, 108)
   c.strokeRect(x0, 132, 52, 112)
   c.fillStyle = '#683920'
   c.fillRect(x0 + 6, 16, 40, 96)
   c.fillRect(x0 + 6, 138, 40, 100)
  }
 })
 const woodDoorMat = kit.track(new T.MeshStandardMaterial({map: woodPanelTex, roughness: 0.62}))

 // Hand-troweled golden-ochre clay & rice-straw daub wall texture ("vách đất sét trát rơm" — Photos 3, 4, 5, 6)
 const clayStrawTex = makeCanvasTex(kit, 256, 256, (c, w, h) => {
  c.fillStyle = '#c89b63'
  c.fillRect(0, 0, w, h)
  for (let i = 0; i < 1600; i++) {
   const x = rand() * w
   const y = rand() * h
   c.fillStyle = rand() > 0.45 ? 'rgba(218, 178, 122, 0.28)' : 'rgba(156, 112, 66, 0.24)'
   c.fillRect(x, y, 4 + rand() * 10, 3 + rand() * 8)
  }
  // Fine chopped straw flecks & natural hairline drying cracks
  for (let i = 0; i < 240; i++) {
   const x = rand() * w
   const y = rand() * h
   const a = rand() * Math.PI
   c.strokeStyle = 'rgba(232, 204, 146, 0.42)'
   c.lineWidth = 1
   c.beginPath()
   c.moveTo(x, y)
   c.lineTo(x + Math.cos(a) * 7, y + Math.sin(a) * 7)
   c.stroke()
  }
  c.strokeStyle = 'rgba(98, 66, 36, 0.45)'
  c.lineWidth = 1.4
  c.beginPath()
  c.moveTo(0, h * 0.58)
  for (let x = 16; x <= w; x += 16) {
   c.lineTo(x, h * 0.58 + (rand() - 0.5) * 8)
  }
  c.stroke()
 })
 clayStrawTex.wrapS = clayStrawTex.wrapT = T.RepeatWrapping
 clayStrawTex.repeat.set(2.4, 1.4)
 const clayStrawMat = kit.track(new T.MeshStandardMaterial({map: clayStrawTex, roughness: 0.94, side: T.DoubleSide}))

 // Helpers to customize village RigActor garments & accessories without touching global role templates
 const tintActorGarments = (
  actorRoot: T.Object3D,
  opts: {shirt?: string; trousers?: string; hideCape?: boolean; hideScarf?: boolean},
 ) => {
  const recolor = (partName: string, hex: string) => {
   const mesh = actorRoot.getObjectByName(partName)
   if (!(mesh instanceof T.Mesh)) return
   const geom = kit.track(mesh.geometry.clone())
   const colAttr = geom.attributes.color
   const posAttr = geom.attributes.position
   if (colAttr && posAttr) {
    const base = new T.Color(hex)
    for (let i = 0; i < colAttr.count; i++) {
     const weave =
      Math.sin(posAttr.getY(i) * 1050) * 0.018 +
      Math.sin(posAttr.getX(i) * 720 + posAttr.getZ(i) * 500) * 0.014
     colAttr.setXYZ(i, base.r * (1 + weave), base.g * (1 + weave), base.b * (1 + weave))
    }
    colAttr.needsUpdate = true
   }
   mesh.geometry = geom
  }
  if (opts.shirt) recolor('authored-shirt', opts.shirt)
  if (opts.trousers) recolor('authored-trousers', opts.trousers)
  if (opts.hideCape) {
   const cape = actorRoot.getObjectByName('authored-cape')
   if (cape) cape.visible = false
  }
  if (opts.hideScarf) {
   const scarf = actorRoot.getObjectByName('authored-scarf')
   if (scarf) scarf.visible = false
  }
 }

 const khanHeadTex = kit.track(createKhanRanTexture(false, [3.2, 0.55]))
 const khanTailTex = kit.track(createKhanRanTexture(true, [1, 1]))
 const headScarfMat = kit.track(new T.MeshStandardMaterial({map: khanHeadTex, roughness: 0.92, side: T.DoubleSide}))
 const tailScarfMat = kit.track(new T.MeshStandardMaterial({map: khanTailTex, roughness: 0.92, side: T.DoubleSide}))

 const attachHeadScarf = (actorRoot: T.Object3D, withSideTail = false) => {
  actorRoot.updateMatrixWorld(true)
  const head = actorRoot.getObjectByName('Head')
  if (!head) return
  const band = new T.Mesh(
   kit.geo('s2-villager-headscarf', () => new T.CylinderGeometry(0.09, 0.093, 0.048, 24, 1, true)),
   headScarfMat,
  )
  band.castShadow = true
  const wp = head.getWorldPosition(new T.Vector3()).add(new T.Vector3(0, 0.118, -0.006))
  head.worldToLocal(wp)
  band.position.copy(wp)
  head.add(band)
  if (withSideTail) {
   const tail = new T.Mesh(kit.geo('s2-villager-headscarf-tail', () => new T.PlaneGeometry(0.055, 0.19)), tailScarfMat)
   tail.position.set(0.088, -0.075, 0.015)
   tail.rotation.set(0.08, 0.25, -0.18)
   band.add(tail)
  }
 }

 const attachNonLaChinstrap = (actorRoot: T.Object3D) => {
  actorRoot.updateMatrixWorld(true)
  const head = actorRoot.getObjectByName('Head')
  if (!head) return
  const strapCurve = new T.CatmullRomCurve3([
   new T.Vector3(-0.085, 0.095, 0.02),
   new T.Vector3(-0.055, 0.015, 0.052),
   new T.Vector3(0, -0.008, 0.062),
   new T.Vector3(0.055, 0.015, 0.052),
   new T.Vector3(0.085, 0.095, 0.02),
  ])
  const strap = new T.Mesh(kit.track(new T.TubeGeometry(strapCurve, 16, 0.008, 6, false)), tailScarfMat)
  const wp = head.getWorldPosition(new T.Vector3())
  head.worldToLocal(wp)
  strap.position.copy(wp)
  head.add(strap)
 }

 const addMesh = (geo: T.BufferGeometry, mat: T.Material, parent: T.Object3D, pos?: [number, number, number]) => {
  const m = new T.Mesh(kit.track(geo), mat)
  if (pos) m.position.set(...pos)
  m.castShadow = true
  m.receiveShadow = true
  parent.add(m)
  return m
 }

 // =========================================================================
 // 1. AUTHENTIC A03 RICE-PAPER STEAMER FURNACE & BATTER BASIN (PHOTO 4)
 // =========================================================================
 // Molded clay steamer furnace with stoke mouth, glowing firewood/coconut husks, taut blue-rimmed cloth & batter basin
 const furnaceProfile = [
  [0, 0],
  [0.45, 0],
  [0.46, 0.16],
  [0.42, 0.38],
  [0.36, 0.50],
  [0.31, 0.52],
 ].map(([x, y]) => new T.Vector2(x, y))
 addMesh(new T.LatheGeometry(furnaceProfile, 24), clayFurnaceMat, a03Batter, [0, 0, 0])

 // Stoke mouth facing left-front with glowing red-orange embers & firewood sticks
 const stokeArch = addMesh(new T.CylinderGeometry(0.11, 0.12, 0.18, 12), sootMat, a03Batter, [-0.36, 0.14, -0.14])
 stokeArch.rotation.z = Math.PI / 2
 stokeArch.rotation.y = -0.38
 const furnaceEmber = addMesh(new T.SphereGeometry(0.085, 10, 8), emberMat, a03Batter, [-0.31, 0.11, -0.12])
 furnaceEmber.scale.set(0.9, 0.55, 0.9)
 for (let i = 0; i < 3; i++) {
  const stick = addMesh(new T.CylinderGeometry(0.02, 0.024, 0.38, 7), darkTimberMat, a03Batter, [
   -0.48 - i * 0.03,
   0.04 + i * 0.02,
   -0.18 + i * 0.06,
  ])
  stick.rotation.set(0.15, 0.4, Math.PI / 2 - 0.12)
 }
 // Stacked dry coconut husks beside the furnace (exact fuel detail from Photo 4!)
 for (const [hx, hy, hz] of [
  [-0.44, 0.06, 0.24],
  [-0.32, 0.06, 0.34],
  [-0.38, 0.14, 0.29],
 ] as const) {
  const husk = addMesh(new T.SphereGeometry(0.075, 10, 8), warmWoodMat, a03Batter, [hx, hy, hz])
  husk.scale.set(1.2, 0.75, 0.95)
 }

 // Steamer pot rim + iconic blue/indigo tensioned cloth skirt + taut white steaming cloth (Photo 4!)
 const blueClothMat = kit.track(new T.MeshStandardMaterial({color: '#2b59c3', roughness: 0.78}))
 const clothSkirt = addMesh(new T.CylinderGeometry(0.345, 0.375, 0.065, 24), blueClothMat, a03Batter, [0, 0.515, 0])
 clothSkirt.castShadow = false
 const tieCord = addMesh(new T.TorusGeometry(0.36, 0.01, 6, 28), bambooCulmMat, a03Batter, [0, 0.505, 0])
 tieCord.rotation.x = Math.PI / 2
 addMesh(
  new T.CylinderGeometry(0.33, 0.33, 0.016, 24),
  kit.track(new T.MeshStandardMaterial({color: '#f4f2ec', roughness: 0.65})),
  a03Batter,
  [0, 0.548, 0],
 )
 const batterSheet = addMesh(new T.CircleGeometry(0.245, 24), ricePaperMat, a03Batter, [0, 0.559, 0])
 batterSheet.rotation.x = -Math.PI / 2

 // Glazed brown "da lươn" earthenware rice-batter basin on brick plinth right beside the artisan (Photo 4!)
 addMesh(
  new T.BoxGeometry(0.38, 0.14, 0.38),
  kit.track(new T.MeshStandardMaterial({color: '#9c8f80', roughness: 0.92})),
  a03Batter,
  [-0.46, 0.07, -0.44],
 )
 const basinProfile = [
  [0, 0],
  [0.14, 0],
  [0.21, 0.18],
  [0.23, 0.24],
  [0.195, 0.24],
  [0.175, 0.04],
  [0, 0.04],
 ].map(([x, y]) => new T.Vector2(x, y))
 addMesh(new T.LatheGeometry(basinProfile, 22), eelGlazeMat, a03Batter, [-0.46, 0.14, -0.44])
 const milkyBatter = addMesh(
  new T.CircleGeometry(0.195, 20),
  kit.track(new T.MeshStandardMaterial({color: '#fbf9f2', roughness: 0.22})),
  a03Batter,
  [-0.46, 0.335, -0.44],
 )
 milkyBatter.rotation.x = -Math.PI / 2
 // Crossed bamboo rest sticks across the batter basin rim (Photo 4!)
 for (const rot of [0.35, -1.1] as const) {
  const restBar = addMesh(new T.CylinderGeometry(0.008, 0.008, 0.48, 6), bambooCulmMat, a03Batter, [
   -0.46,
   0.385,
   -0.44,
  ])
  restBar.rotation.z = Math.PI / 2
  restBar.rotation.y = rot
 }

 // Low wooden stool for the seated rice-paper artisan + woven round nia tray leaning behind the furnace (Photo 4!)
 addMesh(new T.BoxGeometry(0.34, 0.035, 0.26), warmWoodMat, a03Batter, [0, 0.28, -0.56])
 for (const lx of [-0.13, 0.13]) {
  for (const lz of [-0.09, 0.09]) {
   addMesh(new T.CylinderGeometry(0.018, 0.016, 0.28, 7), darkTimberMat, a03Batter, [lx, 0.14, -0.56 + lz])
  }
 }
 const leaningNia = new T.Group()
 leaningNia.position.set(0.24, 0.44, 0.48)
 leaningNia.rotation.set(-0.28, -0.25, 0)
 a03Batter.add(leaningNia)
 addMesh(new T.CylinderGeometry(0.42, 0.42, 0.02, 24).rotateX(Math.PI / 2), wovenWallMat, leaningNia)
 addMesh(new T.TorusGeometry(0.42, 0.018, 6, 28), warmWoodMat, leaningNia)

 // =========================================================================
 // 2. BAMBOO LATTICE DRYING HURDLES ("GIÀN XÀO PHƠI BÁNH TRÁNG CỦ CHI" — PHOTOS 3 & 5)
 // =========================================================================
 const buildDryingRack = (
  parent: T.Object3D,
  pos: [number, number, number],
  rotY: number,
  length: number,
  width: number,
  height: number,
  tiltX: number,
  cols: number,
  rows: number,
  collectSheets?: T.Object3D[],
 ) => {
  const g = new T.Group()
  g.position.set(...pos)
  g.rotation.y = rotY
  parent.add(g)

  // Bamboo X-frame / sawhorse legs + long horizontal xào poles
  for (const sx of [-length * 0.4, length * 0.4]) {
   for (const sz of [-width * 0.38, width * 0.38]) {
    addMesh(new T.CylinderGeometry(0.022, 0.026, height, 7), bambooCulmMat, g, [sx, height * 0.5, sz])
   }
   const cross = addMesh(new T.CylinderGeometry(0.018, 0.018, width * 0.9, 7).rotateX(Math.PI / 2), bambooCulmMat, g, [
    sx,
    height - 0.04,
    0,
   ])
   cross.rotation.x = tiltX
  }

  // Woven bamboo lattice hurdle ("phên / liếp tre") resting on top
  const hurdle = new T.Group()
  hurdle.position.set(0, height, 0)
  hurdle.rotation.x = tiltX
  g.add(hurdle)

  const latticePlane = addMesh(new T.PlaneGeometry(length, width).rotateX(-Math.PI / 2), latticeMat, hurdle)
  latticePlane.castShadow = true

  // Twin bound bamboo side rails & end battens
  for (const sz of [-width * 0.5, width * 0.5]) {
   addMesh(new T.CylinderGeometry(0.02, 0.02, length + 0.08, 7).rotateZ(Math.PI / 2), bambooCulmMat, hurdle, [0, 0.01, sz])
  }
  for (const sx of [-length * 0.5, length * 0.5]) {
   addMesh(new T.CylinderGeometry(0.015, 0.015, width, 7).rotateX(Math.PI / 2), bambooCulmMat, hurdle, [sx, 0.01, 0])
  }

  // Neat rows of translucent round Cu Chi rice papers drying in the sun
  const paperGeo = kit.geo('s2-cu-chi-rice-paper-disc', () => new T.CircleGeometry(0.148, 20).rotateX(-Math.PI / 2))
  for (let r = 0; r < rows; r++) {
   for (let c = 0; c < cols; c++) {
    const px = -length * 0.5 + (length / cols) * (c + 0.5)
    const pz = -width * 0.5 + (width / rows) * (r + 0.5)
    const disc = new T.Mesh(paperGeo, ricePaperMat)
    disc.position.set(px, 0.014, pz)
    hurdle.add(disc)
    if (collectSheets) collectSheets.push(disc)
   }
  }
  return g
 }

 // Interactive A03_SPREAD drying rack at [-3.5, 0.5]
 const paperSheets: T.Object3D[] = []
 buildDryingRack(a03Spread, [0, 0, 0], 0, 1.52, 0.74, 0.64, 0.16, 4, 2, paperSheets)

 // Multi-rack Phú Hòa Đông sun-drying yard along safe sunny perimeter zones, clear of firewood & actors (Photos 3 & 5!)
 buildDryingRack(root, [-5.65, groundAt(-5.65, 2.15), 2.15], Math.PI / 2 - 0.1, 2.28, 0.82, 0.66, 0.1, 6, 2)
 buildDryingRack(root, [-6.82, groundAt(-6.82, 2.35), 2.35], Math.PI / 2 - 0.06, 2.36, 0.82, 0.66, 0.12, 6, 2)
 buildDryingRack(root, [-3.15, groundAt(-3.15, -3.55), -3.55], 0.08, 1.95, 0.78, 0.64, 0.14, 5, 2)

 // Upright leaning spare bamboo hurdles beside the craft shed (Photo 4 left background!)
 for (let i = 0; i < 2; i++) {
  const leanHurdle = new T.Group()
  leanHurdle.position.set(-5.45 + i * 0.12, groundAt(-5.45, -2.0), -2.0 + i * 0.18)
  leanHurdle.rotation.set(0, 0.35, -0.22)
  root.add(leanHurdle)
  addMesh(new T.PlaneGeometry(0.76, 1.68), latticeMat, leanHurdle, [0, 0.84, 0])
  for (const sx of [-0.38, 0.38]) {
   addMesh(new T.CylinderGeometry(0.018, 0.018, 1.72, 7), bambooCulmMat, leanHurdle, [sx, 0.85, 0])
  }
 }

 // =========================================================================
 // 3. TRADITIONAL 3-BAY TILED WOODEN HOUSE, VINE TRELLIS & ALARM BELL (PHOTO 15)
 // =========================================================================
 const tiledHouse = new T.Group()
 tiledHouse.name = 'S2_TILED_TRADITIONAL_HOUSE'
 tiledHouse.position.set(0.65, groundAt(0.65, -7.25), -7.25)
 tiledHouse.rotation.y = 0.04
 root.add(tiledHouse)

 // Moss-edged raised stone foundation veranda ("thềm nhà tam cấp")
 addMesh(
  new T.BoxGeometry(6.8, 0.28, 4.4),
  kit.track(new T.MeshStandardMaterial({color: '#989283', roughness: 0.9})),
  tiledHouse,
  [0, 0.14, 0],
 )
 addMesh(
  new T.BoxGeometry(4.2, 0.14, 0.42),
  kit.track(new T.MeshStandardMaterial({color: '#7d8568', roughness: 0.92})),
  tiledHouse,
  [0, 0.07, 2.36],
 )

 // 3 bays of paneled wooden folding doors ("cửa bức bàn gỗ") + plank side walls with shuttered window
 addMesh(new T.BoxGeometry(5.6, 2.15, 0.12), woodDoorMat, tiledHouse, [0, 1.35, 1.45])
 addMesh(new T.BoxGeometry(5.6, 2.15, 3.1), warmWoodMat, tiledHouse, [0, 1.35, -0.18])
 // Window on right plank wall
 addMesh(new T.BoxGeometry(0.08, 0.78, 0.68), darkTimberMat, tiledHouse, [2.82, 1.48, 0.15])
 // Front veranda dark timber columns
 for (const cx of [-2.85, -0.95, 0.95, 2.85]) {
  addMesh(new T.CylinderGeometry(0.095, 0.11, 2.28, 10), darkTimberMat, tiledHouse, [cx, 1.42, 1.98])
 }
 // Gabled terracotta yin-yang tile roof
 for (const side of [-1, 1] as const) {
  const roofSlope = addMesh(new T.BoxGeometry(7.3, 0.12, 2.95), tileRoofMat, tiledHouse, [
   0,
   2.98,
   side * 1.12,
  ])
  roofSlope.rotation.x = side * 0.48
 }
 addMesh(new T.CylinderGeometry(0.11, 0.11, 7.34, 8).rotateZ(Math.PI / 2), tileRoofMat, tiledHouse, [0, 3.62, 0])

 // Village wooden alarm bell & hanging mallet cord ("kẻng / mõ gỗ báo động" — Photo 15 front-right column!)
 addMesh(new T.CylinderGeometry(0.11, 0.12, 0.72, 10), darkTimberMat, tiledHouse, [1.35, 0.64, 2.02])
 addMesh(new T.CylinderGeometry(0.14, 0.13, 0.34, 12), eelGlazeMat, tiledHouse, [1.35, 1.18, 2.02])
 addMesh(new T.CylinderGeometry(0.006, 0.006, 0.86, 6), bambooCulmMat, tiledHouse, [1.35, 1.98, 2.02])
 addMesh(
  new T.SphereGeometry(0.048, 10, 8),
  kit.track(new T.MeshStandardMaterial({color: '#cbb894', roughness: 0.7})),
  tiledHouse,
  [1.35, 1.56, 2.02],
 )
 const mallet = addMesh(new T.CylinderGeometry(0.014, 0.018, 0.28, 7), warmWoodMat, tiledHouse, [1.5, 1.24, 2.04])
 mallet.rotation.z = 0.25

 // Bamboo vine trellis ("giàn dây leo trước ngõ" — Photo 15 left foreground!)
 const trellis = new T.Group()
 trellis.position.set(-2.65, 0.28, 2.55)
 tiledHouse.add(trellis)
 for (const [tx, tz] of [[-0.65, -0.45], [0.65, -0.45], [-0.65, 0.45], [0.65, 0.45]] as const) {
  addMesh(new T.CylinderGeometry(0.032, 0.038, 1.95, 7), greenBambooMat, trellis, [tx, 0.97, tz])
 }
 for (let k = -2; k <= 2; k++) {
  addMesh(new T.CylinderGeometry(0.018, 0.018, 1.55, 6).rotateZ(Math.PI / 2), bambooCulmMat, trellis, [0, 1.95, k * 0.22])
 }
 const vineMat = kit.track(new T.MeshStandardMaterial({color: '#4f7c31', roughness: 0.78}))
 for (let i = 0; i < 14; i++) {
  const leaf = addMesh(new T.SphereGeometry(0.16, 8, 6), vineMat, trellis, [
   (rand() - 0.5) * 1.25,
   1.96 + (rand() - 0.5) * 0.14,
   (rand() - 0.5) * 0.85,
  ])
  leaf.scale.set(1.2, 0.45, 1.1)
 }

 // =========================================================================
 // 4. PALM-THATCH HOUSE WITH BAMBOO BED & SECRET INDOOR TUNNEL HATCH (PHOTOS 7, 8, 9)
 // =========================================================================
 const tunnelHouse = new T.Group()
 tunnelHouse.name = 'S2_SECRET_TUNNEL_THATCH_HOUSE'
 tunnelHouse.position.set(6.95, groundAt(6.95, -4.35), -4.35)
 tunnelHouse.rotation.y = -0.68
 root.add(tunnelHouse)

 // Raised clay house floor
 addMesh(
  new T.BoxGeometry(4.4, 0.16, 3.2),
  kit.track(new T.MeshStandardMaterial({color: '#9e8465', roughness: 0.94})),
  tunnelHouse,
  [0, 0.08, 0],
 )
 // Support posts + half-open woven bamboo walls so interior is clearly visible
 for (const [px, pz] of [[-1.95, -1.35], [0, -1.35], [1.95, -1.35], [-1.95, 1.35], [1.95, 1.35]] as const) {
  addMesh(new T.CylinderGeometry(0.065, 0.08, 2.05, 8), darkTimberMat, tunnelHouse, [px, 1.08, pz])
 }
 addMesh(new T.PlaneGeometry(3.9, 1.85), wovenWallMat, tunnelHouse, [0, 1.08, -1.35])
 addMesh(new T.PlaneGeometry(2.7, 1.85).rotateY(Math.PI / 2), wovenWallMat, tunnelHouse, [1.95, 1.08, 0])
 // Deep shaggy palm-thatch gable roof + side tunnel-porch awning (Photo 7!)
 for (const side of [-1, 1] as const) {
  const slope = addMesh(new T.BoxGeometry(4.9, 0.14, 2.25), thatchMat, tunnelHouse, [0, 2.38, side * 0.88])
  slope.rotation.x = side * 0.52
 }
 addMesh(new T.CylinderGeometry(0.12, 0.12, 4.95, 8).rotateZ(Math.PI / 2), thatchMat, tunnelHouse, [0, 2.92, 0])

 // Bamboo slat platform bed ("phản / sập tre ghép thanh tròn" + wooden pillow — Photo 8!)
 const bedGroup = new T.Group()
 bedGroup.position.set(0.68, 0.16, -0.18)
 tunnelHouse.add(bedGroup)
 for (let i = 0; i < 11; i++) {
  addMesh(new T.CylinderGeometry(0.032, 0.032, 1.75, 7).rotateX(Math.PI / 2), bambooCulmMat, bedGroup, [
   -0.45 + i * 0.09,
   0.38,
   0,
  ])
 }
 for (const [bx, bz] of [[-0.42, -0.72], [0.42, -0.72], [-0.42, 0.72], [0.42, 0.72]] as const) {
  addMesh(new T.CylinderGeometry(0.035, 0.035, 0.38, 7), darkTimberMat, bedGroup, [bx, 0.19, bz])
 }
 // Wooden block pillow ("gối gỗ mộc" — Photo 8!)
 addMesh(new T.BoxGeometry(0.28, 0.08, 0.12), warmWoodMat, bedGroup, [-0.12, 0.44, -0.58])

 // Slatted wooden dish cupboard ("chạn gỗ gác chén" — Photo 9!)
 addMesh(new T.BoxGeometry(0.88, 0.92, 0.46), warmWoodMat, tunnelHouse, [1.35, 0.62, -0.92])

 // Secret square indoor tunnel hatch right beside the bamboo bed ("miệng hầm bí mật trong nhà" — Photo 8!)
 const secretPit = new T.Mesh(
  kit.track(new T.BoxGeometry(0.68, 0.08, 0.68)),
  kit.track(new T.MeshBasicMaterial({color: '#090604'})),
 )
 secretPit.position.set(-0.62, 0.13, 0.12)
 tunnelHouse.add(secretPit)

 // Female guerrilla emerging from the indoor secret tunnel hatch (Photo 8 left figure!)
 const tunnelFighter = person('#23211e', true, 'cobbler', tunnelHouse)
 tunnelFighter.g.position.set(-0.62, -0.34, 0.12)
 tunnelFighter.g.rotation.y = 0.25
 tunnelFighter.contact.visible = false

 // Village woman seated on the bamboo platform bed wearing nón lá & áo bà ba (Photo 8 right figure!)
 const houseMother = person('#26221e', true, 'crafter', tunnelHouse)
 houseMother.g.position.set(0.55, 0.16, 0.66)
 houseMother.g.rotation.y = -0.35
 houseMother.setIdle?.('Sitting_Idle_Loop')
 houseMother.contact.visible = false

 // =========================================================================
 // 5. TRADITIONAL RICE MILLING BARN (CỐI XAY LÚA TRE, QUẠT HÒM GỖ, CỐI THUYỀN) & OX-CART (PHOTOS 8 & 14)
 // =========================================================================
 const oxBarn = new T.Group()
 oxBarn.name = 'S2_BARN_AND_OXCART'
 oxBarn.position.set(8.25, groundAt(8.25, 3.25), 3.25)
 oxBarn.rotation.y = -1.68
 root.add(oxBarn)

 // Spacious open-front Southern agricultural & rice-milling shed (Photo 8!)
 addMesh(
  new T.BoxGeometry(4.3, 0.08, 2.7),
  kit.track(new T.MeshStandardMaterial({color: '#b8ac95', roughness: 0.92})),
  oxBarn,
  [0, 0.04, 0],
 )
 for (const [px, pz] of [
  [-2.0, -1.2],
  [0, -1.2],
  [2.0, -1.2],
  [-2.0, 1.2],
  [0.42, 1.2],
  [2.0, 1.2],
 ] as const) {
  addMesh(new T.CylinderGeometry(0.062, 0.074, 2.15, 9), darkTimberMat, oxBarn, [px, 1.08, pz])
 }
 // Horizontal roof tie-beams & rafters ("xà gỗ treo giằng cối xay" — Photo 8!)
 for (const bx of [-2.0, 0.42, 2.0]) {
  addMesh(new T.CylinderGeometry(0.042, 0.042, 2.55, 7).rotateX(Math.PI / 2), warmWoodMat, oxBarn, [bx, 2.12, 0])
 }
 addMesh(new T.CylinderGeometry(0.04, 0.04, 4.2, 7).rotateZ(Math.PI / 2), warmWoodMat, oxBarn, [0, 2.14, 0.92])
 // Woven bamboo partition wall at the back + timber plank wall on the left (matching Photo 8!)
 addMesh(new T.BoxGeometry(4.0, 1.72, 0.05), wovenWallMat, oxBarn, [0, 0.9, -1.2])
 addMesh(new T.BoxGeometry(0.06, 1.72, 2.4), warmWoodMat, oxBarn, [-2.0, 0.9, 0])
 for (const side of [-1, 1] as const) {
  const sRoof = addMesh(new T.BoxGeometry(4.65, 0.11, 1.78), thatchMat, oxBarn, [0, 2.42, side * 0.68])
  sRoof.rotation.x = side * 0.44
 }

 // (5A) Left: Wooden boat-shaped trough mortar ("Cối thuyền gỗ" + resting wooden pestle — Photo 8 bottom-left!)
 const troughGroup = new T.Group()
 troughGroup.position.set(-1.26, 0.08, 0.22)
 troughGroup.rotation.y = 0.24
 oxBarn.add(troughGroup)
 addMesh(
  new T.BoxGeometry(0.38, 0.32, 0.38),
  kit.track(new T.MeshStandardMaterial({color: '#8d8974', roughness: 0.9})),
  troughGroup,
  [0, 0.16, 0],
 )
 const boatShape = new T.Shape()
 boatShape.moveTo(-0.48, 0.24)
 boatShape.quadraticCurveTo(0, -0.06, 0.48, 0.24)
 boatShape.lineTo(0.38, 0.28)
 boatShape.quadraticCurveTo(0, 0.05, -0.38, 0.28)
 boatShape.closePath()
 const troughGeo = new T.ExtrudeGeometry(boatShape, {depth: 0.3, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.012, bevelSegments: 1})
 troughGeo.translate(0, 0, -0.15)
 addMesh(
  troughGeo,
  kit.track(new T.MeshStandardMaterial({color: '#a89f88', roughness: 0.82})),
  troughGroup,
  [0, 0.29, 0],
 )
 const troughPestle = addMesh(new T.CylinderGeometry(0.05, 0.044, 0.68, 10), bambooCulmMat, troughGroup, [-0.16, 0.56, 0])
 troughPestle.rotation.z = 0.92

 // (5B) Center: Woven bamboo & clay paddy husking mill ("Cối xay lúa đan tre đóng dăm" + overhead rope T-bar — Photo 8 center!)
 const millGroup = new T.Group()
 millGroup.position.set(-0.14, 0.08, 0.26)
 oxBarn.add(millGroup)
 // Round bamboo tray ("nia hứng trấu") + H-frame timber stand underneath
 const paleMillMat = kit.track(new T.MeshStandardMaterial({color: '#d6ccb6', roughness: 0.88}))
 const yellowRimMat = kit.track(new T.MeshStandardMaterial({color: '#e2c53b', roughness: 0.7}))
 addMesh(new T.CylinderGeometry(0.46, 0.45, 0.024, 26), wovenWallMat, millGroup, [0, 0.015, 0])
 addMesh(new T.TorusGeometry(0.46, 0.016, 6, 28).rotateX(Math.PI / 2), yellowRimMat, millGroup, [0, 0.028, 0])
 for (const sz of [-0.24, 0.24]) {
  addMesh(new T.BoxGeometry(0.86, 0.045, 0.075), paleMillMat, millGroup, [0, 0.07, sz])
 }
 for (const sx of [-0.28, 0.28]) {
  addMesh(new T.BoxGeometry(0.075, 0.05, 0.62), paleMillMat, millGroup, [sx, 0.11, 0])
 }
 // Lower stationary drum + upper flared woven funnel filled with golden paddy
 addMesh(new T.CylinderGeometry(0.22, 0.23, 0.36, 22), paleMillMat, millGroup, [0, 0.31, 0])
 addMesh(new T.TorusGeometry(0.228, 0.014, 6, 24).rotateX(Math.PI / 2), bambooCulmMat, millGroup, [0, 0.48, 0])
 const millUpper = new T.Group()
 millUpper.position.set(0, 0.49, 0)
 millGroup.add(millUpper)
 addMesh(new T.CylinderGeometry(0.31, 0.22, 0.34, 22), paleMillMat, millUpper, [0, 0.17, 0])
 addMesh(
  new T.CircleGeometry(0.285, 20).rotateX(-Math.PI / 2),
  kit.track(new T.MeshStandardMaterial({color: '#c9a64e', roughness: 0.86})),
  millUpper,
  [0, 0.32, 0],
 )
 // Projecting wooden ears + T-bar push arm ("giằng xay lúa") + suspension rope tied to roof beam (Photo 8!)
 addMesh(new T.BoxGeometry(0.82, 0.042, 0.065), paleMillMat, millUpper, [0, 0.02, 0])
 addMesh(new T.CylinderGeometry(0.022, 0.022, 0.28, 8), bambooCulmMat, millUpper, [0.38, 0.14, 0])
 const millArm = addMesh(new T.CylinderGeometry(0.02, 0.024, 1.18, 8).rotateZ(Math.PI / 2), bambooCulmMat, millUpper, [
  0.88,
  0.24,
  0.14,
 ])
 millArm.rotation.y = -0.24
 // Suspension cord from overhead rafter down to the T-bar handle
 const ropeCurve = new T.CatmullRomCurve3([
  new T.Vector3(0.54, 2.06, 0.88),
  new T.Vector3(0.86, 1.42, 0.62),
  new T.Vector3(1.12, 0.82, 0.48),
 ])
 addMesh(new T.TubeGeometry(ropeCurve, 10, 0.006, 5, false), bambooCulmMat, oxBarn)

 // Spare smaller bamboo mill standing by the back partition wall (Photo 8 left-back!)
 const backMill = new T.Group()
 backMill.position.set(-0.92, 0.08, -0.68)
 oxBarn.add(backMill)
 addMesh(new T.CylinderGeometry(0.22, 0.2, 0.52, 18), wovenWallMat, backMill, [0, 0.38, 0])
 addMesh(new T.CylinderGeometry(0.28, 0.22, 0.16, 18), darkTimberMat, backMill, [0, 0.68, 0])
 for (const [lx, lz] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]] as const) {
  addMesh(new T.BoxGeometry(0.045, 0.22, 0.045), darkTimberMat, backMill, [lx, 0.11, lz])
 }

 // (5C) Right: Traditional wooden winnowing fan mill ("Quạt hòm gỗ rê lúa" + grain hopper & yellow-rimmed baskets — Photo 8 right!)
 const winnowerMill = new T.Group()
 winnowerMill.position.set(1.18, 0.08, 0.28)
 winnowerMill.rotation.y = -0.14
 oxBarn.add(winnowerMill)
 const amberDrumMat = kit.track(new T.MeshStandardMaterial({color: '#a35b24', roughness: 0.52}))
 const frameWoodMat = kit.track(new T.MeshStandardMaterial({color: '#6d442b', roughness: 0.72}))
 // 4-post mortised hardwood stand + twin carry handles on left
 for (const [fx, fz] of [[-0.46, -0.22], [0.56, -0.22], [-0.46, 0.22], [0.56, 0.22]] as const) {
  addMesh(new T.BoxGeometry(0.048, 0.96, 0.048), frameWoodMat, winnowerMill, [fx, 0.48, fz])
 }
 for (const fz of [-0.22, 0.22]) {
  addMesh(new T.BoxGeometry(1.42, 0.045, 0.045), frameWoodMat, winnowerMill, [-0.08, 0.44, fz])
  addMesh(new T.BoxGeometry(1.08, 0.04, 0.04), frameWoodMat, winnowerMill, [0.05, 0.18, fz])
 }
 // Circular wooden fan drum housing + side battens + central intake window & iron hand crank
 const fanDrum = addMesh(new T.CylinderGeometry(0.44, 0.44, 0.38, 28).rotateX(Math.PI / 2), amberDrumMat, winnowerMill, [
  -0.08,
  0.66,
  0,
 ])
 fanDrum.castShadow = true
 addMesh(new T.BoxGeometry(0.88, 0.18, 0.4), frameWoodMat, winnowerMill, [-0.08, 0.66, 0])
 addMesh(new T.BoxGeometry(0.22, 0.22, 0.41), sootMat, winnowerMill, [-0.08, 0.66, 0])
 const fanCrank = new T.Group()
 fanCrank.position.set(-0.08, 0.66, 0.23)
 winnowerMill.add(fanCrank)
 addMesh(new T.BoxGeometry(0.18, 0.035, 0.02), bambooCulmMat, fanCrank)
 addMesh(new T.CylinderGeometry(0.012, 0.012, 0.1, 7).rotateX(Math.PI / 2), darkTimberMat, fanCrank, [0.08, 0, 0.04])
 // Trapezoidal top-right paddy feed hopper ("phễu đổ lúa") & angled discharge chute
 const hopper = addMesh(new T.CylinderGeometry(0.32, 0.14, 0.32, 4).rotateY(Math.PI / 4), frameWoodMat, winnowerMill, [
  0.38,
  1.02,
  0,
 ])
 hopper.scale.set(1.15, 1, 0.85)
 const chute = addMesh(new T.BoxGeometry(0.48, 0.24, 0.34), frameWoodMat, winnowerMill, [0.36, 0.56, 0])
 chute.rotation.z = 0.42
 // Two yellow-rimmed bamboo baskets underneath catching clean paddy (Photo 8 bottom-right!)
 for (const [bx, bz] of [[0.14, 0.04], [0.36, -0.14]] as const) {
  addMesh(new T.CylinderGeometry(0.18, 0.12, 0.12, 18), wovenWallMat, winnowerMill, [bx, 0.06, bz])
  addMesh(new T.TorusGeometry(0.18, 0.013, 6, 20).rotateX(Math.PI / 2), yellowRimMat, winnowerMill, [bx, 0.12, bz])
  addMesh(
   new T.CircleGeometry(0.155, 16).rotateX(-Math.PI / 2),
   kit.track(new T.MeshStandardMaterial({color: '#d4b154', roughness: 0.84})),
   winnowerMill,
   [bx, 0.105, bz],
  )
 }

 // Wooden two-wheeled ox-cart ("xe bò gỗ hai bánh nan hoa lớn" — shifted cleanly beside the milling shed!)
 const cartGroup = new T.Group()
 cartGroup.position.set(-3.25, 0, -0.22)
 cartGroup.rotation.y = -0.24
 oxBarn.add(cartGroup)

 // Cart bed + slatted side racks + bundled bamboo/straw load
 addMesh(new T.BoxGeometry(1.08, 0.08, 1.75), warmWoodMat, cartGroup, [0, 0.68, -0.35])
 for (const sx of [-0.52, 0.52]) {
  for (const ry of [0.88, 1.12, 1.34]) {
   addMesh(new T.BoxGeometry(0.04, 0.04, 1.72), warmWoodMat, cartGroup, [sx, ry, -0.35])
  }
  for (const sz of [-1.1, -0.6, -0.1, 0.4]) {
   addMesh(new T.BoxGeometry(0.04, 0.68, 0.04), warmWoodMat, cartGroup, [sx, 1.04, sz])
  }
 }
 // Golden rice straw bundles inside cart
 for (const [bx, by, bz] of [[-0.22, 0.86, -0.45], [0.22, 0.86, -0.45], [0, 1.08, -0.42]] as const) {
  addMesh(
   new T.CylinderGeometry(0.22, 0.24, 1.35, 10).rotateX(Math.PI / 2),
   kit.track(new T.MeshStandardMaterial({color: '#cbb066', roughness: 0.9})),
   cartGroup,
   [bx, by, bz],
  )
 }
 // Large spoked wooden wheels (r = 0.66m)
 for (const sx of [-0.64, 0.64]) {
  const wheel = new T.Group()
  wheel.position.set(sx, 0.66, -0.35)
  cartGroup.add(wheel)
  addMesh(new T.TorusGeometry(0.62, 0.045, 8, 24).rotateY(Math.PI / 2), darkTimberMat, wheel)
  addMesh(new T.CylinderGeometry(0.11, 0.11, 0.18, 10).rotateZ(Math.PI / 2), darkTimberMat, wheel)
  for (let sp = 0; sp < 8; sp++) {
   const spoke = addMesh(new T.CylinderGeometry(0.018, 0.018, 1.2, 6), warmWoodMat, wheel)
   spoke.rotation.x = (sp / 8) * Math.PI
  }
 }
 // Twin draw poles + wooden yoke across the two golden Southern zebu oxen (Photo 14!)
 for (const sx of [-0.42, 0.42]) {
  const shaft = addMesh(new T.CylinderGeometry(0.028, 0.034, 2.25, 7).rotateX(Math.PI / 2), warmWoodMat, cartGroup, [
   sx,
   0.82,
   1.42,
  ])
  shaft.rotation.x = -0.08
 }
 addMesh(new T.CylinderGeometry(0.038, 0.038, 1.48, 8).rotateZ(Math.PI / 2), warmWoodMat, cartGroup, [0, 0.98, 2.32])

 const oxCoatMat = kit.track(new T.MeshStandardMaterial({color: '#c67d3b', roughness: 0.78}))
 const oxDarkMat = kit.track(new T.MeshStandardMaterial({color: '#2d2622', roughness: 0.65}))
 const oxHeads: T.Group[] = []
 for (const oxX of [-0.48, 0.48]) {
  const ox = new T.Group()
  ox.position.set(oxX, 0, 1.92)
  cartGroup.add(ox)
  // Torso + characteristic zebu shoulder hump ("u bò vàng Nam Bộ")
  const body = addMesh(new T.SphereGeometry(0.34, 14, 10), oxCoatMat, ox, [0, 0.76, -0.18])
  body.scale.set(0.82, 0.88, 1.62)
  const hump = addMesh(new T.SphereGeometry(0.16, 12, 8), oxDarkMat, ox, [0, 1.06, 0.16])
  hump.scale.set(0.75, 0.95, 1.1)
  // 4 legs + hooves
  for (const [lx, lz] of [[-0.17, 0.22], [0.17, 0.22], [-0.17, -0.52], [0.17, -0.52]] as const) {
   addMesh(new T.CylinderGeometry(0.048, 0.036, 0.68, 8), oxCoatMat, ox, [lx, 0.34, lz])
   addMesh(new T.CylinderGeometry(0.04, 0.045, 0.07, 8), oxDarkMat, ox, [lx, 0.035, lz])
  }
  // Articulated head, muzzle, ears & curved dark horns
  const head = new T.Group()
  head.position.set(0, 0.86, 0.48)
  ox.add(head)
  oxHeads.push(head)
  const skull = addMesh(new T.SphereGeometry(0.17, 12, 10), oxCoatMat, head, [0, 0, 0.08])
  skull.scale.set(0.82, 0.85, 1.25)
  const muzzle = addMesh(new T.SphereGeometry(0.105, 10, 8), oxDarkMat, head, [0, -0.06, 0.25])
  muzzle.scale.set(0.92, 0.72, 0.95)
  for (const side of [-1, 1] as const) {
   const ear = addMesh(new T.SphereGeometry(0.065, 8, 6), oxCoatMat, head, [side * 0.16, 0.03, 0.02])
   ear.scale.set(1.3, 0.42, 0.6)
   const horn = addMesh(new T.TorusGeometry(0.12, 0.022, 7, 14, Math.PI * 0.72), oxDarkMat, head, [
    side * 0.11,
    0.12,
    0.04,
   ])
   horn.rotation.set(0.3, side * 0.4, side > 0 ? 0.35 : Math.PI - 0.35)
  }
 }

 // =========================================================================
 // 6. EARTHENWARE POTTERY RACK ("LU KHẠP SÀNH DA LƯƠN") & PRODUCE SHED (PHOTOS 10, 11, 12)
 // =========================================================================
 const potteryRack = new T.Group()
 potteryRack.position.set(-4.45, groundAt(-4.45, -3.25), -3.25)
 potteryRack.rotation.y = 0.22
 root.add(potteryRack)

 // Bamboo display table holding rows of brown-glazed da lươn jars & terracotta pots (Photo 11!)
 addMesh(new T.BoxGeometry(1.95, 0.05, 0.78), bambooCulmMat, potteryRack, [0, 0.54, 0])
 for (const [lx, lz] of [[-0.86, -0.3], [0.86, -0.3], [-0.86, 0.3], [0.86, 0.3]] as const) {
  addMesh(new T.CylinderGeometry(0.028, 0.028, 0.54, 7), bambooCulmMat, potteryRack, [lx, 0.27, lz])
 }
 const luProfile = [
  [0, 0],
  [0.14, 0],
  [0.2, 0.22],
  [0.18, 0.42],
  [0.15, 0.46],
 ].map(([x, y]) => new T.Vector2(x, y))
 const luGeo = new T.LatheGeometry(luProfile, 16)
 for (const jx of [-0.68, -0.22, 0.24, 0.68]) {
  addMesh(luGeo.clone(), eelGlazeMat, potteryRack, [jx, 0.56, -0.16])
 }
 for (const px of [-0.52, -0.14, 0.24, 0.6]) {
  const clayPot = addMesh(new T.SphereGeometry(0.12, 12, 10), terracottaMat, potteryRack, [px, 0.65, 0.18])
  clayPot.scale.set(1.15, 0.82, 1.15)
 }

 // Western Communal Thatch House + Produce Baskets & Conversing Guerrillas (Photos 10 & 12!)
 const westCommunal = new T.Group()
 westCommunal.position.set(-8.65, groundAt(-8.65, -0.85), -0.85)
 westCommunal.rotation.y = 1.48
 root.add(westCommunal)

 for (const [px, pz] of [[-2.1, -1.2], [0, -1.2], [2.1, -1.2], [-2.1, 1.2], [0, 1.2], [2.1, 1.2]] as const) {
  addMesh(new T.CylinderGeometry(0.06, 0.075, 2.02, 8), darkTimberMat, westCommunal, [px, 1.01, pz])
 }
 addMesh(new T.BoxGeometry(4.2, 0.92, 0.06), wovenWallMat, westCommunal, [0, 0.46, -1.2])
 addMesh(new T.BoxGeometry(0.06, 0.92, 2.4), wovenWallMat, westCommunal, [-2.1, 0.46, 0])
 for (const side of [-1, 1] as const) {
  const cSlope = addMesh(new T.BoxGeometry(4.7, 0.13, 1.85), thatchMat, westCommunal, [0, 2.26, side * 0.72])
  cSlope.rotation.x = side * 0.5
 }
 // Bamboo table with yellow-rimmed woven produce baskets (jackfruit, coconuts, gourds — Photo 10!)
 addMesh(new T.BoxGeometry(1.55, 0.05, 0.76), bambooCulmMat, westCommunal, [0.85, 0.52, 0.55])
 const fruitColors = ['#5b842d', '#426b26', '#d8a62c', '#7a6338']
 for (let bIdx = 0; bIdx < 3; bIdx++) {
  const bx = 0.35 + bIdx * 0.48
  addMesh(new T.CylinderGeometry(0.19, 0.13, 0.14, 16), wovenWallMat, westCommunal, [bx, 0.61, 0.55])
  addMesh(new T.TorusGeometry(0.19, 0.015, 6, 20).rotateX(Math.PI / 2), yellowRimMat, westCommunal, [bx, 0.68, 0.55])
  for (let f = 0; f < 3; f++) {
   addMesh(
    new T.SphereGeometry(0.075, 10, 8),
    kit.track(new T.MeshStandardMaterial({color: fruitColors[(bIdx + f) % fruitColors.length], roughness: 0.72})),
    westCommunal,
    [bx + (f - 1) * 0.065, 0.69, 0.55 + ((f % 2) - 0.5) * 0.05],
   )
  }
 }
 // Two conversing actors in front of the communal house porch (Photo 12!)
 const communalFighter = person('#495c31', true, 'cobbler', westCommunal)
 communalFighter.g.position.set(-0.95, 0, 1.55)
 communalFighter.g.rotation.y = 0.65
 communalFighter.contact.visible = false
 const communalVillager = person('#26221e', true, 'crafter', westCommunal)
 communalVillager.g.position.set(-0.18, 0, 1.72)
 communalVillager.g.rotation.y = -2.15
 communalVillager.contact.visible = false

 // =========================================================================
 // 7. SELF-RELIANT FOLK BLACKSMITH & TOOL WORKSHOP ("XƯỞNG RÈN BỄ ỐNG TRE ĐÔI" — PHOTOS 3, 4, 5, 6)
 // =========================================================================
 // Educational, non-violent reconstruction: forging tunnel hoes, cobbler awls & household utensils with twin vertical bamboo bellows
 const forgeWorkshop = new T.Group()
 forgeWorkshop.name = 'S2_BLACKSMITH_BAMBOO_BELLOWS'
 forgeWorkshop.position.set(6.85, groundAt(6.85, 6.55), 6.55)
 forgeWorkshop.rotation.y = -2.48
 root.add(forgeWorkshop)

 // Packed clay floor + hand-troweled clay-straw daub back & left walls + bark posts + palm-thatch roof
 addMesh(
  new T.BoxGeometry(4.2, 0.1, 2.75),
  kit.track(new T.MeshStandardMaterial({color: '#9f7c54', roughness: 0.95})),
  forgeWorkshop,
  [0, 0.05, 0],
 )
 addMesh(new T.BoxGeometry(4.1, 1.92, 0.1), clayStrawMat, forgeWorkshop, [0, 1.01, -1.32])
 addMesh(new T.BoxGeometry(0.1, 1.92, 2.65), clayStrawMat, forgeWorkshop, [-2.02, 1.01, 0])
 for (const [px, pz] of [[-1.95, -1.25], [0, -1.25], [1.95, -1.25], [-1.95, 1.25], [1.95, 1.25]] as const) {
  addMesh(new T.CylinderGeometry(0.068, 0.082, 2.18, 9), darkTimberMat, forgeWorkshop, [px, 1.12, pz])
 }
 for (const side of [-1, 1] as const) {
  const fRoof = addMesh(new T.BoxGeometry(4.65, 0.13, 1.85), thatchMat, forgeWorkshop, [0, 2.38, side * 0.72])
  fRoof.rotation.x = side * 0.48
 }
 addMesh(new T.CylinderGeometry(0.11, 0.11, 4.7, 8).rotateZ(Math.PI / 2), thatchMat, forgeWorkshop, [0, 2.86, 0])

 // (7A) Twin vertical giant-bamboo piston bellows ("Ống bễ thụt gió đôi" — Photo 4!) + glowing clay charcoal hearth
 const smokedBambooMat = kit.track(new T.MeshStandardMaterial({color: '#63693c', roughness: 0.62}))
 const ironMetalMat = kit.track(new T.MeshStandardMaterial({color: '#515856', roughness: 0.48, metalness: 0.55}))
 const oliveMetalMat = kit.track(new T.MeshStandardMaterial({color: '#6e7e46', roughness: 0.58, metalness: 0.25}))

 addMesh(new T.BoxGeometry(0.66, 0.12, 0.36), sootMat, forgeWorkshop, [-1.24, 0.15, -0.56])
 for (const bx of [-1.42, -1.06]) {
  addMesh(new T.CylinderGeometry(0.115, 0.12, 0.92, 18), smokedBambooMat, forgeWorkshop, [bx, 0.64, -0.56])
  addMesh(new T.CylinderGeometry(0.104, 0.104, 0.04, 16), sootMat, forgeWorkshop, [bx, 1.09, -0.56])
 }
 // Tuyere bamboo air pipes feeding the clay forge hearth
 addMesh(new T.CylinderGeometry(0.026, 0.026, 0.58, 8).rotateZ(Math.PI / 2), bambooCulmMat, forgeWorkshop, [
  -0.82,
  0.22,
  -0.54,
 ])
 addMesh(new T.CylinderGeometry(0.32, 0.38, 0.24, 16), clayFurnaceMat, forgeWorkshop, [-0.46, 0.2, -0.52])
 const forgeEmber = addMesh(new T.SphereGeometry(0.16, 12, 8), emberMat, forgeWorkshop, [-0.46, 0.32, -0.52])
 forgeEmber.scale.set(1.15, 0.42, 1.05)
 const forgeLight = new T.PointLight('#ff7c2b', 1.65, 4.2, 1.7)
 forgeLight.position.set(-0.46, 0.52, -0.45)
 forgeWorkshop.add(forgeLight)

 // Animated twin piston rods + cross-grips for 2-hand IK pumping!
 const makePlunger = (x: number) => {
  const pGroup = new T.Group()
  pGroup.position.set(x, 1.18, -0.56)
  forgeWorkshop.add(pGroup)
  addMesh(new T.CylinderGeometry(0.011, 0.011, 0.52, 7), ironMetalMat, pGroup, [0, -0.18, 0])
  addMesh(new T.CylinderGeometry(0.016, 0.016, 0.14, 8).rotateZ(Math.PI / 2), warmWoodMat, pGroup, [0, 0.08, 0])
  const gripAnchor = new T.Object3D()
  gripAnchor.position.set(0, 0.08, 0)
  pGroup.add(gripAnchor)
  return {pGroup, gripAnchor}
 }
 const leftBellowsRod = makePlunger(-1.06)
 const rightBellowsRod = makePlunger(-1.42)

 // Bellows operator in black áo bà ba + checkered khăn rằn headband standing behind twin cylinders (Photo 4!)
 const bellowsWorker = person('#1e1d1b', true, 'partner', forgeWorkshop)
 bellowsWorker.g.position.set(-1.24, 0.1, -0.82)
 bellowsWorker.g.rotation.y = 0
 bellowsWorker.contact.visible = false
 attachHeadScarf(bellowsWorker.g, false)

 // (7B) Seated blacksmith in nón tai bèo, black áo bà ba & khăn rằn hammering agricultural tool on anvil (Photos 3 & 6!)
 addMesh(new T.CylinderGeometry(0.095, 0.11, 0.5, 10), warmWoodMat, forgeWorkshop, [-0.08, 0.35, 0.34])
 addMesh(new T.CylinderGeometry(0.21, 0.2, 0.075, 20), oliveMetalMat, forgeWorkshop, [-0.08, 0.63, 0.34])
 // Forged steel tunnel hoe blade resting on the anvil
 addMesh(new T.BoxGeometry(0.11, 0.016, 0.16), ironMetalMat, forgeWorkshop, [-0.08, 0.678, 0.32])
 // Low wooden block seat + wall-mounted oil-lamp shelf behind the smith (Photo 6 top!)
 addMesh(new T.BoxGeometry(0.32, 0.24, 0.26), darkTimberMat, forgeWorkshop, [-0.08, 0.22, 0.08])
 addMesh(new T.BoxGeometry(0.28, 0.025, 0.18), warmWoodMat, forgeWorkshop, [-0.08, 1.62, -1.18])
 createHurricaneLantern(forgeWorkshop, kit, [-0.08, 1.635, -1.17], {scale: 0.76, lit: true, intensity: 0.55, distance: 2.2})

 const anvilSmith = person('#1e1d1b', true, 'cobbler', forgeWorkshop)
 anvilSmith.g.position.set(-0.08, 0.04, 0.1)
 anvilSmith.g.rotation.y = 0
 anvilSmith.setIdle?.('Sitting_Idle_Loop')
 anvilSmith.contact.visible = false
 tintActorGarments(anvilSmith.g, {shirt: '#1d1c1a', trousers: '#171615', hideCape: true})

 // Blacksmith hammer & steadying tool anchors driven by live 2-hand IK
 const smithHammerPivot = new T.Group()
 smithHammerPivot.position.set(-0.22, 0.76, 0.16)
 forgeWorkshop.add(smithHammerPivot)
 addMesh(new T.CylinderGeometry(0.011, 0.013, 0.28, 7).rotateX(Math.PI / 2), warmWoodMat, smithHammerPivot, [0, 0, 0.09])
 addMesh(new T.BoxGeometry(0.038, 0.088, 0.038), ironMetalMat, smithHammerPivot, [0, -0.01, 0.22])
 const smithRightGrip = new T.Object3D()
 smithRightGrip.position.set(0, 0, 0.01)
 smithHammerPivot.add(smithRightGrip)
 const smithLeftGrip = new T.Object3D()
 smithLeftGrip.position.set(0.06, 0.72, 0.24)
 forgeWorkshop.add(smithLeftGrip)
 // The steadying hand holds visible tongs, rather than an empty-space IK marker.
 for (const offset of [-0.012, 0.012]) {
  const start = new T.Vector3(0.06 + offset, 0.72, 0.24)
  const end = new T.Vector3(-0.08 + offset, 0.69, 0.32)
  const bar = addMesh(new T.CylinderGeometry(0.007, 0.007, start.distanceTo(end), 6), ironMetalMat, forgeWorkshop)
  bar.position.copy(start).add(end).multiplyScalar(0.5)
  bar.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), end.sub(start).normalize())
 }

 // (7C) 3-tier bamboo pole rack, teal hurricane lantern & wall-mounted crank field telephone (Photo 5!)
 const bambooRack = new T.Group()
 bambooRack.position.set(1.08, 0.1, -0.58)
 forgeWorkshop.add(bambooRack)
 for (const rx of [-0.66, 0, 0.66]) {
  for (const [tierY, tierZ] of [[0.32, 0.38], [0.64, 0.08], [0.96, -0.22]] as const) {
   addMesh(new T.BoxGeometry(0.028, tierY, 0.028), sootMat, bambooRack, [rx, tierY * 0.5, tierZ])
  }
 }
 for (const [tierIdx, tierY, tierZ] of [[0, 0.32, 0.38], [1, 0.64, 0.08], [2, 0.96, -0.22]] as const) {
  for (let p = -2; p <= 2; p++) {
   addMesh(
    new T.CylinderGeometry(0.016, 0.016, 1.52, 7).rotateZ(Math.PI / 2),
    bambooCulmMat,
    bambooRack,
    [0, tierY + 0.016, tierZ + p * 0.044],
   )
  }
  // Peaceful self-reliant metalcraft utensils, canteen shells & forged hoe blades arranged neatly on the 3 bamboo tiers
  for (let item = -1; item <= 1; item++) {
   const cylShell = addMesh(
    new T.CylinderGeometry(0.115 - tierIdx * 0.01, 0.115 - tierIdx * 0.01, 0.068, 16),
    oliveMetalMat,
    bambooRack,
    [item * 0.42, tierY + 0.062, tierZ],
   )
   cylShell.castShadow = true
   addMesh(new T.CylinderGeometry(0.032, 0.032, 0.074, 12), darkTimberMat, bambooRack, [
    item * 0.42,
    tierY + 0.064,
    tierZ,
   ])
  }
 }
 createHurricaneLantern(bambooRack, kit, [-0.54, 0.99, -0.24], {scale: 0.78, lit: false, intensity: 0})
 // Wall-mounted hand-crank field telephone ("điện thoại quay tay dã chiến" — Photo 5 right!)
 addMesh(new T.BoxGeometry(0.16, 0.24, 0.11), darkTimberMat, forgeWorkshop, [1.82, 1.28, -1.21])
 addMesh(new T.CylinderGeometry(0.014, 0.014, 0.22, 8), sootMat, forgeWorkshop, [1.74, 1.3, -1.13])

 // =========================================================================
 // 8. EXCAVATION & FARM LABOR TRIO BY GNARLED TẦM VÔNG CLUMP ("TỔ DÂN CÔNG XÁCH KI TRE" — PHOTO 7)
 // =========================================================================
 const laborTrio = new T.Group()
 laborTrio.name = 'S2_BAMBOO_LABOR_TRIO'
 laborTrio.position.set(3.7, groundAt(3.7, -3.7), -3.7)
 laborTrio.rotation.y = -0.18
 root.add(laborTrio)

 // Tall gnarled-root tầm vông clump on the left (Photo 7!)
 const gnarledClump = createBambooRootMound(kit, 18, 1.02)
 gnarledClump.position.set(-0.62, 0, -0.38)
 laborTrio.add(gnarledClump)

 // (8A) Front center: Woman in black 2-pocket áo bà ba, nón lá with checkered chinstrap, carrying woven scoop ki!
 const kiWoman = person('#1d1c1a', false, 'crafter', laborTrio)
 kiWoman.g.position.set(0, 0, 0.24)
 kiWoman.g.rotation.y = 0.08
 kiWoman.contact.visible = false
 tintActorGarments(kiWoman.g, {shirt: '#1d1c1a', trousers: '#171615', hideScarf: true})
 attachNonLaChinstrap(kiWoman.g)
 const carriedKi = createWovenScoopKi(kit, 0.96)
 carriedKi.position.set(-0.22, 0.44, 0.28)
 carriedKi.rotation.set(0.32, 0.18, -0.12)
 laborTrio.add(carriedKi)
 const kiHandTarget = new T.Object3D()
 kiHandTarget.position.set(-0.22, 0.74, 0.28)
 laborTrio.add(kiHandTarget)
 const kiRestLeft = new T.Object3D()
 kiRestLeft.position.set(0.21, 0.78, 0.22)
 laborTrio.add(kiRestLeft)

 // (8B) Right: Young man in indigo-blue collared shirt, brown cropped shorts, khăn rằn headband, carrying hoe on shoulder!
 const hoeYouth = person('#2c4587', false, 'partner', laborTrio)
 hoeYouth.g.position.set(0.66, 0, 0.08)
 hoeYouth.g.rotation.y = -0.12
 hoeYouth.contact.visible = false
 tintActorGarments(hoeYouth.g, {shirt: '#2b4488', trousers: '#5e3428', hideScarf: true})
 attachHeadScarf(hoeYouth.g, false)
 const shoulderHoe = new T.Group()
 shoulderHoe.position.set(0.46, 1.38, 0.06)
 shoulderHoe.rotation.set(0.18, -0.12, 0)
 laborTrio.add(shoulderHoe)
 addMesh(new T.CylinderGeometry(0.016, 0.018, 0.92, 8).rotateX(Math.PI / 2), bambooCulmMat, shoulderHoe, [0, 0, -0.14])
 addMesh(new T.BoxGeometry(0.095, 0.16, 0.016), ironMetalMat, shoulderHoe, [0, -0.07, -0.56])
 const youthRightHand = new T.Object3D()
 youthRightHand.position.set(0.45, 1.36, 0.24)
 laborTrio.add(youthRightHand)
 const youthLeftHand = new T.Object3D()
 youthLeftHand.position.set(0.88, 0.82, 0.08)
 laborTrio.add(youthLeftHand)

 // (8C) Back-left beside bamboo roots: Older villager in black áo bà ba & khăn rằn headscarf holding bush blade
 const bambooElder = person('#1f1e1c', false, 'partner', laborTrio)
 bambooElder.g.position.set(-0.34, 0, -0.08)
 bambooElder.g.rotation.y = 0.16
 bambooElder.contact.visible = false
 attachHeadScarf(bambooElder.g, false)
 addMesh(new T.BoxGeometry(0.025, 0.08, 0.34), ironMetalMat, laborTrio, [-0.56, 0.72, 0.12])

 // =========================================================================
 // 9. INTERACTIVE HERITAGE EXHIBIT TARGET PROXIES IN S2
 // =========================================================================
 const makeExhibitProxy = (id: string, x: number, z: number, anchorY = 0.85) => {
  const g = new T.Group()
  g.name = id
  g.position.set(x, groundAt(x, z), z)
  live.add(g)
  const proxy = new T.Mesh(
   kit.geo('s2-exhibit-proxy-' + id, () => new T.BoxGeometry(0.95, 1.25, 0.95)),
   kit.track(new T.MeshBasicMaterial({visible: false})),
  )
  proxy.position.y = 0.62
  g.add(proxy)
  g.userData.interactionAnchor = new T.Vector3(0, anchorY, 0)
  targets[id] = g
  return g
 }
 makeExhibitProxy('S2_RICE_DRYING_RACKS', -5.25, 0.65, 0.82)
 makeExhibitProxy('S2_TUNNEL_HOUSE', 5.2, -3.4, 1.05)
 makeExhibitProxy('S2_TRADITIONAL_HOUSE_OXCART', 1.2, -3.8, 1.15)
 makeExhibitProxy('S2_FORGE_AND_MILL', 5.6, 4.4, 1.05)

 const vLeft = new T.Vector3()
 const vRight = new T.Vector3()

 return {
  batterSheet,
  paperSheets,
  update: (t: number, reduced: boolean) => {
   const pump = reduced ? 0 : Math.sin(t * 2.8) * 0.11
   leftBellowsRod.pGroup.position.y = 1.18 + pump
   rightBellowsRod.pGroup.position.y = 1.18 - pump
   const hammerSwing = reduced ? 0 : Math.max(0, Math.sin(t * 4.2)) * 0.28
   smithHammerPivot.rotation.x = -hammerSwing
   fanCrank.rotation.z = reduced ? 0 : t * 1.8

   forgeWorkshop.updateWorldMatrix(true, true)
   if (bellowsWorker.grip) {
    leftBellowsRod.gripAnchor.getWorldPosition(vLeft)
    rightBellowsRod.gripAnchor.getWorldPosition(vRight)
    bellowsWorker.grip(vLeft, vRight)
   }
   if (anvilSmith.grip) {
    smithLeftGrip.getWorldPosition(vLeft)
    smithRightGrip.getWorldPosition(vRight)
    anvilSmith.grip(vLeft, vRight)
   }
   if (kiWoman.grip) {
    kiRestLeft.getWorldPosition(vLeft)
    kiHandTarget.getWorldPosition(vRight)
    kiWoman.grip(vLeft, vRight)
   }
   if (hoeYouth.grip) {
    youthLeftHand.getWorldPosition(vLeft)
    youthRightHand.getWorldPosition(vRight)
    hoeYouth.grip(vLeft, vRight)
   }

   if (!reduced) {
    // Gentle fire glow inside the rice-paper steamer furnace & blacksmith hearth + calm sway of the Southern oxen
    furnaceEmber.scale.setScalar(0.85 + Math.sin(t * 9.5) * 0.1)
    forgeEmber.scale.set(1.15, 0.42 + Math.sin(t * 11.2) * 0.06, 1.05)
    forgeLight.intensity = 1.55 + Math.sin(t * 10.5) * 0.22
    oxHeads.forEach((h, idx) => {
     h.rotation.x = Math.sin(t * 1.1 + idx * 1.7) * 0.06
     h.rotation.y = Math.cos(t * 0.75 + idx * 2.1) * 0.08
    })
   }
  },
 }
}
