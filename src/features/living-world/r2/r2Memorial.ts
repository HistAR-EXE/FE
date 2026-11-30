import * as T from 'three'
import type {Kit} from '../../time-portal/tunnel3d/kit'
import type {ZoneEnv} from '../zoneEnvironments'
import {benDuocHeight} from '../benDuocLayout'
import {createBenDuocArchitecture} from './benDuocArchitecture'
import {createRigActor,R2_CHAR_FILES} from './r2Actors'
import {preload,roomEnvironment} from './r2Assets'
import {prepareMemorialPortrait} from './benDuocPortrait'
import {prepareMemorialStoneText} from './memorialStoneText'
import {mergeStaticDescendants} from '../worldBatching'

export async function prepareMemorial(){await Promise.all([preload({chars:R2_CHAR_FILES}),prepareMemorialPortrait(),prepareMemorialStoneText()])}

/** Contemporary Bến Dược, photo-informed and compressed for exploration, not a measured digital twin. */
export function buildMemorial(scene:T.Scene,kit:Kit,renderer?:T.WebGLRenderer):ZoneEnv & {hands:()=>T.Vector3|null} {
 if(renderer)scene.environment=roomEnvironment(renderer).texture
 scene.background=new T.Color('#b5d4df');scene.fog=new T.Fog('#c4dad9',32,88)
 const {floor,stele,bench,box,cyl,orb,mat,sign}=createBenDuocArchitecture(scene,kit)
 const sun=new T.DirectionalLight('#fff0d3',2);sun.position.set(-7,14,8);scene.add(sun)
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-20,right:20,top:22,bottom:-20,near:.5,far:65});sun.shadow.bias=-.0004;sun.shadow.normalBias=.025;sun.target.position.set(0,0,-5);scene.add(sun.target)
 scene.add(new T.HemisphereLight('#f0f3e5','#82715d',1.5))
 const warm=new T.PointLight('#ffe4b5',16,14,2);warm.position.set(0,4.1,-11);scene.add(warm)
 const stone=mat('#aaa38f'),bronze=kit.std('#8b6b39',{metalness:.55,roughness:.4}),green=mat('#4c743d'),ivory=mat('#f3e4ad')
 const flowers=box([1.2,.13,.75],[-2,1.22,-9],stone);box([.35,.7,.4],[-2,.85,-9],stone)
 const fruits=box([1.2,.13,.75],[2,1.22,-9],stone);box([.35,.7,.4],[2,.85,-9],stone)
 const bouquet=new T.Group();scene.add(bouquet);bouquet.position.set(-2,1.36,-9)
 const petal=kit.geo('bd-petal',()=>new T.SphereGeometry(1,8,6))
 for(let i=0;i<9;i++){
  const x=(i%3-1)*.16,z=(Math.floor(i/3)-1)*.14
  for(let j=0;j<7;j++){const a=j/7*Math.PI*2,m=new T.Mesh(petal,ivory);m.scale.set(.055,.025,.08);m.position.set(x+Math.sin(a)*.045,.03,z+Math.cos(a)*.045);m.rotation.y=a;bouquet.add(m)}
  const stem=new T.Mesh(kit.geo('bd-stem',()=>new T.CylinderGeometry(.008,.008,.28,5)),green);stem.position.set(x,-.01,z+.13);stem.rotation.x=Math.PI/2;bouquet.add(stem)
 }
 const fruitPlate=new T.Group();scene.add(fruitPlate);fruitPlate.position.set(2,1.35,-9)
 cyl(.4,.04,[0,0,0],bronze,fruitPlate)
 for(let i=0;i<7;i++){const a=i*2.4;orb([.11,.12,.11],[Math.sin(a)*.23,.13+(i===6?.16:0),Math.cos(a)*.22],mat(i%2?'#d39136':'#91a349'),fruitPlate)}
 mergeStaticDescendants(bouquet,kit,()=>true)
 mergeStaticDescendants(fruitPlate,kit,()=>true)
 const urn=cyl(.34,.45,[0,1,-9.8],bronze);cyl(.43,.08,[0,1.23,-9.8],bronze);box([.8,.3,.8],[0,.6,-9.8],stone)
 for(const x of [-.4,.4]){const handle=new T.Mesh(kit.geo('bd-urn-handle',()=>new T.TorusGeometry(.13,.035,6,14)),bronze);handle.position.set(x,1.15,-9.8);scene.add(handle)}
 const incense=new T.Group();incense.position.set(0,1.23,-9.8);incense.visible=false;scene.add(incense)
 for(let i=0;i<3;i++){cyl(.008,.5,[(i-1)*.065,.25,0],mat('#9d4b32'),incense);orb([.014,.018,.014],[(i-1)*.065,.5,0],mat('#eeab5d'),incense)}
 const smokeCanvas=document.createElement('canvas');smokeCanvas.width=64;smokeCanvas.height=64
 const ctx=smokeCanvas.getContext('2d')!,gradient=ctx.createRadialGradient(32,32,0,32,32,32)
 gradient.addColorStop(0,'rgba(230,224,211,.4)');gradient.addColorStop(1,'rgba(230,224,211,0)');ctx.fillStyle=gradient;ctx.fillRect(0,0,64,64)
 const smokeMap=kit.track(new T.CanvasTexture(smokeCanvas))
 const smoke=Array.from({length:8},()=>{const s=new T.Sprite(kit.track(new T.SpriteMaterial({map:smokeMap,transparent:true,depthWrite:false})));scene.add(s);return s})
 const book=box([.9,.07,.55],[5.8,1.17,-7.6],mat('#e6d7b4'));box([1.2,.12,.8],[5.8,1.08,-7.6],mat('#683e29'));for(const x of [5.4,6.2])box([.08,.6,.6],[x,.75,-7.6],mat('#683e29'))
 const cover=sign('SỔ TƯỞNG NIỆM',.8,.4,[5.8,1.215,-7.6],'#eadcbe','#59402a');cover.rotation.x=-Math.PI/2
 const anchor=(x:number,y:number,z:number)=>{const p=new T.Mesh(kit.geo('bd-anchor',()=>new T.BoxGeometry(.3,.3,.3)),kit.memo('bd-anchor-material',()=>new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false})));p.position.set(x,y,z);scene.add(p);return p}
 const tower=anchor(-10,5,-3),gate=anchor(0,3,9),hall=anchor(0,2.65,-12)
 const visitors=[[-5,0,-2,'female','#d6d9c7'],[7,0,-3,'male','#d4e0dd'],[-5.8,0,6,'male','#6b838b'],[5.7,.45,-11,'female','#b7aeb6']] as const
 const guests=visitors.map(([x,y,z,body,top])=>{const a=createRigActor(scene,kit,{body,height:body==='female'?1.6:1.73,skin:'#cb9b78',hair:body==='female'?'Hair_Buns':'Hair_SimpleParted',brows:true,hairColor:'#29251f',clothing:{top,bottom:'#333d45',style:'modern'},sample:true});a.g.position.set(x,y? .53:0,z);a.g.rotation.y=Math.PI;a.g.userData.motionSampleHz=15;return a})
 let previous:string|null=null,started=0,handTarget:T.Vector3|null=null
 return {floor,heightAt:benDuocHeight,targets:{MEMORIAL_HALL:hall,MEMORIAL_READ:stele,MEMORIAL_FLOWERS:flowers,MEMORIAL_FRUIT:fruits,MEMORIAL_INCENSE:urn,MEMORIAL_QUIET:bench,MEMORIAL_BOOK:book,MEMORIAL_TOWER:tower,MEMORIAL_GATE:gate},
  endpoints:new Map(),pipes:[],links:[],camera:{position:[10,8,16],target:[0,2.7,-4],min:2,max:32,polar:1.5},hands:()=>handTarget,
  update:(time,_delta,state)=>{
   if(!state.reduced&&!state.hidden){const angle=time*.13;guests[0].g.position.set(-6.5+Math.sin(angle)*.5,0,-1+Math.cos(angle)*1.2);guests[0].g.rotation.y=Math.atan2(Math.cos(angle)*.5,-Math.sin(angle)*1.2)}
   const phase=state.completed?.find(value=>value.startsWith('A01_'))??''
   if(phase!==previous){started=previous===null?time-3:time;previous=phase}
   const elapsed=state.reduced?3:time-started,placing=phase.endsWith('_OFFERED')&&elapsed<2,progress=T.MathUtils.smoothstep(elapsed,0,2)
   const flowerChoice=phase.startsWith('A01_FLOWERS_'),fruitChoice=phase.startsWith('A01_FRUIT_'),burning=phase==='A01_INCENSE_OFFERED'||phase==='A01_INCENSE_REFLECTING'
   bouquet.visible=flowerChoice&&phase!=='A01_FLOWERS_SELECTED';fruitPlate.visible=fruitChoice&&phase!=='A01_FRUIT_SELECTED'
   bouquet.position.set(-2,1.36+(placing&&flowerChoice?Math.sin(progress*Math.PI)*.12:0),-9+(placing&&flowerChoice?.3*(1-progress):0))
   fruitPlate.position.set(2,1.35+(placing&&fruitChoice?Math.sin(progress*Math.PI)*.12:0),-9+(placing&&fruitChoice?.3*(1-progress):0))
   incense.visible=burning
   smoke.forEach((sprite,i)=>{const k=(time*.14+i/8)%1;sprite.visible=burning&&!state.reduced&&!state.hidden;sprite.position.set(Math.sin(time+i)*.07*k,1.75+k*.9,-9.8);sprite.scale.setScalar(.07+k*.25);sprite.material.opacity=(1-k)*.3})
   handTarget=placing?(flowerChoice?bouquet.position.clone():fruitChoice?fruitPlate.position.clone():incense.position.clone().add(new T.Vector3(0,.3,0))):null
  }}
}
