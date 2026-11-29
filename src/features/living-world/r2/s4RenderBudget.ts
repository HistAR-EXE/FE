import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import type { Kit } from '../../time-portal/tunnel3d/kit'

type RigidMesh = THREE.Mesh<THREE.BufferGeometry, THREE.Material>

function isVisible(object: THREE.Object3D) {
  for (let ancestor: THREE.Object3D | null = object; ancestor; ancestor = ancestor.parent) {
    if (!ancestor.visible) return false
  }
  return true
}

function isRigidMesh(object: THREE.Object3D): object is RigidMesh {
  return object instanceof THREE.Mesh &&
    !(object instanceof THREE.SkinnedMesh || object instanceof THREE.InstancedMesh) &&
    object.children.length === 0 &&
    !Array.isArray(object.material) && object.material.visible && !object.material.transparent &&
    !object.customDepthMaterial && !object.customDistanceMaterial &&
    object.geometry.drawRange.start === 0 && object.geometry.drawRange.count === Infinity &&
    Object.keys(object.geometry.morphAttributes).length === 0
}

function batchKey(mesh: RigidMesh) {
  const geometry = mesh.geometry
  const attributes = Object.entries(geometry.attributes).sort(([left], [right]) => left.localeCompare(right))
  return JSON.stringify([
    mesh.material.uuid,
    mesh.castShadow,
    mesh.receiveShadow,
    mesh.layers.mask,
    mesh.renderOrder,
    mesh.frustumCulled,
    geometry.index !== null,
    attributes.map(([name, attribute]) => [
      name,
      attribute.constructor.name,
      attribute.array?.constructor.name,
      attribute.itemSize,
      attribute.normalized,
      attribute instanceof THREE.BufferAttribute ? attribute.gpuType : null,
    ]),
  ])
}

function mergeInRootSpace(meshes: RigidMesh[], inverseRoot: THREE.Matrix4) {
  const copies: THREE.BufferGeometry[] = []
  const matrix = new THREE.Matrix4()
  try {
    for (const mesh of meshes) {
      const copy = mesh.geometry.clone()
      copies.push(copy)
      copy.applyMatrix4(matrix.multiplyMatrices(inverseRoot, mesh.matrixWorld))
    }
    return mergeGeometries(copies)
  } catch {
    return null
  } finally {
    for (const copy of copies) copy.dispose()
  }
}

/** Replace compatible scenery below each root with a mesh in that root's coordinate space. */
export function batchCommunityScenery(
  roots: readonly THREE.Object3D[],
  kit: Kit,
  protectedObjects: readonly THREE.Object3D[],
): { sourceMeshes: number; batches: number } {
  const protectedSet = new Set(protectedObjects)
  const rootSet = new Set(roots)
  let sourceMeshes = 0
  let batches = 0

  for (const root of rootSet) {
    if (!isVisible(root)) continue
    root.updateWorldMatrix(true, true)
    const rootDeterminant = root.matrixWorld.determinant()
    if (!rootDeterminant) continue
    const inverseRoot = root.matrixWorld.clone().invert()
    const groups = new Map<string, RigidMesh[]>()

    root.traverseVisible((object) => {
      if (object === root || !isRigidMesh(object)) return
      let withinRoot = true
      for (let ancestor: THREE.Object3D | null = object; ancestor; ancestor = ancestor.parent) {
        if (protectedSet.has(ancestor)) return
        if (ancestor === root) withinRoot = false
        else if (withinRoot && rootSet.has(ancestor)) return
      }
      // Mirrored relative transforms need distinct face winding, so retain those meshes.
      if (object.matrixWorld.determinant() / rootDeterminant <= 0) return
      const key = batchKey(object)
      const group = groups.get(key)
      if (group) group.push(object)
      else groups.set(key, [object])
    })

    for (const meshes of groups.values()) {
      if (meshes.length < 2) continue
      const geometry = mergeInRootSpace(meshes, inverseRoot)
      if (!geometry) continue
      const first = meshes[0]
      kit.track(geometry)
      const batch = new THREE.Mesh(geometry, first.material)
      batch.castShadow = first.castShadow
      batch.receiveShadow = first.receiveShadow
      batch.layers.mask = first.layers.mask
      batch.renderOrder = first.renderOrder
      batch.frustumCulled = first.frustumCulled
      root.add(batch)
      for (const mesh of meshes) mesh.removeFromParent()
      sourceMeshes += meshes.length
      batches++
    }
  }

  return { sourceMeshes, batches }
}

/** Hide excess visible point lights, keeping their scene objects available to owners. */
export function limitCommunityPointLights(scene: THREE.Scene, maximum: number): { total: number; visible: number } {
  const candidates: { light: THREE.PointLight; priority: number }[] = []
  let total = 0
  scene.traverse((light) => {
    if (!(light instanceof THREE.PointLight)) return
    total++
    if (!isVisible(light)) return
    const priority = light.userData.communityLightPriority
    candidates.push({ light, priority: typeof priority === 'number' && Number.isFinite(priority) ? priority : 0 })
  })
  // Keep equal-priority lamps in creation order even when attached in reverse.
  candidates.sort((left, right) => right.priority - left.priority || left.light.id - right.light.id)
  const visible = Math.min(candidates.length, Math.max(0, Math.floor(maximum) || 0))
  for (const { light } of candidates.slice(visible)) light.visible = false
  return { total, visible }
}
