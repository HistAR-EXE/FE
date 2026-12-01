import test from 'node:test'
import assert from 'node:assert/strict'
import {ritualSample,mergeMemorialOfferings,memorialOfferings,stepRitualClock} from '../src/features/living-world/memorialRitual.ts'

test('ceremony uses elapsed time on slow renderers and never catches up hidden/menu time',()=>{
 let clock=stepRitualClock(undefined,0,false,0)
 for(let i=1;i<=40;i++)clock=stepRitualClock(clock,i*.25,false,0)
 assert.equal(clock.elapsed,10)
 clock=stepRitualClock(clock,100,true,1)
 clock=stepRitualClock(clock,200,false,2)
 assert.equal(clock.elapsed,10)
})

test('incense is picked up, lit, respectfully bowed with, then planted',()=>{
 const stages=[0,2.5,4,6,8,10].map(t=>ritualSample('INCENSE',t).stage)
 assert.deepEqual(stages,['TAKE','LIGHT','PRESENT','BOW','PLACE','DONE'])
 assert.equal(ritualSample('INCENSE',1).lit,false)
 assert.equal(ritualSample('INCENSE',4).lit,true)
 assert.ok(ritualSample('INCENSE',6).bow>.4)
 assert.equal(ritualSample('INCENSE',8).done,false)
 assert.equal(ritualSample('INCENSE',10).done,true)
})
test('lotus and fruit are arranged and presented before placement; reduced motion preserves the order',()=>{
 for(const choice of ['FLOWERS','FRUIT'])assert.equal(ritualSample(choice,2.5).stage,'ARRANGE')
 for(const time of [0,2.5,4,6,8,10])assert.deepEqual(ritualSample('INCENSE',time*.4,true),ritualSample('INCENSE',time))
})
test('completed offerings survive another selection, reflection, leaving and reload without inventing unfinished gifts',()=>{
 let memo=mergeMemorialOfferings(null,{choice:'FLOWERS',phase:'SELECTED'})
 assert.deepEqual(memorialOfferings(memo),[])
 memo=mergeMemorialOfferings(memo,{choice:'FLOWERS',phase:'OFFERED'})
 memo=mergeMemorialOfferings(memo,{choice:'SKIP',phase:'LEFT'})
 memo=mergeMemorialOfferings(memo,{choice:'INCENSE',phase:'SELECTED'})
 assert.deepEqual(memorialOfferings(JSON.parse(JSON.stringify(memo))),['FLOWERS'])
 memo=mergeMemorialOfferings(memo,{choice:'INCENSE',phase:'OFFERED'})
 assert.deepEqual(memorialOfferings(memo),['FLOWERS','INCENSE'])
 assert.deepEqual(memorialOfferings({choice:'SKIP',phase:'LEFT',offerings:['INVALID','FRUIT','FRUIT']}),['FRUIT'])
})
