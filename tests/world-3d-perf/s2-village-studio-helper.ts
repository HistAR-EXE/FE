import * as T from 'three'
import {Kit} from '../../src/features/time-portal/tunnel3d/kit'
import {clearRigActors, tickRigActors} from '../../src/features/living-world/r2/r2Actors'
import {buildCommunity, buildVillage, prepareVillage, villageHeight} from '../../src/features/living-world/r2/r2Village'
import {createS2} from '../../src/features/living-world/s2Environment'
import {disposeRendererEnvironment} from '../../src/features/living-world/r2/rendererEnvironmentCache'

export async function renderS2AndS4Closeups(): Promise<{
 shots: Record<string, string>
 gpu: {vendor: string; renderer: string}
 forgeFrame: {calls: number; triangles: number}
 forgeContacts: unknown[]
 forgeReach: Record<'moving' | 'reduced', {samples: number; maxError: number; unreachable: number}>
 ikMetrics: {
  partnerHands: unknown
  helperHands: unknown
  playerHeldHands: unknown
  crafterWorkbench: unknown
 }
}> {
 await prepareVillage()

 const width = 1440
 const height = 900
 const canvas = document.createElement('canvas')
 canvas.width = width
 canvas.height = height

 const renderer = new T.WebGLRenderer({canvas, antialias: true, preserveDrawingBuffer: true})
 renderer.setSize(width, height, false)
 renderer.setPixelRatio(1)
 renderer.shadowMap.enabled = true
 renderer.shadowMap.type = T.PCFShadowMap
 renderer.toneMapping = T.ACESFilmicToneMapping
 renderer.toneMappingExposure = 1.04
 const gl = renderer.getContext()
 const debug = gl.getExtension('WEBGL_debug_renderer_info')
 const gpu = {
  vendor: String(gl.getParameter(debug ? debug.UNMASKED_VENDOR_WEBGL : gl.VENDOR)),
  renderer: String(gl.getParameter(debug ? debug.UNMASKED_RENDERER_WEBGL : gl.RENDERER)),
 }

 const scene = new T.Scene()
 const kit = new Kit()
 const {r2} = buildVillage(scene, kit, renderer, 'S2')
 const s2 = createS2(scene, kit, r2)
 const camera = new T.PerspectiveCamera(46, width / height, 0.08, 130)

 const shots: Record<string, string> = {}
 let studioTime = 1.2

 const stepS2 = (
  playerPos: [number, number],
  phase: 'IDLE' | 'HELD' | 'RAISED',
  completed: string[],
  selected: string | null,
  ticks = 20,
  reduced = false,
 ) => {
  for (let i = 0; i < ticks; i++) {
   s2.update(
    (studioTime += 0.05),
    playerPos,
    Math.PI,
    false,
    phase,
    0,
    false,
    reduced,
    () => {},
    () => {},
    completed,
    selected,
    false,
    false,
   )
   tickRigActors(0.05, reduced)
  }
  scene.updateMatrixWorld(true)
 }

 // 1. Shot 1: Double-pestle rice pounding close-up (partner + helper BOTH gripping pestles with two hands!)
 stepS2([2.2, 2.6], 'IDLE', ['A03_BATTER', 'A03_SPREAD'], 'A03_BATTER', 28)
 const partnerHands = s2.npc.g.userData.contactFrame
 let helperHands: unknown = null
 scene.traverse(o => {
  if (o.name === 'authored-worker-review-sample' && Math.hypot(o.position.x - 0.36, o.position.z + 0.24) < 0.2) {
   helperHands = o.userData.contactFrame
  }
 })
 const crafterWorkbench = s2.targets.NPC_CRAFTER.userData.workbench

 camera.fov = 44
 camera.updateProjectionMatrix()
 camera.position.set(-1.38, 1.48, 0.72)
 camera.lookAt(0.02, 0.96, -0.72)
 renderer.render(scene, camera)
 shots['01-a04-double-pestle-grip'] = canvas.toDataURL('image/png')

 // Verify player grip too when standing at (0, 0) in HELD/RAISED phase
 stepS2([0, 0], 'HELD', ['A03_BATTER', 'A03_SPREAD'], null, 24)
 const playerHeldHands = s2.avatar.g.userData.contactFrame

 // Reset back to ambient village observation for craft & village shots
 stepS2([2.4, 2.8], 'IDLE', ['A03_BATTER'], 'A03_BATTER', 24)

 // 2. Shot 2: A03 Rice-Paper Steamer Furnace, Coconut Husks, Glazed Batter Basin & Seated Artisan (Photo 4)
 camera.fov = 45
 camera.updateProjectionMatrix()
 camera.position.set(-1.32, 1.36, -2.18)
 camera.lookAt(-2.55, 0.62, -1.14)
 renderer.render(scene, camera)
 shots['02-a03-rice-steamer-furnace'] = canvas.toDataURL('image/png')

 // 3. Shot 3: Phú Hòa Đông Bamboo Lattice Drying Hurdles ("Giàn xào phơi bánh tráng" — Photos 3 & 5)
 stepS2([2.4, 2.8], 'IDLE', ['A03_BATTER', 'A03_SPREAD'], 'A03_SPREAD', 24)
 camera.fov = 48
 camera.updateProjectionMatrix()
 camera.position.set(-3.15, 1.82, 4.15)
 camera.lookAt(-5.45, 0.66, 1.65)
 renderer.render(scene, camera)
 shots['03-rice-drying-hurdles'] = canvas.toDataURL('image/png')

 // 4. Shot 4: Palm-thatch House with Bamboo Platform Bed & Secret Indoor Tunnel Hatch (Photos 7, 8, 9)
 camera.fov = 46
 camera.updateProjectionMatrix()
 camera.position.set(4.78, 1.54, -2.22)
 camera.lookAt(6.88, 0.82, -4.32)
 renderer.render(scene, camera)
 shots['04-tunnel-house-bamboo-bed'] = canvas.toDataURL('image/png')

 // 5. Shot 5: 3-Bay Yin-Yang Tiled Traditional Wooden House, Vine Trellis & Village Alarm Bell (Photo 15)
 camera.fov = 48
 camera.updateProjectionMatrix()
 camera.position.set(-1.35, 1.75, -1.95)
 camera.lookAt(0.65, 1.52, -6.65)
 renderer.render(scene, camera)
 shots['05-tiled-house-alarm-bell'] = canvas.toDataURL('image/png')

 // 6. Shot 6: Traditional Rice Milling Shed (Cối thuyền gỗ, Cối xay lúa đan tre & Quạt hòm gỗ rê lúa) + Ox-Cart (Photos 8 & 14)
 camera.fov = 54
 camera.updateProjectionMatrix()
 camera.position.set(4.65, 1.48, 3.35)
 camera.lookAt(8.35, 0.78, 3.32)
 renderer.render(scene, camera)
 shots['06-rice-milling-shed-and-oxcart'] = canvas.toDataURL('image/png')

 // 7. Shot 7: Glazed Earthenware Pottery Rack ("Lu khạp da lươn"), Produce Baskets & Communal House (Photos 10, 11, 12)
 camera.fov = 48
 camera.updateProjectionMatrix()
 camera.position.set(-4.45, 1.65, -5.8)
 camera.lookAt(-4.45, 0.85, -3.25)
 renderer.render(scene, camera)
 shots['07-pottery-and-communal-sheds'] = canvas.toDataURL('image/png')

 // 8. Shot 8: A12 Rubber Sandal Workbench Close-Up — Teal Hurricane Lantern, Water Basin Soaking Straps, Grooved Soles &Lugged Tires (Photo 1)
 stepS2([1.2, 1.8], 'IDLE', ['A12_SOLE', 'A12_STRAP'], 'A12_STRAP', 24)
 camera.fov = 40
 camera.updateProjectionMatrix()
 camera.position.set(2.12, 1.04, -0.02)
 camera.lookAt(2.58, 0.52, -1.04)
 renderer.render(scene, camera)
 shots['08-a12-sole-lantern-basin-closeup'] = canvas.toDataURL('image/png')

 // 9. Shot 9: Completed 4-Strap Crossed "Dép Râu Cao Su" Pair Close-Up on Finishing Bench (Photo 2)
 camera.fov = 36
 camera.updateProjectionMatrix()
 camera.position.set(3.08, 0.88, 1.24)
 camera.lookAt(3.52, 0.49, 0.48)
 renderer.render(scene, camera)
 shots['09-a12-completed-dep-rau-straps'] = canvas.toDataURL('image/png')

 // 10. Shot 10: Folk Blacksmith & Tool Workshop — Twin Vertical Bamboo Piston Bellows, Seated Nón Tai Bèo Smith & 3-Tier Bamboo Rack (Photos 3–6)
 camera.fov = 48
 camera.updateProjectionMatrix()
 camera.position.set(5.0, 1.5, 5.1)
 camera.lookAt(6.85, 0.98, 6.55)
 renderer.render(scene, camera)
 shots['10-blacksmith-bamboo-bellows'] = canvas.toDataURL('image/png')
 const forgeFrame = {calls: renderer.info.render.calls, triangles: renderer.info.render.triangles}
 const forgeContacts: unknown[] = []
 scene.getObjectByName('S2_BLACKSMITH_BAMBOO_BELLOWS')?.traverse(o => {
  if (Array.isArray(o.userData.contactFrame)) {
   forgeContacts.push({position: o.position.toArray(), hands: o.userData.contactFrame})
  }
 })

 // 11. Shot 11: Excavation & Farm Labor Trio with Woven Bamboo Scoop "Ki" & Shoulder Hoe by Gnarled Tầm Vông Clump (Photo 7)
 camera.fov = 44
 camera.updateProjectionMatrix()
 camera.position.set(3.2, 1.44, -1.0)
 camera.lookAt(3.8, 0.96, -3.6)
 renderer.render(scene, camera)
 shots['11-bamboo-clump-ki-labor-trio'] = canvas.toDataURL('image/png')

 // Show the relocated cart and its shafts meeting the yoke, clear of the forge entrance.
 camera.fov = 48
 camera.updateProjectionMatrix()
 camera.position.set(5.5, 1.6, -1.8)
 camera.lookAt(8.0, 0.85, 0.1)
 renderer.render(scene, camera)
 shots['13-oxcart-shafts-and-yoke'] = canvas.toDataURL('image/png')

 // Check a whole animation cycle and the transition to reduced motion, rather than one lucky frame.
 const forgeReach = {
  moving: {samples: 0, maxError: 0, unreachable: 0},
  reduced: {samples: 0, maxError: 0, unreachable: 0},
 }
 for (const mode of ['moving', 'reduced'] as const) {
  for (let frame = 0; frame < (mode === 'moving' ? 90 : 24); frame++) {
   stepS2([2.4, 2.8], 'IDLE', ['A03_BATTER'], null, 1, mode === 'reduced')
   scene.getObjectByName('S2_BLACKSMITH_BAMBOO_BELLOWS')?.traverse(o => {
    if (!Array.isArray(o.userData.contactFrame)) return
    for (const hand of o.userData.contactFrame) {
     forgeReach[mode].samples++
     forgeReach[mode].maxError = Math.max(forgeReach[mode].maxError, Number(hand.error))
     if (hand.unreachable) forgeReach[mode].unreachable++
    }
   })
  }
 }

 clearRigActors()
 kit.dispose()

 // 12. Shot 12: S4 "Chợ Quê" Bundled Green Bamboo Gateway, Tripod Flower Baskets & Market Produce (Photos 10 & 13)
 const s4Scene = new T.Scene()
 const s4Kit = new Kit()
 const s4Env = buildCommunity(s4Scene, s4Kit, renderer)
 const warmSpot = new T.DirectionalLight('#ffe7c2', 2.2)
 warmSpot.position.set(2, 8, 9)
 s4Scene.add(warmSpot)
 for (let i = 0; i < 18; i++) {
  s4Env.update(1.0 + i * 0.05, 0.05, {
   reduced: false,
   working: false,
   active: 'A11_BROWSE',
   completed: ['A11_BROWSE', 'A11_CONNECT'],
   atmosphere: 'CALM',
  })
  tickRigActors(0.05, false)
 }
 s4Scene.updateMatrixWorld(true)
 camera.fov = 52
 camera.updateProjectionMatrix()
 camera.position.set(0, 1.82, 6.85)
 camera.lookAt(0, 1.68, 1.35)
 renderer.render(s4Scene, camera)
 shots['12-s4-cho-que-market-gate'] = canvas.toDataURL('image/png')

 clearRigActors()
 s4Kit.dispose()
 disposeRendererEnvironment(renderer)
 renderer.dispose()

 return {
  shots,
  gpu,
  forgeFrame,
  forgeContacts,
  forgeReach,
  ikMetrics: {
   partnerHands,
   helperHands,
   playerHeldHands,
   crafterWorkbench,
  },
 }
}
