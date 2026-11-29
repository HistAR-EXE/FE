import * as THREE from 'three'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {createChronoMascot, type ChronoCompanionInput} from '../../src/features/living-world/r2/chronoMascot'

export function renderChronoTurnaround(): Record<string, string> {
 const canvas = document.createElement('canvas')
 canvas.width = 960
 canvas.height = 960
 const renderer = new THREE.WebGLRenderer({canvas, antialias: true, alpha: false, preserveDrawingBuffer: true})
 renderer.setSize(960, 960, false)
 renderer.outputColorSpace = THREE.SRGBColorSpace
 renderer.toneMapping = THREE.ACESFilmicToneMapping
 renderer.toneMappingExposure = 1.06

 const pmrem = new THREE.PMREMGenerator(renderer)
 const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture

 const scene = new THREE.Scene()
 scene.background = new THREE.Color('#0c1220')
 scene.environment = envTex

 const keyLight = new THREE.DirectionalLight('#ffffff', 2.2)
 keyLight.position.set(2.2, 3.2, 3.8)
 scene.add(keyLight)
 const fillLight = new THREE.DirectionalLight('#b8dcff', 1.15)
 fillLight.position.set(-2.8, 1.4, 2.2)
 scene.add(fillLight)
 const rimLight = new THREE.DirectionalLight('#ffe49e', 1.45)
 rimLight.position.set(0.5, 2.5, -3.5)
 scene.add(rimLight)
 scene.add(new THREE.HemisphereLight('#eef6ff', '#243656', 0.9))

 const resources: {dispose?: () => void}[] = []
 const chrono = createChronoMascot({track: <T>(x: T) => { resources.push(x as {dispose?: () => void}); return x }})
 scene.add(chrono)
 const update = chrono.userData.updateCompanion as (input: ChronoCompanionInput) => void

 const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 20)
 const shots: Record<string, string> = {}

 const capture = (name: string, camPos: [number, number, number], lookAt: [number, number, number], setupFn: () => void) => {
  chrono.position.set(0, 0, 0)
  chrono.rotation.set(0, 0, 0)
  chrono.scale.setScalar(1)
  setupFn()
  camera.position.set(...camPos)
  camera.lookAt(...lookAt)
  renderer.render(scene, camera)
  shots[name] = canvas.toDataURL('image/png')
 }

 capture('01-front', [0, 0.05, 2.22], [0, 0.02, 0], () => {
  for (let i = 0; i < 20; i++) update({time: 1.0, dt: 0.05, zone: 'S0', playerPosition: [0, 2], playerHeading: 0, moving: false, cameraPosition: new THREE.Vector3(0, 1.5, 5), reducedMotion: true})
  chrono.position.set(0, 0, 0); chrono.rotation.set(0, 0, 0); chrono.scale.setScalar(1)
 })

 capture('02-three-quarter', [-0.82, 0.14, 2.08], [0, 0.02, 0], () => {
  for (let i = 0; i < 20; i++) update({time: 1.4, dt: 0.05, zone: 'S0', playerPosition: [0, 2], playerHeading: 0, moving: false, cameraPosition: new THREE.Vector3(0, 1.5, 5), reducedMotion: false})
  chrono.position.set(0, 0, 0); chrono.rotation.set(-0.08, 0.12, -0.06); chrono.scale.setScalar(1)
 })

 capture('03-back', [0, 0.08, -2.24], [0, 0.02, 0], () => {
  for (let i = 0; i < 20; i++) update({time: 1.0, dt: 0.05, zone: 'S0', playerPosition: [0, 2], playerHeading: 0, moving: false, cameraPosition: new THREE.Vector3(0, 1.5, 5), reducedMotion: true})
  chrono.position.set(0, 0, 0); chrono.rotation.set(0, 0, 0); chrono.scale.setScalar(1)
 })

 capture('04-flying-side', [0.08, 0.04, 2.34], [-0.04, 0.01, 0], () => {
  for (let i = 0; i < 30; i++) update({time: 2.2 + i * 0.04, dt: 0.05, zone: 'S2', playerPosition: [i * 0.2, 0], playerHeading: Math.PI * 0.42, moving: true, cameraPosition: new THREE.Vector3(2, 1.8, 3), reducedMotion: false})
  chrono.position.set(0.05, 0.02, 0)
  chrono.rotation.set(0.04, 0.68, -0.26)
  chrono.scale.setScalar(1)
 })

 capture('05-wink-point', [0.10, 0.06, 2.16], [0, 0.03, 0], () => {
  for (let i = 0; i < 30; i++) update({time: 1.2 + i * 0.04, dt: 0.05, zone: 'S1', playerPosition: [0, 0], playerHeading: 0, moving: false, cameraPosition: new THREE.Vector3(0, 1.6, 4), reducedMotion: false, cue: true})
  chrono.position.set(0, 0, 0)
  chrono.rotation.set(0, -0.05, 0)
  chrono.scale.setScalar(1)
 })

 resources.forEach(r => r.dispose?.())
 envTex.dispose()
 pmrem.dispose()
 renderer.dispose()
 return shots
}
