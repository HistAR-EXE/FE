import type {Texture,WebGLRenderer} from 'three'

type Target={texture:Texture;dispose:()=>void}
type Lease=Readonly<{texture:Texture;dispose:()=>void}>
type Entry={target:Target;lease:Lease;reuses:number;detach:()=>void}
const environments=new WeakMap<WebGLRenderer,Entry>()

/** The renderer owns this deterministic lighting texture; scene Kits own leases only. */
export function rendererEnvironment(renderer:WebGLRenderer,create:()=>Target):Lease{
 const existing=environments.get(renderer)
 if(existing){existing.reuses++;return existing.lease}
 const target=create()
 const lease:Lease={texture:target.texture,dispose:()=>{}}
 // A transfer retry can retain this renderer across a lost/restored GPU context.
 // Also invalidate a generation built while lost, since its PMREM pixels were never rendered.
 const invalidate=()=>disposeRendererEnvironment(renderer),canvas=renderer.domElement
 canvas.addEventListener('webglcontextlost',invalidate)
 canvas.addEventListener('webglcontextrestored',invalidate)
 const detach=()=>{canvas.removeEventListener('webglcontextlost',invalidate);canvas.removeEventListener('webglcontextrestored',invalidate)}
 environments.set(renderer,{target,lease,reuses:0,detach})
 return lease
}

/** Call before disposing the renderer, after scene-owned resources are released. */
export function disposeRendererEnvironment(renderer:WebGLRenderer){
 const entry=environments.get(renderer)
 if(!entry)return
 environments.delete(renderer)
 entry.detach()
 entry.target.dispose()
}

export function rendererEnvironmentStats(renderer:WebGLRenderer){
 const entry=environments.get(renderer)
 return {generations:entry?1:0,reuses:entry?.reuses??0}
}
