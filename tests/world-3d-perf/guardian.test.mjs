import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
const api=await import('../../src/features/living-world/r2/chronoGuardian.ts').catch(()=>null)
test('guardian never drives both hands to a distant console and turns by the short arc',()=>{
 assert.ok(api,'guardian implementation missing')
 for(const talk of [null,'KHA','MACHINE']){
  const calls=[],g=new T.Group();g.position.set(-2,0,-1);g.rotation.y=Math.PI-.01
  const actor={g,setTalking:v=>calls.push(['talk',v]),reach:v=>calls.push(['reach',v]),grip:(l,r)=>calls.push(['grip',l,r])}
  api.updateStationGuardian(actor,[-2.01,-2],talk,1/60)
  assert.deepEqual(calls.find(c=>c[0]==='reach'),['reach',null]);assert.deepEqual(calls.find(c=>c[0]==='grip'),['grip',null,null])
  assert.ok(Math.abs(g.rotation.y-(Math.PI-.01))<.25);assert.equal(g.position.y,0)
 }
})
test('original guardian armor follows named bones, has an open face and reference-inspired explorer details and a bounded material/draw budget',()=>{
 assert.ok(api,'guardian implementation missing')
 const model=new T.Group();for(const name of ['Head','spine_03','pelvis','upperarm_l','upperarm_r','lowerarm_l','lowerarm_r','calf_l','calf_r','foot_l','foot_r']){const b=new T.Bone();b.name=name;model.add(b)}
 const tracked=[],kit={track:v=>{tracked.push(v);return v}}
 api.dressChronoGuardian(model,kit)
 let meshes=0,triangles=0,lights=0;model.traverse(o=>{if(o.isMesh){meshes++;triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3}if(o.isLight)lights++})
 assert.equal(Boolean(model.getObjectByName('chrono-guardian-visage')),false);assert.ok(model.getObjectByName('an-mien-hair'));assert.ok(model.getObjectByName('an-mien-compass'));assert.equal(model.userData.displayName,'An Miên')
 assert.ok(model.getObjectByName('chrono-armor-foot_l-0'));assert.ok(model.getObjectByName('chrono-armor-foot_r-0'))
 assert.ok(meshes<30);assert.ok(triangles<16000);assert.equal(lights,0)
 for(const resource of tracked)resource.dispose()
})
