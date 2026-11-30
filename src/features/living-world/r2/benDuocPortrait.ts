import * as T from 'three'
import type {Kit} from '../../time-portal/tunnel3d/kit'
import portraitUrl from './assets/art/ben-duoc-ho-chi-minh-bust.webp?url'

let pending:Promise<T.Texture>|undefined,ready:T.Texture|undefined
/** Load only for S5. The cached source remains owned by the loader; each scene owns a clone. */
export function prepareMemorialPortrait(){
 if(!pending)pending=new T.TextureLoader().loadAsync(portraitUrl).then(t=>{t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;ready=t;return t}).catch(e=>{pending=undefined;throw e})
 return pending
}
/** Reference-derived photographic relief, not a scanned or sculpted 360-degree portrait. */
export function createMemorialPortrait(parent:T.Object3D,kit:Kit){
 if(!ready)throw new Error('Memorial portrait must be prepared before building S5')
 const map=kit.track(ready.clone());map.needsUpdate=true
 const geometry=kit.track(new T.PlaneGeometry(1.85,1.85,32,32)),p=geometry.attributes.position
 for(let i=0;i<p.count;i++){const x=p.getX(i)/.925;p.setZ(i,.10*(1-x*x))}geometry.computeVertexNormals()
 // Keep the reference's facial tones rather than washing them out with the hall's warm lights.
 const material=kit.track(new T.MeshBasicMaterial({map,alphaTest:.08,side:T.FrontSide,toneMapped:false}))
 const bust=new T.Mesh(geometry,material);bust.name='BEN_DUOC_PORTRAIT';bust.position.set(0,3.035,-12.97);parent.add(bust)
 return bust
}
