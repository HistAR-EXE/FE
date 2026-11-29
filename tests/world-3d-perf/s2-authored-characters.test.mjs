import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {createRequire} from 'node:module'
import * as T from '../../node_modules/three/build/three.module.js'
import {GLTFLoader} from '../../node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import {MeshoptDecoder} from '../../node_modules/three/examples/jsm/libs/meshopt_decoder.module.js'
import {buildAuthoredCharacter} from '../../src/features/living-world/r2/authoredCharacter.ts'
import {createKhanRanTexture,createCamoParachuteTexture} from '../../src/features/living-world/r2/costumeTextures.ts'
import {elbowPoint} from '../../src/features/living-world/r2/armPose.ts'
import {plantFoot} from '../../src/features/living-world/r2/plantedFoot.ts'
import {finishPoseTransition} from '../../src/features/living-world/r2/rigMotion.ts'
import {playerRigOptions} from '../../src/features/living-world/playerCharacter.ts'

const require=createRequire(new URL('../../package.json',import.meta.url)),ts=require('typescript')
const villageUrl=new URL('../../src/features/living-world/r2/r2Village.ts',import.meta.url)
const villageSource=fs.readFileSync(villageUrl,'utf8')
const parsed=ts.createSourceFile(villageUrl.pathname,villageSource,ts.ScriptTarget.Latest,true)
const village=parsed.statements.find(s=>ts.isFunctionDeclaration(s)&&s.name?.text==='buildVillage')
const peopleStart=village.body.statements.find(s=>ts.isVariableStatement(s)&&s.declarationList.declarations.some(d=>d.name.getText(parsed)==='extras'))
assert.ok(peopleStart,'the headless check must run the real village people construction')
// Run the actual people section without building terrain, canvas textures or a GPU environment.
const peopleCode=villageSource.slice(peopleStart.getStart(parsed),village.body.end-1)
const buildPeople=new Function('T','createRigActor','root','kit','floor','s2Only','playerRigOptions',ts.transpile(peopleCode,{target:ts.ScriptTarget.ES2022}))
const roles=['avatar','partner','helper','winnower','crafter','cobbler']
const kit={track:v=>v,geo:(_key,create)=>create(),memo:(_key,create)=>create()}

function capturePeople(s2Only){
 const requests=[]
 const {r2,extras}=buildPeople(T,(_parent,_kit,o)=>{requests.push(o);return {g:new T.Group()}},new T.Group(),kit,new T.Mesh(),s2Only,playerRigOptions)
 for(const role of roles)r2.person('#ffffff',true,role,new T.Group())
 return {requests,extras}
}

test('all S2 people select authored bodies, including the cook and A04 participants',()=>{
 const {requests,extras}=capturePeople(true)
 assert.equal(extras.length,2,'cook and sentry remain in the village')
 assert.equal(requests.length,8)
 assert.deepEqual(requests.map(o=>o.sample),Array(8).fill(true))
 assert.equal(requests[0].idle,'Fixing_Kneeling','cook retains her work pose')
 assert.equal(requests[5].idle,'Sitting_Idle_Loop','winnower retains her seated pose')
})

test('non-S2 adapters use the authored FPT visitor and retain NPC role selection',()=>{
 const {requests,extras}=capturePeople(false)
 assert.equal(extras.length,0)
 assert.deepEqual(requests.map(o=>o.sample),[true,false,false,false,true,true])
})

const buffer=fs.readFileSync(new URL('../../src/features/living-world/r2/assets/chars/UAL1_Runtime.glb',import.meta.url))
const animationRig=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(buffer.buffer.slice(buffer.byteOffset,buffer.byteOffset+buffer.byteLength),'')
const actorSource=fs.readFileSync(new URL('../../src/features/living-world/r2/r2Actors.ts',import.meta.url),'utf8').replace(/^import .*$/gm,'')
const actorExports={}
// Inject only preloaded assets; execute the production adapter and its real IK/motion helpers.
new Function('exports','T','SkeletonUtils','gltfReady','buildAuthoredCharacter','createKhanRanTexture','createCamoParachuteTexture','elbowPoint','plantFoot','finishPoseTransition',ts.transpile(actorSource,{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}))(
 actorExports,T,{},path=>{assert.equal(path,'chars/UAL1_Runtime.glb');return animationRig},buildAuthoredCharacter,createKhanRanTexture,createCamoParachuteTexture,elbowPoint,plantFoot,finishPoseTransition,
)

test('S2 authored roles retain their palette, costume pieces, review labels and rig contract',()=>{
 const parent=new T.Group(),{r2,extras}=buildPeople(T,actorExports.createRigActor,parent,kit,new T.Mesh(),true,playerRigOptions)
 const people=roles.map(role=>({role,actor:r2.person('#ffffff',true,role,parent)}))
 const palettes={avatar:['f36f21','253342'],partner:['1e1d1b','181716'],helper:['36281f','1b1a18'],winnower:['1f1e1c','191817'],crafter:['36281f','1b1a18'],cobbler:['475931','3a4828']}
 try{
  for(const {role,actor} of people){
   assert.equal(actor.g.userData.characterArt,'AUTHORED_SAMPLE_REVIEW_PENDING',role)
   const model=actor.g.getObjectByName('TimeLens_Worker_01')
   assert.ok(model,role+' has original authored geometry')
   assert.equal(model.userData.artStatus,'REVIEW_CANDIDATE')
   assert.match(model.userData.provenance,/Original geometry; Quaternius CC0 UAL skeleton\/animation only/)
   for(const [part,hex] of [['shirt',palettes[role][0]],['trousers',palettes[role][1]]]){
    const mesh=model.getObjectByName('authored-'+part),colors=mesh.geometry.attributes.color,base=new T.Color('#'+hex)
    assert.equal(mesh.material.vertexColors,true)
    for(let i=0;i<colors.count;i+=17)for(const [channel,value] of [[0,base.r],[1,base.g],[2,base.b]])assert.ok(Math.abs(colors.getComponent(i,channel)/value-1)<.035,role+' '+part+' palette with woven shading')
   }
   if(role!=='avatar')assert.ok(model.getObjectByName('authored-scarf'),role+' khan ran')
   if(['helper','crafter','cobbler'].includes(role))assert.ok(model.getObjectByName('authored-hat'),role+' hat')
   if(role==='cobbler')for(const part of ['cape','gear'])assert.ok(model.getObjectByName('authored-'+part),'cobbler '+part)
   assert.equal(actor.legs.length,2)
   for(const method of ['reach','grip','tick','setCrouch','setTalking','setIdle'])assert.equal(typeof actor[method],'function',role+' '+method)
  }
  for(const actor of extras)assert.equal(actor.g.userData.characterArt,'AUTHORED_SAMPLE_REVIEW_PENDING')
 }finally{actorExports.clearRigActors()}
})

test('new S2 authored participants preserve live reach, grip and reduced-motion contact',()=>{
 const parent=new T.Group(),{r2}=buildPeople(T,actorExports.createRigActor,parent,kit,new T.Mesh(),true,playerRigOptions)
 try{
  for(const role of ['avatar','partner','helper','winnower']){
   const actor=r2.person('#ffffff',true,role,parent)
   for(let i=0;i<36;i++)actor.tick(1/60,false)
   const model=actor.g.getObjectByName('TimeLens_Worker_01')
   const goals=['l','r'].map(side=>{
    const shoulder=model.getObjectByName('upperarm_'+side).getWorldPosition(new T.Vector3()),elbow=model.getObjectByName('lowerarm_'+side).getWorldPosition(new T.Vector3()),wrist=model.getObjectByName('hand_'+side).getWorldPosition(new T.Vector3())
    return shoulder.addScaledVector(new T.Vector3(0,-.6,.8),(shoulder.distanceTo(elbow)+elbow.distanceTo(wrist))*.7)
   })
   actor.grip(...goals)
   for(let i=0;i<90;i++)actor.tick(1/60,false)
   assert.equal(actor.g.userData.contactFrame.length,2,role+' grip has both hands')
   for(const hand of actor.g.userData.contactFrame){assert.equal(hand.unreachable,false,role);assert.ok(hand.error<.065,role+' grip error '+hand.error)}
   actor.grip(null,null);actor.reach(goals[0].clone().lerp(goals[1],.5))
   for(let i=0;i<90;i++)actor.tick(1/60,true)
   assert.equal(actor.g.userData.activeContact,true,role+' reach remains active in reduced motion')
   for(const hand of actor.g.userData.contactFrame)assert.ok(Number.isFinite(hand.error),role+' finite reduced-motion IK')
   assert.deepEqual(actor.contact.position.toArray(),[actor.g.position.x,actor.g.position.y+.006,actor.g.position.z])
   actor.reach(null);for(let i=0;i<90;i++)actor.tick(1/60,true)
   assert.equal(actor.g.userData.activeContact,false,role+' contact releases')
  }
 }finally{actorExports.clearRigActors()}
})
