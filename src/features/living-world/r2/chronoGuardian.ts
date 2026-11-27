import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import type {Kit} from '../../time-portal/tunnel3d/kit'
import type {RigActor} from './r2Actors'

/** Fictional station-only identity. Original hard-surface geometry; no historical costume claim. */
export function dressChronoGuardian(model:T.Group,kit:Pick<Kit,'track'>){
 model.updateMatrixWorld(true)
 // Closed undersuit/gloves rather than the worker sample's exposed hands and feet.
 const skin=model.getObjectByName('authored-skin') as T.SkinnedMesh|undefined
 const colors=skin?.geometry.attributes.color,glove=new T.Color('#263d4a')
 if(colors){for(let i=0;i<colors.count;i++)colors.setXYZ(i,glove.r,glove.g,glove.b);colors.needsUpdate=true}
 const materials=[
  new T.MeshStandardMaterial({color:'#162833',metalness:.65,roughness:.38}),
  new T.MeshStandardMaterial({color:'#b89350',metalness:.8,roughness:.32}),
  new T.MeshStandardMaterial({color:'#08151e',metalness:.45,roughness:.24}),
  new T.MeshStandardMaterial({color:'#55dbe3',emissive:'#40c8dd',emissiveIntensity:1.1,metalness:.35,roughness:.32}),
 ].map(m=>kit.track(m))
 const batches=new Map<string,{bone:string;material:number;parts:T.BufferGeometry[];name?:string}>()
 const add=(bone:string,material:number,g:T.BufferGeometry,name?:string)=>{const key=bone+':'+material+':'+(name??'');const b=batches.get(key)??{bone,material,parts:[],name};b.parts.push(g);batches.set(key,b)}
 const box=(x:number,y:number,z:number,w:number,h:number,d:number)=>new T.BoxGeometry(w,h,d).translate(x,y,z)
 // The fully enclosed angular visage distinguishes Kha from the visitor's human face.
 add('Head',0,new T.IcosahedronGeometry(1,1).scale(.117,.147,.115).translate(0,1.645,0))
 add('Head',2,box(0,1.648,.105,.173,.081,.028),'chrono-guardian-visage')
 for(const side of [-1,1]){
  add('Head',3,box(side*.047,1.663,.123,.067,.012,.009))
  add('Head',1,new T.ConeGeometry(.035,.105,4).rotateZ(side*.42).translate(side*.091,1.606,.086))
 }
 add('Head',1,box(0,1.75,.06,.023,.115,.065))
 add('Head',1,new T.TorusGeometry(.235,.012,6,48).translate(0,1.675,-.13),'chrono-guardian-halo')
 for(const angle of [-.65,0,.65])add('Head',1,new T.ConeGeometry(.025,.115,4).rotateZ(-angle).translate(Math.sin(angle)*.245,1.675+Math.cos(angle)*.27,-.13))
 // Layered cuirass, a compass core, split hip plates and articulated bracers/greaves.
 add('spine_03',0,box(0,1.30,.093,.315,.235,.095))
 add('spine_03',1,box(0,1.415,.096,.29,.027,.10))
 add('spine_03',1,new T.TorusGeometry(.064,.012,6,32).translate(0,1.32,.153))
 add('spine_03',3,new T.OctahedronGeometry(.041).scale(1,1.3,.4).translate(0,1.32,.16))
 for(const side of [-1,1]){
  const suffix=side===1?'l':'r'
  add('upperarm_'+suffix,0,new T.IcosahedronGeometry(1,0).scale(.10,.075,.12).translate(side*.225,1.40,0))
  add('upperarm_'+suffix,1,box(side*.225,1.43,.045,.13,.022,.11))
  // Bind-space arms extend along X on the supplied UAL skeleton.
  add('lowerarm_'+suffix,0,box(side*.49,1.38,0,.16,.085,.095))
  add('lowerarm_'+suffix,3,box(side*.49,1.38,.052,.10,.014,.008))
  add('pelvis',0,box(side*.14,.89,0,.12,.27,.24))
  add('pelvis',1,box(side*.19,.92,.126,.018,.20,.012))
  add('calf_'+suffix,0,box(side*.10,.28,.02,.105,.29,.12))
  add('calf_'+suffix,1,box(side*.10,.30,.086,.028,.19,.012))
  const ankle=model.getObjectByName('foot_'+suffix)
  if(ankle){const at=model.worldToLocal(ankle.getWorldPosition(new T.Vector3()))
   add('foot_'+suffix,0,box(at.x,at.y-.025,at.z+.05,.115,.12,.24))
   add('foot_'+suffix,1,box(at.x,at.y+.035,at.z+.08,.12,.018,.10))
  }
 }
 model.updateMatrixWorld(true)
 for(const batch of batches.values()){
  const bone=model.getObjectByName(batch.bone);if(!bone)throw new Error('Guardian rig missing '+batch.bone)
  const geometry=mergeGeometries(batch.parts);batch.parts.forEach(g=>g.dispose())
  const mesh=new T.Mesh(kit.track(geometry),materials[batch.material]);mesh.name=batch.name??'chrono-armor-'+batch.bone+'-'+batch.material;mesh.castShadow=true
  model.add(mesh);model.updateMatrixWorld(true);bone.attach(mesh)
 }
 model.userData.identity='KHA_CHRONO_GUARDIAN';model.userData.artStatus='FICTIONAL_STATION_REVIEW_CANDIDATE'
}

/** Use the supplied talking clip; a remote shared IK goal crossed/stretched both arms. */
export function updateStationGuardian(actor:Pick<RigActor,'g'|'reach'|'grip'|'setTalking'>,player:readonly number[],talk:string|null,dt:number){
 const talking=talk==='KHA'||talk==='MACHINE'
 actor.setTalking(talking);actor.reach(null);actor.grip(null,null)
 const want=talking?Math.atan2(player[0]-actor.g.position.x,player[1]-actor.g.position.z):.5
 const delta=Math.atan2(Math.sin(want-actor.g.rotation.y),Math.cos(want-actor.g.rotation.y))
 actor.g.rotation.y+=delta*Math.min(1,Math.max(0,dt)*4);actor.g.position.y=0
}
