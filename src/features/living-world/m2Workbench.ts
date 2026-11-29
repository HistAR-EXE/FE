import * as T from 'three'
import type {Kit} from '../time-portal/tunnel3d/kit'

export type WorkKind='rice'|'sandal'|'weave'|'dig'|'rhythm'|'parcel'|'writing'
type WorkState={active?:string|null;completed?:readonly string[];reduced?:boolean;paused?:boolean;hidden?:boolean}
type WorkActor={g:T.Object3D;reach:(v:T.Vector3|null)=>void;grip?:(l:T.Vector3|null,r:T.Vector3|null)=>void;setIdle?:(clip:string)=>void;setCrouch?:(on:boolean)=>void;setTalking?:(on:boolean)=>void}
type WorkStation={id:string;object:T.Object3D;height?:number;offset?:[number,number,number];carry?:boolean}

/** Only visible, unpaused time advances the illustrative routine. Never writes gameplay state. */
export function createWorkClock(){
 let elapsed=0
 return {advance(dt:number,state:WorkState){if(!state.reduced&&!state.paused&&!state.hidden&&Number.isFinite(dt))elapsed+=T.MathUtils.clamp(dt,0,.1);return elapsed}}
}

/** Original tool geometry and local paths layered on the existing two-hand rig. */
export function createWorkbench({actor,kit,kind,stations}:{actor:WorkActor;kit:Kit;kind:WorkKind;stations:readonly WorkStation[]}){
 if(!stations.length)throw new Error('A workbench needs a station')
 const root=new T.Group();root.name='authored-work-'+kind
 const left=new T.Group(),right=new T.Group();left.name='left-grip';right.name='right-grip';root.add(left,right)
 const wood=kit.track(new T.MeshStandardMaterial({color:'#ad8d5f',roughness:.88})),dark=kit.track(new T.MeshStandardMaterial({color:'#48453b',roughness:.8})),paper=kit.track(new T.MeshStandardMaterial({color:'#d7c69e',roughness:.95}))
 const add=(geo:T.BufferGeometry,material:T.Material,parent:T.Object3D)=>{const m=new T.Mesh(kit.track(geo),material);m.castShadow=true;parent.add(m);return m}
 const rod=(parent:T.Object3D,length:number,r=.012)=>{const m=add(new T.CylinderGeometry(r,r,length,8),wood,parent);m.rotation.z=Math.PI/2;return m}
 // Each handle owns its prop; world-space IK goals are read from the same transforms.
 if(kind==='rice'){
  // Authentic Cu Chi rice-paper tools: right hand holds coconut-shell batter ladle (gáo dừa cán tre);
  // left hand holds cloth-wrapped bamboo lifting roller (ống tre vớt bánh tráng — Photo 4)
  const ladleShaft=rod(right,.28,.009);ladleShaft.position.x=.06
  const coconutShell=add(new T.SphereGeometry(.052,14,10,0,Math.PI*2,0,Math.PI*.58),dark,right)
  coconutShell.position.set(.18,-.012,0);coconutShell.rotation.x=Math.PI
  const batterFill=add(new T.CircleGeometry(.046,14),kit.track(new T.MeshStandardMaterial({color:'#faf7ef',roughness:.35})),right)
  batterFill.position.set(.18,.002,0);batterFill.rotation.x=-Math.PI/2
  const rollerTube=add(new T.CylinderGeometry(.016,.016,.38,10),kit.track(new T.MeshStandardMaterial({color:'#efeada',roughness:.85})),left)
  rollerTube.rotation.z=Math.PI/2;rollerTube.position.x=-.08
 }
 else if(kind==='sandal'){
  // Right hand holds wooden-handled iron strap awl (dùi kẹp quai dép) + black rubber strap; left hand steadies grooved sole
  const awlHandle=rod(right,.11,.011);awlHandle.position.x=.03
  const awlBlade=add(new T.CylinderGeometry(.003,.0018,.11,7),kit.track(new T.MeshStandardMaterial({color:'#8a9094',roughness:.38,metalness:.65})),right)
  awlBlade.rotation.z=Math.PI/2;awlBlade.position.x=.13
  const strap=add(new T.TorusGeometry(.062,.009,6,14,Math.PI),dark,right);strap.rotation.x=Math.PI/2;strap.position.x=.11
  const heldSole=add(new T.BoxGeometry(.095,.018,.21),kit.track(new T.MeshStandardMaterial({color:'#232220',roughness:.82})),left)
  heldSole.position.set(-.04,-.01,.04)
 }
 else if(kind==='weave'){
  // Thin flexible golden bamboo splints (nan tre vót mảnh 3.5mm) held low over the sedge mat (Image 2!)
  const thinBamboo=kit.track(new T.MeshStandardMaterial({color:'#c8ab6e',roughness:.74}))
  const rStrip=add(new T.BoxGeometry(.34,.0035,.011),thinBamboo,right);rStrip.position.set(.06,0,.03);rStrip.rotation.set(.12,.28,-.18)
  const lStrip=add(new T.BoxGeometry(.28,.0035,.011),thinBamboo,left);lStrip.position.set(-.05,0,.02);lStrip.rotation.set(.08,-.24,.14)
 }
 else if(kind==='dig'){
  // Authentic Cu Chi woven bamboo earth-scoop ("chiếc ki đan tre xúc đất đỏ") held with two hands at the shaft rim!
  const scoopGroup=new T.Group();scoopGroup.position.set(-.05,-.04,.08);right.add(scoopGroup)
  const kiBody=add(new T.CylinderGeometry(.15,.11,.08,14,1,false,0,Math.PI*1.35),wood,scoopGroup)
  kiBody.rotation.set(Math.PI/2,0,-Math.PI*.68);kiBody.scale.set(1,1.25,.55)
  const kiRim=add(new T.TorusGeometry(.14,.01,6,14,Math.PI*1.3),kit.track(new T.MeshStandardMaterial({color:'#dfc13a',roughness:.68})),scoopGroup)
  kiRim.rotation.set(.35,0,-Math.PI*.15)
  const kiClay=add(new T.SphereGeometry(.095,10,8),kit.track(new T.MeshStandardMaterial({color:'#7a4c32',roughness:.96})),scoopGroup)
  kiClay.scale.set(1.1,.45,1.2);kiClay.position.set(0,.01,.02)
 }
 else if(kind==='rhythm'){rod(left,.23);rod(right,.23)}
 else if(kind==='parcel'){const parcel=add(new T.BoxGeometry(.22,.12,.17),paper,root);parcel.position.set(0,.8,-.12);const tie=add(new T.BoxGeometry(.025,.125,.175),wood,parcel);tie.position.y=0}
 else {const pencil=rod(right,.16,.006);pencil.rotation.z=.7;const sheet=add(new T.BoxGeometry(.27,.008,.18),paper,left);sheet.position.x=-.12}
 const carry=new T.Group();root.add(carry)
 if(kind==='dig'){
  const basket=add(new T.CylinderGeometry(.18,.13,.2,16,1,true),wood,carry);basket.position.y=.58
  const rim=add(new T.TorusGeometry(.18,.014,6,20),wood,carry);rim.rotation.x=Math.PI/2;rim.position.y=.68
  const soilMaterial=kit.track(new T.MeshStandardMaterial({color:'#795137',roughness:1}))
  const soil=add(new T.SphereGeometry(.165,12,6),soilMaterial,carry);soil.scale.y=.2;soil.position.y=.68
 }
 const clock=createWorkClock(),goal=new T.Vector3(),local=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3()
 let selected=stations[0],initialized=false
 const height=kind==='weave'?.34:kind==='rhythm'?1.06:kind==='parcel'?.8:kind==='writing'?.6:.54
 const idle=kind==='rhythm'||kind==='parcel'?'Idle_Loop':kind==='weave'?'Fixing_Kneeling':kind==='writing'?'Sitting_Idle_Loop':'Crouch_Idle_Loop'
 const update=(dt:number,state:WorkState)=>{
  const wanted=stations.find(s=>s.id===state.active)
  if(wanted)selected=wanted
  if(root.parent!==selected.object)selected.object.add(root)
  root.position.y=(selected.height??height)-height
  selected.object.updateWorldMatrix(true,false)
  local.fromArray(selected.offset??[0,0,kind==='parcel'?-.35:-.5]);selected.object.localToWorld(goal.copy(local))
  if(!initialized||state.reduced){actor.g.parent?.worldToLocal(goal);actor.g.position.copy(goal);initialized=true}
  else {
   actor.g.parent?.worldToLocal(goal)
   const distance=actor.g.position.distanceTo(goal)
   if(distance>.015&&!state.paused&&!state.hidden)actor.g.position.lerp(goal,Math.min(1,Math.max(0,dt)*.9/distance))
  }
  const traveling=actor.g.position.distanceTo(goal)>.02
  const worldCentre=selected.object.getWorldPosition(a),worldActor=actor.g.getWorldPosition(b)
  if(!state.paused)actor.g.rotation.y=Math.atan2(worldCentre.x-worldActor.x,worldCentre.z-worldActor.z)
  const stationH=selected.height??height
  const activeIdle=kind==='rice'?(stationH>=.64?'Idle_Loop':'Sitting_Idle_Loop'):idle
  actor.setIdle?.(state.paused?(kind==='writing'||(kind==='rice'&&stationH<.64)?'Sitting_Idle_Loop':'Idle_Loop'):activeIdle);actor.setCrouch?.(false)
  const elapsed=clock.advance(dt,{...state,paused:state.paused||traveling}),wave=state.reduced?0:Math.sin(elapsed*2.1),sway=state.reduced?0:Math.cos(elapsed*2.1)
  const y=height,z=kind==='writing'?-.3:kind==='rhythm'?-.15:kind==='rice'&&stationH<.64?-.22:-.12
  left.position.set(kind==='rice'?-.14:-.12,y,z);right.position.set(.12,y+(kind==='rice'?.03:.06),z)
  if(kind==='rice'){
   if(stationH<.64){right.position.x+=wave*.075;right.position.z+=sway*.065;left.position.y+=Math.max(0,-wave)*.03}
   else{left.position.z+=sway*.06;right.position.z+=sway*.06;left.position.y+=wave*.025;right.position.y+=wave*.025}
  }
  if(kind==='sandal'){right.position.y+=wave*.045;right.rotation.z=wave*.18}
  if(kind==='weave'){right.position.x+=wave*.055;right.position.z+=sway*.03;left.position.y+=wave*.012}
  if(kind==='dig'){left.position.set(-.11,y+.04+wave*.035,z-.04);right.position.set(.11,y+.06+wave*.035,z-.04);right.rotation.z=wave*.1}
  if(kind==='rhythm'){left.position.y+=wave*.07;right.position.y-=wave*.07;left.rotation.z=wave*.3;right.rotation.z=-wave*.3}
  if(kind==='writing'){right.position.x+=wave*.035;right.position.z+=sway*.025;right.rotation.y=wave*.15}
  carry.visible=!!selected.carry
  for(const hand of [left,right])for(const prop of hand.children)prop.visible=!selected.carry
  if(selected.carry){left.position.set(-.18,.68,0);right.position.set(.18,.68,0);left.rotation.set(0,0,0);right.rotation.set(0,0,0)}
  // The humanoid faces +Z: its anatomical left is local +X.
  left.position.x*=-1;right.position.x*=-1
  root.visible=!traveling&&!state.paused&&!state.hidden
  root.updateWorldMatrix(true,true)
  left.getWorldPosition(a);right.getWorldPosition(b)
  actor.reach(null)
  if(root.visible){if(actor.grip)actor.grip(a,b);else actor.reach(a.clone().lerp(b,.5))}
  else actor.grip?.(null,null)
  actor.g.userData.workbench={kind,target:selected.id,phase:state.paused||state.hidden?'PAUSED':traveling?'TRAVEL':state.reduced?'STILL':'WORK',elapsed,handles:root.visible?[a.toArray(),b.toArray()]:[]}
 }
 return {root,handles:[left,right] as const,update}
}
