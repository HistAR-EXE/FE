import * as T from 'three'
import type {Kit} from '../../time-portal/tunnel3d/kit'
import type {ZoneEnv} from '../zoneEnvironments'
import {benDuocHeight} from '../benDuocLayout'
import {createBenDuocArchitecture} from './benDuocArchitecture'
import {createRigActor,R2_CHAR_FILES} from './r2Actors'
import {preload,roomEnvironment} from './r2Assets'
import {prepareMemorialPortrait} from './benDuocPortrait'
import {prepareMemorialStoneText} from './memorialStoneText'
import {createMemorialOfferings,type MemorialPose} from './memorialOfferings3d'
import {offeringChoices} from '../memorialRitual'

export async function prepareMemorial(){await Promise.all([preload({chars:R2_CHAR_FILES}),prepareMemorialPortrait(),prepareMemorialStoneText()])}

/** Contemporary Bến Dược, photo-informed and compressed for exploration, not a measured digital twin. */
export function buildMemorial(scene:T.Scene,kit:Kit,renderer?:T.WebGLRenderer):ZoneEnv & {hands:()=>T.Vector3|null;ritualPose:()=>MemorialPose|null} {
 if(renderer)scene.environment=roomEnvironment(renderer).texture
 scene.background=new T.Color('#b5d4df');scene.fog=new T.Fog('#c4dad9',32,88)
 const {floor,stele,bench,box,cyl,mat,sign}=createBenDuocArchitecture(scene,kit)
 const sun=new T.DirectionalLight('#fff0d3',2);sun.position.set(-7,14,8);scene.add(sun)
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-20,right:20,top:22,bottom:-20,near:.5,far:65});sun.shadow.bias=-.0004;sun.shadow.normalBias=.025;sun.target.position.set(0,0,-5);scene.add(sun.target)
 scene.add(new T.HemisphereLight('#f0f3e5','#82715d',1.5))
 const warm=new T.PointLight('#ffe4b5',16,14,2);warm.position.set(0,4.1,-11);scene.add(warm)
 const stone=mat('#aaa38f'),bronze=kit.std('#8b6b39',{metalness:.55,roughness:.4})
 const flowers=box([1.2,.13,.75],[-2,1.22,-9],stone);box([.35,.7,.4],[-2,.85,-9],stone)
 const fruits=box([1.2,.13,.75],[2,1.22,-9],stone);box([.35,.7,.4],[2,.85,-9],stone)
 const urn=cyl(.34,.45,[0,1,-9.8],bronze);cyl(.43,.08,[0,1.23,-9.8],bronze);box([.8,.3,.8],[0,.6,-9.8],stone)
 for(const x of [-.4,.4]){const handle=new T.Mesh(kit.geo('bd-urn-handle',()=>new T.TorusGeometry(.13,.035,6,14)),bronze);handle.position.set(x,1.15,-9.8);scene.add(handle)}
 const gifts=createMemorialOfferings(scene,kit)
 const book=box([.9,.07,.55],[5.8,1.17,-7.6],mat('#e6d7b4'));box([1.2,.12,.8],[5.8,1.08,-7.6],mat('#683e29'));for(const x of [5.4,6.2])box([.08,.6,.6],[x,.75,-7.6],mat('#683e29'))
 const cover=sign('SỔ TƯỞNG NIỆM',.8,.4,[5.8,1.215,-7.6],'#eadcbe','#59402a');cover.rotation.x=-Math.PI/2
 const anchor=(x:number,y:number,z:number)=>{const p=new T.Mesh(kit.geo('bd-anchor',()=>new T.BoxGeometry(.3,.3,.3)),kit.memo('bd-anchor-material',()=>new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false})));p.position.set(x,y,z);scene.add(p);return p}
 const tower=anchor(-10,5,-3),gate=anchor(0,3,9),hall=anchor(0,2.65,-12)
 const visitors=[[-5,0,-2,'female','#d6d9c7'],[7,0,-3,'male','#d4e0dd'],[-5.8,0,6,'male','#6b838b'],[5.7,.45,-11,'female','#b7aeb6']] as const
 const guests=visitors.map(([x,y,z,body,top])=>{const a=createRigActor(scene,kit,{body,height:body==='female'?1.6:1.73,skin:'#cb9b78',hair:body==='female'?'Hair_Buns':'Hair_SimpleParted',brows:true,hairColor:'#29251f',clothing:{top,bottom:'#333d45',style:'modern'},sample:true});a.g.position.set(x,y? .53:0,z);a.g.rotation.y=Math.PI;a.g.userData.motionSampleHz=15;return a})

 return {floor,heightAt:benDuocHeight,targets:{MEMORIAL_HALL:hall,MEMORIAL_READ:stele,MEMORIAL_FLOWERS:flowers,MEMORIAL_FRUIT:fruits,MEMORIAL_INCENSE:urn,MEMORIAL_QUIET:bench,MEMORIAL_BOOK:book,MEMORIAL_TOWER:tower,MEMORIAL_GATE:gate},
  endpoints:new Map(),pipes:[],links:[],camera:{position:[10,8,16],target:[0,2.7,-4],min:2,max:32,polar:1.5},hands:()=>gifts.pose()?.center??null,ritualPose:gifts.pose,
  update:(time,delta,state)=>{
   if(!state.reduced&&!state.hidden){const angle=time*.13;guests[0].g.position.set(-6.5+Math.sin(angle)*.5,0,-1+Math.cos(angle)*1.2);guests[0].g.rotation.y=Math.atan2(Math.cos(angle)*.5,-Math.sin(angle)*1.2)}
   gifts.update(time,delta,{ritual:state.memorialRitual,offerings:offeringChoices.filter(choice=>state.completed?.includes('MEMORIAL_GIFT_'+choice)),player:state.player,reduced:state.reduced,hidden:state.hidden})
  }}
}
