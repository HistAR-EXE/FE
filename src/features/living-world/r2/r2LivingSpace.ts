import {meetingPrints} from './meetingPrints'
import {diaryPages,diaryDate} from '../restDiary'
import {kitchenLidApproach} from '../livingSpaces'
import * as T from 'three'
import type {Kit} from '../../time-portal/tunnel3d/kit'
import type {ZoneEnv} from '../zoneEnvironments'
import {passageFloor,insidePassage,passages} from '../undergroundContinuity'
import {livingSpaces,type LivingZone} from '../livingSpaces'
import {pbr,place,roomEnvironment,canvasTexture} from './r2Assets'
import {createRigActor,type Clothing,type RigActor} from './r2Actors'
import {createVietnameseOilLamp,type VietnameseOilLamp} from './vietnameseOilLamp'
import {createCamoParachuteTexture} from './costumeTextures'
import {createRubberSandal} from './cuChiCrafts'
import {createWorkbench} from '../m2Workbench'

// FINAL ¶420–436 / 494–510 / 550–584 · G3/G4/G5 world recovery. RECONSTRUCTED + THEMATIC staging; no surveyed location,
// room-per-layer claim or verified dimensions. Props: Poly Haven CC0 runtime set + original educational geometry.
// People and gestures are FICTIONAL_EDUCATIONAL.

type V2=[number,number]
type Step={d:number;to?:V2;face?:V2;idle?:string;crouch?:boolean;talk?:boolean;reach?:(k:number,t:number)=>T.Vector3|null;carry?:T.Object3D;enter?:()=>void;exit?:()=>void}
const V=(x:number,y:number,z:number)=>new T.Vector3(x,y,z)

/** Looping daily routine for a rigged NPC: walk between spots, kneel/crouch, reach, carry. Freezes while the player talks to it. */
function routine(actor:RigActor,steps:Step[],start=0){
 let i=0,begin=start,from=actor.g.position.clone(),entered=false,lastTime:number|null=null
 const hand=actor.g.getObjectByName('hand_r'),hv=new T.Vector3()
 let lastReach:T.Vector3|null=null
 return {
  get step(){return steps[i]},
  jump(index:number,t:number){steps[i]?.exit?.();i=index;begin=t;from=actor.g.position.clone();entered=false},
  tick(t:number,hold:boolean|'ALERT'=false,face?:V2){
   actor.g.userData.afterPose=null
   actor.g.userData.ambientReaction=hold==='ALERT'?'LISTENING':'ROUTINE'
   const elapsed=lastTime===null?0:Math.max(0,t-lastTime);lastTime=t
   const s=steps[i];if(!entered){entered=true;s.enter?.();from=actor.g.position.clone()}
   if(hold){begin+=elapsed;if(face&&hold!=='ALERT'){const dx=face[0]-actor.g.position.x,dz=face[1]-actor.g.position.z;actor.g.rotation.y=Math.atan2(dx,dz)}actor.setTalking(hold!=='ALERT');actor.setCrouch(false);actor.setIdle('Idle_Loop');actor.reach(null);return}
   actor.setTalking(!!s.talk)
   const k=Math.min(1,(t-begin)/s.d)
   if(s.to){const p=from.clone().lerp(V(s.to[0],0,s.to[1]),k);actor.g.position.set(p.x,0,p.z);const dx=s.to[0]-from.x,dz=s.to[1]-from.z;if(Math.hypot(dx,dz)>.01)actor.g.rotation.y=Math.atan2(dx,dz)}
   else if(s.face){const dx=s.face[0]-actor.g.position.x,dz=s.face[1]-actor.g.position.z;actor.g.rotation.y=Math.atan2(dx,dz)}
   actor.setIdle(s.idle??'Idle_Loop');actor.setCrouch(!!s.crouch&&!s.to)
   lastReach=s.reach?.(k,t)??null;actor.reach(lastReach)
   if(s.carry){const carry=s.carry;actor.g.userData.afterPose=()=>{if(hand){hand.getWorldPosition(hv);carry.position.copy(hv).add(V(0,-.04,0))}else carry.position.copy(actor.g.position).add(V(0,.85,0))}}
   if(k>=1){s.exit?.();i=(i+1)%steps.length;begin=t;from=actor.g.position.clone();entered=false}
  }}
}

export function buildLivingSpace(scene:T.Scene,kit:Kit,zone:LivingZone,renderer:T.WebGLRenderer):ZoneEnv&{inside:(x:number,y:number,z:number)=>boolean;hands:()=>T.Vector3|null}{
 const kitchen=zone==='L1-C',meeting=zone==='L2-B',rest=zone==='L2-C',care=zone==='L3-B'
 let playerHeading=0
 let atmosphereAlert=false
 const environment=roomEnvironment(renderer);kit.track(environment);scene.environment=environment.texture;scene.environmentIntensity=.14
 scene.background=new T.Color('#0d0a07');scene.fog=new T.Fog('#140f0b',6,16)
 scene.add(new T.HemisphereLight('#c9b090','#2c2018',kitchen?.42:.5))
 const root=new T.Group();root.name=zone+'-THEMATIC-RECONSTRUCTION';scene.add(root)
 let seed=({'L1-C':11,'L2-B':19,'L2-C':23,'L3-B':37,'L3-C':41} as Record<LivingZone,number>)[zone]
 const R=()=>(seed=(seed*16807)%2147483647)/2147483647
 const tone=kitchen?'#9c7452':meeting?'#917558':rest?'#867668':care?'#8a7360':'#76685a'
 const wood=pbr(kit,'rough_wood',{repeat:[1.5,1],color:'#8f6e49',normalScale:.4}),plank=pbr(kit,'rough_wood',{repeat:[2,.5],color:'#7d5f40',normalScale:.3})
 const earth=pbr(kit,'clay_plaster',{repeat:[3,1.5],color:tone,normalScale:.25});earth.roughnessMap=null;earth.roughness=1
 const soil=pbr(kit,'excavated_soil_wall',{repeat:[2.4,1.2],color:tone,normalScale:.55});soil.roughnessMap=null;soil.roughness=1
 const bamboo=pbr(kit,'bamboo_wall_02',{repeat:[1,2],color:'#b39a68'})
 const mat=(color:string,o:Partial<T.MeshStandardMaterialParameters>={})=>kit.track(new T.MeshStandardMaterial({color,roughness:1,...o}))
 const cloth=mat(care?'#d6cbb3':'#9a8b66'),dark=mat('#3f362b'),rice=mat('#e9e1cc'),waterMat=mat('#3d4f4c',{roughness:.15,metalness:.05})
 const box=(size:[number,number,number],at:[number,number,number],m:T.Material=wood,parent:T.Object3D=root)=>{const o=new T.Mesh(kit.track(new T.BoxGeometry(...size)),m);o.position.set(...at);o.castShadow=o.receiveShadow=true;parent.add(o);return o}
 const cyl=(r:number,h:number,at:[number,number,number],m:T.Material=wood,r2=r,parent:T.Object3D=root)=>{const o=new T.Mesh(kit.track(new T.CylinderGeometry(r,r2,h,18)),m);o.position.set(...at);o.castShadow=o.receiveShadow=true;parent.add(o);return o}
 const lump=(r:number,at:[number,number,number],m:T.Material,sy=.6)=>{const g=kit.track(new T.IcosahedronGeometry(r,2)),p=g.attributes.position;for(let i=0;i<p.count;i++){const k=1+(Math.sin(p.getX(i)*13+seed)+Math.cos(p.getZ(i)*11))*.05;p.setXYZ(i,p.getX(i)*k,Math.max(-r*.15,p.getY(i))*sy*k,p.getZ(i)*k)}g.computeVertexNormals();const o=new T.Mesh(g,m);o.position.set(...at);o.castShadow=o.receiveShadow=true;root.add(o);return o}

 // ---- carved chamber: hand-dug earth skin over the collision box (no flat box walls in view) ----
 const vaultY=(x:number,z:number)=>{
  const arch=Math.cos(Math.min(1,Math.abs(x)/3.1)*Math.PI/2)
  if(!rest)return 1.8+.45*arch
  const rear=T.MathUtils.smoothstep(-z,1.1,3)
  return 1.47+.48*arch-.20*rear-.15*T.MathUtils.smoothstep(-z,2.48,3.04)+.04*Math.sin(2.4*x+1.3*z)
 }
 const carved=(w:number,h:number,amp:number,s0:number)=>{const g=new T.PlaneGeometry(w,h,Math.ceil(w*9),Math.ceil(h*9)),p=g.attributes.position
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),edge=Math.min(1,(w/2-Math.abs(x))*3,(h/2-Math.abs(y))*3);p.setZ(i,(Math.sin(x*2.1+s0)*Math.cos(y*1.7+s0*1.3)*.55+Math.sin(x*5.3+y*4.1+s0)*.3+Math.sin(x*13+y*11)*.1)*amp*Math.max(.25,edge))}
  g.computeVertexNormals();return kit.track(g)}
 const panel=(w:number,h:number,at:[number,number,number],ry:number,s0:number)=>{const m=new T.Mesh(carved(w,h,.07,s0),soil);m.position.set(...at);m.rotation.y=ry;m.receiveShadow=true;root.add(m);return m}
 panel(6.25,2.45,[0,1.2,-3.0],0,1);panel(4.7,2.2,[-3.0,1.1,-.78],Math.PI/2,2);panel(4.7,2.2,[3.0,1.1,-.78],-Math.PI/2,3)
 panel(2.5,2.45,[-1.85,1.2,1.42],Math.PI,4);panel(2.5,2.45,[1.85,1.2,1.42],Math.PI,5);panel(1.3,1.15,[0,1.85,1.42],Math.PI,6)
 {const g=new T.PlaneGeometry(6.25,4.75,50,38).rotateX(Math.PI/2).translate(0,0,-.78),p=g.attributes.position
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,vaultY(x,z)+(Math.sin(x*2.7+z*1.9)*.5+Math.sin(x*7+z*5.5)*.3)*.06)}
  g.computeVertexNormals();const v=new T.Mesh(kit.track(g),soil);v.receiveShadow=true;root.add(v)}
 // collision/occlusion shell (hidden behind the skin) + low entry passage and T-shaped vestibule shared by all rooms
 box([.2,2.4,4.9],[-3.15,1.2,-.8],earth);box([.2,2.4,4.9],[3.15,1.2,-.8],earth);box([6.5,2.4,.2],[0,1.2,-3.15],earth);box([6.5,.2,4.9],[0,2.55,-.8],earth)
 for(const x of [-1.85,1.85])box([2.55,2.4,.2],[x,1.2,1.56],earth)
 for(const x of [-.57,.57])box([.14,1.25,1.1],[x,.62,2.05],earth)
 box([1.28,.15,1.2],[0,1.32,2.05],earth);box([2.5,.15,.95],[0,1.32,3]);box([2.5,1.25,.15],[0,.62,3.55],earth)
 const doors=Object.values(passages).filter(p=>p.from===zone)
 for(const side of [-1,1])if(!doors.some(p=>Math.sign(p.at[0])===side))box([.15,1.25,.95],[side*1.3,.62,3],earth)
 const floor=new T.Mesh(kit.track((()=>{const g=new T.PlaneGeometry(8,8,80,80).rotateX(-Math.PI/2).translate(0,0,.5),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,passageFloor(zone,p.getX(i),p.getZ(i))+(Math.abs(p.getX(i))<2.9&&p.getZ(i)<1.3?Math.sin(p.getX(i)*3.1)*Math.cos(p.getZ(i)*2.7)*.012:0));g.computeVertexNormals();return g})()),pbr(kit,'dirt_floor',{repeat:[3,3],color:'#8d765f',normalScale:.35}));floor.receiveShadow=true;root.add(floor)
 // a few roots and fallen soil crumbs at the wall foot give scale and use
 for(let i=0;i<14;i++){const a=R()*Math.PI*2,x=Math.cos(a)*2.85,z=-.8+Math.sin(a)*2.2;if(z>1.2)continue;const size=.05+R()*.07;if(!kitchen&&!rest&&!care&&zone!=='L3-C')lump(size,[T.MathUtils.clamp(x,-2.9,2.9),.01,T.MathUtils.clamp(z,-2.9,1.2)],earth,.5)}
 // Đèn dầu truyền thống Việt Nam đặt trong hốc tường đất và trên mặt bàn sinh hoạt: chiếu sáng ấm, không phải mục tiêu tương tác
 const oilLamps:VietnameseOilLamp[]=[]
 const lamp=(x:number,y:number,z:number,i:number)=>{
  const backX=Math.abs(x)>2?x+Math.sign(x)*.14:x,backZ=z<-2.5?z-.14:z
  const backSize:[number,number,number]=Math.abs(x)>2?[.05,.38,.36]:[.36,.38,.05]
  if(care){
   box([.45,.032,.24],[x+.095,y-.016,z],plank)
   box([.31,.042,.05],[x+.17,y-.092,z],wood).rotation.z=-.45
  }else{
   box(backSize,[backX,y+.16,backZ],dark)
   box([.24,.025,.24],[x,y-.012,z],plank)
  }
  const inst=createVietnameseOilLamp(root,kit,[x,y,z],{scale:.92,intensity:i,distance:6.5,decay:1.8,color:'#ffcf94',lightOffset:[Math.abs(x)>2?-Math.sign(x)*.2:0,.24,z<-2.5?.22:0],phase:oilLamps.length*2.1})
  oilLamps.push(inst)
  return inst
 }
 const tableLamp=(x:number,y:number,z:number,i=.75,scale=.8)=>{
  const inst=createVietnameseOilLamp(root,kit,[x,y,z],{scale,intensity:i,distance:3.6,decay:1.8,color:'#ffca84',phase:oilLamps.length*1.6+.7})
  oilLamps.push(inst)
  return inst
 }

 const targets:Record<string,T.Object3D>={}
 const [first,second]=livingSpaces[zone].targets
 const makeTarget=(id:string,y:number,size:[number,number,number]=[.7,.65,.65])=>{const t=livingSpaces[zone].targets.find(t=>t.id===id)!,g=new T.Group();g.position.set(t.at[0],0,t.at[1]);root.add(g);g.userData.interactionAnchor=new T.Vector3(0,y,0);targets[id]=g;const proxy=new T.Mesh(kit.track(new T.BoxGeometry(...size)),kit.track(new T.MeshBasicMaterial({visible:false})));proxy.position.y=y;g.add(proxy);return g}
 makeTarget(first.id,.6);makeTarget(second.id,.45)
 const person=(o:{body:'male'|'female';top:string;bottom?:string;hair?:'Hair_Buns'|'Hair_SimpleParted';skin?:string;height?:number;idle?:string;style?:Clothing['style'];hat?:Clothing['hat'];scarf?:boolean;headScarf?:boolean;camoCape?:boolean;belt?:Clothing['belt'];canteen?:boolean;sample?:boolean})=>createRigActor(root,kit,{body:o.body,height:o.height??(o.body==='female'?1.54:1.62),skin:o.skin??'#bc926f',hair:o.hair??(o.body==='female'?'Hair_Buns':'Hair_SimpleParted'),hairColor:'#1f1a15',clothing:{top:o.top,bottom:o.bottom??'#201f1d',style:o.style??'baba',hat:o.hat,scarf:o.scarf,headScarf:o.headScarf,camoCape:o.camoCape,belt:o.belt,canteen:o.canteen},idle:o.idle,sample:o.sample??(kitchen||meeting)})
 const lying=(a:RigActor,x:number,y:number,z:number,headDir:number)=>{a.g.rotation.order='YXZ';a.g.rotation.set(-Math.PI/2,headDir,0);a.g.position.set(x,y,z);a.contact.visible=false}
 // player choreography bookkeeping: a completion seen live is animated; one restored from a save is shown settled
 const begun:Record<string,number>={};let firstUpdate=true,handsTarget:T.Vector3|null=null
 const since=(id:string,t:number,done:string[])=>{if(!done.includes(id))return null;if(!(id in begun))begun[id]=firstUpdate?-1e9:t;return t-begun[id]}
 const ease=(k:number)=>k<=0?0:k>=1?1:k*k*(3-2*k),seg=(a:number,s:number,e:number)=>ease((a-s)/(e-s))
 // soft billboards (no hard-edged spheres) for steam and the interpretive smoke model
 const softTex=kit.track(canvasTexture(64,64,(x,w,h)=>{const g=x.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);g.addColorStop(0,'rgba(235,230,220,.9)');g.addColorStop(.5,'rgba(220,214,204,.35)');g.addColorStop(1,'rgba(210,205,195,0)');x.fillStyle=g;x.fillRect(0,0,w,h)}))
 // Fabric folds use the existing cloth material; small drapes distinguish used surfaces from rigid boxes.
 const drape=(w:number,d:number,at:[number,number,number],m:T.Material=cloth)=>{const g=new T.PlaneGeometry(w,d,20,14).rotateX(-Math.PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,.012+Math.sin(x*34+z*9)*.009+Math.cos(z*21)*.006)}g.computeVertexNormals();const o=new T.Mesh(kit.track(g),m);o.position.set(...at);o.receiveShadow=true;root.add(o);return o}
 const steam:T.Sprite[]=[]
 const puff=(n:number)=>{for(let i=0;i<n;i++){const m=new T.Sprite(kit.track(new T.SpriteMaterial({map:softTex,transparent:true,opacity:.16,depthWrite:false})));m.visible=false;root.add(m);steam.push(m)}return steam.slice(-n)}
 const rise=(ps:T.Sprite[],src:T.Vector3,t:number,on:boolean,h=.8,spread=.12)=>ps.forEach((m,i)=>{const k=(t*.35+i/ps.length)%1;m.visible=on;m.position.set(src.x+Math.sin(i*2.3+t)*spread*k,src.y+k*h,src.z+Math.cos(i*1.7+t)*spread*k);m.scale.setScalar(.12+k*.35);m.material.opacity=(1-k)*.35})
 let update:(t:number,dt:number,done:string[],active:string|null,player:V2|null,reduced:boolean,kitchenLidOpen?:boolean)=>void=()=>{}

 if(rest||care){
  // Damp rises unevenly from the floor and streaks individual patches of clay.
  const dampEarth=(material:T.MeshStandardMaterial,isFloor:boolean)=>{
   material.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 vClay;\n'+shader.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n vClay=(modelMatrix*vec4(transformed,1.)).xyz;')
    shader.fragmentShader='varying vec3 vClay;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     float run=vClay.x+vClay.z;
     float seam=sin(run*4.7)+0.54*sin(run*12.1+0.7*sin(vClay.y*4.))+0.26*sin(run*30.5);
     float tide=.23+.08*sin(run*2.)+.43*smoothstep(.45,1.48,seam);
     float wet=${isFloor?'smoothstep(1.95,2.9,max(abs(vClay.x),-vClay.z)+.18*seam)':'1.-smoothstep(tide-.09,tide+.07,vClay.y)'};
     diffuseColor.rgb*=mix(vec3(1.),vec3(.51,.56,.55),wet);`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=mix(roughnessFactor,.62,wet);')
   }
   material.customProgramCacheKey=()=>isFloor?'rest-damp-floor':'rest-damp-wall'
  }
  dampEarth(soil,false);dampEarth(floor.material,true)
 }
 if(kitchen){
  // Low clay stove dug against the back wall (Hoàng Cầm principle: smoke is led away low and diffused). Interpretive.
  lamp(-2.75,.85,.3,1.55);lamp(2.75,.85,.5,1.15);tableLamp(-1.84,.48,-1.24,.68,.76)
  const stove=box([1.4,.38,.8],[1.5,.19,-2.3],earth);stove.name='hearth-educational'
  for(const x of [1.15,1.85]){cyl(.17,.03,[x,.385,-2.3],dark);box([.26,.16,.04],[x,.12,-1.89],dark)}
  const ember=new T.Mesh(kit.track(new T.BoxGeometry(.22,.1,.05)),mat('#2f1d14',{emissive:'#d0661c',emissiveIntensity:1.6}));ember.position.set(1.15,.1,-1.9);root.add(ember)
  const ember2=ember.clone();ember2.position.x=1.85;root.add(ember2)
  const fire=new T.PointLight('#ff9a4a',3.4,5.5,1.6);fire.position.set(1.5,.35,-1.7);root.add(fire)
  place(root,'pot_enamel_01',[1.15,.39,-2.3],{scale:.9})
  // Inspection cutaway illustrates the covered smoke route without reproducing a surveyed installation.
  const channelClay=mat('#63432e'),channelInterior=mat('#231912')
  for(const [x,width] of [[-1.08,2.63],[.91,.57]]){
   box([width,.11,.36],[x,.055,-2.75],channelClay)
  }
  for(const z of [-2.905,-2.595])box([.41,.12,.05],[.45,.06,z],channelClay)
  box([.39,.022,.27],[.45,.016,-2.75],channelInterior)
  const lid=new T.Group();lid.position.set(.45,.127,-2.59);root.add(lid)
  for(let i=0;i<4;i++)box([.099,.033,.34],[-.153+i*.102,0,-.17],plank,lid)
  for(const x of [-.12,.12])box([.031,.027,.31],[x,.028,-.17],wood,lid)
  for(const x of [-.08,.08])box([.027,.083,.029],[x,.062,-.17],wood,lid)
  box([.193,.026,.034],[0,.111,-.17],wood,lid)
  for(const x of [-.32,-1.15,-1.96]){
   const chamber=lump(.25,[x,.093,-2.74],channelClay,.45)
   if(x===-1.96)targets.Q4_DIFFUSION=chamber
   for(let i=0;i<5;i++){
    const rib=cyl(.011,.15,[x+(i-2)*.043,.167-.006*Math.abs(i-2),-2.735],wood)
    rib.rotation.x=Math.PI/2
   }
  }
  targets.Q4_HEARTH=stove;stove.userData.interactionAnchor=V(.45,.1,-.1);targets.Q4_CHANNEL=lid
  const smoke=puff(10),potSteam=puff(6),pot2Steam=puff(6)
  // prep table, rice bowl, the small cooking pot that will travel to the stove
  box([1,.05,.8],[-1.45,.45,-1],plank);for(const x of [-1.88,-1.02])for(const z of [-1.33,-.67])box([.05,.43,.05],[x,.21,z])
  const towelWeave=kit.track(canvasTexture(96,96,(ctx,w,h)=>{
   ctx.fillStyle='#aca184';ctx.fillRect(0,0,w,h)
   for(let n=0;n<w;n+=3){
    ctx.fillStyle=n%2?'#c8ba9b':'#998c70';ctx.fillRect(n,0,1,h)
    ctx.fillStyle='#b8ac90';ctx.fillRect(0,n,w,1)
   }
   ctx.fillStyle='#786347';ctx.fillRect(0,7,w,2);ctx.fillRect(0,h-9,w,2)
  }))
  drape(.38,.38,[-1.42,.48,-1.13],mat('#c6b799',{side:T.DoubleSide,map:towelWeave}))
  const bowl=new T.Group();bowl.name='kitchen-wooden-rice-bowl';bowl.position.set(-1.12,.48,-.86);root.add(bowl)
  const bowlProfile=[[0,.006],[.062,.006],[.068,.017],[.067,.026],[.093,.04],[.119,.063],[.134,.096],[.135,.106],[.129,.111],[.122,.104],[.115,.079],[.093,.055],[.06,.035],[0,.035]]
  const bowlGeometry=kit.track(new T.LatheGeometry(bowlProfile.map(([r,y])=>new T.Vector2(r,y)),40))
  const bowlMesh=new T.Mesh(bowlGeometry,wood)
  bowlMesh.castShadow=bowlMesh.receiveShadow=true;bowl.add(bowlMesh)
  const bowlRice=new T.Group();bowl.add(bowlRice)
  const riceGeometry=kit.track(new T.SphereGeometry(1,8,5))
  const riceHeap=new T.Mesh(riceGeometry,rice);riceHeap.scale.set(.106,.026,.106);riceHeap.position.y=.071;bowlRice.add(riceHeap)
  const riceGrains=new T.InstancedMesh(riceGeometry,rice,48),ricePose=new T.Object3D()
  for(let i=0;i<riceGrains.count;i++){
   const radius=.101*Math.sqrt((i+.5)/riceGrains.count),angle=i*2.39996
   ricePose.position.set(Math.cos(angle)*radius,.073+.025*Math.sqrt(1-(radius/.106)**2),Math.sin(angle)*radius)
   ricePose.rotation.y=angle;ricePose.scale.set(.009,.003,.0035);ricePose.updateMatrix()
   riceGrains.setMatrixAt(i,ricePose.matrix)
  }
  bowlRice.add(riceGrains)
  targets.Q4_COMMUNITY=bowl
  const potSmall=place(root,'ceramic_pot',[-1.62,.48,-1.12],{scale:.55});const potRice=cyl(.07,.015,[0,.16,0],rice,.07,potSmall as unknown as T.Object3D);potRice.visible=false

  const cuttingBoard=box([.39,.025,.25],[-1.63,.486,-.82],plank)
  cuttingBoard.rotation.y=.11
  const chopped=new T.Group();chopped.name='kitchen-cut-cucumber';chopped.position.set(-1.63,.5,-.82);chopped.rotation.y=.11;root.add(chopped)
  const peel=mat('#335434'),flesh=mat('#bad188'),seedColor=mat('#e0dfad')
  const cucumber=cyl(.037,.155,[-.095,.038,-.042],peel,.041,chopped);cucumber.rotation.z=Math.PI/2
  const cut=cyl(.033,.003,[-.016,.038,-.042],flesh,.033,chopped);cut.rotation.z=Math.PI/2
  for(let i=0;i<4;i++){
   const x=.033+i*.032,z=-.013+i*.027,y=.008+(3-i)*.003
   cyl(.038,.012,[x,y,z],peel,.038,chopped)
   cyl(.032,.002,[x,y+.0065,z],flesh,.032,chopped)
   for(const angle of [0,2.1,4.2]){
    const seed=new T.Mesh(riceGeometry,seedColor)
    seed.position.set(x+Math.cos(angle)*.012,y+.008,z+Math.sin(angle)*.012)
    seed.scale.set(.006,.0015,.003);seed.rotation.y=-angle;chopped.add(seed)
   }
  }
  // rice basket, water bucket, shelf of bowls and jars, firewood, sacks, broom — traces of use
  place(root,'wicker_basket_02',[-2.05,0,-1.75],{scale:.85})
  const basketRice=new T.Group();basketRice.position.set(-2.05,.185,-1.75);root.add(basketRice)
  const basketFill=new T.Mesh(riceGeometry,rice);basketFill.scale.set(.091,.028,.091);basketRice.add(basketFill)
  const basketGrains=new T.InstancedMesh(riceGeometry,rice,64)
  for(let i=0;i<basketGrains.count;i++){
   const angle=i*2.39996,radius=.088*Math.sqrt((i+.5)/basketGrains.count)
   ricePose.position.set(Math.cos(angle)*radius,.028*Math.sqrt(1-(radius/.091)**2),Math.sin(angle)*radius)
   ricePose.rotation.y=angle;ricePose.scale.set(.009,.003,.0035);ricePose.updateMatrix()
   basketGrains.setMatrixAt(i,ricePose.matrix)
  }
  basketRice.add(basketGrains)
  place(root,'wooden_bucket_01',[-.55,0,-1.55],{scale:.7});cyl(.13,.01,[-.55,.25,-1.55],waterMat)
  for(const y of [.82,1.32]){box([.34,.04,2.1],[-2.78,y,-1.4],plank);for(const z of [-2.35,-.45])box([.05,y,.05],[-2.66,y/2,z])}
  for(let i=0;i<4;i++){
   const shelfBowl=new T.Mesh(bowlGeometry,wood)
   shelfBowl.position.set(-2.78,.84,-2.22+i*.37)
   shelfBowl.scale.setScalar([.87,.98,.85,.93][i])
   shelfBowl.rotation.y=i*.65
   shelfBowl.castShadow=shelfBowl.receiveShadow=true;root.add(shelfBowl)
  }
  for(let i=0;i<3;i++)place(root,'ceramic_pot',[-2.78,1.34,-2.15+i*.5],{scale:.42+i*.05})
  place(root,'wicker_basket_01',[-2.78,1.34,-.65],{scale:.55})
  const bark=pbr(kit,'rough_wood',{repeat:[1.8,.65],color:'#69503b',normalScale:.75})
  const splitWood=pbr(kit,'rough_wood',{repeat:[1,.55],color:'#b38a57',normalScale:.26})
  const endGrain=kit.track(canvasTexture(96,96,(ctx,w,h)=>{
   ctx.fillStyle='#b8905b';ctx.fillRect(0,0,w,h)
   for(let i=1;i<=9;i++){
    ctx.strokeStyle=i%2?'#916b45':'#a87d50';ctx.lineWidth=i%3===0?1.4:.75;ctx.beginPath()
    for(let j=0;j<=72;j++){
     const a=j/72*Math.PI*2,r=i*5.5*(1+.05*Math.sin(a*3+i)+.035*Math.cos(a*7))
     const x=w*.44+Math.cos(a)*r,y=h*.51+Math.sin(a)*r*.94
     if(j===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)
    }
    ctx.stroke()
   }
   ctx.strokeStyle='#69452e';ctx.beginPath();ctx.moveTo(w*.91,h*.11);ctx.lineTo(w*.67,h*.35);ctx.lineTo(w*.61,h*.47);ctx.stroke()
  }))
  const cutWood=mat('#ead4ac',{map:endGrain})
  const branch=(radius:number,length:number,variant:number)=>{
   const geometry=kit.track(new T.CylinderGeometry(radius*.84,radius,length,13,5))
   const positions=geometry.attributes.position
   for(let i=0;i<positions.count;i++){
    const x=positions.getX(i),y=positions.getY(i),z=positions.getZ(i)
    const angle=Math.atan2(z,x),rough=1+.1*Math.sin(angle*5+variant)+.065*Math.cos(angle*8+variant)
    const bend=Math.sin((y/length+.5)*Math.PI)*radius*.34
    positions.setXYZ(i,x*rough+bend,y+.005*Math.sin(angle*3+variant)*Math.hypot(x,z)/radius,z*rough)
   }
   geometry.computeVertexNormals()
   const mesh=new T.Mesh(geometry,[bark,cutWood,cutWood]);mesh.castShadow=mesh.receiveShadow=true;return mesh
  }
  const splitStick=(width:number,length:number)=>{
   const section=new T.Shape()
   section.moveTo(-width*.51,0);section.lineTo(width*.51,.008);section.lineTo(width*.34,width*.5)
   section.lineTo(-width*.08,width*.7);section.lineTo(-width*.42,width*.42);section.closePath()
   const geometry=kit.track(new T.ExtrudeGeometry(section,{depth:length,bevelEnabled:false}))
   geometry.translate(0,0,-length/2)
   const mesh=new T.Mesh(geometry,[mat('#bc8f58'),splitWood]);mesh.castShadow=mesh.receiveShadow=true;return mesh
  }
  const firewood=new T.Group();firewood.name='kitchen-firewood';firewood.position.set(2.62,0,-.85);root.add(firewood)
  for(const [i,[x,y,z,r,length,yaw]] of [
   // Broad base, then stagger the ends and narrow each higher course.
   [-.21,.049,-.05,.048,.66,-.08],[-.114,.047,.024,.047,.63,.08],[-.018,.051,-.015,.05,.71,-.05],
   [.078,.044,-.068,.043,.59,.06],[.164,.041,.018,.041,.58,-.09],
   [-.158,.131,.038,.046,.57,.09],[-.068,.132,-.052,.049,.66,-.11],
   [.031,.129,.055,.046,.63,.06],[.126,.117,-.042,.038,.54,-.09],
   [-.104,.209,-.039,.043,.65,.12],[-.007,.212,.006,.048,.59,-.08],[.088,.199,.039,.042,.61,.10],
   [-.061,.282,.033,.044,.57,-.11],[.047,.277,-.046,.043,.53,.14],
   [-.006,.35,.014,.041,.50,-.12],
  ].entries()){
   const piece=branch(r,length,i);piece.position.set(x,y,z);piece.rotation.set(Math.PI/2,yaw,.021*(i%5-2),'YXZ');firewood.add(piece)
  }
  for(const [x,y,z,width,length,yaw] of [
   [-.22,.092,-.025,.076,.48,.09],[.17,.075,.031,.07,.48,-.08],[-.118,.236,.055,.06,.48,-.09],[.024,.376,-.035,.087,.47,.18],[-.088,.005,.33,.028,.21,.83],[.05,.006,.32,.023,.16,-.64],
  ]){
   const piece=splitStick(width,length);piece.position.set(x,y,z);piece.rotation.y=yaw;firewood.add(piece)
  }
  for(const [i,[x,z,length,yaw]] of [[-.23,.23,.23,.52],[-.20,.29,.19,-.42],[.18,.24,.29,.72]].entries()){
   const twig=branch(.007+i*.001,length,i+6);twig.position.set(x,.012,z)
   twig.rotation.set(Math.PI/2,yaw,0,'YXZ');firewood.add(twig)
  }
  const burlap=pbr(kit,'bamboo_wall_02',{repeat:[2,1],color:'#9b815b',side:T.DoubleSide,normalScale:.2})
  const makeSack=(x:number,z:number,name:string)=>{
   const sack=new T.Group();sack.name=name;sack.position.set(x,0,z);root.add(sack)
   const profile=[[.01,.01],[.14,.012],[.205,.065],[.22,.16],[.205,.25],[.17,.30],[.176,.325],[.161,.336],[.147,.315],[.156,.267]]
   const fabric=kit.track(new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),40))
   const fabricPoints=fabric.attributes.position
   for(let i=0;i<fabricPoints.count;i++){
    const x=fabricPoints.getX(i),z=fabricPoints.getZ(i),angle=Math.atan2(x,z)
    const fold=1+.035*Math.cos(angle*8)+.025*Math.sin(angle*13+fabricPoints.getY(i)*12)
    fabricPoints.setX(i,x*fold);fabricPoints.setZ(i,z*fold)
   }
   fabric.computeVertexNormals()
   const bag=new T.Mesh(fabric,burlap);bag.castShadow=bag.receiveShadow=true;sack.add(bag)
   return sack
  }
  const riceSack=makeSack(-2.55,.56,'kitchen-rice-sack')
  const grains=kit.track(new T.SphereGeometry(1,8,5))
  const riceSurface=new T.Mesh(grains,rice);riceSurface.scale.set(.145,.042,.145);riceSurface.position.y=.282;riceSack.add(riceSurface)
  const kernels=new T.InstancedMesh(grains,rice,64),grainPose=new T.Object3D()
  for(let i=0;i<kernels.count;i++){
   const radius=.135*Math.sqrt((i+.5)/kernels.count),angle=i*2.39996
   grainPose.position.set(Math.cos(angle)*radius,.284+.044*Math.sqrt(1-(radius/.145)**2),Math.sin(angle)*radius)
   grainPose.rotation.y=angle;grainPose.scale.set(.013,.004,.0045);grainPose.updateMatrix();kernels.setMatrixAt(i,grainPose.matrix)
  }
  riceSack.add(kernels)
  const rootsSack=makeSack(-2.48,1.06,'kitchen-tubers-sack')
  const sweetPotato=mat('#8b4b45'),cassava=mat('#65412b'),cassavaCut=mat('#ddd0a0')
  for(const [x,z,yaw] of [[-.055,-.055,.6],[.045,.05,-.7],[-.075,.065,1.1]]){
   const tuber=new T.Mesh(grains,sweetPotato)
   tuber.position.set(x,.322,z);tuber.scale.set(.045,.036,.088);tuber.rotation.y=yaw;tuber.castShadow=true;rootsSack.add(tuber)
  }
  for(const [x,z,yaw] of [[.075,-.045,.85],[-.005,.012,-.65]]){
   const tuber=new T.Group();tuber.position.set(x,.35,z);tuber.rotation.set(Math.PI/2,yaw,0,'YXZ');rootsSack.add(tuber)
   cyl(.029,.138,[0,0,0],cassava,.019,tuber)
   cyl(.027,.003,[0,.071,0],cassavaCut,.027,tuber)
  }
  const broom=new T.Group();broom.name='kitchen-straw-broom';broom.position.set(-2.64,0,.08)
  broom.rotation.set(0,.36,.10);root.add(broom)
  cyl(.018,1.02,[0,.795,0],wood,.022,broom)
  const straw=mat('#b28d52')
  const fibers=new T.InstancedMesh(kit.track(new T.CylinderGeometry(.0018,.003,1,5)),straw,108)
  const strawPose=new T.Object3D(),up=new T.Vector3(0,1,0)
  for(let i=0;i<fibers.count;i++){
   const spread=(i%36)/35-.5,row=Math.floor(i/36)-1
   const tip=V(spread*.39,.012+(i%6)*.004,row*.028)
   const neck=V(spread*.064,.34,row*.011)
   const stem=neck.clone().sub(tip)
   strawPose.position.copy(tip).addScaledVector(stem,.5)
   strawPose.quaternion.setFromUnitVectors(up,stem.clone().normalize())
   strawPose.scale.set(1,stem.length(),1);strawPose.updateMatrix();fibers.setMatrixAt(i,strawPose.matrix)
   fibers.setColorAt(i,new T.Color().setScalar(.72+(i%9)*.042))
  }
  broom.add(fibers)
  for(const y of [.309,.326,.344])cyl(.041,.008,[0,y,0],mat('#705435'),.041,broom).scale.z=.65
  for(const [y,width,color] of [[.18,.238,'#3d4c54'],[.204,.211,'#7a4937']] as const){
   const binding=kit.track(new T.TorusGeometry(1,.025,7,32))
   const cord=new T.Mesh(binding,mat(color));cord.rotation.x=Math.PI/2
   cord.scale.set(width/2,.029,.075);cord.position.y=y;broom.add(cord)
  }
  // Người nấu bếp (bà ba đen Nam Bộ + khăn rằn) & chiến sĩ phụ bếp (quân phục xanh lá + khăn rằn + thắt lưng)
  const cook=person({body:'female',top:'#1f1e1c',bottom:'#191817',scarf:true,idle:'Crouch_Idle_Loop'});cook.g.position.set(1.15,0,-1.85)
  targets.NPC_COOK=cook.g;cook.g.userData.interactionBone=cook.g.getObjectByName('spine_03')
  const helper=person({body:'male',top:'#485932',bottom:'#3b4929',style:'soldier',scarf:true,belt:true,idle:'Fixing_Kneeling'});helper.g.position.set(-1,0,-2.0)
  box([.5,.03,.32],[-1,.32,-2.45],bamboo);for(const x of [-1.2,-.8])box([.04,.3,.28],[x,.15,-2.45],bamboo);
  const stems=mat('#709443'),cutStem=mat('#b0b97c')
  const leafMaterial=mat('#ffffff',{side:T.DoubleSide,vertexColors:true,roughness:.64})
  const leafGeometries=[0,1,2].map(variant=>{
   const geometry=kit.track(new T.PlaneGeometry(2,1,12,24))
   const vertices=geometry.attributes.position,colors=new Float32Array(vertices.count*3)
   const green=new T.Color(['#335f32','#477438','#568341'][variant]),vein=new T.Color('#8fa75d')
   for(let i=0;i<vertices.count;i++){
    const across=vertices.getX(i),along=.5-vertices.getY(i)
    const width=Math.pow(Math.sin(Math.PI*along),.83)*(1.24-.63*along)
    const ripple=Math.sin(along*39+variant*.9)
    const x=across*width*(1+.09*ripple)
    const fold=.003*Math.sin(along*10+variant)*across+.004*(1-across*across)*Math.sin(Math.PI*along)
    vertices.setXYZ(i,x*.021,fold+Math.abs(across)*.002*ripple,-along*.082)
    const midrib=Math.abs(across)<.05?.70:0
    const ribs=Math.max(0,1-Math.abs(Math.sin((along-Math.abs(across)*.12)*Math.PI*6))*7)*.22
    green.clone().lerp(vein,Math.max(midrib,ribs)).multiplyScalar(.9+.1*ripple).toArray(colors,i*3)
   }
   geometry.setAttribute('color',new T.BufferAttribute(colors,3));geometry.computeVertexNormals()
   return geometry
  })
  const prepGreens=new T.Group();prepGreens.name='kitchen-helper-prep-greens'
  prepGreens.position.set(-1,.337,-2.45);root.add(prepGreens)
  for(let i=0;i<8;i++){
   const stalk=new T.Group()
   stalk.position.set(-.105+(i%4)*.021,.005+Math.floor(i/4)*.014,.105-(i%3)*.014)
   stalk.rotation.y=-.24+(i%5)*.12;prepGreens.add(stalk)
   const bend=(i%3-1)*.025,length=.165+(i%4)*.014
   const curve=new T.QuadraticBezierCurve3(V(0,0,0),V(bend*.15,.013,-length*.55),V(bend,.023,-length))
   const stem=new T.Mesh(kit.track(new T.TubeGeometry(curve,10,.004,6,false)),stems);stalk.add(stem)
   for(const [j,t] of [.46,.67,.86].entries()){
    const side=(i+j)%2===0?1:-1
    const leaf=new T.Mesh(leafGeometries[(i+j)%3],leafMaterial)
    leaf.position.copy(curve.getPoint(t));leaf.rotation.set(.06+j*.09,side*(.48+(i%3)*.17),side*.18)
    leaf.scale.setScalar(.78+(i%4)*.1);stalk.add(leaf)
   }
  }
  for(const [i,[x,z,length,yaw]] of [[.104,.042,.065,.66],[.142,.008,.047,-.35],[.175,.036,.052,.45],[.125,.074,.038,1.1]].entries()){
   const piece=new T.Group();piece.position.set(x,.005+(i%2)*.004,z);piece.rotation.set(Math.PI/2,yaw,0,'YXZ');prepGreens.add(piece)
   cyl(.0045,length,[0,0,0],stems,.005,piece)
   for(const sign of [-1,1])cyl(.004,.001,[0,sign*(length/2+.0005),0],cutStem,.004,piece)
  }
  // Small kitchen dressing, gathered against the wall above the prep bench.
  const hanging=new T.Group();hanging.name='kitchen-wall-cloth-and-herbs'
  hanging.position.set(-1.18,1.55,-2.73);root.add(hanging)
  const cordMat=mat('#816b45')
  const line=new T.QuadraticBezierCurve3(V(-.62,.02,0),V(0,-.048,.033),V(.62,.055,0))
  hanging.add(new T.Mesh(kit.track(new T.TubeGeometry(line,18,.005,7,false)),cordMat))
  for(const [x,y] of [[-.62,.02],[.62,.055]]){
   cyl(.017,.19,[x,y,-.013],wood,.015,hanging).rotation.x=Math.PI/2
  }
  for(const [index,t,width,height,color] of [
   [0,.26,.24,.27,'#b9aa89'],[1,.76,.19,.23,'#98876b'],
  ] as const){
   const clothOnLine=new T.Group();clothOnLine.position.copy(line.getPoint(t));hanging.add(clothOnLine)
   for(const side of [-1,1]){
    const fabric=kit.track(new T.PlaneGeometry(width,height,20,18))
    const positions=fabric.attributes.position
    for(let i=0;i<positions.count;i++){
     const x=positions.getX(i),drop=.5-positions.getY(i)/height
     const pleat=Math.sin(x*58+index*1.8+drop*3)*.011
     positions.setXYZ(i,x*(.95+drop*.05),
      -drop*(height+(side===-1?-.028:0))+drop*drop*.007*Math.sin(x*40+index),
      side*(.008+drop*.025)+pleat*Math.sin(drop*Math.PI*.85)+drop*x*.08)
    }
    fabric.computeVertexNormals()
    const towel=new T.Mesh(fabric,mat(color,{map:towelWeave,side:T.DoubleSide}))
    towel.castShadow=true;clothOnLine.add(towel)
   }
  }
  for(const [index,t] of [.47,.53].entries()){
   const bundle=new T.Group();bundle.position.copy(line.getPoint(t))
   bundle.rotation.z=index===0?-.22:.31;hanging.add(bundle)
   const knot=kit.track(new T.TorusGeometry(.016,.003,7,18))
   const tie=new T.Mesh(knot,cordMat);tie.rotation.x=Math.PI/2;tie.position.y=-.048;bundle.add(tie)
   const loop=new T.CatmullRomCurve3([V(-.011,-.05,0),V(-.013,0,0),V(0,.008,0),V(.013,0,0),V(.01,-.05,0)])
   bundle.add(new T.Mesh(kit.track(new T.TubeGeometry(loop,12,.0025,6,false)),cordMat))
   for(let i=0;i<5;i++){
    const spread=(i-2)*.026,tipY=-.19-(i%3)*.037
    const sprig=new T.QuadraticBezierCurve3(V((i-2)*.005,-.033,0),V(spread*.4,-.13,.019),V(spread,tipY,.017+(i%2)*.027))
    bundle.add(new T.Mesh(kit.track(new T.TubeGeometry(sprig,8,.0028,5,false)),stems))
    for(const [j,along] of [.48,.73,.93].entries()){
     const leaf=new T.Mesh(leafGeometries[(i+j)%3],leafMaterial)
     leaf.position.copy(sprig.getPoint(along))
     leaf.rotation.set(-Math.PI/2,.15*(i-2),((i+j)%2?1:-1)*(.35+j*.23))
     leaf.scale.setScalar(.63+(i%3)*.13);bundle.add(leaf)
    }
   }
  }
  const log=branch(.038,.55,9);log.position.set(2.62,.3,-.85);root.add(log);log.rotation.x=Math.PI/2;log.visible=false
  let flare=0
  const stir=(t:number)=>V(1.15+Math.cos(t*2.4)*.07,.62,-2.3+Math.sin(t*2.4)*.07)
  const cookBase:Step[]=[{d:7,face:[1.15,-2.3],idle:'Crouch_Idle_Loop',crouch:true,reach:(_k,t)=>stir(t)},{d:2.2,face:[-1,-2],talk:true,idle:'Idle_Loop'}]
  const cookR=routine(cook,cookBase)
  const helperR=routine(helper,[
   {d:9,face:[-1,-2.45],idle:'Fixing_Kneeling',reach:(_k,t)=>V(-1.05+Math.sin(t*1.7)*.08,.36,-2.42)},
   {d:1.6,to:[.4,-1.2]},{d:1.7,to:[2.05,-.85]},
   {d:1,face:[2.62,-.85],idle:'PickUp_Table',reach:()=>V(2.55,.25,-.85),exit:()=>{log.visible=true}},
   {d:1.6,to:[.85,-1.65],carry:log},
   {d:1.1,face:[1.15,-1.9],idle:'Fixing_Kneeling',reach:()=>V(1.15,.14,-1.86),carry:log,exit:()=>{log.visible=false;flare=1}},
   {d:1.5,to:[.4,-1.25]},{d:1.4,to:[-1,-2.0]}],3)
  // cook fetches the player's pot after the rice is washed and puts it on the free hole
  let fetching=false,potOnStove=false
  const fetchSteps:Step[]=[{d:2.4,to:[-.72,-1.6]},{d:.9,face:[-1.62,-1.12],idle:'PickUp_Table',reach:()=>potSmall.position.clone().add(V(0,.12,0))},{d:2.4,to:[1.82,-1.62],carry:potSmall},{d:1.1,face:[1.85,-2.3],idle:'Crouch_Idle_Loop',crouch:true,reach:()=>V(1.85,.5,-2.3),carry:potSmall,exit:()=>{potOnStove=true;flare=1}}]
  const fetchR=routine(cook,fetchSteps)
  update=(t,dt,done,active,player,reduced,kitchenLidOpen)=>{
   const a=since(first.id,t,done),near=player&&Math.hypot(player[0]-1.4,player[1]+1.62)<1.1
   flare=Math.max(0,flare-dt*.8);fire.intensity=(3.4+flare*3)*(reduced?1:1+Math.sin(t*9)*.06+Math.sin(t*23)*.04);(ember.material as T.MeshStandardMaterial).emissiveIntensity=1.6+flare*2
   // player: wash the rice in the bowl, tip it into the small pot
   handsTarget=null
   if(active===first.id&&a===null)handsTarget=bowl.position.clone().add(V(0,.08,0))
   if(a!==null){
    const w=seg(a,0,.4)*(1-seg(a,2.3,2.6)),pour=seg(a,2.4,3.2)*(1-seg(a,3.5,4))
    bowl.position.set(-1.12+(-1.55+1.12)*pour,.48+w*.06+pour*.18+(reduced?0:Math.sin(a*9)*.012*w),-.86+(-1.05+.86)*pour)
    bowl.rotation.y=reduced?0:a*1.4*w;bowl.rotation.z=pour*1.1;bowlRice.visible=a<3.1;potRice.visible=a>=3
    if(a<3.7)handsTarget=bowl.position.clone().add(V(0,.07,0))
    if(a>=3.9&&!fetching&&!potOnStove&&a<1e8){fetching=true;fetchR.jump(0,t)}
    if(a>1e8&&!potOnStove){potOnStove=true;potSmall.position.set(1.85,.39,-2.3);potRice.visible=true;bowlRice.visible=false}
   }
   if(fetching&&!potOnStove)fetchR.tick(t,atmosphereAlert?'ALERT':false);else{if(fetching&&potOnStove){fetching=false;potSmall.position.set(1.85,.39,-2.3)}cookR.tick(t,atmosphereAlert?'ALERT':active==='NPC_COOK'||!!near&&active===first.id,player??undefined)}
   helperR.tick(t,atmosphereAlert?'ALERT':false)
   rise(potSteam,V(1.15,.62,-2.3),t,!reduced,.7);rise(pot2Steam,V(1.85,.6,-2.3),t,potOnStove&&!reduced,.75)
   // The open cutaway shows a short wisp at the hatch and the thinning flow along the channel.
   const lidAngle=kitchenLidOpen?1.65:0
   lid.rotation.x=reduced?lidAngle:T.MathUtils.damp(lid.rotation.x,lidAngle,7,dt)
   const open=lid.rotation.x/1.65
   const nextToLid=player&&Math.hypot(player[0]-kitchenLidApproach[0],player[1]-kitchenLidApproach[1])<.22
   if(nextToLid&&Math.abs(lid.rotation.x-lidAngle)>.055)handsTarget=lid.localToWorld(V(0,.111,-.17))
   smoke.forEach((m,i)=>{
    const hatchWisp=i<4
    const phase=((reduced?.32:t*.28)+i/(hatchWisp?4:6))%1
    m.visible=!!kitchenLidOpen&&open>.55
    m.position.set(hatchWisp?.45-phase*.13:.22-phase*2.26,
     hatchWisp?.16+phase*.24:.23+phase*.055,-2.72+(hatchWisp?phase*.12:.04*Math.sin(phase*10)))
    m.scale.setScalar(hatchWisp?.13+phase*.17:.13+phase*.22)
    m.material.opacity=(hatchWisp?.86:.56)*(1-phase)**.75*open
   })
  }
 }else if(meeting){
  const prints=meetingPrints(kit)
  const sheet=(w:number,h:number,x:number,y:number,z:number,material:T.Material,flat=false)=>{
   const mesh=new T.Mesh(kit.track(new T.PlaneGeometry(w,h)),material)
   mesh.position.set(x,y,z);if(flat)mesh.rotation.x=-Math.PI/2
   mesh.receiveShadow=true;root.add(mesh);return mesh
  }
  const trestle=(x:number,z:number,width:number,length:number,top:number)=>{
   const slats=width>.6?4:2
   for(let i=0;i<slats;i++)box([width/slats-.003,.045,length],[x-width/2+(i+.5)*width/slats,top-.0225,z],plank)
   for(const end of [-1,1]){
    const legZ=z+end*(length/2-.10)
    box([width,.075,.07],[x,top-.08,legZ],wood)
    for(const side of [-1,1])box([.065,top-.05,.07],[x+side*(width/2-.06),(top-.05)/2,legZ],wood)
   }
  }
  const linen=kit.track(canvasTexture(512,768,(ctx,w,h)=>{
   ctx.fillStyle='#446c58';ctx.fillRect(0,0,w,h)
   ctx.fillStyle='rgba(197,205,166,.19)'
   for(let x=0;x<w;x+=4)ctx.fillRect(x,0,1,h)
   ctx.fillStyle='rgba(30,53,38,.27)'
   for(let y=0;y<h;y+=4)ctx.fillRect(0,y,w,1)
   ctx.strokeStyle='#a1ae86';ctx.lineWidth=2;ctx.setLineDash([5,3])
   ctx.strokeRect(10,10,w-20,h-20)
  }))
  const olive=mat('#ffffff',{map:linen,side:T.DoubleSide}),iron=mat('#38413c',{metalness:.3,roughness:.66})
  const bakelite=mat('#292821',{roughness:.5}),paper=mat('#bbac8c')
  trestle(-.76,-1.02,.94,2.6,.64)
  for(const x of [-1.48,-.04])trestle(x,-1.18,.25,1.75,.34)
  const cover=drape(1.25,1.58,[-.76,.642,-1.06],olive)
  const weave=cover.geometry.attributes.position
  for(let i=0;i<weave.count;i++){
   const x=weave.getX(i),z=weave.getZ(i),overhang=Math.max(0,Math.abs(x)-.47)
   weave.setX(i,Math.sign(x)*(Math.min(Math.abs(x),.47)+overhang*.16))
   weave.setY(i,.007+weave.getY(i)*.20-overhang*(1+.12*Math.sin(z*24)))
  }
  cover.geometry.computeVertexNormals()
  const rosterBook=box([.38,.029,.28],[first.at[0],.657,first.at[1]],paper)
  const ink=sheet(.37,.27,0,.016,0,prints.roster,true);rosterBook.add(ink)
  const bookmark=box([.014,.003,.28],[.17,.017,0],mat('#7c4533'),rosterBook)
  sheet(.55,.34,-.71,.671,-1.71,prints.map,true)
  tableLamp(-.55,.661,-.72,.85,.73)
  for(const z of [-1.64,-.92]){
   const notebook=box([.16,.015,.22],[-1.08,.673,z],paper);notebook.rotation.y=.09
  }
  sheet(1.62,.86,-1.15,1.23,-2.89,prints.map)
  sheet(1.05,.66,.56,1.24,-2.89,prints.roster)
  sheet(2.72,.24,.86,1.83,-2.88,prints.banner)
  for(const [x,w] of [[-1.15,1.67],[.56,1.10]]){
   box([w,.035,.036],[x,x<0?1.675:1.585,-2.89])
  }
  for(const z of [-2.33,-.94,.53]){
   const beam=cyl(.063,5.87,[0,1.95,z],wood,.072);beam.rotation.z=Math.PI/2
  }
  lamp(-2.75,.94,-1.92,1.22)
  // The receiver is an interpretive prop. The letter and duty book share the signal desk.
  trestle(1.88,-1.45,1.30,.80,.62)
  const radio=new T.Group();radio.position.set(1.99,.625,-1.55);root.add(radio)
  box([.64,.31,.24],[0,.155,0],iron,radio)
  const face=sheet(.615,.283,0,.155,.122,prints.dial);radio.add(face)
  for(const x of [-.20,.20])box([.028,.073,.045],[x,.34,0],bakelite,radio)
  box([.424,.028,.045],[0,.377,0],bakelite,radio)
  for(const x of [.002,.206]){
   const knob=cyl(.035,.026,[x,.078,.14],bakelite,.038,radio);knob.rotation.x=Math.PI/2
  }
  targets.MEETING_RADIO=radio;radio.userData.interactionAnchor=V(0,.31,0)
  const headset=new T.Group();root.add(headset);headset.position.set(2.37,.65,-1.26);headset.rotation.y=-.38
  const band=new T.Mesh(kit.track(new T.TorusGeometry(.092,.009,8,24,Math.PI)),iron)
  band.position.y=.054;headset.add(band)
  for(const x of [-.09,.09]){
   const ear=cyl(.045,.033,[x,.036,0],bakelite,.045,headset);ear.rotation.z=Math.PI/2
  }
  const cable=new T.CatmullRomCurve3([V(2.24,.75,-1.42),V(2.25,.633,-1.34),V(2.12,.631,-1.24),V(2.20,.632,-1.18),V(2.28,.668,-1.23)])
  root.add(new T.Mesh(kit.track(new T.TubeGeometry(cable,20,.005,6,false)),bakelite))
  const logBook=box([.28,.018,.20],[1.90,.632,-1.18],paper)
  logBook.add(sheet(.275,.196,0,.0095,0,prints.log,true))
  tableLamp(1.41,.624,-1.66,1.22,.72)
  const letterGroup=new T.Group();letterGroup.position.set(second.at[0],.634,second.at[1]);root.add(letterGroup)
  const envelope=box([.26,.018,.18],[0,0,0],paper,letterGroup)
  const letterSheet=box([.24,.012,.30],[0,.015,.048],rice,letterGroup);letterSheet.scale.z=.15
  const organizer=person({body:'female',top:'#505637',style:'soldier',hat:'taibeo',scarf:true,belt:true})
  organizer.g.position.set(-.76,0,-2.60);targets.NPC_ORGANIZER=organizer.g
  organizer.g.userData.interactionBone=organizer.g.getObjectByName('spine_03')
  const orgR=routine(organizer,[{d:6,face:[-.10,-1.22],talk:true},{d:5,face:[-1.48,-1.5]},{d:4,face:[-.76,-1.02],reach:()=>V(-.67,.94,-2.26)}])
  const delegate=person({body:'male',top:'#33302b',scarf:true,idle:'Sitting_Idle_Loop'})
  const writingStation=new T.Group();writingStation.position.set(-.91,0,-1.42);writingStation.rotation.y=Math.PI/2;root.add(writingStation)
  delegate.g.userData.seatHeight=.46
  const writingWork=createWorkbench({actor:delegate,kit,kind:'writing',stations:[{id:'L2B_RECORDS',object:writingStation,height:.667,offset:[0,0,-.51]}]})
  for(const [x,z,angle,top,hat] of [[-.04,-1.68,-1.75,'#484b37',true],[-1.48,-.68,1.93,'#47404a',false]] as const){
   const listener=person({body:hat?'male':'female',top,scarf:!hat,hat:hat?'taibeo':undefined,idle:'Sitting_Idle_Loop'})
   listener.g.position.set(x,0,z);listener.g.rotation.y=angle;listener.g.userData.seatHeight=.46
  }
  update=(t,_dt,done,active,player,reduced)=>{
   const a=since(first.id,t,done),b=since(second.id,t,done)
   handsTarget=null
   if(active===first.id&&a===null)handsTarget=rosterBook.position.clone().add(V(0,.06,0))
   if(a!==null){
    const k=seg(a,0,1.4)
    rosterBook.rotation.y=k*.22;bookmark.position.x=.17-k*.04
    if(a<1.8)handsTarget=rosterBook.position.clone().add(V(0,.06,0))
   }
   if(active===second.id&&b===null&&a!==null)handsTarget=letterGroup.position.clone().add(V(0,.05,0))
   if(b!==null){
    const open=seg(b,0,1.5)
    letterSheet.scale.z=.15+open*.85;letterSheet.position.y=.015+open*.01;envelope.rotation.y=-open*.18
    if(b<1.9)handsTarget=letterGroup.position.clone().add(V(0,.06,0))
   }
   const near=player&&Math.hypot(player[0]-organizer.g.position.x,player[1]-organizer.g.position.z)<1.25
   orgR.tick(t,atmosphereAlert?'ALERT':active==='NPC_ORGANIZER'||!!near,player??undefined)
   delegate.setIdle(near||active==='L2B_RECORDS'?'Sitting_Talking_Loop':'Sitting_Idle_Loop')
   writingWork.update(_dt,{active,reduced,paused:atmosphereAlert||active==='NPC_ORGANIZER',hidden:typeof document!=='undefined'&&document.hidden})
  }
 }else if(rest){
  lamp(-2.75,.75,-.2,.98)
  const woven=kit.track(canvasTexture(256,256,(ctx,w,h)=>{
   ctx.fillStyle='#78634c';ctx.fillRect(0,0,w,h)
   for(let y=0;y<h;y+=3){
    ctx.fillStyle=R()>.5?'#9c8260':'#897456'
    ctx.fillRect(0,y,w,2)
    for(let x=(y%2)*4;x<w;x+=8){
     ctx.fillStyle=R()>.2?'rgba(53,38,27,.28)':'rgba(180,150,101,.38)'
     ctx.fillRect(x,y,3,2)
    }
   }
   for(let i=0;i<26;i++){
    const x=R()*w,y=R()*h,r=8+R()*36
    const stain=ctx.createRadialGradient(x,y,0,x,y,r)
    stain.addColorStop(0,'rgba(47,40,29,.21)');stain.addColorStop(1,'rgba(47,40,29,0)')
    ctx.fillStyle=stain;ctx.fillRect(x-r,y-r,2*r,2*r)
   }
  }))
  const weaveMaterial=mat('#e3cda5',{map:woven,side:T.DoubleSide})
  const canvas=mat('#858568',{map:woven,side:T.DoubleSide})
  const binding=mat('#8b704e')
  const rope=(parent:T.Object3D,points:T.Vector3[],radius:number,material:T.Material)=>{
   const curve=new T.CatmullRomCurve3(points)
   const mesh=new T.Mesh(kit.track(new T.TubeGeometry(curve,16,radius,6,false)),material)
   parent.add(mesh);return mesh
  }
  for(const x of [-.55,2.15]){
   const height=vaultY(x,-2.5)
   cyl(.052,height,[x,height/2,-2.5],wood,.067)
  }
  // The back of the excavated room narrows around the sleeping alcove.
  const bankGeometry=kit.track(new T.PlaneGeometry(6.12,1.98,70,28))
  const bank=bankGeometry.attributes.position
  for(let i=0;i<bank.count;i++){
   const x=bank.getX(i),fraction=bank.getY(i)/1.98+.5
   const shoulder=T.MathUtils.smoothstep(fraction,.53,1)
   const lip=.08+.18*shoulder+.10*Math.pow(Math.abs(x)/3,2)
   const relief=.037*Math.sin(3*x+fraction*5)+.023*Math.cos(8*x-9*fraction)
   bank.setXYZ(i,x,fraction*(vaultY(x,-2.8)+.09)-.02,-2.99+lip+relief)
  }
  bankGeometry.computeVertexNormals()
  const bankMesh=new T.Mesh(bankGeometry,soil);bankMesh.receiveShadow=true;root.add(bankMesh)
  // Thin roots exposed in the low roof above the bedding.
  for(let i=0;i<16;i++){
   const x=-2.7+R()*5.4,z=-2.97+R()*.62,y=vaultY(x,z)+.03
   const drop=.07+R()*.12
   rope(root,[V(x,y,z),V(x+.034,y-.047,z+.011),V(x+.025,y-drop,z+.046)],.002+R()*.002,wood)
  }
  const sling=new T.Group();sling.position.set(.8,0,-2.5);root.add(sling)
  const hammockShape=(x:number,v:number)=>{
   const u=x/1.16,sag=Math.max(0,1-u*u)
   const footPocket=.24*Math.exp(-((u+.63)**2)/.125)*sag
   return V(x,1.21-.53*sag-footPocket+.13*v*v*sag+.014*Math.sin(v*12+x*5)*sag,v*(.055+.45*sag))
  }
  const hammock=new T.PlaneGeometry(2.32,2,42,16),hPos=hammock.attributes.position
  for(let i=0;i<hPos.count;i++){
   const q=hammockShape(hPos.getX(i),hPos.getY(i));hPos.setXYZ(i,q.x,q.y,q.z)
  }
  hammock.computeVertexNormals()
  const slingFabric=new T.Mesh(kit.track(hammock),canvas);slingFabric.receiveShadow=true;sling.add(slingFabric)
  for(const side of [-1,1]){
   rope(sling,Array.from({length:17},(_,i)=>hammockShape(-1.16+i*2.32/16,side)),.009,binding)
   for(const edge of [-1,1])rope(sling,[V(side*1.16,1.21,edge*.05),V(side*1.26,1.26,edge*.023),V(side*1.35,1.32,0)],.008,binding)
   for(let i=0;i<3;i++){
    const knot=new T.Mesh(kit.track(new T.TorusGeometry(.062,.007,6,16)),binding)
    knot.rotation.x=Math.PI/2;knot.position.set(.8+side*1.35,1.31+i*.012,-2.5);root.add(knot)
   }
  }
  const sleeper=person({body:'male',top:'#485a32',bottom:'#394728',style:'soldier',sample:false})
  sling.add(sleeper.g);lying(sleeper,-.63,.84,-.085,-Math.PI/2);sleeper.g.rotateOnWorldAxis(V(0,0,1),-.09);sleeper.g.scale.setScalar(.77)

  const makeMat=(width:number,depth:number,x:number,z:number)=>{
   const geometry=kit.track(new T.PlaneGeometry(width,depth,22,16).rotateX(-Math.PI/2))
   const vertices=geometry.attributes.position
   for(let i=0;i<vertices.count;i++){
    const px=vertices.getX(i),pz=vertices.getZ(i)
    if(Math.abs(px)>width*.49||Math.abs(pz)>depth*.49)vertices.setXYZ(i,px+(R()-.5)*.026,.005*R(),pz+(R()-.5)*.028)
   }
   geometry.computeVertexNormals()
   const mesh=new T.Mesh(geometry,weaveMaterial);mesh.position.set(x,.024,z);mesh.receiveShadow=true;root.add(mesh)
   return mesh
  }
  makeMat(1.3,1.35,-2.15,-1.58)
  const sleepingMat=makeMat(1.16,.9,1.65,-1.55),matPositions=sleepingMat.geometry.attributes.position
  const matUV=sleepingMat.geometry.attributes.uv
  const hem=kit.track(canvasTexture(128,128,(ctx,w,h)=>{
   ctx.drawImage(woven.image,0,0,w,h)
   ctx.strokeStyle='#695039';ctx.lineWidth=6;ctx.strokeRect(3,3,w-6,h-6)
  }))
  sleepingMat.material=mat('#e3cda5',{map:hem,side:T.DoubleSide})
  const cornerHeight=(x:number,z:number)=>.18*T.MathUtils.smoothstep(z,.12,.45)*(1-T.MathUtils.smoothstep(x,-.58,.04))
  let previousFlat=-1
  const flattenMat=(flat:number)=>{
   if(Math.abs(previousFlat-flat)<.002&&flat!==1)return
   if(previousFlat===flat)return
   for(let i=0;i<matPositions.count;i++){
    const x=(matUV.getX(i)-.5)*1.16,z=(.5-matUV.getY(i))*.9
    matPositions.setY(i,cornerHeight(x,z)*(1-flat)+.004*Math.sin(x*21+z*8))
   }
   matPositions.needsUpdate=true;sleepingMat.geometry.computeVertexNormals();previousFlat=flat
  }
  flattenMat(0)
  const bedroll=new T.Group();bedroll.position.set(1.88,.035,-1.75);root.add(bedroll)
  for(let i=0;i<3;i++)drape(.39-i*.04,.25-i*.021,[1.88+i*.013,.041+i*.028,-1.75],canvas)
  box([.24,.048,.17],[0,.025,0],cloth,bedroll)
  // Fold the legs forward and inward on the mat after the seated animation samples.
  const sitOnMat=(actor:RigActor,lookDown:number)=>{
   actor.g.userData.seatHeight=.17
   const neck=actor.g.getObjectByName('neck_01')
   const head=actor.g.getObjectByName('head')
   const legs=['l','r'].map((side,i)=>({
    hip:actor.g.getObjectByName('thigh_'+side),knee:actor.g.getObjectByName('calf_'+side),
    foot:actor.g.getObjectByName('foot_'+side),sign:i===0?1:-1,
   }))
   const aim=(joint:T.Object3D,child:T.Object3D,direction:T.Vector3)=>{
    const origin=joint.getWorldPosition(new T.Vector3())
    const axis=child.getWorldPosition(new T.Vector3()).sub(origin).normalize()
    const rotation=new T.Quaternion().setFromUnitVectors(axis,direction.normalize().applyQuaternion(actor.g.quaternion))
    const world=joint.getWorldQuaternion(new T.Quaternion()).premultiply(rotation)
    joint.quaternion.copy(joint.parent!.getWorldQuaternion(new T.Quaternion()).invert().multiply(world))
   }
   actor.g.userData.afterPose=()=>{
    if(neck&&head)aim(neck,head,V(0,Math.cos(lookDown),Math.sin(lookDown)))
    for(const {hip,knee,foot,sign} of legs){
     if(!hip||!knee||!foot)continue
     aim(hip,knee,V(sign*.76,-.18,.64))
     aim(knee,foot,V(-sign*.92,-.12,.28))
    }
   }
  }
  // Use the actual spread of the knuckles to orient each wrist before arm IK.
  // Anatomical left is +X in the seated figure's frame.
  const workHand=(actor:RigActor,side:'l'|'r',reach:T.Vector3)=>{
   const hand=actor.g.getObjectByName('hand_'+side)!
   const fingers=['thumb','index','middle','ring','pinky'].map(name=>
    [1,2,3,4].map(n=>actor.g.getObjectByName(name+'_0'+n+(n===4?'_leaf':'')+'_'+side)!))
   const point=V(0,0,0),origin=V(0,0,0),toward=V(0,0,0),axis=V(0,0,0)
   const basis=(forward:T.Vector3,across:T.Vector3)=>{
    forward.normalize();across.addScaledVector(forward,-forward.dot(across)).normalize()
    return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(across,forward,across.clone().cross(forward)))
   }
   const knuckle=(i:number)=>hand.worldToLocal(fingers[i][0].getWorldPosition(V(0,0,0)))
   const local=basis(knuckle(2),knuckle(1).sub(knuckle(4)))
   const world=basis(reach.applyQuaternion(actor.g.quaternion),V(side==='l'?-1:1,0,0).applyQuaternion(actor.g.quaternion))
   actor.g.userData.workPalmRotation??={}
   actor.g.userData.workPalmRotation[side]=world.multiply(local.invert())
   const rotation=new T.Quaternion(),parentRotation=new T.Quaternion()
   return (contact:T.Vector3,spread:number)=>{
    fingers.forEach((chain,i)=>{
     point.set((i-2)*spread,.001+(i===0?.009:0),i===0?-.021:.009).applyQuaternion(actor.g.quaternion).add(contact)
     for(let pass=0;pass<3;pass++)for(let j=2;j>=0;j--){
      const joint=chain[j];joint.getWorldPosition(origin)
      chain[3].getWorldPosition(axis).sub(origin).normalize()
      toward.copy(point).sub(origin).normalize()
      rotation.setFromUnitVectors(axis,toward).multiply(joint.getWorldQuaternion(parentRotation))
      joint.quaternion.copy(joint.parent!.getWorldQuaternion(parentRotation).invert().multiply(rotation))
     }
    })
   }
  }
  const mender=person({body:'female',top:'#36281f',bottom:'#1b1a18',scarf:true,idle:'Sitting_Idle_Loop',sample:true})
  sitOnMat(mender,.62);mender.g.position.set(-2.15,-.57,-1.55);mender.g.rotation.y=Math.PI/2
  targets.NPC_MENDER=mender.g;mender.g.userData.interactionBone=mender.g.getObjectByName('spine_03')
  const sewing=drape(.32,.25,[-1.88,.215,-1.52],canvas)
  sewing.rotation.z=-.12
  const patch=drape(.104,.085,[-1.86,.24,-1.51],mat('#857058',{side:T.DoubleSide}))
  patch.rotation.y=.16
  for(let i=0;i<6;i++)box([.009,.003,.003],[-1.902+i*.015,.262,-1.485],binding)
  const seamHold=V(-1.89,.255,-1.59),stitchHand=V(-1.85,.26,-1.53)
  const spool=cyl(.025,.084,[-1.72,.063,-1.42],binding);spool.rotation.z=Math.PI/2
  rope(root,[V(-1.71,.054,-1.396),V(-1.67,.045,-1.369),V(-1.78,.048,-1.36)],.002,cloth)
  place(root,'wicker_basket_01',[-2.52,0,-2.03],{scale:.46})
  box([1.05,.045,.5],[-2.12,.42,-.05],plank)
  for(const x of [-2.57,-1.67])for(const z of [-.23,.13])box([.045,.42,.045],[x,.21,z])
  const bowlProfile=[[0,0],[.046,0],[.049,.014],[.078,.035],[.102,.07],[.105,.085],[.096,.085],[.09,.061],[.066,.037],[.043,.024],[0,.024]]
  const bowl=new T.Mesh(kit.track(new T.LatheGeometry(bowlProfile.map(([x,y])=>new T.Vector2(x,y)),32)),wood)
  bowl.position.set(-2.37,.445,.06);bowl.castShadow=true;root.add(bowl)
  place(root,'ceramic_pot',[-2.32,.445,-.22],{scale:.34})
  const bag=new T.Group();bag.position.set(-1.22,0,-.50);root.add(bag)
  const pouchGeometry=kit.track(new T.SphereGeometry(1,24,12))
  const pouchVertices=pouchGeometry.attributes.position
  const clothContour=(n:number)=>Math.sign(n)*Math.abs(n)**.58
  for(let i=0;i<pouchVertices.count;i++)pouchVertices.setXYZ(i,clothContour(pouchVertices.getX(i)),clothContour(pouchVertices.getY(i)),clothContour(pouchVertices.getZ(i)))
  pouchGeometry.computeVertexNormals()
  const pouch=new T.Mesh(pouchGeometry,canvas)
  pouch.scale.set(.13,.108,.081);pouch.position.y=.112;pouch.castShadow=true;bag.add(pouch)
  const flap=drape(.20,.13,[0,.16,.047],cloth);bag.add(flap);flap.rotation.x=.73
  rope(bag,[V(-.093,.171,.067),V(-.042,.147,.085),V(.055,.148,.085),V(.099,.173,.061)],.006,cloth)
  rope(bag,[V(-.092,.149,0),V(-.073,.24,.01),V(0,.261,.02),V(.075,.237,.014),V(.09,.149,0)],.012,binding)
  for(const [idx,[x,z,yaw]] of ([[-1.46,.13,.14],[-1.62,.17,-.17]] as const).entries()){
   const sandal=createRubberSandal(kit,{withStraps:true,leftFoot:idx===0,scale:.96}).group
   sandal.position.set(x,.004,z);sandal.rotation.y=yaw;root.add(sandal)
  }
  const capeTex=kit.track(createCamoParachuteTexture([1.4,1.6]))
  const hungCape=box([.36,.58,.018],[2.74,1.29,-.93],mat('#ffffff',{map:capeTex,roughness:.76}));hungCape.rotation.y=Math.PI/2
  rope(root,[V(2.73,1.61,-1.20),V(2.76,1.54,.11),V(2.73,1.65,.77)],.008,binding)
  for(const [z,w,h,material] of [[-.29,.25,.27,cloth],[.30,.34,.35,canvas]] as const){
   for(const side of [-1,1]){
    const geometry=kit.track(new T.PlaneGeometry(w,h,16,12)),points=geometry.attributes.position
    for(let i=0;i<points.count;i++){
     const x=points.getX(i),d=.5-points.getY(i)/h
     points.setXYZ(i,side*.012+Math.sin(x*45+d*4)*.014*d,-d*(h+(side<0?-.037:0)),x*.95)
    }
    geometry.computeVertexNormals()
    const towel=new T.Mesh(geometry,material.clone());kit.track(towel.material)
    towel.material.side=T.DoubleSide;towel.position.set(2.75,1.57,z);towel.castShadow=true;root.add(towel)
   }
  }
  place(root,'wooden_bucket_01',[2.55,0,.75],{scale:.6})
  bag.userData.interactionAnchor=new T.Vector3(0,.17,0);targets[first.id]=bag
  sleepingMat.userData.interactionAnchor=new T.Vector3(-.31,.17,.23);targets[second.id]=sleepingMat
  const writer=person({body:'female',top:'#614738',bottom:'#302923',idle:'Sitting_Idle_Loop',sample:true})
  // Turn the writing surface and seated figure together towards the lamp.
  const letterDesk=new T.Group();letterDesk.position.set(.15,0,-.87);letterDesk.rotation.y=-1.05;root.add(letterDesk)
  sitOnMat(writer,.82)
  const writerMat=makeMat(1.03,1.03,0,0)
  letterDesk.add(writerMat);writerMat.position.set(0,.025,-.57)
  writer.g.position.copy(letterDesk.localToWorld(V(0,-.56,-.62)))
  writer.g.rotation.y=letterDesk.rotation.y
  box([.48,.032,.34],[0,.212,-.30],plank,letterDesk)
  for(const x of [-.195,.195])for(const z of [-.43,-.17])box([.036,.20,.04],[x,.10,z],wood,letterDesk)
  const book=new T.Group();book.rotation.y=Math.PI;book.position.set(-.018,.236,-.30);letterDesk.add(book)
  box([.298,.014,.214],[0,0,0],cloth,book)
  const paper=mat('#d5bd90',{side:T.DoubleSide})
  box([.284,.009,.202],[0,.009,0],paper,book)
  const leaf=new T.Group();leaf.position.y=.016;book.add(leaf)
  const sheetMap=kit.track(canvasTexture(384,480,()=>{}))
  const sheet=new T.Mesh(kit.track(new T.PlaneGeometry(.14,.20).rotateX(-Math.PI/2)),mat('#fff4da',{map:sheetMap,side:T.DoubleSide}))
  sheet.position.x=.071;leaf.add(sheet);targets.REST_DIARY=book
  const sheetCanvas=sheetMap.image as HTMLCanvasElement
  const ctx=sheetCanvas.getContext('2d')!
  const lines=diaryPages.map(paragraphs=>{
   ctx.font='italic 19px Georgia';const result=[diaryDate,'']
   for(const paragraph of paragraphs){
    let line=''
    for(const word of paragraph.split(' ')){
     const next=line?line+' '+word:word
     if(ctx.measureText(next).width>350){result.push(line);line=word}else line=next
    }
    result.push(line,'')
   }
   return result
  })
  const pencil=cyl(.005,.124,[0,0,0],wood)
  const lead=new T.Mesh(kit.track(new T.ConeGeometry(.0038,.012,10)),mat('#3e372f'))
  lead.rotation.z=Math.PI;lead.position.y=-.068;pencil.add(lead)
  const penTip=V(0,0,0),penHand=V(0,0,0),pageHand=V(0,0,0)
  const pinchPen=workHand(writer,'r',V(.27,-.61,.68))
  const holdPage=workHand(writer,'l',V(-.12,-.37,.88))
  const penAxis=V(-.45,.75,-.38).normalize().applyQuaternion(writer.g.quaternion)
  const pinch=V(0,0,0)
  const seatedWriter=writer.g.userData.afterPose
  writer.g.userData.afterPose=()=>{
   seatedWriter()
   pencil.quaternion.setFromUnitVectors(V(0,1,0),penAxis)
   pencil.position.copy(penTip).addScaledVector(penAxis,.074)
   pinch.copy(penTip).addScaledVector(penAxis,.043)
   pinchPen(pinch,.0025)
   holdPage(pageHand,.010)
  }
  let diaryTime=0,lastInk=-1,lastPage=-1
  const updateDiary=(dt:number,reduced:boolean)=>{
   if(!reduced)diaryTime+=Math.min(dt,.1)
   const period=17,phase=reduced?12:diaryTime%period
   const index=reduced?0:Math.floor(diaryTime/period)%lines.length
   const rows=lines[index],ink=Math.min(.99999,phase/15)*rows.length
   const row=Math.floor(ink),chars=Math.floor((ink-row)*rows[row].length)
   const inkKey=row*1000+chars
   if(index!==lastPage||inkKey!==lastInk){
    ctx.fillStyle='#e0cda4';ctx.fillRect(0,0,384,480)
    ctx.font='italic 19px Georgia';ctx.fillStyle='#413329'
    rows.slice(0,row+1).forEach((line,i)=>ctx.fillText(i===row?line.slice(0,chars):line,16,30+i*24))
    sheetMap.needsUpdate=true;lastPage=index;lastInk=inkKey
   }
   const turn=T.MathUtils.smoothstep(phase,15,17)
   leaf.rotation.z=Math.PI*turn
   penTip.set(.008+.14*ctx.measureText(rows[row].slice(0,chars)).width/384,.018,-.10+.20*(30+row*24)/480)
   if(turn>0)penTip.set(.205,.065,-.008)
   book.localToWorld(penTip)
   penHand.copy(penTip).addScaledVector(penAxis,.065)
   pageHand.set(turn>0?.116:-.084,0,.074)
   if(turn>0)leaf.localToWorld(pageHand);else book.localToWorld(pageHand)
   writer.grip(pageHand.clone().add(V(0,.045,0)),penHand)
  }
  const lampPos=letterDesk.localToWorld(V(.175,.229,-.20))
  tableLamp(lampPos.x,lampPos.y,lampPos.z,.16,.50)

  // A separate occupied mat keeps the folded corner of the A13 mat reachable.
  makeMat(.64,1.75,2.55,-.98)
  const floorSleeper=person({body:'male',top:'#6f5940',bottom:'#38362b',sample:false})
  lying(floorSleeper,2.55,.145,-.30,0);floorSleeper.g.scale.setScalar(.84)
  const pillow=box([.30,.072,.20],[2.55,.055,-1.57],cloth);pillow.rotation.y=.09

  // A short, uneven cover leaves the head and feet visible from the aisle.
  const coverGeo=kit.track(new T.PlaneGeometry(.54,.83,22,24).rotateX(-Math.PI/2))
  const coverVerts=coverGeo.attributes.position
  for(let i=0;i<coverVerts.count;i++){
   const x=coverVerts.getX(i),z=coverVerts.getZ(i)
   const arch=Math.sqrt(Math.max(0,1-(x/.27)**2))
   coverVerts.setY(i,.042+arch*(.238+.02*Math.sin(13*z))+.013*Math.cos(30*z+9*x))
  }
  coverGeo.computeVertexNormals()
  const cover=new T.Mesh(coverGeo,mat('#685e48',{roughness:1,side:T.DoubleSide}))
  cover.position.set(2.55,0,-.88);cover.receiveShadow=cover.castShadow=true;root.add(cover)
  const keeper=person({body:'male',top:'#686247',bottom:'#343731',style:'soldier',idle:'Sitting_Idle_Loop',sample:true})
  sitOnMat(keeper,.42);makeMat(.97,.93,-1.12,-2.32);keeper.g.position.set(-1.12,-.57,-2.48);keeper.g.rotation.y=-.22
  const displayProp=new T.Group();displayProp.name='rest-solid-ak47-prop';displayProp.position.set(-1.12,.22,-2.14)
  displayProp.rotation.z=-.19;root.add(displayProp)
  const propSteel=mat('#414644',{roughness:.64,metalness:.22})
  const propWood=mat('#714b32',{roughness:.86})
  const profile=(points:readonly (readonly [number,number])[],material:T.Material)=>{
   const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))
   shape.closePath()
   const geometry=new T.ExtrudeGeometry(shape,{depth:.035,bevelEnabled:true,bevelSegments:1,bevelSize:.005,bevelThickness:.004})
   geometry.translate(0,0,-.0175)
   const mesh=new T.Mesh(kit.track(geometry),material);displayProp.add(mesh);mesh.castShadow=true
  }
  profile([[-.43,-.09],[-.43,.015],[-.16,.042],[-.14,-.016]],propWood)
  profile([[-.17,-.031],[-.17,.042],[-.12,.062],[.14,.054],[.16,-.029]],propSteel)
  profile([[.14,-.025],[.14,.046],[.31,.036],[.31,-.009]],propWood)
  profile([[-.12,-.03],[-.062,-.03],[-.091,-.13],[-.146,-.13]],propWood)
  profile([[.022,-.025],[.084,-.025],[.105,-.092],[.149,-.144],[.107,-.176],[.056,-.113]],propSteel)
  box([.155,.023,.025],[.383,.023,0],propSteel,displayProp)
  box([.023,.062,.026],[.438,.052,0],propSteel,displayProp)
  const ragMaterial=mat('#b9a37c',{roughness:1,side:T.DoubleSide})
  const wipingCloth=drape(.19,.16,[0,0,0],ragMaterial)
  const folds=wipingCloth.geometry.attributes.position
  for(let i=0;i<folds.count;i++){
   const z=folds.getZ(i)
   folds.setY(i,folds.getY(i)-Math.abs(z)*1.15)
  }
  wipingCloth.geometry.computeVertexNormals()
  const supportHand=V(-.13,.022,.028),clothHand=V(0,0,0)
  const holdStock=workHand(keeper,'r',V(.15,-.72,.48))
  const pinchRag=workHand(keeper,'l',V(-.15,-.76,.48))
  const holdPatch=workHand(mender,'l',V(-.1,-.53,.67))
  const pinchSeam=workHand(mender,'r',V(.16,-.64,.58))
  const seatedMender=mender.g.userData.afterPose
  mender.g.userData.afterPose=()=>{seatedMender();holdPatch(seamHold,.009);pinchSeam(stitchHand,.003)}
  const supportContact=V(0,0,0)
  const seatedKeeper=keeper.g.userData.afterPose
  keeper.g.userData.afterPose=()=>{seatedKeeper();holdStock(supportContact,.009);pinchRag(clothHand,.005)}

  let workTime=0
  const bagHome=bag.position.clone(),bagShelf=V(-1.81,.445,-.08)
  const matContact=()=>sleepingMat.localToWorld(V(-.31,cornerHeight(-.31,.32)*(1-previousFlat)+.055,.32))
  update=(t,_dt,done,active,player,reduced)=>{
   const a=since(first.id,t,done),b=since(second.id,t,done)
   sling.rotation.x=reduced?0:Math.sin(t*.9)*.016
   if(!atmosphereAlert)workTime+=_dt
   updateDiary(atmosphereAlert?0:_dt,!!reduced)
   clothHand.set(.095+(reduced?0:Math.sin(workTime*1.55)*.145),.05,.019)
   displayProp.localToWorld(clothHand);supportContact.copy(supportHand);displayProp.localToWorld(supportContact)
   wipingCloth.position.copy(clothHand);wipingCloth.rotation.z=displayProp.rotation.z
   keeper.grip(clothHand.clone().add(V(0,.053,-.025)),supportContact.clone().add(V(0,.056,-.02)))

   handsTarget=null
   if(active===first.id&&a===null)handsTarget=bag.position.clone().add(V(0,.25,0))
   if(a!==null){const k=reduced?1:seg(a,.2,2.2);bag.position.copy(bagHome).lerp(bagShelf,k);bag.position.y+=Math.sin(k*Math.PI)*.25;if(a<2.4&&!reduced)handsTarget=bag.position.clone().add(V(0,.22,0))}
   const flat=b===null?0:reduced?1:seg(b,.2,1.6);flattenMat(flat)
   if((active===second.id&&b===null&&a!==null)||(b!==null&&b<1.8&&!reduced))handsTarget=matContact()
   const near=player&&Math.hypot(player[0]+2.15,player[1]+1.55)<1.6
   mender.setIdle(near||(a!==null&&a<6)||(b!==null&&b<6)?'Sitting_Talking_Loop':'Sitting_Idle_Loop')
   const stitch=reduced?0:Math.max(0,Math.sin(workTime*1.7))
   stitchHand.set(-1.85+.018*stitch,.248+.06*stitch,-1.46)
   mender.grip(seamHold.clone().add(V(-.035,.05,0)),stitchHand.clone().add(V(-.035,.05,0)))
  }
 }else if(care){
  // Interpretive dressing inspired by the covered cot in the visitor photographs.
  const muslin=kit.track(canvasTexture(256,256,(c,w,h)=>{
   c.fillStyle='#eee7d6';c.fillRect(0,0,w,h)
   for(let n=0;n<256;n+=2){
    c.fillStyle=n%6?'#dcd3c1':'#c8bfab';c.fillRect(n,0,1,h)
    c.fillStyle='rgba(115,99,76,.14)';c.fillRect(0,n,w,1)
   }
   c.strokeStyle='#ada58f';c.lineWidth=1;c.setLineDash([4,3]);c.strokeRect(4,4,248,248)
  }))
  const canvas=kit.track(canvasTexture(512,512,(c,w,h)=>{
   c.fillStyle='#76754e';c.fillRect(0,0,w,h)
   for(let i=0;i<430;i++){
    const x=R()*w,y=R()*h,r=4+R()*18
    c.fillStyle=['#656547','#81805a','#94916c','#605f43'][i%4]
    c.beginPath();c.moveTo(x-r,y)
    c.bezierCurveTo(x-r,y-r*1.4,x+r*.7,y+r*.3,x+r,y-r*.6)
    c.bezierCurveTo(x+r*.4,y+r,x-r*.6,y+r*.4,x-r,y);c.fill()
   }
   c.fillStyle='rgba(30,30,22,.13)'
   for(let i=0;i<w;i+=3)c.fillRect(i,0,1,h)
   // A sewn patch is visible even when the scene is motionless.
   c.fillStyle='#817e59';c.fillRect(88,170,78,61)
   c.strokeStyle='#cbc29c';c.setLineDash([5,4]);c.strokeRect(91,173,72,55)
  }))
  const linen=mat('#f5f1df',{map:muslin,side:T.DoubleSide}),fly=mat('#dedfc2',{map:canvas,side:T.DoubleSide})
  const enamel=mat('#d0d4c6',{roughness:.53}),rim=mat('#38494a',{roughness:.56})
  const surface=(material:T.Material,point:(u:number,v:number)=>T.Vector3)=>{
   const cols=32,rows=22,g=kit.track(new T.PlaneGeometry(1,1,cols,rows)),attr=g.attributes.position
   for(let row=0;row<=rows;row++)for(let col=0;col<=cols;col++){
    const p=point(col/cols,row/rows);attr.setXYZ(row*(cols+1)+col,p.x,p.y,p.z)
   }
   g.computeVertexNormals();const mesh=new T.Mesh(g,material);root.add(mesh);mesh.receiveShadow=true;return mesh
  }
  const turned=(profile:number[][],x:number,y:number,z:number,m:T.Material)=>{
   const mesh=new T.Mesh(kit.track(new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),32)),m)
   mesh.position.set(x,y,z);mesh.castShadow=mesh.receiveShadow=true;root.add(mesh);return mesh
  }
  const loop=(radius:number,thickness:number,x:number,y:number,z:number,m:T.Material)=>{
   const mesh=new T.Mesh(kit.track(new T.TorusGeometry(radius,thickness,8,32)),m)
   mesh.rotation.x=Math.PI/2;mesh.position.set(x,y,z);root.add(mesh);return mesh
  }
  tableLamp(-1.77,.478,-1.29,1.02,.68);lamp(2.75,.9,-1.10,1.35)
  box([1.96,.06,.82],[1.6,.42,-2.10],bamboo)
  for(const x of [.72,2.48])for(const z of [-2.44,-1.76])cyl(.037,.4,[x,.21,z],bamboo)
  surface(linen,(u,v)=>{
   const z=(v-.5)*1.28,drop=Math.max(0,Math.abs(z)-.395)
   return V(.62+1.96*u,.462-drop*(1+.16*Math.sin(u*27))+.005*Math.sin(u*24+v*3),
    -2.10+Math.sign(z)*(Math.min(.395,Math.abs(z))+.11*drop)+drop*.07*Math.sin(32*u))
  })
  const pillow=lump(.21,[2.20,.47,-2.1],linen,.37);pillow.scale.z=1.2
  // Sloping roof and tied-back leaves keep the patient visible from the aisle.
  for(const x of [.28,2.70]){
   cyl(.024,1.66,[x,.83,-1.64],bamboo)
   for(const y of [.96,1.63])loop(.032,.009,x,y,-1.64,dark)
  }
  cyl(.024,2.46,[1.49,1.66,-1.64],bamboo).rotation.z=Math.PI/2
  surface(fly,(u,v)=>V(.27+2.44*u,1.66+.10*v-.09*Math.sin(Math.PI*u)-.06*Math.sin(Math.PI*v)+.016*Math.sin(u*49),-1.64-v*1.21))
  for(const side of [-1,1])surface(fly,(u,v)=>{
   const span=.70*(1-v)**2+.064+.12*v**4
   return V((side<0?.28:2.70)-side*u*span,1.66-v*1.34-.07*u*(1-v),-1.64+.037*Math.sin(30*u+3*v))
  })
  const patient=person({body:'female',top:'#2d2019',bottom:'#1b1917',headScarf:true,sample:false});lying(patient,.95,.56,-2.1,-Math.PI/2);patient.g.scale.setScalar(.9)
  const blanket=mat('#77745c',{map:muslin,side:T.DoubleSide})
  const sheet=surface(blanket,(u,v)=>{
   const side=(v-.5)*2
   return V(1.04+.97*u,.491+(.21+.048*Math.sin(Math.PI*u)+.026*Math.cos(7*u))*(1-side*side)+.014*Math.cos(u*14+side*3),-2.1+side*.35)
  })
  // Chiến sĩ quân y: quân phục xanh lá ô-liu, nón tai bèo xanh lá, khăn rằn, thắt lưng da nâu chăm sóc bên giường
  const carer=person({body:'male',top:'#4a5c33',bottom:'#3e4e2a',style:'soldier',hat:'taibeo',scarf:true,belt:'leather',idle:'Crouch_Idle_Loop',sample:true});carer.g.position.set(2.46,0,-1.54);carer.g.rotation.y=-2.62
  targets.NPC_CARER=carer.g;carer.g.userData.interactionBone=carer.g.getObjectByName('spine_03')
  // Bộ võng cáng quân y đòn tre dựng gọn sát vách đất phía sau (tham chiếu hình cáng võng đòn tre)
  const stretcher=new T.Group();stretcher.position.set(-.65,0,-2.82);root.add(stretcher)
  stretcher.rotation.z=.095
  for(const x of [-.23,.23])cyl(.024,1.84,[x,.92,.03],bamboo,undefined,stretcher)
  const sling=surface(blanket,(u,v)=>V((u-.5)*.48,.27+1.25*v,.03-.075*Math.sin(Math.PI*u)+.018*Math.sin(v*30)))
  stretcher.add(sling)
  for(const y of [.33,1.46])box([.50,.030,.055],[0,y,0],wood,stretcher)
  box([1,.05,.8],[-1.45,.45,-1],plank);for(const x of [-1.88,-1.02])for(const z of [-1.33,-.67])box([.05,.43,.05],[x,.21,z])
  const basin=turned([[.001,0],[.12,0],[.16,.035],[.191,.108],[.18,.111],[.148,.044],[.117,.014],[.001,.014]],-1.66,.478,-.93,enamel)
  loop(.187,.007,-1.66,.587,-.93,rim);cyl(.157,.004,[-1.66,.53,-.93],waterMat)
  const rag=(x:number,y:number,z:number)=>{
   const g=new T.Group();root.add(g);g.position.set(x,y,z)
   for(let i=0;i<3;i++)box([.20-i*.008,.009,.136+i*.003],[i*.003,i*.009,0],linen,g)
   const fold=cyl(.014,.20,[0,.009,-.067],linen,.014,g);fold.rotation.z=Math.PI/2
   return g
  }
  rag(-1.25,.481,-.76)
  const trayCloth=rag(-1.25,.509,-.76)
  const tray=box([.39,.018,.24],[-1.18,.488,-1.19],enamel)
  for(const z of [-.115,.115])box([.39,.019,.012],[0,.014,z],rim,tray)
  for(const x of [-.19,.19])box([.012,.019,.22],[x,.014,0],rim,tray)
  // Both the player in the aisle and the crouched carer can reach this end.
  const trayBed=V(1.91,.478,-1.56)
  box([.51,.034,.36],[trayBed.x,.45,trayBed.z],plank)
  for(const dx of [-.20,.20])for(const dz of [-.14,.14])cyl(.018,.43,[trayBed.x+dx,.216,trayBed.z+dz],wood)
  const cupX=2.28,cupZ=-2.69
  box([.48,.035,.23],[cupX,.64,cupZ],plank)
  for(const dx of [-.17,.17])box([.035,.07,.27],[cupX+dx,.59,cupZ-.08],wood)
  turned([[.001,0],[.05,0],[.063,.112],[.061,.118],[.056,.113],[.047,.009],[.001,.009]],cupX,.658,cupZ,enamel)
  loop(.060,.004,cupX,.773,cupZ,rim)
  cyl(.051,.003,[cupX,.70,cupZ],waterMat)
  const ear=loop(.034,.006,cupX+.071,.723,cupZ,enamel);ear.rotation.x=0
  for(const y of [.71,1.13])box([.36,.036,1.48],[-2.74,y,-1.48],plank)
  for(const z of [-2.12,-.84])box([.055,1.15,.055],[-2.87,.575,z],wood)
  const glass=mat('#724c28',{roughness:.30}),cork=mat('#806b50')
  for(const [z,size] of [[-1.78,1],[-1.58,.76]]){
   const bottle=turned([[.001,0],[.061,0],[.064,.14],[.037,.176],[.031,.18],[.031,.217],[.001,.217]],-2.70,1.15,z,glass)
   bottle.scale.setScalar(size);cyl(.030*size,.034*size,[-2.70,1.15+.227*size,z],cork)
   cyl(.065*size,.055*size,[-2.70,1.15+.083*size,z],linen)
  }
  for(const z of [-1.18,-1.31]){
   const roll=cyl(.049,.14,[-2.68,.779,z],linen);roll.rotation.z=Math.PI/2
   const core=cyl(.012,.004,[-2.607,.779,z],dark);core.rotation.z=Math.PI/2
  }
  // Washed cloths share one short drying line beside the stretcher.
  const cord=new T.CatmullRomCurve3([V(-2.56,1.24,-2.77),V(-1.94,1.18,-2.72),V(-1.27,1.24,-2.77)])
  root.add(new T.Mesh(kit.track(new T.TubeGeometry(cord,20,.009,6,false)),wood))
  for(const [start,width,length] of [[.12,.24,.36],[.46,.18,.46]]){
   surface(linen,(u,v)=>{
    const p=cord.getPoint(start+width*u)
    return V(p.x,p.y-.008-v*(length+.015*Math.cos(u*7)),p.z+.018+.018*Math.sin(u*16)*(.5+v))
   })
  }
  place(root,'wooden_bucket_01',[-2.47,0,-.77],{scale:.7})
  // ---- Trạm quân y quá tải, Củ Chi 1967 (diễn giải): nhiều thương binh hơn số giường. Vết thương chỉ thể hiện
  // qua băng gạc, chỗ cụt chi và vết máu khô; không mô tả chi tiết thương tích. Người là FICTIONAL_EDUCATIONAL.
  const gauze=mat('#e4dccb',{map:muslin}),stain=mat('#5a1610',{roughness:.62}),oldBlood=mat('#3b1a12',{transparent:true,opacity:.62,depthWrite:false})
  const sedge=kit.track(canvasTexture(256,256,(c,w,h)=>{
   c.fillStyle='#b39862';c.fillRect(0,0,w,h)
   for(let y=0;y<h;y+=4){c.fillStyle=(y/4)%2?'#a1874f':'#c4aa70';c.fillRect(0,y,w,3)}
   for(let x=0;x<w;x+=32){c.fillStyle='rgba(88,58,28,.35)';c.fillRect(x,0,2,h)}
  }))
  const matting=mat('#c7ae78',{map:sedge})
  // Giường tre chiếu cói: chân tre, hai đòn dọc, nan ngang, chiếu trải trên cùng. Trả về cao độ mặt chiếu.
  const cot=(x0:number,x1:number,z0:number,z1:number,h:number)=>{
   const alongX=x1-x0>z1-z0,cx=(x0+x1)/2,cz=(z0+z1)/2,L=alongX?x1-x0:z1-z0,W=alongX?z1-z0:x1-x0
   for(const x of [x0+.05,x1-.05])for(const z of [z0+.05,z1-.05])cyl(.03,h,[x,h/2,z],bamboo)
   for(const s of [-1,1]){const r=cyl(.028,L,[alongX?cx:cx+s*(W/2-.04),h-.02,alongX?cz+s*(W/2-.04):cz],bamboo);r.rotation[alongX?'z':'x']=Math.PI/2}
   const slats=Math.round(L/.11)
   for(let i=0;i<slats;i++){const k=-L/2+(i+.5)*L/slats;box(alongX?[.07,.018,W-.04]:[W-.04,.018,.07],[alongX?cx+k:cx,h,alongX?cz:cz+k],bamboo)}
   box(alongX?[L-.06,.012,W-.08]:[W-.08,.012,L-.06],[cx,h+.016,cz],matting)
   return h+.022
  }
  const spot=(x:number,z:number,r:number)=>{const m=new T.Mesh(kit.track(new T.CircleGeometry(r,14)),oldBlood);m.rotation.set(-Math.PI/2,0,R()*3);m.scale.set(1,.55+R()*.5,1);m.position.set(x,passageFloor(zone,x,z)+.008,z);root.add(m)}
  const up=V(0,1,0),wa=V(0,0,0),wb=V(0,0,0)
  type Band={bone:string;dir:T.Vector3;r:number;len:number;sx?:number;sz?:number;shift?:number;bleed?:T.Vector3}
  // Cut bones collapse onto the joint after every pose; dressings follow the remaining limb and the wrapped body parts.
  const wound=(a:RigActor,cut:string[],stumps:[string,string,number,number][],bands:Band[]=[],flat=false)=>{
   const cuts=cut.map(n=>a.g.getObjectByName(n)).filter((b):b is T.Object3D=>!!b)
   // Lying patients keep straight legs: the shared idle clip bends the knees, which would lift a stump off the mat.
   const legs=(flat?['thigh_l','thigh_r','calf_l','calf_r','foot_l','foot_r']:[]).map(n=>a.g.getObjectByName(n)).filter((b):b is T.Object3D=>!!b).map(b=>({b,q:b.quaternion.clone()}))
   const st=stumps.map(([from,to,r,len])=>{
    const g=new T.Group();root.add(g)
    const c=new T.Mesh(kit.track(new T.CapsuleGeometry(r,len,4,14)),gauze);c.position.y=-len*.3;c.castShadow=true;g.add(c)
    const s=new T.Mesh(kit.track(new T.SphereGeometry(r*.82,14,10)),stain);s.position.y=len*.2+r*.6;s.scale.set(1,.4,1);g.add(s)
    return {from:a.g.getObjectByName(from),to:a.g.getObjectByName(to),g}
   })
   const bd=bands.map(b=>{
    const g=new T.Group();root.add(g);g.quaternion.setFromUnitVectors(up,b.dir)
    const c=new T.Mesh(kit.track(new T.CylinderGeometry(b.r,b.r*1.03,b.len,22)),gauze);c.scale.set(b.sx??1,1,b.sz??1);c.castShadow=true;g.add(c)
    if(b.bleed){const s=new T.Mesh(kit.track(new T.SphereGeometry(b.r*.42,14,10)),stain);s.position.copy(b.bleed);s.scale.setScalar(1).multiply(V(b.bleed.x?.32:1,.7,b.bleed.z?.32:1));g.add(s)}
    return {bone:a.g.getObjectByName(b.bone),shift:b.shift??0,dir:b.dir,g}
   })
   const prev=a.g.userData.afterPose
   a.g.userData.afterPose=()=>{
    if(typeof prev==='function')prev()
    for(const l of legs)l.b.quaternion.copy(l.q)
    for(const b of cuts)b.scale.setScalar(.001)
    a.g.updateMatrixWorld(true)
    for(const s of st){if(!s.from||!s.to)continue;s.from.getWorldPosition(wa);s.to.getWorldPosition(wb);s.g.position.copy(wb);s.g.quaternion.setFromUnitVectors(up,wb.sub(wa).normalize());s.to.getWorldPosition(s.g.position)}
    for(const b of bd)if(b.bone){b.bone.getWorldPosition(b.g.position);b.g.position.addScaledVector(b.dir,b.shift)}
   }
  }
  // 1 · Giường tre sát vách phải: chiến sĩ bị cụt chân phải dưới gối, nạng tre dựng cuối giường.
  const cotA=cot(2.05,2.72,-.72,1.15,.38)
  lump(.17,[2.385,cotA+.05,-.48],linen,.4).scale.x=1.25
  const amputee=person({body:'male',top:'#4c5a36',bottom:'#3d4a2b',style:'soldier',belt:'leather'});lying(amputee,2.385,cotA+.1,1.0,0);amputee.g.scale.setScalar(.9)
  wound(amputee,['calf_r'],[['thigh_r','calf_r',.068,.12]],[{bone:'lowerarm_l',dir:V(0,0,1),r:.05,len:.12,shift:.06,sx:1,sz:.85}],true)
  for(const [x,tilt] of [[2.78,.1],[2.84,.13]] as [number,number][]){const crutch=cyl(.017,1.22,[x,.6,1.3],bamboo);crutch.rotation.z=tilt}
  box([.1,.03,.05],[2.8,1.14,1.3],wood)
  spot(2.2,1.2,.11);spot(1.98,.42,.07)
  // 2 · Giường tre sát vách trước: du kích trúng đạn ở ngực, băng kín thân và đầu, chai dịch truyền treo cọc tre.
  const cotB=cot(-2.72,-.85,.62,1.28,.38)
  lump(.17,[-2.5,cotB+.05,.95],linen,.4).scale.z=1.25
  const shot=person({body:'male',top:'#b58a68',bottom:'#2b2924'});lying(shot,-1.02,cotB+.1,.95,Math.PI/2);shot.g.scale.setScalar(.9)
  wound(shot,[],[],[
   {bone:'spine_02',dir:V(-1,0,0),r:.15,len:.24,sx:.72,sz:1.02,bleed:V(.105,.02,-.03)},
   {bone:'Head',dir:V(-1,0,0),r:.098,len:.075,shift:.07,sx:.95,sz:.98,bleed:V(.088,.0,.03)},
  ],true)
  cyl(.022,1.55,[-2.66,.775,.5],bamboo);const hook=cyl(.014,.34,[-2.52,1.5,.5],bamboo);hook.rotation.z=Math.PI/2
  const drip=mat('#cfd9cf',{transparent:true,opacity:.55,roughness:.12}),fluid=mat('#d8cf9c',{transparent:true,opacity:.7,roughness:.2})
  const bottleIV=turned([[.001,0],[.05,0],[.053,.15],[.03,.19],[.018,.2],[.018,.24],[.001,.24]],-2.38,1.5,.5,drip);bottleIV.rotation.x=Math.PI
  cyl(.045,.1,[-2.38,1.37,.5],fluid)
  const line=new T.CatmullRomCurve3([V(-2.38,1.25,.5),V(-2.32,.95,.58),V(-2.2,.66,.7),V(-2.05,cotB+.12,.74)])
  root.add(new T.Mesh(kit.track(new T.TubeGeometry(line,24,.005,6,false)),drip))
  spot(-1.5,.5,.09);spot(-1.1,.48,.06)
  // 3 · Chõng tre thấp kê giữa vách sau: người mất cả hai chân, tấm chăn phẳng lặng nơi lẽ ra là đôi chân.
  const cotC=cot(-.27,.37,-2.72,-1.18,.12)
  lump(.16,[.05,cotC+.045,-2.58],linen,.4).scale.x=1.2
  const halfBody=person({body:'male',top:'#2e2a24',bottom:'#22201c',scarf:true});lying(halfBody,.05,cotC+.1,-1.25,0);halfBody.g.scale.setScalar(.9)
  wound(halfBody,['thigh_l','thigh_r'],[],[{bone:'Head',dir:V(0,0,-1),r:.098,len:.075,shift:.07,sx:.98,sz:.95,bleed:V(.03,0,.088)}])
  const coverC=mat('#5c5843',{map:muslin,side:T.DoubleSide})
  surface(coverC,(u,v)=>{
   const z=-2.3+1.04*u,side=(v-.5)*2,body=1-T.MathUtils.smoothstep(z,-2.02,-1.86)
   return V(.05+side*.34,cotC+.022+(.03+.15*body)*Math.max(0,1-side*side)+.005*Math.sin(u*31+v*5),z)
  })
  for(const [x,z,r] of [[.02,-1.83,.07],[.13,-1.8,.045]] as [number,number,number][]){const m=new T.Mesh(kit.track(new T.CircleGeometry(r,14)),stain);m.rotation.x=-Math.PI/2;m.position.set(x,cotC+.058,z);m.scale.set(1,.7,1);root.add(m)}
  spot(.5,-1.3,.08)
  // 4 · Băng ghế tre sát vách trái: người ngồi chờ, mất cẳng tay trái, băng còn rỉ máu.
  box([.38,.05,.66],[-2.52,.41,.15],bamboo);for(const z of [-.12,.42])for(const x of [-2.66,-2.38])cyl(.025,.4,[x,.2,z],bamboo)
  const waiting=person({body:'male',top:'#25221e',bottom:'#1d1c1a',scarf:true,idle:'Sitting_Idle_Loop'})
  waiting.g.position.set(-2.44,0,.15);waiting.g.rotation.y=Math.PI/2;waiting.g.userData.seatHeight=.46
  wound(waiting,['lowerarm_l'],[['upperarm_l','lowerarm_l',.046,.1]])
  spot(-2.2,-.05,.06)
  // Băng gạc đã dùng chờ giặt: rổ dưới chân giường số 1, vài cuộn thấm máu.
  place(root,'wicker_basket_02',[1.86,0,.9],{scale:.5})
  for(const [x,z] of [[1.83,.86],[1.9,.95],[1.86,.82]] as [number,number][]){const r=cyl(.035,.11,[x,.2,z],gauze);r.rotation.set(R(),R(),Math.PI/2);const s=lump(.022,[x+.01,.23,z],stain,.5);void s}
  // Thêm một ngọn đèn trên giá vách trước cho dãy giường phía cửa.
  box([.5,.03,.2],[-1.6,1.02,1.32],plank);tableLamp(-1.6,1.035,1.32,.85,.68)
  basin.name='basin'
  const trayHome=tray.position.clone(),clothHome=trayCloth.position.clone()
  const carried=V(0,0,0),landingFrom=V(0,0,0),cleanHand=V(0,0,0),forehead=V(2.17,.68,-2.10)
  let landing=false,landingYaw=0,careTime=0
  update=(t,dt,done,active,player,reduced)=>{
   const prepared=since(first.id,t,done),delivered=since(second.id,t,done)
   const progress=(elapsed:number|null,start:number,end:number)=>elapsed===null?0:reduced?1:seg(elapsed,start,end)
   if(!atmosphereAlert&&!reduced)careTime+=dt
   sheet.position.y=reduced?0:Math.sin(t*1.4)*.003
   const lift=progress(prepared,1.15,2.0),land=progress(delivered,0,.85)
   if(player)carried.set(player[0]+.34*Math.sin(playerHeading),.94,player[1]+.34*Math.cos(playerHeading))
   if(delivered===null){
    landing=false
    tray.position.copy(trayHome)
    if(player)tray.position.lerp(carried,lift)
    tray.rotation.y=playerHeading*lift
   }else{
    if(!landing){landingFrom.copy(tray.position);landingYaw=tray.rotation.y;landing=true}
    tray.position.lerpVectors(landingFrom,trayBed,land);tray.rotation.y=landingYaw*(1-land)
   }
   const folded=progress(prepared,0,1.1)
   cleanHand.copy(tray.position).add(V(-.025,.018,0))
   trayCloth.position.lerpVectors(clothHome,cleanHand,folded)
   trayCloth.position.y+=.10*Math.sin(folded*Math.PI)
   // One continuous handoff. Restoring a completed visit starts at the settled pose.
   const take=progress(delivered,1.45,2.65)
   const wash=reduced?0:Math.sin(careTime*1.2)*.03
   cleanHand.copy(forehead);cleanHand.x+=wash
   trayCloth.position.lerp(cleanHand,take)
   trayCloth.position.y+=.065*Math.sin(Math.PI*take)
   trayCloth.rotation.y=tray.rotation.y*folded
   const speaking=active==='NPC_CARER'
   carer.setIdle('Crouch_Idle_Loop');carer.setTalking(speaking&&!atmosphereAlert)
   const reach=V(2.01,.65,-1.97).lerp(trayCloth.position,progress(delivered,.85,1.45))
   trayCloth.scale.set(1-.34*take,1,1-.26*take)
   carer.grip(speaking?null:V(2.32,.51,-1.78),speaking?null:reach.clone().add(V(.02,.023,0)))
   carer.g.rotation.y=atmosphereAlert?-1.5:-2.62
   handsTarget=null
   if((active===first.id&&prepared===null)||(prepared!==null&&folded<1))handsTarget=trayCloth.position
   else if(prepared!==null&&player&&land<1)handsTarget=tray.position
  }
 }else{
  lamp(-2.75,.85,.2,1.35);lamp(2.75,.9,.4,1.05);tableLamp(2.65,.02,-.82,.65,.82)
  // Chum sành miệng mở (nhìn thấy mặt nước) để phân biệt với các chum đậy nắp dự trữ phía sau.
  const glaze=mat('#6a4529',{roughness:.42}),glazeLip=mat('#3e2717',{roughness:.5})
  const chum=(x:number,z:number,s:number,water:number)=>{
   const prof=[[.001,0],[.19,0],[.3,.12],[.36,.3],[.34,.46],[.27,.6],[.2,.66],[.235,.69],[.22,.71],[.185,.68],[.25,.6],[.32,.45],[.33,.3],[.27,.13],[.17,.04],[.001,.04]]
   const o=new T.Mesh(kit.track(new T.LatheGeometry(prof.map(([r,h])=>new T.Vector2(r*s,h*s)),32)),glaze);o.position.set(x,0,z);o.castShadow=o.receiveShadow=true;root.add(o)
   const lip=new T.Mesh(kit.track(new T.TorusGeometry(.225*s,.014*s,8,32)),glazeLip);lip.rotation.x=Math.PI/2;lip.position.set(x,.7*s,z);root.add(lip)
   return cyl(.25*s,.008,[x,water*s,z],waterMat)
  }
  const mainWater=chum(-1.3,-1.25,1,.58);void mainWater
  // Giá tre treo gàu múc: dây buộc vào xà ngang, gàu thả xuống chum rồi kéo lên.
  for(const side of [-1,1])cyl(.026,1.4,[-1.3+side*.42,.7,-1.25],bamboo)
  const dipBar=cyl(.024,.96,[-1.3,1.4,-1.25],bamboo);dipBar.rotation.z=Math.PI/2
  const rope=new T.Mesh(kit.track(new T.CylinderGeometry(.008,.008,1,6)),mat('#a58a5e'));root.add(rope)
  const bucket=place(root,'wooden_bucket_01',[-1.3,.85,-1.25],{scale:.45});const bucketWater=cyl(.07,.01,[0,.3,0],waterMat,.07,bucket as unknown as T.Object3D);bucketWater.visible=false
  const hangRope=()=>{const top=V(bucket.position.x,1.4,bucket.position.z),end=bucket.position.clone().add(V(0,.27,0));rope.position.copy(top).add(end).multiplyScalar(.5);rope.scale.set(1,Math.max(.01,top.distanceTo(end)),1)}
  hangRope()
  // two marked uses: a jar beside a small cooking pot (kitchen) and a jar beside folded cloth (care) — no numbers claimed
  const jars:{level:T.Mesh;x:number}[]=[]
  for(const [x,mark] of [[1,'kitchen'],[1.6,'care']] as [number,string][]){const lv=chum(x,-2.05,.75,.3);jars.push({level:lv,x});if(mark==='kitchen')place(root,'pot_enamel_01',[x-.05,0,-1.6],{scale:.55});else for(let k=0;k<3;k++)box([.24-k*.01,.025,.18],[x+k*.006,.013+k*.026,-1.6],cloth)}
  for(let i=0;i<5;i++)place(root,'ceramic_pot',[-2.4+i*.6,0,-2.6],{scale:.85+((i*37)%5)*.06})
  place(root,'wicker_basket_02',[2.6,0,.5],{scale:.75})
  // ---- Nguồn nước & đời sống, Củ Chi 01/1967 (phục dựng diễn giải). Nguồn đã đối chiếu: giếng ngầm ở khu Bến Dược
  // được ghi nhận sâu ~15 m, cấp nước uống và sinh hoạt cho cả khu (Đại Đoàn Kết); giếng phải đào dưới lòng đất vì
  // giếng trên mặt dễ bị đầu độc, gài bẫy; nước luôn khan hiếm. Vị trí, kích thước và đồ vật trong phòng là minh họa.
  const linenW=mat('#e2d8c2'),wet=mat('#2c2620',{roughness:.35}),clay=mat('#8a6a4c'),coconut=mat('#5b3a22',{roughness:.8})
  const alu=mat('#a8aba6',{roughness:.38,metalness:.55}),olive=mat('#4d5634'),blackCloth=mat('#1d1b19',{side:T.DoubleSide}),brownCloth=mat('#4a3426',{side:T.DoubleSide})
  const checkTex=kit.track(canvasTexture(64,64,(c,w,h)=>{c.fillStyle='#e9e4d6';c.fillRect(0,0,w,h);c.fillStyle='#1c1a18';for(let y=0;y<h;y+=16)for(let x=0;x<w;x+=16)if((x+y)/16%2===0)c.fillRect(x,y,16,16);c.fillStyle='rgba(28,26,24,.55)';for(let i=0;i<w;i+=16){c.fillRect(i+6,0,4,h);c.fillRect(0,i+6,w,4)}}))
  const scarfCloth=mat('#ffffff',{map:checkTex,side:T.DoubleSide})
  const turnedW=(profile:number[][],at:[number,number,number],m:T.Material)=>{const o=new T.Mesh(kit.track(new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),28)),m);o.position.set(...at);o.castShadow=o.receiveShadow=true;root.add(o);return o}
  const ring=(radius:number,thickness:number,x:number,y:number,z:number,m:T.Material)=>{const o=new T.Mesh(kit.track(new T.TorusGeometry(radius,thickness,8,32)),m);o.rotation.x=Math.PI/2;o.position.set(x,y,z);root.add(o);return o}
  const sheetW=(m:T.Material,point:(u:number,v:number)=>T.Vector3)=>{const cols=16,rows=12,g=kit.track(new T.PlaneGeometry(1,1,cols,rows)),a=g.attributes.position;for(let r=0;r<=rows;r++)for(let c=0;c<=cols;c++){const p=point(c/cols,r/rows);a.setXYZ(r*(cols+1)+c,p.x,p.y,p.z)}g.computeVertexNormals();const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;root.add(o);return o}
  const ropeMat=mat('#a58a5e'),ropeSeg=new T.Mesh(kit.track(new T.CylinderGeometry(.011,.011,1,6)),ropeMat);root.add(ropeSeg)
  const ropeTo=new T.Mesh(ropeSeg.geometry,ropeMat);root.add(ropeTo)
  const stretch=(o:T.Mesh,a:T.Vector3,b:T.Vector3)=>{o.position.copy(a).add(b).multiplyScalar(.5);o.scale.set(1,Math.max(.01,a.distanceTo(b)),1);o.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize())}

  // 1 · Giếng ngầm: thành giếng đất nện bó tre, miệng tối sâu, khung tre và ròng rọc kéo gàu.
  const W=V(1.45,0,.45)
  turnedW([[.30,0],[.43,0],[.45,.30],[.42,.38],[.30,.38],[.30,0]],[W.x,0,W.z],clay)
  for(let i=0;i<14;i++){const a=i/14*Math.PI*2,s=cyl(.022,.36,[W.x+Math.cos(a)*.445,.18,W.z+Math.sin(a)*.445],bamboo);s.rotation.y=a}
  for(const y of [.1,.3])ring(.452,.012,W.x,y,W.z,dark)
  const shaftTex=kit.track(canvasTexture(16,128,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#5b4532');g.addColorStop(.55,'#1d150f');g.addColorStop(1,'#030202');c.fillStyle=g;c.fillRect(0,0,w,h)}))
  const shaft=new T.Mesh(kit.track(new T.CylinderGeometry(.3,.3,.37,24,1,true)),mat('#ffffff',{map:shaftTex,side:T.BackSide}));shaft.position.set(W.x,.195,W.z);root.add(shaft)
  const deep=new T.Mesh(kit.track(new T.CircleGeometry(.3,24)),mat('#020101'));deep.rotation.x=-Math.PI/2;deep.position.set(W.x,.02,W.z);root.add(deep)
  const glint=new T.Mesh(kit.track(new T.CircleGeometry(.12,20)),mat('#10171a',{roughness:.05,metalness:.3}));glint.rotation.x=-Math.PI/2;glint.position.set(W.x+.03,.025,W.z-.02);root.add(glint)
  // nắp gỗ ghép khép một nửa miệng giếng khi không dùng
  const lid=box([.62,.03,.3],[W.x,.40,W.z-.17],plank);lid.rotation.y=.08
  for(const x of [-.2,0,.2])box([.03,.035,.3],[x,.02,0],wood,lid)
  for(const side of [-1,1])cyl(.03,1.9,[W.x+side*.5,.95,W.z],bamboo)
  const bar=cyl(.028,1.12,[W.x,1.82,W.z],bamboo);bar.rotation.z=Math.PI/2
  for(const side of [-1,1]){const brace=cyl(.018,.5,[W.x+side*.38,1.62,W.z],bamboo);brace.rotation.z=side*.7}
  const pulley=cyl(.075,.04,[W.x,1.72,W.z],wood);pulley.rotation.x=Math.PI/2;ring(.075,.012,W.x,1.72,W.z,dark).rotation.x=0
  const wellBucket=place(root,'wooden_bucket_01',[W.x,.1,W.z],{scale:.38}) as unknown as T.Object3D
  const wellWater=cyl(.075,.01,[0,.28,0],waterMat,.075,wellBucket)
  // gàu vừa kéo lên đặt trên thành giếng, gáo dừa bên cạnh
  const ladle=(at:[number,number,number],yaw:number)=>{const g=new T.Group();g.position.set(...at);g.rotation.y=yaw;root.add(g);const shell=new T.Mesh(kit.track(new T.SphereGeometry(.065,16,8,0,Math.PI*2,Math.PI/2,Math.PI/2)),coconut);shell.castShadow=true;g.add(shell);shell.position.y=.065;const h=cyl(.009,.34,[.2,.08,0],wood,undefined,g);h.rotation.z=Math.PI/2-.25;return g}
  ladle([W.x-.36,.39,W.z+.12],.4)
  const hauler=person({body:'male',top:'#26231f',bottom:'#1e1d1b',scarf:true,sample:true});hauler.g.position.set(W.x,0,W.z+.55);hauler.g.rotation.y=Math.PI
  const gripL=V(0,0,0),gripR=V(0,0,0),top=V(W.x,1.72,W.z),bucketTop=V(0,0,0)
  let haulTime=0
  const wellUpdate=(dt:number,reduced:boolean)=>{
   if(!reduced)haulTime+=dt
   const cycle=haulTime%10,saw=(k:number)=>k-Math.floor(k)
   const up=cycle<4?cycle/4:cycle<5.6?1:cycle<9?1-(cycle-5.6)/3.4:0
   const pulling=cycle<4,phase=haulTime*1.1
   const hL=pulling?1.32-.34*saw(phase):1.12,hR=pulling?1.32-.34*saw(phase+.5):1.02
   gripL.set(W.x-.05,hL,W.z+.2);gripR.set(W.x+.05,hR,W.z+.18)
   hauler.grip(gripL,gripR)
   wellBucket.position.set(W.x,.04+up*.86,W.z);wellBucket.rotation.y=Math.sin(haulTime*.7)*.25
   wellWater.visible=up>.08
   bucketTop.copy(wellBucket.position).add(V(0,.3,0));stretch(ropeSeg,bucketTop,top)
   stretch(ropeTo,top,V(W.x,Math.max(hL,hR)+.02,W.z+.19))
   hauler.setIdle('Idle_Loop')
  }

  // 2 · Góc giặt và thoát nước: chậu gỗ, ván giặt, rãnh dẫn nước thải vào hố thấm có vỉ tre; quần áo phơi sát vách.
  const tub=turnedW([[.001,0],[.28,0],[.33,.17],[.31,.18],[.26,.025],[.001,.025]],[-2.05,0,.78],mat('#8a6340'))
  cyl(.27,.008,[-2.05,.12,.78],waterMat);void tub
  lump(.11,[-2.12,.12,.74],blackCloth,.45);lump(.08,[-1.96,.13,.86],brownCloth,.45)
  // ván giặt gỗ sáng màu, khía ngang rõ, tựa vào thành chậu
  const boardWood=mat('#b48e62')
  const board=box([.26,.52,.022],[-1.73,.25,.9],boardWood);board.rotation.set(-.42,.5,0)
  for(let i=0;i<10;i++){const r=cyl(.011,.22,[0,-.19+i*.042,.013],boardWood,undefined,board);r.rotation.z=Math.PI/2}
  // xà phòng bánh và bàn chải trên mép chậu
  box([.07,.03,.045],[-1.8,.185,.62],mat('#d9cfa4'))
  const drain=box([.07,.008,.62],[-2.38,.004,1.0],wet);drain.rotation.y=.75
  const sump=new T.Mesh(kit.track(new T.CircleGeometry(.14,18)),mat('#080605'));sump.rotation.x=-Math.PI/2;sump.position.set(-2.62,.006,1.2);root.add(sump)
  for(const dz of [-.09,-.03,.03,.09]){const s=cyl(.012,.3,[-2.62,.016,1.2+dz],bamboo);s.rotation.z=Math.PI/2}
  const line=new T.CatmullRomCurve3([V(-2.85,1.34,1.3),V(-2.05,1.27,1.3),V(-1.2,1.34,1.3)])
  root.add(new T.Mesh(kit.track(new T.TubeGeometry(line,20,.008,6,false)),ropeMat))
  // quần áo cắt theo dáng thật: áo bà ba, quần, khăn rằn (alpha theo hình), kẹp bằng que tre
  const garment=(draw:(c:CanvasRenderingContext2D,w:number,h:number)=>void)=>kit.track(canvasTexture(128,128,(c,w,h)=>{c.fillStyle='#000';c.fillRect(0,0,w,h);c.fillStyle='#fff';draw(c,w,h)}))
  const shirtA=garment((c)=>{c.beginPath();c.moveTo(34,6);c.lineTo(54,6);c.lineTo(64,16);c.lineTo(74,6);c.lineTo(94,6);c.lineTo(126,22);c.lineTo(118,52);c.lineTo(98,42);c.lineTo(98,124);c.lineTo(30,124);c.lineTo(30,42);c.lineTo(10,52);c.lineTo(2,22);c.closePath();c.fill()})
  const pantsA=garment((c)=>{c.fillRect(24,4,80,16);c.beginPath();c.moveTo(24,18);c.lineTo(104,18);c.lineTo(110,124);c.lineTo(70,124);c.lineTo(64,46);c.lineTo(58,124);c.lineTo(18,124);c.closePath();c.fill()})
  const scarfA=garment((c,w,h)=>{c.fillRect(10,0,w-20,h-14);for(let x=12;x<w-12;x+=6)c.fillRect(x,h-14,3,12)})
  const clothes:[number,number,number,T.Material,T.Texture][]=[[.06,.22,.5,blackCloth,shirtA],[.34,.18,.52,brownCloth,pantsA],[.6,.15,.48,scarfCloth,scarfA]]
  for(const [start,width,length,m,alpha] of clothes){
   const cm=(m as T.MeshStandardMaterial).clone();cm.alphaMap=alpha;cm.alphaTest=.5;cm.side=T.DoubleSide;kit.track(cm)
   sheetW(cm,(u,v)=>{const p=line.getPoint(start+width*u);return V(p.x,p.y-.01-v*(length+.02*Math.cos(u*6)),p.z-.012-.012*Math.sin(u*12)*(.4+v))})
   for(const k of [.15,.85]){const p=line.getPoint(start+width*k);box([.012,.05,.012],[p.x,p.y,p.z-.012],bamboo)}
  }

  // 3 · Giá tre sát vách phải: ấm nhôm nước đã đun sôi, chén, gáo dừa, bi-đông chờ chiến sĩ đổ đầy mang theo.
  for(const z of [-1.45,-.35])cyl(.03,1.45,[2.84,.725,z],bamboo)
  for(const y of [.78,1.22])box([.3,.03,1.2],[2.72,y,-.9],bamboo)
  turnedW([[.001,0],[.085,0],[.1,.07],[.09,.13],[.05,.15],[.03,.165],[.001,.165]],[2.7,.795,-1.25],alu)
  const spout=cyl(.012,.12,[2.62,.88,-1.25],alu,.018);spout.rotation.z=.9
  const handle=new T.Mesh(kit.track(new T.TorusGeometry(.06,.007,6,16,Math.PI)),alu);handle.position.set(2.7,.95,-1.25);handle.rotation.y=Math.PI/2;root.add(handle)
  box([.24,.012,.34],[2.7,.8,-.85],plank)
  for(const [dx,dz] of [[-.06,-.95],[.06,-.95],[-.06,-.78],[.06,-.78]] as [number,number][])turnedW([[.001,0],[.028,0],[.036,.05],[.032,.052],[.001,.008]],[2.7+dx,.806,dz],linenW)
  // gáo dừa đặt ngửa, cán nằm dọc theo mặt giá
  for(const z of [-1.3,-.95,-.6]){const g=ladle([2.7,1.235,z],Math.PI/2);g.scale.setScalar(.85)}
  // khăn sạch gấp chồng
  for(let k=0;k<3;k++)box([.17,.022,.13],[2.72+k*.004,1.247+k*.023,-.42],k===1?mat('#cfc3a8'):linenW)
  // xà tre treo bi-đông dưới mép giá trên
  const peg=cyl(.014,1.1,[2.6,1.17,-.9],bamboo);peg.rotation.x=Math.PI/2
  for(const z of [-1.2,-.95,-.7]){
   const can=cyl(.048,.15,[2.6,1.0,z],olive,.052);can.scale.z=.6
   cyl(.016,.03,[2.6,1.09,z],dark)
   for(const dz of [-.03,.03]){const s=cyl(.005,.1,[2.6,1.125,z+dz],dark);s.rotation.x=dz>0?-.25:.25}
  }
  // ống bương đựng nước: tre xanh già, có đốt, miệng hở thấy nước, nút lá chuối; bó dây đứng sát vách
  const bamboo2=mat('#8f8a4c',{roughness:.6}),leaf=mat('#4f6a2e')
  for(const [z,h,plug] of [[-.04,1.02,true],[.06,.94,false],[.16,1.08,true],[.1,.88,false]] as [number,number,boolean][]){
   const x=2.76,tube=cyl(.038,h,[x,h/2,z],bamboo2);void tube
   for(const k of [.33,.66])ring(.04,.006,x,h*k,z,mat('#6d6a38'))
   if(plug){const p=cyl(.03,.06,[x,h+.025,z],leaf,.04);void p}else cyl(.032,.004,[x,h-.01,z],waterMat)
  }
  for(const y of [.3,.65])ring(.13,.008,2.76,y,.06,ropeMat)

  // 4 · Quang gánh treo vách: đòn gánh gác trên hai chốt tre, hai thùng nước treo bằng dây quang.
  for(const x of [2.05,2.75]){const p=cyl(.018,.16,[x,.98,-2.84],wood);p.rotation.x=Math.PI/2}
  const pole=cyl(.026,1.1,[2.4,1.02,-2.8],bamboo);pole.rotation.z=Math.PI/2
  for(const x of [2.1,2.7]){
   place(root,'wooden_bucket_01',[x,.32,-2.72],{scale:.42})
   for(const dx of [-.09,.09]){const r=new T.Mesh(kit.track(new T.CylinderGeometry(.006,.006,1,5)),ropeMat);const a=V(x,1.0,-2.8),b=V(x+dx,.58,-2.72);r.position.copy(a).add(b).multiplyScalar(.5);r.scale.y=a.distanceTo(b);r.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());root.add(r)}
  }  // 5 · Vài vũng ẩm và giọt nước quanh chỗ múc — nền đất luôn ướt ở nơi lấy nước.
  for(const [x,z,r] of [[W.x-.55,W.z+.1,.16],[-1.0,-1.0,.2],[-2.15,.45,.14],[1.3,-1.6,.12]] as [number,number,number][]){const m=new T.Mesh(kit.track(new T.CircleGeometry(r,16)),mat('#3b2c20',{transparent:true,opacity:.32,roughness:.12,depthWrite:false}));m.rotation.set(-Math.PI/2,0,R()*3);m.scale.set(1,.6+R()*.4,1);m.position.set(x,passageFloor(zone,x,z)+.007,z);root.add(m)}
  // Bảng gỗ khắc chữ phấn kiểu bảng chú thích bảo tàng: gọi tên và công dụng từng cụm vật dụng.
  const tag=(lines:string[],at:[number,number,number],yaw:number,w=.46,stake=false)=>{
   const tex=kit.track(canvasTexture(512,lines.length>1?176:112,(c,cw,ch)=>{
    c.fillStyle='#4a3524';c.fillRect(0,0,cw,ch)
    for(let y=0;y<ch;y+=7){c.fillStyle=`rgba(0,0,0,${.06+.05*Math.sin(y*.9)})`;c.fillRect(0,y,cw,3)}
    c.strokeStyle='#2a1d13';c.lineWidth=8;c.strokeRect(4,4,cw-8,ch-8)
    c.fillStyle='#f1e6c8';c.textAlign='center';c.textBaseline='middle'
    lines.forEach((t,i)=>{let size=i===0?46:34;c.font=`bold ${size}px "Be Vietnam Pro", Arial, sans-serif`;while(c.measureText(t).width>cw-36&&size>18){size-=2;c.font=`bold ${size}px "Be Vietnam Pro", Arial, sans-serif`}c.fillText(t,cw/2,lines.length>1?(i===0?56:124):ch/2)})
   }))
   w*=1.25
   const h=w*(lines.length>1?176:112)/512,g=new T.Group();g.position.set(...at);g.rotation.y=yaw;root.add(g)
   const plate=new T.Mesh(kit.track(new T.PlaneGeometry(w,h)),mat('#ffffff',{map:tex,roughness:.9,emissive:'#ffffff',emissiveMap:tex,emissiveIntensity:.42}));g.add(plate)
   const back=box([w+.02,h+.02,.012],[0,0,-.008],wood,g);void back
   if(stake)cyl(.012,at[1],[0,-at[1]/2,-.012],wood,undefined,g)
  }
  tag(['GIẾNG NGẦM','Kéo nước bằng ròng rọc · nước uống & sinh hoạt'],[W.x,1.56,W.z-.04],Math.PI,.6)
  tag(['CHUM LẮNG NƯỚC','Múc bằng gàu treo, để nước trong lắng cặn'],[-1.3,1.56,-1.22],1.1,.52)
  tag(['NƯỚC CHO BẾP'],[1,.68,-1.72],.25,.3,true)
  tag(['NƯỚC CHO CHĂM SÓC'],[1.6,.68,-1.72],-.25,.34,true)
  tag(['CHUM DỰ TRỮ ĐẬY NẮP','Giữ sạch, tránh đất rơi và côn trùng'],[-1.2,1.0,-2.86],0,.6)
  tag(['NƯỚC ĐÃ ĐUN SÔI','Rót vào bi-đông mang theo khi chiến đấu'],[2.56,1.42,-.9],-Math.PI/2,.52)
  tag(['ỐNG BƯƠNG ĐỰNG NƯỚC'],[2.84,1.3,.06],-Math.PI/2,.4)
  tag(['QUANG GÁNH NƯỚC'],[2.4,1.3,-2.86],0,.42)
  tag(['GIẶT GIŨ · PHƠI ĐỒ'],[-1.55,.55,.5],2.2,.36,true)
  tag(['HỐ THẤM NƯỚC THẢI'],[-2.3,.42,1.05],2.4,.34,true)
  tableLamp(-1.0,1.0,1.33,.7,.62);box([.36,.03,.16],[-1.0,.985,1.34],plank)
  const carrier=person({body:'female',top:'#1f1e1c',bottom:'#191817',scarf:true,sample:true});carrier.g.position.set(-.6,0,-2.05)
  targets.NPC_WATER=carrier.g;carrier.g.userData.interactionBone=carrier.g.getObjectByName('spine_03')
  const pail=place(root,'wooden_bucket_01',[-.6,.4,-2.05],{scale:.4})
  let pailFull=false
  // she ladles from a back storage jar into her pail and tops up another — away from the player's station
  carrier.g.position.set(-2.3,0,-2.05)
  const carrierR=routine(carrier,[
   {d:2.2,face:[-2.4,-2.6],idle:'PickUp_Table',reach:()=>V(-2.38,.55,-2.45),enter:()=>{pail.position.set(-2.1,.4,-2.25)},exit:()=>{pailFull=true}},
   {d:2.2,to:[-.15,-2.05],carry:pail},
   {d:1.8,face:[0,-2.6],idle:'PickUp_Table',reach:()=>V(0,.55,-2.45),carry:pail,exit:()=>{pailFull=false}},
   {d:2.2,to:[-2.3,-2.05],carry:pail},{d:2.4,face:[-.5,-1],talk:true}],1)
  const bucketHome=bucket.position.clone()
  update=(t,_dt,done,active,player,reduced)=>{
   const a=since(first.id,t,done),b=since(second.id,t,done)
   handsTarget=null
   // lower the bucket into the jar on the rope, raise it full
   const down=a===null?0:seg(a,.2,1.2)*(1-seg(a,1.6,2.6))
   bucket.position.copy(bucketHome).add(V(0,-down*.45,0));hangRope();bucketWater.visible=a!==null&&a>1.3
   if(active===first.id&&a===null)handsTarget=V(-1.3,1.25,-1.15)
   if(a!==null&&a<2.8)handsTarget=V(-1.3,1.2-down*.25,-1.15)
   // carry it to the two jars and pour into each; levels rise
   if(active===second.id&&b===null&&a!==null)handsTarget=bucket.position.clone().add(V(0,.2,0))
   if(b!==null){const toK=seg(b,0,1.4),p1=seg(b,1.4,2.2),toC=seg(b,2.4,3.2),p2=seg(b,3.2,4)
    const at=V(-1.3,.85,-1.25).lerp(V(1,.75,-1.85),toK).lerp(V(1.6,.75,-1.85),toC);bucket.position.copy(at);bucket.rotation.x=-(p1*(1-toC)+p2)*.9
    bucketWater.visible=p2<1;jars[0].level.position.y=.22+p1*.18;jars[1].level.position.y=.22+p2*.18
    if(b<4.4)handsTarget=bucket.position.clone().add(V(0,.18,0));rope.visible=false}
   else{jars[0].level.position.y=.22;jars[1].level.position.y=.22}
   const near=player&&Math.hypot(player[0]-carrier.g.position.x,player[1]-carrier.g.position.z)<1.2
   carrierR.tick(t);carrier.setTalking(!!near||carrierR.step.talk===true);void pailFull
   wellUpdate(_dt,!!reduced)
  }
 }
 const inside=(x:number,y:number,z:number)=>insidePassage(zone,x,y,z)||(Math.abs(x)<1.18&&z>2.6&&z<3.47&&y>.05&&y<1.17)||(y>.05&&((Math.abs(x)<2.9&&z>-2.9&&z<1.35&&y<vaultY(x,z)-.12)||(Math.abs(x)<.48&&z>=1.35&&z<3.45&&y<1.17)))
 return {floor,heightAt:()=>0,targets,endpoints:new Map(),pipes:[],links:[],camera:{position:[0,1,2.8],target:[0,.9,0],min:.7,max:2.2,polar:2.6},inside,
  hands:()=>handsTarget,
  update:(t,dt,st)=>{playerHeading=st.heading??0;atmosphereAlert=(kitchen||meeting||rest||care)&&st.atmosphere==='ALERT';update(t,dt,st.completed??[],st.active,st.player??null,st.reduced,st.kitchenLidOpen);for(const l of oilLamps)l.update(t,st.reduced);firstUpdate=false}}
}
