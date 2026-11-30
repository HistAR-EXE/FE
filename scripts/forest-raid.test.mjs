import test from 'node:test'
import assert from 'node:assert/strict'
import {initialRaid,advanceRaid,raidView,shelterRaid} from '../src/features/living-world/forestRaid.ts'
import {P2_SITES,initialP2} from '../src/features/living-world/p2Data.ts'
import {worldRoutes,nextRouteStep} from '../src/features/living-world/worldContinuity.ts'
test('ten calm seconds then sixty search seconds, impact then return',()=>{
 let s=advanceRaid(initialRaid(),9.99);assert.equal(raidView(s).phase,'CALM')
 s=advanceRaid(s,.01);assert.equal(raidView(s).phase,'SEARCH');assert.equal(raidView(s).remaining,60)
 s=advanceRaid(s,59);assert.equal(raidView(s).remaining,1)
 s=advanceRaid(s,1);assert.equal(raidView(s).phase,'IMPACT')
 s=advanceRaid(s,2.5);assert.equal(raidView(s).phase,'RETURN')
})
test('pause, invalid deltas and shelter never consume search time; retry starts fresh',()=>{
 const s=advanceRaid(initialRaid(),35);assert.deepEqual(advanceRaid(s,40,true),s);assert.deepEqual(advanceRaid(s,NaN),s)
 const safe=shelterRaid(s);assert.equal(raidView(advanceRaid(safe,100)).phase,'SHELTERED');assert.equal(raidView(initialRaid()).phase,'CALM')
})
test('machine lists every authored surface destination and no underground zone',()=>{
 assert.equal(initialP2().stage,'SITE');assert.deepEqual(P2_SITES.map(s=>s.zone).sort(),['S1','S2','S3','S4','S5']);assert.ok(P2_SITES.every(s=>s.open))
})
test('only forest hatch goes underground from surface; all underground edges are adjacent floors',()=>{
 const inbound=worldRoutes.filter(r=>r.from.startsWith('S')&&r.to.startsWith('L'));assert.deepEqual(inbound.map(r=>r.id),['FOREST_ENTRANCE'])
 for(const r of worldRoutes.filter(r=>r.from.startsWith('L')&&r.to.startsWith('L')))assert.ok(Math.abs(Number(r.from[1])-Number(r.to[1]))<=1,r.id)
 assert.equal(nextRouteStep('S2','L3-B')?.to,'S1');assert.notEqual(nextRouteStep('L3-A','L1-B')?.to,'L1-B')
})
