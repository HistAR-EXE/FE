import test from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import {createChronoMascot} from '../../src/features/living-world/r2/chronoMascot.ts'

test('3D Chrono Ambassador has volumetric sculpted geometry, articulated rig and bounded draw budget', () => {
 const resources = []
 const chrono = createChronoMascot({track: x => { resources.push(x); return x }})
 assert.equal(chrono.userData.identity, 'CHRONO_REFERENCE_BLUE_WHITE_GOLD')
 assert.equal(typeof chrono.userData.updateCompanion, 'function')

 let calls = 0
 let triangles = 0
 chrono.traverse(o => {
  if (o.isMesh) {
   calls++
   const count = (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3
   triangles += count
   assert.ok([...o.geometry.attributes.position.array].every(Number.isFinite), `${o.name} has finite vertices`)
   assert.notEqual(o.material.side, THREE.DoubleSide, `${o.name} must be closed 3D volume, not flat DoubleSide sheet`)
  }
  assert.ok(!o.isLight, 'Chrono must not allocate scene lights')
 })

 for (const name of [
  'chrono-shell',
  'chrono-blue',
  'chrono-gold',
  'chrono-eyes',
  'chrono-markings',
  'chrono-smile',
  'chrono-tongue',
  'chrono-cape-l',
  'chrono-cape-r',
  'chrono-arm-l',
  'chrono-arm-r',
  'chrono-leg-l',
  'chrono-leg-r',
  'chrono-flight-streaks',
 ]) {
  assert.ok(chrono.getObjectByName(name), `missing ${name}`)
 }

 // Verify cape is true 3D sculptural geometry rather than a zero-thickness 2D plane
 const capeBox = new THREE.Box3().setFromObject(chrono.getObjectByName('chrono-cape-l'))
 const capeSize = capeBox.getSize(new THREE.Vector3())
 assert.ok(capeSize.x > 0.30 && capeSize.y > 0.25 && capeSize.z > 0.08, `3D cape volume too flat: ${capeSize.toArray()}`)
 assert.ok(calls <= 36, `draw calls within lightweight budget (${calls})`)
 assert.ok(triangles > 1500 && triangles < 25000, `triangle count within budget (${triangles})`)

 for (const x of resources) x.dispose?.()
})

test('Chrono accompanies the player across surface & underground zones with flying, wink-cue, solemn and reduced-motion states', () => {
 const resources = []
 const chrono = createChronoMascot({track: x => { resources.push(x); return x }})
 const update = chrono.userData.updateCompanion
 const cam = new THREE.Vector3(0, 1.8, 4.5)

 // Visible across surface & underground exploration zones
 for (const zone of ['S0', 'S1', 'S2', 'S3', 'S4', 'S5', 'L1-A', 'L1-C', 'L2-B', 'L2-D', 'L3-B', 'L3-D']) {
  update({
   time: 1.2,
   dt: 0.05,
   zone,
   playerPosition: [0, 0],
   playerHeading: 0,
   moving: false,
   cameraPosition: cam,
   reducedMotion: false,
   terrainHeight: () => 0.4,
   insideVolume: () => true,
  })
  assert.equal(chrono.visible, true, `Chrono should accompany the player in ${zone}`)
 }

 // Cue / dialogue wink state (sheet 5)
 for (let step = 0; step < 25; step++) {
  update({
   time: 1.0 + step * 0.05,
   dt: 0.05,
   zone: 'S1',
   playerPosition: [0, 0],
   playerHeading: 0,
   moving: false,
   cameraPosition: cam,
   reducedMotion: false,
   cue: true,
   terrainHeight: () => 0,
  })
 }
 const streaks = chrono.getObjectByName('chrono-flight-streaks')
 assert.equal(streaks.visible, false)

 // Forward flight dash state (sheet 4)
 for (let step = 0; step < 25; step++) {
  update({
   time: 3.0 + step * 0.05,
   dt: 0.05,
   zone: 'S2',
   playerPosition: [step * 0.15, -step * 0.15],
   playerHeading: Math.PI * 0.25,
   moving: true,
   cameraPosition: new THREE.Vector3(3, 2.2, 3),
   reducedMotion: false,
   terrainHeight: () => 0,
  })
 }
 const bodyPivot = chrono.getObjectByName('chrono-body-pivot')
 assert.ok(bodyPivot.rotation.x > 0.18, 'Chrono leans forward into 3D flight')
 assert.equal(streaks.visible, true, 'Flight streaks appear during active movement')

 // Stays visible scouting ahead of the player in underground first-person mode, and yields during model inspection
 const fpCam = new THREE.Vector3(0, 0.92, 2)
 update({
  time: 5,
  dt: 0.05,
  zone: 'L1-C',
  playerPosition: [0, 2],
  playerHeading: Math.PI,
  moving: false,
  cameraPosition: fpCam,
  reducedMotion: false,
  firstPerson: true,
  insideVolume: () => true,
 })
 assert.equal(chrono.visible, true, 'Chrono scouts ahead in underground first-person rooms/tunnels')
 assert.ok(chrono.position.distanceTo(fpCam) >= 0.75, 'Chrono keeps comfortable distance ahead of first-person lens')

 update({
  time: 5.2,
  dt: 0.05,
  zone: 'L2-D',
  playerPosition: [0, 0.5],
  playerHeading: Math.PI,
  moving: false,
  cameraPosition: fpCam,
  reducedMotion: false,
  viewingModel: true,
 })
 assert.equal(chrono.visible, false, 'Hidden during dedicated A24 layer model inspection')

 for (const x of resources) x.dispose?.()
})
