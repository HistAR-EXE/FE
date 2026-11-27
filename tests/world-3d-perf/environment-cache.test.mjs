import test from 'node:test'
import assert from 'node:assert/strict'
const cache=await import('../../src/features/living-world/r2/rendererEnvironmentCache.ts').catch(()=>null)
function api(){assert.ok(cache,'renderer-owned PMREM cache is missing');return cache}
function makeRenderer(){
 const domElement=new EventTarget(),listeners=new Map(),add=domElement.addEventListener.bind(domElement),remove=domElement.removeEventListener.bind(domElement)
 domElement.addEventListener=(type,listener)=>{listeners.set(type,listener);add(type,listener)}
 domElement.removeEventListener=(type,listener)=>{if(listeners.get(type)===listener)listeners.delete(type);remove(type,listener)}
 return {domElement,listeners}
}

test('scene changes reuse one environment and scene disposal cannot destroy it',()=>{
 const {rendererEnvironment,disposeRendererEnvironment}=api(),renderer=makeRenderer();let builds=0,disposed=0
 const texture={},factory=()=>{builds++;return{texture,dispose:()=>{disposed++}}}
 const first=rendererEnvironment(renderer,factory);first.dispose()
 const second=rendererEnvironment(renderer,factory)
 assert.equal(builds,1);assert.equal(first.texture,second.texture);assert.equal(disposed,0)
 second.dispose();disposeRendererEnvironment(renderer);assert.equal(disposed,1)
})
test('different renderers never share a GPU target',()=>{
 const {rendererEnvironment,disposeRendererEnvironment}=api(),a=makeRenderer(),b=makeRenderer()
 const factory=()=>({texture:{},dispose(){}})
 assert.notEqual(rendererEnvironment(a,factory).texture,rendererEnvironment(b,factory).texture)
 disposeRendererEnvironment(a);disposeRendererEnvironment(b)
})
test('renderer disposal is idempotent and the next acquisition creates a new target',()=>{
 const {rendererEnvironment,disposeRendererEnvironment}=api(),renderer=makeRenderer();let builds=0,disposed=0
 const factory=()=>({texture:{generation:++builds},dispose:()=>{disposed++}})
 const old=rendererEnvironment(renderer,factory)
 disposeRendererEnvironment(renderer);disposeRendererEnvironment(renderer);old.dispose()
 const next=rendererEnvironment(renderer,factory)
 assert.equal(disposed,1);assert.equal(builds,2);assert.notEqual(old.texture,next.texture)
 disposeRendererEnvironment(renderer);assert.equal(disposed,2)
})
test('failed environment generation is not cached and may be retried',()=>{
 const {rendererEnvironment,disposeRendererEnvironment}=api(),renderer=makeRenderer();let calls=0
 const factory=()=>{if(++calls===1)throw new Error('GPU factory failed');return{texture:{},dispose(){}}}
 assert.throws(()=>rendererEnvironment(renderer,factory),/GPU factory failed/)
 assert.ok(rendererEnvironment(renderer,factory).texture);assert.equal(calls,2);disposeRendererEnvironment(renderer)
})
test('cache counts reflect reuse without changing target ownership',()=>{
 const {rendererEnvironment,rendererEnvironmentStats,disposeRendererEnvironment}=api(),renderer=makeRenderer()
 assert.deepEqual(rendererEnvironmentStats(renderer),{generations:0,reuses:0})
 const factory=()=>({texture:{},dispose(){}})
 for(let i=0;i<4;i++)rendererEnvironment(renderer,factory).dispose()
 assert.deepEqual(rendererEnvironmentStats(renderer),{generations:1,reuses:3})
 disposeRendererEnvironment(renderer);assert.deepEqual(rendererEnvironmentStats(renderer),{generations:0,reuses:0})
})

test('context loss and restoration invalidate targets, including a rebuild while context is lost',()=>{
 const {rendererEnvironment,disposeRendererEnvironment,rendererEnvironmentStats}=api(),renderer=makeRenderer()
 let builds=0,disposed=0
 const factory=()=>({texture:{generation:++builds},dispose:()=>{disposed++}})
 const before=rendererEnvironment(renderer,factory)
 assert.equal(renderer.listeners.size,2)
 renderer.domElement.dispatchEvent(new Event('webglcontextlost'))
 assert.equal(disposed,1,'loss discards the original PMREM')
 assert.equal(renderer.listeners.size,0,'loss releases the entry listeners')
 assert.deepEqual(rendererEnvironmentStats(renderer),{generations:0,reuses:0})
 const during=rendererEnvironment(renderer,factory)
 assert.notEqual(during.texture,before.texture)
 renderer.domElement.dispatchEvent(new Event('webglcontextrestored'))
 assert.equal(disposed,2,'restoration discards any generation built in the lost context')
 const after=rendererEnvironment(renderer,factory)
 assert.equal(builds,3);assert.notEqual(after.texture,during.texture)
 before.dispose();during.dispose();assert.equal(disposed,2,'stale scene leases cannot kill the restored generation')
 disposeRendererEnvironment(renderer);assert.equal(disposed,3)
 assert.equal(renderer.listeners.size,0,'final disposal removes both listeners')
 renderer.domElement.dispatchEvent(new Event('webglcontextlost'));renderer.domElement.dispatchEvent(new Event('webglcontextrestored'))
 assert.equal(disposed,3,'events after owner disposal do not retain a dead entry')
})
