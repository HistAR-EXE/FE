import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createRigMotionClock} from '../../src/features/living-world/r2/rigMotion.ts'

test('ambient sampling reduces pose work while preserving elapsed time', () => {
 const clock=createRigMotionClock();let ticks=0,time=0
 for(let i=0;i<120;i++){const step=clock(1/60,12);if(step!==null){ticks++;time+=step}}
 assert.equal(ticks,24);assert.ok(Math.abs(time-2)<1e-9)
})
test('nearby rate changes preserve pending time and do not advance on invalid dt', () => {
 const clock=createRigMotionClock()
 assert.equal(clock(.02,12),null);assert.equal(clock(0,12),null);assert.equal(clock(NaN,12),null)
 assert.ok(Math.abs(clock(.03,24)-.05)<1e-9)
 assert.equal(clock(.01,24),null);assert.equal(clock(.02,0),.03)
})
test('long gaps cannot produce a large animation jump', () => {
 const clock=createRigMotionClock()
 assert.equal(clock(20,12),.1)
})
