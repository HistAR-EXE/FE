import assert from 'node:assert/strict'
import test from 'node:test'
import { advanceCommunityWalkerTime, sampleCommunityWalkerRoute } from '../../src/features/living-world/r2/s4CommunityWalkerRoutes.ts'

const calm = { reduced: false, alert: false }

test('S4 walker clocks pause for hidden, ALERT and reduced motion and resume without catching up', () => {
  const firstStep = advanceCommunityWalkerTime(0, 1 / 60, calm)
  assert.equal(firstStep, 1 / 60)
  for (const flag of ['hidden', 'alert', 'reduced']) {
    const paused = advanceCommunityWalkerTime(firstStep, 120, { ...calm, [flag]: true })
    assert.equal(paused, firstStep)
    assert.equal(advanceCommunityWalkerTime(paused, 120, calm), firstStep + 0.1)
  }
  for (const invalidStep of [-1, Infinity, NaN]) {
    assert.equal(advanceCommunityWalkerTime(firstStep, invalidStep, calm), firstStep)
  }
})

test('S4 walker routes close and stay in separated lanes within the southern clearing', () => {
  const lanes = [0, 1].map(index => {
    const start = sampleCommunityWalkerRoute(index, 0)
    const end = sampleCommunityWalkerRoute(index, 1)
    assert.ok(Math.hypot(start.x - end.x, start.z - end.z) < 1e-6)
    const points = Array.from({ length: 1001 }, (_, step) => sampleCommunityWalkerRoute(index, step / 1000))
    for (const point of points) {
      assert.ok([point.x, point.z, point.yaw].every(Number.isFinite))
      assert.ok(Math.abs(point.x) <= 3.1 && point.z > 5.5 && point.z <= 7.6)
    }
    assert.ok(Math.max(...points.map(point => point.x)) - Math.min(...points.map(point => point.x)) > 2)
    return points.map(point => point.z)
  })
  assert.ok(Math.min(...lanes[1]) - Math.max(...lanes[0]) >= 0.55)
})

test('carriers stop to turn before reversing their walking direction', () => {
 for(const index of [0,1]){
  const period=index===0?20:19,dt=1/60
  let previous=sampleCommunityWalkerRoute(index,0),stationarySteps=0
  for(let step=1;step<=period*60;step++){
   const current=sampleCommunityWalkerRoute(index,step/60/period)
   const yawStep=Math.abs(Math.atan2(Math.sin(current.yaw-previous.yaw),Math.cos(current.yaw-previous.yaw)))
   assert.ok(yawStep<=Math.PI*dt+1e-5,'route heading must stay within the actual rig turn rate')
   const dx=current.x-previous.x,dz=current.z-previous.z
   if(Math.hypot(dx,dz)>1e-5){
    const heading=Math.atan2(dx,dz)
    assert.ok(Math.abs(Math.atan2(Math.sin(current.yaw-heading),Math.cos(current.yaw-heading)))<.05,'face travel before stepping')
   }else stationarySteps++
   previous=current
  }
  assert.ok(stationarySteps>150,'both turns need a short pause')
 }
})
