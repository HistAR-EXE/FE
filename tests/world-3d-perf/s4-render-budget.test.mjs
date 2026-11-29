import assert from 'node:assert/strict'
import test from 'node:test'
import * as THREE from 'three'
import {
  batchCommunityScenery,
  limitCommunityPointLights,
} from '../../src/features/living-world/r2/s4RenderBudget.ts'

function worldPositions(mesh) {
  mesh.updateWorldMatrix(true, false)
  const position = mesh.geometry.getAttribute('position')
  return Array.from({ length: position.count }, (_, index) =>
    new THREE.Vector3().fromBufferAttribute(position, index).applyMatrix4(mesh.matrixWorld),
  )
}

test('batches matching scenery in root space with its original material and attributes', () => {
  const geometry = new THREE.BoxGeometry()
  geometry.setAttribute(
    'color',
    new THREE.Float32BufferAttribute(new Float32Array(geometry.attributes.position.count * 3).fill(0.4), 3),
  )
  const material = new THREE.MeshStandardMaterial({ vertexColors: true })
  const scene = new THREE.Scene()
  scene.position.set(5, -2, 1)
  const root = new THREE.Group()
  root.position.set(2, 1, -3)
  root.rotation.y = 0.9
  root.scale.set(2, 3, 4)
  scene.add(root)
  const branch = new THREE.Group()
  branch.position.set(1, 2, 3)
  branch.rotation.x = -0.3
  root.add(branch)
  const meshes = [new THREE.Mesh(geometry, material), new THREE.Mesh(geometry, material)]
  meshes[0].position.z = 0.5
  meshes[1].rotation.z = 0.75
  for (const mesh of meshes) {
    mesh.castShadow = true
    mesh.receiveShadow = true
    mesh.layers.set(2)
    mesh.renderOrder = 4
    branch.add(mesh)
  }
  const expectedPositions = meshes.flatMap(worldPositions)
  const originalRootMatrix = root.matrixWorld.clone()
  const tracked = []

  assert.deepEqual(batchCommunityScenery([root], { track: (resource) => tracked.push(resource) }, []), {
    sourceMeshes: 2,
    batches: 1,
  })

  const batch = root.children.find((object) => object.isMesh)
  assert.ok(batch)
  assert.equal(batch.material, material)
  assert.equal(batch.castShadow, true)
  assert.equal(batch.receiveShadow, true)
  assert.equal(batch.layers.mask, 1 << 2)
  assert.equal(batch.renderOrder, 4)
  assert.ok(root.matrixWorld.equals(originalRootMatrix))
  assert.deepEqual(meshes.map((mesh) => mesh.parent), [null, null])
  assert.deepEqual(tracked, [batch.geometry])
  assert.notEqual(batch.geometry, geometry)
  assert.equal(batch.geometry.index.count, 2 * geometry.index.count)
  for (const name of ['uv', 'color']) {
    const original = Array.from(geometry.attributes[name].array)
    assert.deepEqual(Array.from(batch.geometry.attributes[name].array), [...original, ...original])
  }
  assert.equal(worldPositions(batch).length, expectedPositions.length)
  for (const [index, actual] of worldPositions(batch).entries()) {
    assert.ok(actual.distanceTo(expectedPositions[index]) < 0.00001)
  }
})

test('leaves protected, invisible, animated, transparent, and incompatible meshes in place', () => {
  const root = new THREE.Group()
  const otherRoot = new THREE.Group()
  const geometry = new THREE.BoxGeometry()
  const material = new THREE.MeshStandardMaterial()
  const actor = new THREE.Group()
  const hidden = new THREE.Group()
  hidden.visible = false
  root.add(actor, hidden)
  const protectedMesh = new THREE.Mesh(geometry, material)
  actor.add(protectedMesh)
  const hiddenByAncestor = new THREE.Mesh(geometry, material)
  hidden.add(hiddenByAncestor)
  const hiddenMesh = new THREE.Mesh(geometry, material)
  hiddenMesh.visible = false
  const castShadow = new THREE.Mesh(geometry, material)
  castShadow.castShadow = true
  const receiveShadow = new THREE.Mesh(geometry, material)
  receiveShadow.receiveShadow = true
  const otherLayer = new THREE.Mesh(geometry, material)
  otherLayer.layers.set(1)
  const otherOrder = new THREE.Mesh(geometry, material)
  otherOrder.renderOrder = 2
  const otherAttribute = geometry.clone()
  otherAttribute.deleteAttribute('uv')
  const separateMeshes = [
    hiddenMesh,
    castShadow,
    receiveShadow,
    otherLayer,
    otherOrder,
    new THREE.Mesh(geometry.toNonIndexed(), material),
    new THREE.Mesh(otherAttribute, material),
    new THREE.Mesh(geometry, material.clone()),
    new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ visible: false })),
    new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ transparent: true })),
    new THREE.SkinnedMesh(geometry, material),
    new THREE.InstancedMesh(geometry, material, 1),
  ]
  const eligible = [new THREE.Mesh(geometry, material), new THREE.Mesh(geometry, material)]
  root.add(...separateMeshes, ...eligible)
  const otherRootMesh = new THREE.Mesh(geometry, material)
  otherRoot.add(otherRootMesh)
  const tracked = []

  assert.deepEqual(batchCommunityScenery([root, otherRoot], { track: (resource) => tracked.push(resource) }, [actor]), {
    sourceMeshes: 2,
    batches: 1,
  })

  assert.equal(protectedMesh.parent, actor)
  assert.equal(hiddenByAncestor.parent, hidden)
  assert.equal(otherRootMesh.parent, otherRoot)
  for (const mesh of separateMeshes) assert.equal(mesh.parent, root)
  assert.deepEqual(eligible.map((mesh) => mesh.parent), [null, null])
  assert.equal(tracked.length, 1)
})

test('keeps original meshes when their GPU-only attributes cannot be cloned for a merge', () => {
  const root = new THREE.Group()
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.GLBufferAttribute(null, 5126, 3, 4, 3))
  const material = new THREE.MeshStandardMaterial()
  const meshes = [new THREE.Mesh(geometry, material), new THREE.Mesh(geometry, material)]
  root.add(...meshes)
  const tracked = []

  assert.deepEqual(batchCommunityScenery([root], { track: (resource) => tracked.push(resource) }, []), {
    sourceMeshes: 0,
    batches: 0,
  })

  assert.deepEqual(root.children, meshes)
  assert.deepEqual(tracked, [])
})

test('keeps the highest-priority visible point lights with creation order breaking ties', () => {
  const scene = new THREE.Scene()
  const ordinary = new THREE.PointLight()
  const first = new THREE.PointLight()
  const second = new THREE.PointLight()
  const hero = new THREE.PointLight()
  first.userData.communityLightPriority = 2
  second.userData.communityLightPriority = 2
  hero.userData.communityLightPriority = 10
  const disabled = new THREE.PointLight()
  disabled.userData.communityLightPriority = 20
  disabled.visible = false
  const hidden = new THREE.Group()
  hidden.visible = false
  const hiddenLight = new THREE.PointLight()
  hiddenLight.userData.communityLightPriority = 30
  hidden.add(hiddenLight)
  const ambient = new THREE.AmbientLight()
  scene.add(ordinary, second, first, hero, disabled, hidden, ambient)

  assert.deepEqual(limitCommunityPointLights(scene, 2), { total: 6, visible: 2 })

  assert.deepEqual([ordinary, first, second, hero, disabled].map((light) => light.visible), [false, true, false, true, false])
  assert.deepEqual(scene.children, [ordinary, second, first, hero, disabled, hidden, ambient])
  assert.equal(hiddenLight.parent, hidden)
  assert.equal(hiddenLight.visible, true)
  assert.equal(ambient.visible, true)
})
