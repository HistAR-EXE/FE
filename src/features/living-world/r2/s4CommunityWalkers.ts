import { BoxGeometry, Group, Mesh, Object3D, Vector3 } from 'three'
import type { Kit } from '../../time-portal/tunnel3d/kit'
import { createRigActor, type RigOptions } from './r2Actors'
import { advanceCommunityWalkerTime, sampleCommunityWalkerRoute, type WalkerState } from './s4CommunityWalkerRoutes'

const loopSeconds = [20, 19] as const
const walkers: [RigOptions, RigOptions] = [
  {
    body: 'female', height: 1.58, skin: '#b78364', hair: 'Hair_Buns', hairColor: '#211811',
    clothing: { style: 'baba', top: '#837254', bottom: '#342b27' }, sample: true,
  },
  {
    body: 'male', height: 1.65, skin: '#a3704f', hair: 'Hair_SimpleParted', hairColor: '#211811',
    clothing: { style: 'baba', top: '#5a6760', bottom: '#40342b' }, sample: true,
  },
]

export function createCommunityWalkers(parent: Object3D, kit: Kit, heightAt: (x: number, z: number) => number) {
  const parcelGeometry = kit.geo('s4-walker-parcel', () => new BoxGeometry(0.34, 0.19, 0.22))
  const bindingGeometry = kit.geo('s4-walker-parcel-binding', () => new BoxGeometry(0.048, 0.194, 0.224))
  const parcelMaterial = kit.std('#af9976')
  const bindingMaterial = kit.std('#746047')
  const leftWorld = new Vector3()
  const rightWorld = new Vector3()
  const carriers = ([0, 1] as const).map(index => {
    const options = walkers[index]
    const actor = createRigActor(parent, kit, options)
    actor.g.userData.communityWalker = true

    const parcel = new Group()
    parcel.name = 'S4_CLOTH_PARCEL'
    parcel.position.set(0, options.height * 0.63, 0.28)
    const cloth = new Mesh(parcelGeometry, parcelMaterial)
    cloth.castShadow = true
    const binding = new Mesh(bindingGeometry, bindingMaterial)
    const left = new Object3D()
    const right = new Object3D()
    left.name = 'S4_LEFT_HAND_GOAL'
    right.name = 'S4_RIGHT_HAND_GOAL'
    left.position.set(0.17, 0.015, 0)
    right.position.set(-0.17, 0.015, 0)
    parcel.add(cloth, binding, left, right)
    actor.g.add(parcel)
    return { index, actor, parcel, left, right }
  })

  function place(time: number, dt: number) {
    for (const { index, actor, parcel, left, right } of carriers) {
      const { x, z, yaw, moving } = sampleCommunityWalkerRoute(index, time / loopSeconds[index])
      actor.g.position.set(x, heightAt(x, z), z)
      actor.g.userData.walkingIntent = moving
      const change = yaw - actor.g.rotation.y
      const turn = Math.atan2(Math.sin(change), Math.cos(change))
      const maxTurn = dt > 0 ? dt * Math.PI : Math.PI
      actor.g.rotation.y += Math.max(-maxTurn, Math.min(maxTurn, turn))

      // The shared rig tick consumes world-space grip targets after this route update.
      parcel.updateWorldMatrix(true, true)
      actor.grip(leftWorld.setFromMatrixPosition(left.matrixWorld), rightWorld.setFromMatrixPosition(right.matrixWorld))
    }
  }

  let time = 0
  place(time, 0)
  return {
    actors: carriers.map(({ actor }) => actor),
    update(dt: number, state: WalkerState) {
      const next = advanceCommunityWalkerTime(time, dt, state)
      if (next === time) {
        for (const {actor} of carriers) actor.g.userData.walkingIntent = false
        return
      }
      place(next, next - time)
      time = next
    },
  }
}
