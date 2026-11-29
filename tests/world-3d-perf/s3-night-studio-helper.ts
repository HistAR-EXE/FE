import * as T from 'three'
import {Kit} from '../../src/features/time-portal/tunnel3d/kit'
import {clearRigActors, tickRigActors} from '../../src/features/living-world/r2/r2Actors'
import {buildCommunity, buildField, prepareVillage} from '../../src/features/living-world/r2/r2Village'
import {disposeRendererEnvironment} from '../../src/features/living-world/r2/rendererEnvironmentCache'

type HandContact = {
 side: number
 error: number
 unreachable: boolean
}

export async function renderS3AndS4NightScenes(): Promise<{
 shots: Record<string, string>
 gpu: {vendor: string; renderer: string}
 s3Frame: {calls: number; triangles: number}
 s4Frame: {calls: number; triangles: number}
 s3Targets: string[]
 s3Contacts: {name: string; hands: HandContact[]}[]
 s4Contacts: {name: string; hands: HandContact[]}[]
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
 renderer.toneMappingExposure = 1.08

 const gl = renderer.getContext()
 const debug = gl.getExtension('WEBGL_debug_renderer_info')
 const gpu = {
  vendor: String(gl.getParameter(debug ? debug.UNMASKED_VENDOR_WEBGL : gl.VENDOR)),
  renderer: String(gl.getParameter(debug ? debug.UNMASKED_RENDERER_WEBGL : gl.RENDERER)),
 }

 const shots: Record<string, string> = {}
 const camera = new T.PerspectiveCamera(46, width / height, 0.08, 140)

 // =========================================================================
 // PART A: S3 360° MOONLIT WAR-ZONE PADDY, WEAVING, TUNNEL SHAFT & SOLDIER MUSIC CIRCLE
 // =========================================================================
 const s3Scene = new T.Scene()
 const s3Kit = new Kit()
 const s3Env = buildField(s3Scene, s3Kit, renderer)
 const s3Targets = Object.keys(s3Env.targets).sort()

 let t = 1.2
 for (let i = 0; i < 32; i++) {
  t += 0.05
  s3Env.update(t, 0.05, {
   reduced: false,
   working: false,
   active: 'A06_DIG',
   completed: ['A05_STRIPS', 'A05_WEAVE', 'A06_DIG', 'A06_BASKET'],
   atmosphere: 'CALM',
  })
  tickRigActors(0.05, false)
 }
 s3Scene.updateMatrixWorld(true)

 const s3Contacts: {name: string; hands: HandContact[]}[] = []
 for (const groupName of [
  'S3_MOONLIT_PADDY_TERRACES',
  'S3_LIBERATION_INFO_PAVILION',
  'S3_TUNNEL_EXCAVATION_SHAFT',
  'S3_GUERRILLA_CULTURE_CIRCLE',
 ]) {
  s3Scene.getObjectByName(groupName)?.traverse(o => {
   if (Array.isArray(o.userData.contactFrame)) {
    s3Contacts.push({
     name: groupName,
     hands: (o.userData.contactFrame as HandContact[]).map(h => ({
      side: h.side,
      error: Number(h.error),
      unreachable: Boolean(h.unreachable),
     })),
    })
   }
  })
 }

 // 01. S3 Main Gameplay Camera Overview (northward across the flooded rice paddies, weaving & tunnel shaft)
 camera.fov = 52
 camera.updateProjectionMatrix()
 camera.position.set(0, 2.5, 6.6)
 camera.lookAt(0, 0.95, -1.6)
 renderer.render(s3Scene, camera)
 shots['01-s3-moonlit-overview'] = canvas.toDataURL('image/png')
 const s3Frame = {calls: renderer.info.render.calls, triangles: renderer.info.render.triangles}

 // 02. S3 Continuous Flooded Paddy Water, Fanned Seedlings & Anatomical Southern Water Buffalo (Direct fix for User Image 1!)
 camera.fov = 45
 camera.updateProjectionMatrix()
 camera.position.set(-2.65, 1.58, -2.15)
 camera.lookAt(-1.25, 0.52, -6.15)
 renderer.render(s3Scene, camera)
 shots['02-s3-flooded-paddy-and-buffalo'] = canvas.toDataURL('image/png')

 // 03. S3 Authentic Natural-Straw Sedge-Mat Bamboo Weaving — Green Glass Lamp, Wax Candle, Barefoot Weaver & Thin Splints (Direct fix for User Image 2!)
 camera.fov = 45
 camera.updateProjectionMatrix()
 camera.position.set(-1.18, 1.12, 0.56)
 camera.lookAt(-2.85, 0.32, -1.28)
 renderer.render(s3Scene, camera)
 shots['03-s3-sedge-mat-weaving-exact'] = canvas.toDataURL('image/png')

 // 04. S3 Sunken Timber-Shored Tunnel Shaft, Subterranean Hoe Digger, Bamboo Tripod Hoist & Ki Scoop (Direct fix for User Image 3!)
 camera.fov = 45
 camera.updateProjectionMatrix()
 camera.position.set(1.52, 1.72, -0.35)
 camera.lookAt(2.78, 0.18, -2.06)
 renderer.render(s3Scene, camera)
 shots['04-s3-tunnel-excavation-shaft-hoist'] = canvas.toDataURL('image/png')

 // 05. S3 Foreground Soldier & Guerrilla Cultural Gathering — Acoustic Guitar, Clappers, Flute, Steamed Cassava & Parachute Hammock!
 camera.fov = 54
 camera.updateProjectionMatrix()
 camera.position.set(-0.75, 1.78, 1.25)
 camera.lookAt(0.25, 0.78, 4.35)
 renderer.render(s3Scene, camera)
 shots['05-s3-south-guerrilla-music-circle'] = canvas.toDataURL('image/png')

 // 06. S3 Reverse Elevated View from Behind Info Pavilion Looking Across the Filled South Clearing (Direct fix for User Image 4!)
 camera.fov = 56
 camera.updateProjectionMatrix()
 camera.position.set(5.45, 4.55, -4.35)
 camera.lookAt(-0.35, 0.55, 2.25)
 renderer.render(s3Scene, camera)
 shots['06-s3-reverse-view-from-pavilion'] = canvas.toDataURL('image/png')

 clearRigActors()
 s3Kit.dispose()

 // =========================================================================
 // PART B: S4 NIGHT CULTURAL TROUPE STAGE & PETROMAX RECRUITMENT HALL
 // =========================================================================
 const s4Scene = new T.Scene()
 const s4Kit = new Kit()
 const s4Env = buildCommunity(s4Scene, s4Kit, renderer)

 let t4 = 1.2
 for (let i = 0; i < 28; i++) {
  t4 += 0.05
  s4Env.update(t4, 0.05, {
   reduced: false,
   working: false,
   active: 'A07_WATCH',
   completed: ['A09_FAREWELL', 'A11_BROWSE', 'A11_CONNECT'],
   atmosphere: 'CALM',
  })
  tickRigActors(0.05, false)
 }
 s4Scene.updateMatrixWorld(true)

 const s4Contacts: {name: string; hands: HandContact[]}[] = []
 s4Scene.getObjectByName('S4_R2_COMMUNITY_CULTURE')?.traverse(o => {
  if (o.name === 'S4_SOLIDARITY_YOUTH') {
   o.traverse(actorObj => {
    if (Array.isArray(actorObj.userData.contactFrame)) {
     s4Contacts.push({
      name: 'S4_SOLIDARITY_YOUTH',
      hands: (actorObj.userData.contactFrame as HandContact[]).map(h => ({
       side: h.side,
       error: Number(h.error),
       unreachable: Boolean(h.unreachable),
      })),
     })
    }
   })
  }
 })

 camera.fov = 50
 camera.updateProjectionMatrix()
 camera.position.set(-2.15, 1.52, 2.25)
 camera.lookAt(-2.65, 1.05, -1.85)
 renderer.render(s4Scene, camera)
 shots['07-s4-cultural-stage-troupe'] = canvas.toDataURL('image/png')
 const s4Frame = {calls: renderer.info.render.calls, triangles: renderer.info.render.triangles}

 clearRigActors()
 s4Kit.dispose()
 disposeRendererEnvironment(renderer)
 renderer.dispose()

 return {
  shots,
  gpu,
  s3Frame,
  s4Frame,
  s3Targets,
  s3Contacts,
  s4Contacts,
 }
}
