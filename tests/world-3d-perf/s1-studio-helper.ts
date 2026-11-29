import * as T from 'three'
import {Kit} from '../../src/features/time-portal/tunnel3d/kit'
import {clearRigActors, tickRigActors} from '../../src/features/living-world/r2/r2Actors'
import {buildForest, prepareForest, villageHeight} from '../../src/features/living-world/r2/r2Village'

export async function renderS1Closeups(): Promise<{
 shots: Record<string, string>
 stats: {meshCount: number; triangleCount: number; targetKeys: string[]}
}> {
 await prepareForest()

 const width = 1440
 const height = 900
 const canvas = document.createElement('canvas')
 canvas.width = width
 canvas.height = height

 const renderer = new T.WebGLRenderer({canvas, antialias: true, preserveDrawingBuffer: true})
 renderer.setSize(width, height, false)
 renderer.setPixelRatio(1)
 renderer.shadowMap.enabled = true
 renderer.shadowMap.type = T.PCFSoftShadowMap
 renderer.toneMapping = T.ACESFilmicToneMapping
 renderer.toneMappingExposure = 1.08

 const scene = new T.Scene()
 scene.background = new T.Color('#8ca07d')
 const kit = new Kit()

 const hemi = new T.HemisphereLight('#eef5dc', '#4b4031', 2.65)
 scene.add(hemi)
 const sun = new T.DirectionalLight('#fff0cf', 2.45)
 sun.position.set(-3, 10, 6)
 sun.castShadow = true
 sun.shadow.mapSize.set(2048, 2048)
 sun.shadow.camera.near = 0.5
 sun.shadow.camera.far = 30
 sun.shadow.camera.left = -10
 sun.shadow.camera.right = 10
 sun.shadow.camera.top = 10
 sun.shadow.camera.bottom = -10
 scene.add(sun)

 const env = buildForest(scene, kit, renderer)
 const camera = new T.PerspectiveCamera(48, width / height, 0.08, 120)

 const views: Array<{
  name: string
  pos: [number, number, number]
  look: [number, number, number]
  player: [number, number] | null
  fov?: number
 }> = [
  {
   // Shot 1: Northern bundled bamboo base gateway + painted slogan banner + fluttering flag + bamboo canopy
   name: '01-gate-panorama',
   pos: [-0.25, 1.85, 0.35],
   look: [-0.32, 2.25, -4.3],
   player: [0, 1.5],
   fov: 52,
  },
  {
   // Shot 2: Palm-thatch guerrilla sentry post — Liaison & Sentry both saluting beside wooden bunker rail & oil lamp
   name: '02-sentry-salute-post',
   pos: [-1.45, 1.48, 0.65],
   look: [-3.58, 1.24, 0.12],
   player: [-2.1, 0.25],
   fov: 45,
  },
  {
   // Shot 3: Camouflaged laterite termite-mound ventilation shaft (matching Photo 3)
   name: '03-termite-vent-mound',
   pos: [-0.15, 0.86, -1.58],
   look: [-0.42, 0.32, -2.82],
   player: [-0.5, -2.0],
   fov: 42,
  },
  {
   // Shot 4: Moss-rimmed zigzag communication trench, crossing footbridge, thatched A-frame bunker & scout (Photos 4-6)
   name: '04-trench-bridge-bunker',
   pos: [3.28, 1.52, 1.58],
   look: [4.45, 0.48, -0.82],
   player: [3.0, -0.5],
   fov: 50,
  },
  {
   // Shot 5: Cordoned sharpened tầm vông bamboo perimeter exhibit (Photo 7)
   name: '05-bamboo-stakes-perimeter',
   pos: [-3.15, 1.12, -1.85],
   look: [-4.72, 0.22, -2.78],
   player: [-3.5, -2.0],
   fov: 44,
  },
 ]

 const shots: Record<string, string> = {}
 for (let idx = 0; idx < views.length; idx++) {
  const v = views[idx]
  camera.fov = v.fov ?? 48
  camera.updateProjectionMatrix()
  const groundY = villageHeight(v.pos[0], v.pos[2])
  camera.position.set(v.pos[0], Math.max(v.pos[1], groundY + 0.35), v.pos[2])
  camera.lookAt(v.look[0], v.look[1], v.look[2])

  // Step animation + RigActor mixer/IK ticks so skinned actors, salutes, flag wave & oil lamps settle naturally
  for (let step = 0; step < 16; step++) {
   env.update(1.4 + idx * 0.6 + step * 0.05, 0.05, {
    reduced: false,
    working: false,
    active: null,
    hatch: 'HIDDEN',
    player: v.player,
    atmosphere: 'CALM',
   })
   tickRigActors(0.05, false)
  }
  scene.updateMatrixWorld(true)
  renderer.render(scene, camera)
  shots[v.name] = canvas.toDataURL('image/png')
 }

 let meshCount = 0
 let triangleCount = 0
 scene.traverse(obj => {
  if (obj instanceof T.Mesh) {
   meshCount++
   const count = obj.geometry.index ? obj.geometry.index.count : obj.geometry.attributes.position.count
   const instances = obj instanceof T.InstancedMesh ? obj.count : 1
   triangleCount += Math.round((count / 3) * instances)
  }
 })

 const targetKeys = Object.keys(env.targets).sort()
 clearRigActors()
 kit.dispose()
 renderer.dispose()

 return {
  shots,
  stats: {meshCount, triangleCount, targetKeys},
 }
}
