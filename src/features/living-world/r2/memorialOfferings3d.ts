import * as T from 'three'
import type {Kit} from '../../time-portal/tunnel3d/kit'
import {ritualSample,stepRitualClock,type RitualClock,type MemorialRitual,type OfferingChoice,type RitualSample} from '../memorialRitual'
import {benDuocHeight} from '../benDuocLayout'
import {mergeStaticDescendants} from '../worldBatching'

export type MemorialPose={token:number;choice:OfferingChoice;frame:RitualSample;center:T.Vector3;left:T.Vector3;right:T.Vector3}

/** Authored lotus, ceramic vessel, fruit tray and incense; no repeated per-frame geometry allocation. */
export function createMemorialOfferings(scene:T.Scene,kit:Kit) {
 const mat=(c:string)=>kit.memo('memorial-gift-'+c,()=>new T.MeshStandardMaterial({color:c,roughness:.55}))
 const sphere=kit.geo('memorial-gift-sphere',()=>new T.SphereGeometry(1,14,10))
 const cylinder=kit.geo('memorial-gift-cylinder',()=>new T.CylinderGeometry(1,1,1,12))
 const ellipsoid=(parent:T.Object3D,at:number[],size:number[],color:string)=>{const m=new T.Mesh(sphere,mat(color));m.position.set(at[0],at[1],at[2]);m.scale.set(size[0],size[1],size[2]);parent.add(m);return m}
 const rod=(parent:T.Object3D,at:number[],r:number,h:number,color:string)=>{const m=new T.Mesh(cylinder,mat(color));m.position.set(at[0],at[1],at[2]);m.scale.set(r,h,r);parent.add(m);return m}
 const groups:Record<OfferingChoice,T.Group>={FLOWERS:new T.Group(),FRUIT:new T.Group(),INCENSE:new T.Group()}
 for(const choice of Object.keys(groups) as OfferingChoice[]){groups[choice].name='MEMORIAL_OFFERING_'+choice;scene.add(groups[choice])}
 const vase=groups.FLOWERS
 const profile=[[.12,0],[.19,.04],[.23,.18],[.2,.31],[.1,.43],[.11,.51],[.14,.53]].map(([r,y])=>new T.Vector2(r,y))
 const ceramic=new T.Mesh(kit.geo('memorial-lotus-vase',()=>new T.LatheGeometry(profile,32)),kit.std('#eef0e3',{roughness:.24,metalness:.07}));vase.add(ceramic)
 for(const y of [.06,.36,.51]){const rim=new T.Mesh(kit.geo('memorial-vase-rim-'+y,()=>new T.TorusGeometry(y===.36?.15:.13,.009,6,32)),mat('#41778b'));rim.rotation.x=Math.PI/2;rim.position.y=y;vase.add(rim)}
 const lotus=new T.Group();lotus.name='LOTUS_STEMS_IN_VASE';vase.add(lotus)
 for(let i=0;i<5;i++){
  const a=i*2.4,x=Math.cos(a)*.13,z=Math.sin(a)*.11,h=.83+(i%3)*.1
  rod(lotus,[x,h/2+.27,z],.009,h-.15,'#4d7543')
  const bloom=new T.Group();bloom.position.set(x,h+.2,z);lotus.add(bloom)
  for(let layer=0;layer<3;layer++)for(let j=0;j<8-layer;j++){
   const angle=j/(8-layer)*Math.PI*2+layer*.3,r=.1-layer*.03,tilt=1.05-layer*.36
   const p=ellipsoid(bloom,[Math.cos(angle)*r,layer*.025,Math.sin(angle)*r],[.048,.09-layer*.012,.029],layer===0?'#dc80a1':layer===1?'#efb1c5':'#f8d5dd')
   p.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(Math.cos(angle)*Math.sin(tilt),Math.cos(tilt),Math.sin(angle)*Math.sin(tilt)))
  }
  ellipsoid(bloom,[0,.08,0],[.035,.025,.035],'#d6ac46')
  const leaf=ellipsoid(lotus,[x+.11,.56+i*.025,z],[.14,.014,.1],'#3f784f');leaf.rotation.z=.18
 }
 mergeStaticDescendants(lotus,kit,()=>true)
 const tray=groups.FRUIT
 rod(tray,[0,.025,0],.37,.045,'#c49b4c');rod(tray,[0,0,0],.22,.04,'#9c7836')
 for(let i=0;i<5;i++){
  const banana=ellipsoid(tray,[-.18+i*.075,.12,-.11],[.047,.045,.2],'#e3c35e');banana.rotation.y=(i-2)*.16;banana.rotation.x=-.16
 }
 for(let i=0;i<4;i++){const a=i*2.4;ellipsoid(tray,[Math.cos(a)*.21,.14,Math.sin(a)*.18],[.105,.105,.10],i%2?'#e99b3d':'#b9c668');ellipsoid(tray,[Math.cos(a)*.21+.03,.24,Math.sin(a)*.18],[.04,.009,.022],'#41734b')}
 ellipsoid(tray,[.02,.29,.03],[.13,.14,.13],'#9db65c')
 mergeStaticDescendants(tray,kit,()=>true)
 const tips:T.Object3D[]=[]
 for(let i=0;i<3;i++){
  rod(groups.INCENSE,[(i-1)*.04,.28,0],.006,.56,'#a44b32');rod(groups.INCENSE,[(i-1)*.04,.055,0],.006,.11,'#d5b375')
  const tip=ellipsoid(groups.INCENSE,[(i-1)*.04,.565,0],[.009,.014,.009],'#e7a367');tip.material=kit.memo('memorial-ember',()=>new T.MeshStandardMaterial({color:'#ffb168',emissive:'#d85e1a',emissiveIntensity:1.1}));tips.push(tip)
 }
 // Static gifts stay on the altar even when the visitor performs the same rite again.
 const placed=Object.fromEntries((Object.keys(groups) as OfferingChoice[]).map(choice=>{const gift=groups[choice].clone(true);gift.name='MEMORIAL_PLACED_'+choice;scene.add(gift);return [choice,gift]})) as Record<OfferingChoice,T.Group>
 // A visible preparation tray and a small flame beside the censer.
 const supply=new T.Group();supply.name='MEMORIAL_INCENSE_SUPPLY';supply.position.set(.38,1.3,-9.45);scene.add(supply)
 rod(supply,[0,0,0],.13,.025,'#ab8a4d')
 rod(supply,[0,-.36,0],.025,.72,'#8d713c');rod(supply,[0,-.74,0],.12,.035,'#8d713c')
 for(let i=0;i<9;i++){const stick=rod(supply,[(i%3-1)*.022,.025+(Math.floor(i/3))*.01,0],.005,.33,'#a44b32');stick.rotation.x=Math.PI/2}
 const lamp=new T.Group();lamp.name='MEMORIAL_LIGHTING_LAMP';lamp.position.set(-.24,1.32,-9.47);scene.add(lamp);rod(lamp,[0,.04,0],.065,.08,'#b59042');rod(lamp,[0,.10,0],.007,.04,'#38332b')
 const flame=ellipsoid(lamp,[0,.16,0],[.022,.055,.022],'#f7c66c');flame.material=kit.memo('memorial-flame',()=>new T.MeshStandardMaterial({color:'#ffd990',emissive:'#ffb55e',emissiveIntensity:1}))
 const ash=new T.Mesh(kit.geo('memorial-censer-ash',()=>new T.CylinderGeometry(.36,.36,.025,24)),mat('#a59b86'));ash.position.set(0,1.28,-9.8);scene.add(ash)
 const canvas=document.createElement('canvas');canvas.width=64;canvas.height=64
 const ctx=canvas.getContext('2d')!,gradient=ctx.createRadialGradient(32,32,0,32,32,32);gradient.addColorStop(0,'rgba(223,219,209,.45)');gradient.addColorStop(1,'rgba(223,219,209,0)');ctx.fillStyle=gradient;ctx.fillRect(0,0,64,64)
 const map=kit.track(new T.CanvasTexture(canvas))
 const smoke=Array.from({length:8},()=>{const sprite=new T.Sprite(kit.track(new T.SpriteMaterial({map,transparent:true,depthWrite:false})));sprite.name='MEMORIAL_INCENSE_SMOKE';scene.add(sprite);return sprite})
 let token:number|null=null,clock:RitualClock|undefined,pose:MemorialPose|null=null
 const final:Record<OfferingChoice,T.Vector3>={FLOWERS:new T.Vector3(-2,1.30,-9),FRUIT:new T.Vector3(2,1.30,-9),INCENSE:new T.Vector3(0,1.28,-9.8)}
 return {pose:()=>pose,update(time:number,input:{ritual?:MemorialRitual;offerings:OfferingChoice[];player?:[number,number]|null;reduced:boolean;hidden?:boolean}){
  const ritual=input.ritual
  if(ritual?.token!==token){token=ritual?.token??null;clock=undefined}
  clock=stepRitualClock(clock,time,!!ritual?.paused||!!input.hidden,ritual?.clockRevision??0)
  const elapsed=clock.elapsed
  const frame=ritual?ritualSample(ritual.choice,elapsed,input.reduced):null
  pose=null
  for(const choice of Object.keys(groups) as OfferingChoice[]){placed[choice].position.copy(final[choice]);placed[choice].visible=input.offerings.includes(choice);groups[choice].position.copy(final[choice]);groups[choice].rotation.set(0,0,0);groups[choice].visible=false}
  lotus.position.y=0
  if(ritual&&frame&&input.player){
   const [x,z]=input.player,floor=benDuocHeight(x,z),held=new T.Vector3(x,floor+(ritual.choice==='INCENSE'?1.05:.88),z-.32)
   const source=ritual.choice==='INCENSE'?new T.Vector3(.38,1.32,-9.45):final[ritual.choice].clone().add(new T.Vector3(-.18,0,.26))
   const center=source.clone().lerp(held,frame.take)
   if(frame.stage==='LIGHT'){
    const t=elapsed/(input.reduced?.4:1),smooth=(n:number)=>T.MathUtils.smoothstep(n,0,1),w=smooth((t-2)/.6)*(1-smooth((t-3.1)/.4))
    // Horizontal incense tips meet the actual lamp flame before the ember appears.
    center.lerp(new T.Vector3(.325,1.48,-9.47),w)
    groups.INCENSE.rotation.z=Math.PI/2*w
   }
   if(frame.stage==='BOW')center.y-=frame.bow*.18
   center.lerp(final[ritual.choice],frame.place)
   groups[ritual.choice].visible=true;groups[ritual.choice].position.copy(center)
   if(ritual.choice==='FLOWERS'&&frame.stage==='ARRANGE')lotus.position.y=.2*(1-(elapsed/(input.reduced?.4:1)-2)/1.5)
   const spread=ritual.choice==='INCENSE'?.035:.18,handY=ritual.choice==='INCENSE'?.14:.15
   pose={token:ritual.token,choice:ritual.choice,frame,center,left:center.clone().add(new T.Vector3(spread,handY,0)),right:center.clone().add(new T.Vector3(-spread,handY,0))}
   if(ritual.choice==='FLOWERS'&&frame.stage==='ARRANGE')pose.right=center.clone().add(new T.Vector3(0,.62+lotus.position.y,0))
  }
  const burning=input.offerings.includes('INCENSE')||(ritual?.choice==='INCENSE'&&!!frame?.lit)
  tips.forEach(t=>{t.visible=burning})
  const incense=input.offerings.includes('INCENSE')?placed.INCENSE:groups.INCENSE
  smoke.forEach((sprite,i)=>{const k=(time*.12+i/8)%1;sprite.visible=burning&&incense.visible&&!input.reduced&&!input.hidden;sprite.position.copy(incense.position).add(new T.Vector3(Math.sin(time+i)*.065*k,.58+k*.8,0));sprite.scale.setScalar(.05+k*.2);sprite.material.opacity=(1-k)*.24})
  scene.userData.memorialRitual=pose?{token:pose.token,choice:pose.choice,stage:pose.frame.stage,bow:pose.frame.bow,lit:pose.frame.lit}:null
  scene.userData.memorialOfferings=(Object.keys(groups) as OfferingChoice[]).filter(choice=>input.offerings.includes(choice))
 }}
}
