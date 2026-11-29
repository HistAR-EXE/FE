import * as T from 'three'
import {Kit} from '../../src/features/time-portal/tunnel3d/kit'
import {prepareCommunity, buildCommunity} from '../../src/features/living-world/r2/r2Village'
import {clearRigActors, tickRigActors} from '../../src/features/living-world/r2/r2Actors'
import {disposeRendererEnvironment} from '../../src/features/living-world/r2/rendererEnvironmentCache'
import {zones} from '../../src/features/living-world/worldModel'

type Capture = (name: string, png: string) => Promise<void>

export async function inspectS4Community(capture: Capture, baseline = false, report?: (data: unknown) => Promise<void>) {
 console.info('[s4-qa] loading village assets')
 await prepareCommunity()
 const canvas = document.createElement('canvas')
 const renderer = new T.WebGLRenderer({canvas, antialias: true, preserveDrawingBuffer: true})
 renderer.setSize(1440, 900, false)
 renderer.setPixelRatio(1)
 renderer.shadowMap.enabled = true
 renderer.shadowMap.type = T.PCFShadowMap
 renderer.shadowMap.autoUpdate = false
 renderer.shadowMap.needsUpdate = true
 renderer.toneMapping = T.ACESFilmicToneMapping
 renderer.toneMappingExposure = 1.04
 const scene = new T.Scene(), kit = new Kit()
 try {
  console.info('[s4-qa] constructing community scene')
  const env = buildCommunity(scene, kit, renderer)
  const camera = new T.PerspectiveCamera(50, 1440 / 900, 0.08, 130)
  const actorNodes: T.Object3D[] = []
  scene.traverse(o => {if (o.userData.characterArt) actorNodes.push(o)})
  const sampledActors = actorNodes.filter(o => o.userData.motionSampleHz)
  let forceFullRigRate = false
  let time = 1.2
  const state = {reduced: false, working: false, active: 'A07_WATCH', completed: ['A09_FAREWELL', 'A11_BROWSE', 'A11_CONNECT'], atmosphere: 'CALM' as const, hidden: false}
  const update = (reduced = false, alert = false, hidden = false, dt = 0.05) => {
   time += dt
   env.update(time, dt, {...state, reduced, atmosphere: alert ? 'ALERT' : 'CALM', hidden})
   if (forceFullRigRate) for (const o of sampledActors) o.userData.motionSampleHz = 0
   tickRigActors(dt, reduced)
  }
  for (let i = 0; i < 24; i++) update()
  const settleAt = performance.now()
  for (let i = 0; i < 120; i++) update(false, false, false, 1 / 60)
  const poseUpdateMs = (performance.now() - settleAt) / 120
  forceFullRigRate = true
  const fullRigStart = performance.now()
  for (let i = 0; i < 120; i++) update(false, false, false, 1 / 60)
  const unthrottledPoseUpdateMs = (performance.now() - fullRigStart) / 120
  forceFullRigRate = false
  scene.updateMatrixWorld(true)
  const expectedGroups = ['S4_CEDAR_FALLS_DIORAMA_PAVILION', 'S4_A09_RECRUITMENT_DETAILS', 'S4_CULTURAL_STAGE_COMPLEX', 'S4_STAGE_BACKSTAGE', 'S4_CHO_QUE_NIGHT_MARKET_ZONE', 'S4_EAST_LOGISTICS_NOOK', 'S4_WEST_FOLK_CORNER']
  const groups = Object.fromEntries(expectedGroups.map(name => [name, Boolean(scene.getObjectByName(name))]))
  const targets = Object.fromEntries(Object.entries(env.targets).map(([id, node]) => [id, node.getWorldPosition(new T.Vector3()).toArray()]))
  const pointLights: T.PointLight[] = []
  scene.traverse(o => {if (o instanceof T.PointLight) pointLights.push(o)})
  const effectivelyVisible = (o: T.Object3D) => {for (let p: T.Object3D | null = o; p; p = p.parent) if (!p.visible) return false;return true}
  const hands = actorNodes.flatMap(o => (o.userData.contactFrame ?? []).map((h: {side: number;error: number;unreachable: boolean;shoulder: number[];toolTarget: number[]}) => ({group: o.parent?.name, side: h.side, error: h.error, unreachable: h.unreachable, shoulder: h.shoulder, target: h.toolTarget})))
  const blockedApproaches: {actor: string;target: string;distance: number}[] = []
  for (const actor of actorNodes) {
   const group = actor.parent?.name ?? ''
   if (!group.startsWith('S4_') || group === 'S4_R2_COMMUNITY_CULTURE') continue
   const p = actor.getWorldPosition(new T.Vector3())
   for (const target of zones.S4.targets) {
    const distance = Math.hypot(p.x - target.approach[0], p.z - target.approach[1])
    if (distance < 0.45) blockedApproaches.push({actor: group, target: target.id, distance})
   }
  }
  const carriers = actorNodes.filter(o => o.userData.communityWalker)
  let maxCarrierPalmError = 0, maxCarrierYawStep = 0, maxCarrierFacingError = 0, maxFootDrift = 0
  let unreachableHandFrames = 0, checkedHandFrames = 0
  for (let i = 0; i < 400; i++) {
   const yaws = carriers.map(o => o.rotation.y)
   const previousPositions = carriers.map(o => o.position.clone())
   update()
   carriers.forEach((o, n) => {
    maxCarrierPalmError = Math.max(maxCarrierPalmError, o.userData.contact1?.error ?? 0, o.userData['contact-1']?.error ?? 0)
    const dx = o.position.x - previousPositions[n].x, dz = o.position.z - previousPositions[n].z
    if (Math.hypot(dx, dz) > 1e-5) {const heading = Math.atan2(dx, dz);maxCarrierFacingError = Math.max(maxCarrierFacingError, Math.abs(Math.atan2(Math.sin(o.rotation.y - heading), Math.cos(o.rotation.y - heading))))}
    maxCarrierYawStep = Math.max(maxCarrierYawStep, Math.abs(Math.atan2(Math.sin(o.rotation.y - yaws[n]), Math.cos(o.rotation.y - yaws[n]))))
   })
   for (const o of actorNodes) {
    for (const hand of o.userData.contactFrame ?? (o.userData.communityWalker ? [o.userData.contact1, o.userData['contact-1']].filter(Boolean) : [])) {checkedHandFrames++;if (hand.unreachable) unreachableHandFrames++}
    for (const foot of o.userData.footFrame?.feet ?? []) maxFootDrift = Math.max(maxFootDrift, foot.horizontalDrift ?? 0)
   }
  }
  const motion = {seconds: 20, carriers: carriers.length, maxCarrierPalmError, maxCarrierYawStep, maxCarrierFacingError, maxFootDrift, checkedHandFrames, unreachableHandFrames}
  const goalPositions = () => {
   const out: number[] = []
   scene.traverse(o => {if (o.name === 'S4_LEFT_HAND_GOAL' || o.name === 'S4_RIGHT_HAND_GOAL') out.push(...o.getWorldPosition(new T.Vector3()).toArray())})
   return out
  }
  const freezeCheck = (reduced: boolean, alert: boolean, hidden: boolean) => {
   update(reduced, alert, hidden)
   const first = goalPositions()
   for (let i = 0; i < 4; i++) update(reduced, alert, hidden)
   const second = goalPositions()
   return {samples: first.length / 3, maxDrift: Math.max(0, ...first.map((v, i) => Math.abs(v - second[i])))}
  }
  const frozen = {reduced: freezeCheck(true, false, false), alert: freezeCheck(false, true, false), hidden: freezeCheck(false, false, true)}
  for (let i = 0; i < 16; i++) update()
  await report?.({groups, targets, actors: actorNodes.length, pointLights: {total: pointLights.length, visible: pointLights.filter(effectivelyVisible).length}, hands, motion, frozen, blockedApproaches, poseUpdateMs, unthrottledPoseUpdateMs, diagnostics: scene.getObjectByName('S4_R2_COMMUNITY_CULTURE')?.userData.communityScene ?? null})
  console.info('[s4-qa] scene settled; capturing views')
  const views: [string, number[], number[], number][] = [
   ['01-entrance-community', [0, 2.65, 8.4], [0, 1.1, -0.9], 56],
   ['02-courtyard-overview', [0, 8.0, 6.4], [0, 0.9, -0.5], 54],
   ['03-stage-and-audience', [-0.8, 1.65, 2.8], [-2.7, 1.1, -1.8], 52],
   ['04-stage-backstage', [-5.0, 3.3, -6.1], [-2.6, 1.25, -2.1], 54],
   ['05-family-and-recruitment', [1.3, 1.65, 1.6], [3.45, 1.0, -1.5], 52],
   ['06-food-stalls-and-hawkers', [0.6, 2.5, 8.6], [0, 0.9, 4.1], 62],
   ['07-folk-story-and-logistics', [-3.0, 1.7, 5.1], [-5.1, 0.95, 2.7], 52],
   ['08-museum-diorama', [0, 2.05, -1.85], [0, 1.3, -5.3], 54],
   ['09-lantern-and-hall-interior', [2.0, 1.75, -0.2], [3.7, 1.35, -2.3], 46],
   ['10-overhead-layout', [0, 12.5, 3.2], [0, 0, 0], 62],
   ['11-logistics-and-water-jars', [7.8, 2.0, 3.4], [5.1, 0.9, 1.5], 52],
  ]
  const shots: string[] = []
  const frameCosts: Record<string, {calls: number;triangles: number}> = {}
  for (const [name, position, target, fov] of baseline ? views.slice(0, 1) : views) {
   console.info('[s4-qa] render ' + name)
   camera.fov = fov;camera.updateProjectionMatrix()
   camera.position.fromArray(position);camera.lookAt(new T.Vector3().fromArray(target))
   renderer.render(scene, camera)
   frameCosts[name] = {calls: renderer.info.render.calls, triangles: renderer.info.render.triangles}
   await capture(name, canvas.toDataURL('image/png'))
   shots.push(name + '.png')
  }
  const gl = renderer.getContext(), debug = gl.getExtension('WEBGL_debug_renderer_info')
  return {groups, targets, actors: actorNodes.length, pointLights: {total: pointLights.length, visible: pointLights.filter(effectivelyVisible).length}, hands, motion, frozen, blockedApproaches, poseUpdateMs, unthrottledPoseUpdateMs, frameCosts, shots,
   gpu: String(gl.getParameter(debug ? debug.UNMASKED_RENDERER_WEBGL : gl.RENDERER)),
   diagnostics: scene.getObjectByName('S4_R2_COMMUNITY_CULTURE')?.userData.communityScene ?? null}
 } finally {
  clearRigActors();kit.dispose();disposeRendererEnvironment(renderer);renderer.dispose();renderer.forceContextLoss()
 }
}
