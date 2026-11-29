import * as T from 'three'
import type {Kit} from '../../time-portal/tunnel3d/kit'
import type {ZoneEnv} from '../zoneEnvironments'
import type {Zone} from '../worldModel'
import {place,preload,r2Texture,pbr,roomEnvironment,canvasTexture} from './r2Assets'
import {R2_CHAR_FILES,createRigActor} from './r2Actors'
import {createVietnameseOilLamp,type VietnameseOilLamp} from './vietnameseOilLamp'
import {passages,passagePoints,passageFloor,passageRoof} from '../undergroundContinuity'
import {tunnelLayouts,isTunnelZone} from '../tunnelLayouts'

// Enterable tunnel sections for L1-B / L1-D / L2-A / L3-A (G3 immersive integration, LOOKDEV CANDIDATE).
// RECONSTRUCTED · THEMATIC: the network is a gameplay layout, not a surveyed plan. Historical reference (UNESCO 7038,
// Bến Dược): passages ~62 × 104 cm (L1/L2), 75 × 95 cm (L3); hatch L1→L2 43 × 48 cm; vents 10–15 cm.
// Gameplay dimensions: passages 75 cm wide × 120 cm high so the third-person camera and a crouching Avatar fit
// (adaptation recorded in SCENE-HISTORICAL-REGISTER.csv); hatches and vents keep their historical size.
// The walk grid (worldModel) and this carved mask both come from tunnelLayouts.ts: each layer has its own layout.

const MATERIALS=['clay_plaster','red_dirt_mud_01','excavated_soil_wall','dirt_floor','rough_wood','bamboo_wall_02']
export const prepareTunnel=()=>preload({materials:MATERIALS,models:['vintage_oil_lamp','wooden_bowl_01','ceramic_pot','wicker_basket_02','wooden_bucket_01','wicker_basket_01','wooden_stool_01','wooden_broom','pot_enamel_01'],chars:R2_CHAR_FILES})

type Seg={a:[number,number];b:[number,number];r:number;h:number}
type Room={c:[number,number];r:number;h:number}
const HIGH=1.2
/** Visual carve for one layer: walk centrelines subdivided and nudged sideways (meander) — the walk grid stays on the centre. */
function zoneLayout(zone:Zone){
 const l=tunnelLayouts[isTunnelZone(zone)?zone:'L1-B'],extra:Seg[]=[]
 for(const s of l.segs){const dx=s.b[0]-s.a[0],dz=s.b[1]-s.a[1],len=Math.hypot(dx,dz),n=Math.max(1,Math.round(len/.8)),px=-dz/(len||1),pz=dx/(len||1)
  let prev:[number,number]=[...s.a]
  for(let k=1;k<=n;k++){const t=k/n,w=k<n?Math.sin(k*2.3+s.a[0]*1.7+s.a[1])*l.meander:0,next:[number,number]=[s.a[0]+dx*t+px*w,s.a[1]+dz*t+pz*w];extra.push({a:prev,b:next,r:l.half,h:l.high});prev=next}}
 return {rooms:l.rooms as Room[],extra,tone:l.tone,depth:l.depth,lay:l}
}
const segDist=(px:number,pz:number,s:Seg)=>{const dx=s.b[0]-s.a[0],dz=s.b[1]-s.a[1],t=T.MathUtils.clamp(((px-s.a[0])*dx+(pz-s.a[1])*dz)/(dx*dx+dz*dz),0,1);return Math.hypot(px-s.a[0]-dx*t,pz-s.a[1]-dz*t)}
const nz=(x:number,z:number,k=1)=>Math.sin(x*7.1*k+Math.sin(z*5.3*k))*Math.cos(z*6.7*k+Math.sin(x*4.1*k))

let insideFn:((x:number,y:number,z:number)=>boolean)|null=null
/** True when a point is inside the carved space of the most recently built tunnel (camera collision). */
export const tunnelInside=(x:number,y:number,z:number)=>insideFn?insideFn(x,y,z):true
export function buildTunnel(scene:T.Scene,kit:Kit,zone:Zone,renderer:T.WebGLRenderer,opts:{parent?:T.Object3D;xray?:boolean}={}):ZoneEnv{
 const host=opts.parent??scene,xray=!!opts.xray
 let teachingModel:T.Group|null=null
 let storageDisplay:T.Group|null=null
 let shelterTick:((t:number,reduced:boolean)=>void)|null=null
 const modelLayers:T.Mesh[]=[],modelLinks:T.Mesh[]=[],relationLines:{mesh:T.Line;id:string}[]=[]
 const lay=zoneLayout(zone),segs=lay.extra,rooms=lay.rooms,wet=lay.depth==='L3',T_=(id:string,dy=0):[number,number,number]=>{const p=lay.lay.targets[id]?.at??[0,0];return [p[0],dy,p[1]]}
 if(!xray){const env=roomEnvironment(renderer);kit.track(env);scene.environment=env.texture;scene.environmentIntensity=.06;scene.background=new T.Color('#060403');scene.fog=new T.Fog('#0b0806',3,11)}
 // ---- carved shell: one heightfield whose arch height follows the distance to the nearest corridor/room ----
 const doorPoints=Object.values(passages).filter(p=>p.from===zone).flatMap(passagePoints),x0=Math.min(-4.4,...doorPoints.map(p=>p[0]-.6)),x1=Math.max(4.4,...doorPoints.map(p=>p[0]+.6)),z0=Math.min(-2.4,...doorPoints.map(p=>p[2]-.6)),z1=Math.max(3.9,...doorPoints.map(p=>p[2]+.6)),step=.035,nx=Math.round((x1-x0)/step),nzc=Math.round((z1-z0)/step)
 const heightAt=(x:number,z:number)=>{let h=passageFloor(zone,x,z)-.03
  const wob=nz(x,z)*.035+nz(x,z,2.7)*.015
  for(const s of segs){const u=(segDist(x,z,s)+wob)/s.r;if(u<1)h=Math.max(h,s.h*Math.sqrt(1-u**6)*(1+nz(x*.5,z*.5)*.04))}
  for(const r of rooms){const u=(Math.hypot(x-r.c[0],z-r.c[1])+wob*1.4)/r.r;if(u<1)h=Math.max(h,r.h*Math.sqrt(1-u**5))}
  return Math.max(h,passageRoof(zone,x,z))}
 if(!xray)insideFn=(x,y,z)=>y>passageFloor(zone,x,z)+.05&&y<heightAt(x,z)-.08
 const g=new T.BufferGeometry(),pos=new Float32Array((nx+1)*(nzc+1)*3),uv=new Float32Array((nx+1)*(nzc+1)*2),idx:number[]=[]
 for(let j=0;j<=nzc;j++)for(let i=0;i<=nx;i++){const x=x0+i*step,z=z0+j*step,y=heightAt(x,z),k=j*(nx+1)+i;pos.set([x,y,z],k*3);uv.set([(x+z)*.9,(y+(x-z)*.22)*.9],k*2)}
 for(let j=0;j<nzc;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+1,c=a+nx+1,d=c+1;if(pos[a*3+1]<0&&pos[b*3+1]<0&&pos[c*3+1]<0&&pos[d*3+1]<0)continue;idx.push(a,b,c,b,d,c)} // winding faces the inside
 g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setAttribute('uv1',new T.BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
 const earth=kit.track(new T.MeshStandardMaterial({map:r2Texture('clay_plaster_Diffuse.webp',[1.2,1.2]),normalMap:r2Texture('red_dirt_mud_01_nor_gl.webp',[1.6,1.6]),roughnessMap:r2Texture('red_dirt_mud_01_arm.webp',[1.3,1.3]),aoMap:r2Texture('excavated_soil_wall_arm.webp',[1,1]),color:lay.tone,roughness:wet?.8:1,metalness:0,side:T.DoubleSide}))
 for(const t of [earth.map,earth.normalMap,earth.roughnessMap,earth.aoMap])if(t)kit.track(t)
 // QC (G3 QA Lighting & material): dry clay walls read as glossy/streaky under the lamps — keep them matte, softer relief;
 // only L3 keeps a damp sheen from the roughness map.
 // R2 QC-MATERIAL: L3 still showed a strong wet sheen and repeated relief — keep only a faint damp response, flatter relief.
 if(!wet){earth.roughnessMap=null;earth.roughness=1;earth.normalScale.set(.55,.55)}else{earth.roughnessMap=null;earth.roughness=1;earth.normalScale.set(.25,.25);earth.color.multiplyScalar(.88)} // R2 retest: roughnessMap×1 still read glossy under the lamps → matte, damp read only from darker tone
 if(xray){earth.transparent=true;earth.opacity=.42;earth.depthWrite=false}
 const shell=new T.Mesh(kit.track(g),earth);shell.castShadow=shell.receiveShadow=true;host.add(shell)
 const floor=new T.Mesh(kit.track((()=>{const fg=new T.PlaneGeometry(x1-x0,z1-z0,Math.ceil((x1-x0)/.12),Math.ceil((z1-z0)/.12)).rotateX(-Math.PI/2).translate((x0+x1)/2,0,(z0+z1)/2),fp=fg.attributes.position;for(let i=0;i<fp.count;i++)fp.setY(i,passageFloor(zone,fp.getX(i),fp.getZ(i)));fg.computeVertexNormals();return fg})()),pbr(kit,'dirt_floor',{repeat:[6,4.5],color:wet?'#6d5444':'#9c7a62'}));floor.receiveShadow=true;host.add(floor)
 floor.geometry.setAttribute('uv1',floor.geometry.attributes.uv)
 if(xray){floor.visible=false;const fg=new T.BufferGeometry(),fp=pos.slice();for(let q=1;q<fp.length;q+=3)fp[q]=.005;fg.setAttribute('position',new T.BufferAttribute(fp,3));fg.setAttribute('uv',new T.BufferAttribute(uv,2));fg.setIndex(idx);fg.computeVertexNormals();const cast=new T.Mesh(kit.track(fg),pbr(kit,'dirt_floor',{repeat:[1,1],color:wet?'#6d5444':'#9c7a62',side:T.DoubleSide}));cast.receiveShadow=true;host.add(cast)}
 if(!xray)host.add(new T.HemisphereLight('#7a6450','#1a120c',zone==='L3-D'?.16:.3))
 const targets:Record<string,T.Object3D>={},oilLamps:VietnameseOilLamp[]=[]
 const shelfMat=kit.memo('r2-lamp-niche-wood',()=>new T.MeshStandardMaterial({color:'#4a3523',roughness:.92}))
 const lamp=(x:number,y:number,z:number,i=1.6)=>{if(y>.18){const shelf=new T.Mesh(kit.geo('r2-lamp-shelf',()=>new T.BoxGeometry(.18,.028,.18)),shelfMat);shelf.position.set(x,y-.015,z);shelf.receiveShadow=true;host.add(shelf)}oilLamps.push(createVietnameseOilLamp(host,kit,[x,y,z],{scale:.88,intensity:xray?0:i,distance:5.5,decay:1.7,phase:oilLamps.length*1.7}))}
 const beamMat=kit.memo('r2-beam',()=>new T.MeshBasicMaterial({color:'#fff2d8',transparent:true,opacity:.1,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}))
 const beam=(x:number,z:number,top:number,r:number)=>{const m=new T.Mesh(kit.geo('r2-beam-'+r,()=>{const c=new T.CylinderGeometry(r*.7,r*1.4,top,20,1,true);c.translate(0,top/2,0);return c}),beamMat);m.position.set(x,0,z);host.add(m);const s=new T.SpotLight('#fff1d6',6,top+2,.35,.6,1.2);s.position.set(x,top+.5,z);s.target.position.set(x,0,z);if(!xray)host.add(s,s.target);m.visible=!xray;return m}
 const proxy=(at:[number,number,number],size:[number,number,number])=>{const m=new T.Mesh(kit.geo('r2-proxy-'+size.join(),()=>new T.BoxGeometry(...size)),kit.memo('r2-proxy-mat',()=>new T.MeshBasicMaterial({visible:false})));m.position.set(...at);host.add(m);return m}
 const wood=pbr(kit,'rough_wood',{repeat:[.5,.5],color:'#8b6a4c'})
 const hatch=(x:number,z:number,id:string)=>{const grp=new T.Group();grp.position.set(x,0,z);host.add(grp)
  const hole=new T.Mesh(kit.geo('r2-hatch-hole',()=>new T.PlaneGeometry(.43,.48)),kit.memo('r2-hole-mat',()=>new T.MeshBasicMaterial({color:'#020101'})));hole.rotation.x=-Math.PI/2;hole.position.y=.006;grp.add(hole)
  for(const [w,d,px,pz] of [[.55,.06,0,-.27],[.55,.06,0,.27],[.06,.48,-.245,0],[.06,.48,.245,0]] as const){const f=new T.Mesh(kit.geo(`r2-hf-${w}-${d}`,()=>new T.BoxGeometry(w,.05,d)),wood);f.position.set(px,.025,pz);f.castShadow=true;grp.add(f)}
  const lid=new T.Mesh(kit.geo('r2-hatch-lid',()=>new T.BoxGeometry(.47,.04,.52)),wood);lid.position.set(.42,.06,.1);lid.rotation.y=.4;grp.add(lid)
  targets[id]=grp;return grp}
 // Nhãn nổi chỉ ghi tên (không phải mục tiêu tương tác), luôn quay về phía người xem.
 const floatLabel=(title:string,parent:T.Object3D,at:[number,number,number])=>{
  const tex=kit.track(canvasTexture(512,96,(c,w,h)=>{c.clearRect(0,0,w,h);let s=50;c.font=`bold ${s}px Arial, sans-serif`;while(c.measureText(title).width>w-60&&s>22){s-=2;c.font=`bold ${s}px Arial, sans-serif`}
   const tw=Math.min(w,c.measureText(title).width+56),x0=(w-tw)/2,r=22;c.fillStyle='rgba(10,7,5,.68)';c.beginPath();c.moveTo(x0+r,4);c.lineTo(x0+tw-r,4);c.quadraticCurveTo(x0+tw,4,x0+tw,4+r);c.lineTo(x0+tw,h-4-r);c.quadraticCurveTo(x0+tw,h-4,x0+tw-r,h-4);c.lineTo(x0+r,h-4);c.quadraticCurveTo(x0,h-4,x0,h-4-r);c.lineTo(x0,4+r);c.quadraticCurveTo(x0,4,x0+r,4);c.fill();c.strokeStyle='rgba(200,165,105,.6)';c.lineWidth=3;c.stroke()
   c.fillStyle='#ead9b4';c.textAlign='center';c.textBaseline='middle';c.fillText(title,w/2,h/2+2)}))
  const label=new T.Mesh(kit.track(new T.PlaneGeometry(.38,.071)),kit.track(new T.MeshStandardMaterial({map:tex,transparent:true,depthWrite:false,roughness:1,emissive:'#ffffff',emissiveMap:tex,emissiveIntensity:.55})))
  label.position.set(...at);label.renderOrder=2;label.onBeforeRender=(_r,_s,cam)=>{label.quaternion.copy(cam.quaternion)};parent.add(label);return label}
 // spawn: entry shaft with daylight from the surface hatch (THEMATIC entry; not a surveyed entrance)
 if(zone==='L1-A')beam(0,3.62,HIGH+.3,.17) // r16 PO: daylight only under the surface hatch; deeper shafts open onto dark tunnels (a lit cone there read as a portal and washed over the climbing Avatar). Kept behind the spawn camera so the follow camera never sits inside the light cone
 lamp(.32,.02,3.55,1.2);for(const [x,y,z,i] of lay.lay.lamps)lamp(x,y,z,i)
 if(zone==='L1-A'){
  // The surface hatch opens above the earthen shaft.
  const opening=hatch(0,3.62,'ENTRANCE_SHAFT')
  opening.position.y=1.48
  opening.rotation.x=Math.PI
 }else if(zone==='L1-B'){
  // Show only the short mouth under the ceiling, with a muted glimpse of foliage inside it.
  const vo=T_('AIR_SURFACE_OPENING'),vent=new T.Group()
  const ventZ=vo[2]+.5
  vent.position.set(vo[0],1.19,ventZ)
  host.add(vent)
  const pipe=new T.Mesh(kit.geo('r2-vent-pipe-mouth',()=>new T.CylinderGeometry(.027,.03,.09,16,1,true)),
   pbr(kit,'bamboo_wall_02',{repeat:[.3,1],color:'#806744',side:T.DoubleSide,normalScale:.2}))
  vent.add(pipe)
  const foliage=kit.track(canvasTexture(64,64,ctx=>{
   ctx.fillStyle='#24291b';ctx.fillRect(0,0,64,64)
   for(const [x,y,a,color] of [[14,26,-.8,'#52633b'],[37,17,.8,'#67744b'],[49,42,-.5,'#39472d'],[22,54,.4,'#455737']] as const){
    ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,17,7,a,0,Math.PI*2);ctx.fill()
   }
  }))
  const glimpse=new T.Mesh(kit.geo('r2-vent-foliage',()=>new T.CircleGeometry(.025,16)),
   kit.track(new T.MeshBasicMaterial({map:foliage})))
  glimpse.rotation.x=Math.PI/2
  glimpse.position.y=.023
  vent.add(glimpse)
  const hitArea=proxy([0,0,0],[.28,.24,.28])
  vent.add(hitArea)
  vent.userData.interactionAnchor=new T.Vector3(0,-.045,0)
  targets.AIR_SURFACE_OPENING=vent
  targets.AIR_PASSAGE=proxy(T_('AIR_PASSAGE',.55),[.55,.9,.4])
  const io=T_('AIR_INTERIOR');targets.AIR_INTERIOR=proxy([io[0],1.1,io[2]-.05],[1.4,.5,.3])
  const life=new T.Group();life.position.set(io[0]+.1,0,io[2]+.2);host.add(life)
  const mat=new T.Mesh(kit.geo('r2-mat',()=>new T.BoxGeometry(1.1,.02,.65)),pbr(kit,'bamboo_wall_02',{repeat:[1.5,1],color:'#d8c49a'}));mat.position.y=.012;mat.receiveShadow=true;life.add(mat)
  place(life,'wooden_bowl_01',[-.2,.03,.05]);place(life,'ceramic_pot',[.45,0,-.15],{scale:.8})
  life.add(proxy([0,.25,0],[1.1,.5,.7]));targets.LINK_AIR_LIFE=life
 }else if(zone==='L2-D'||zone==='L3-D'){
  const modelLight=new T.PointLight('#ffe0ac',2.4,5,1.5);modelLight.position.set(0,1.8,.3);host.add(modelLight)
  // Original teaching model inside a walkable room. Generic historical principles,
  // THEMATIC_SCENE / RECONSTRUCTED; no surveyed room location or weapon store.
  const table=new T.Mesh(kit.track(new T.BoxGeometry(2.6,.12,1.6)),wood);table.position.set(0,.64,-.8);host.add(table)
  for(const x of [-1.1,1.1])for(const z of [-1.4,-.2]){const leg=new T.Mesh(kit.track(new T.BoxGeometry(.09,.65,.09)),wood);leg.position.set(x,.32,z);host.add(leg);leg.visible=false}
  const clay=kit.track(new T.MeshStandardMaterial({color:'#b98a62',roughness:.95}))
  const modelRoot=new T.Group();host.add(modelRoot)
  if(zone==='L2-D'){
   teachingModel=modelRoot
   teachingModel.visible=false
   table.visible=false

   storageDisplay=new T.Group();storageDisplay.name='historical-storage-display';host.add(storageDisplay)
   const straps=kit.track(new T.MeshStandardMaterial({color:'#4b3927',roughness:1}))
   const brown=pbr(kit,'rough_wood',{repeat:[.8,.8],color:'#957450',normalScale:.23})
   brown.roughnessMap=null;brown.roughness=.88
   const olive=pbr(kit,'rough_wood',{repeat:[.75,.7],color:'#717252',normalScale:.3})
   for(const [x,y,z,w,h,d,angle,painted] of [
    [-.96,.025,-.98,.66,.34,.42,.08,0],[-.99,.365,-.97,.59,.27,.36,-.05,1],
    [-.24,.025,-1.16,.65,.31,.43,-.09,1],[-.22,.335,-1.18,.44,.23,.32,.08,0],
    [.52,.025,-1.17,.75,.29,.40,.12,0],[.58,.315,-1.18,.57,.23,.32,-.08,1],
    [1.09,.025,-.65,.48,.27,.38,-.19,0],
    [-1.25,.025,-.38,.43,.26,.43,.13,1],[-1.27,.285,-.37,.36,.19,.33,-.1,0],
    [-1.18,.025,.19,.48,.28,.38,-.18,0],[1.27,.025,.03,.43,.28,.41,.11,1],
    [1.29,.305,.04,.37,.18,.32,-.04,0],
   ]){
    const crate=new T.Group();crate.position.set(x,y,z);crate.rotation.y=angle;storageDisplay.add(crate)
    const panels=painted?olive:brown
    const part=(width:number,height:number,depth:number,px:number,py:number,pz:number,material:T.Material)=>{
     const mesh=new T.Mesh(kit.track(new T.BoxGeometry(width,height,depth)),material)
     mesh.position.set(px,py,pz);mesh.castShadow=mesh.receiveShadow=true;crate.add(mesh)
    }
    part(w,h,d,0,h/2,0,panels)
    part(w+.031,.045,d+.028,0,h-.011,0,panels)
    for(const side of [-1,1]){
     part(.043,h+.012,.032,side*w*.35,h/2,d/2,straps)
     part(.043,.018,d+.04,side*w*.35,h+.018,0,straps)
    }
    part(w*.21,.045,.022,0,h*.64,d/2+.016,straps)
   }
   // Static, solid silhouettes suggest the stored equipment without presenting a specific specimen.
   const rack=new T.Group();rack.position.set(0,.62,-1.47);storageDisplay.add(rack)
   const rackBar=(w:number,h:number,d:number,x:number,y:number,z:number)=>{
    const mesh=new T.Mesh(kit.track(new T.BoxGeometry(w,h,d)),brown)
    mesh.position.set(x,y,z);mesh.castShadow=mesh.receiveShadow=true;rack.add(mesh)
   }
   for(const x of [-.84,.84])rackBar(.07,.82,.10,x,.36,0)
   rackBar(1.8,.055,.19,0,.16,.035)
   rackBar(1.8,.055,.09,0,.66,0)
   const patina=kit.track(canvasTexture(128,128,(ctx,w,h)=>{
    ctx.fillStyle='#686c6e';ctx.fillRect(0,0,w,h)
    for(let i=0;i<320;i++){
     const x=(i*73.173)%w,y=(i*31.419)%h
     ctx.fillStyle=i%3===0?'#808587':'#525759'
     ctx.globalAlpha=.13+(i%5)*.031
     ctx.fillRect(x,y,1+(i%7)*.8,1)
    }
    ctx.globalAlpha=1
   }))
   const darkMetal=kit.track(new T.MeshStandardMaterial({color:'#676e73',map:patina,roughness:.64,metalness:.29}))
   const steel=kit.track(new T.MeshStandardMaterial({color:'#929797',map:patina,roughness:.56,metalness:.31}))
   const handleWood=pbr(kit,'rough_wood',{repeat:[1,.65],color:'#a66a45',normalScale:.12})
   handleWood.roughnessMap=null;handleWood.roughness=.72
   const displayOutline=(points:number[][],x:number,y:number,z:number,angle:number,material:T.Material,depth=.024,bevel=.007)=>{
    const outline=new T.Shape()
    const corners=points.map(([px,py],i)=>{
     const current=new T.Vector2(px,py)
     const previous=new T.Vector2(...points[(i+points.length-1)%points.length])
     const next=new T.Vector2(...points[(i+1)%points.length])
     return {current,incoming:current.clone().lerp(previous,.12),outgoing:current.clone().lerp(next,.12)}
    })
    outline.moveTo(corners[0].incoming.x,corners[0].incoming.y)
    for(const {current,incoming,outgoing} of corners){
     outline.lineTo(incoming.x,incoming.y)
     outline.quadraticCurveTo(current.x,current.y,outgoing.x,outgoing.y)
    }
    outline.closePath()
    const shape=kit.track(new T.ExtrudeGeometry(outline,{depth,bevelEnabled:true,bevelThickness:bevel,bevelSize:bevel,bevelSegments:2,curveSegments:4}))
    const uv=shape.attributes.uv
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*2,uv.getY(i)*3)
    const prop=new T.Mesh(shape,material)
    prop.position.set(x,y,z);prop.rotation.z=angle;prop.castShadow=prop.receiveShadow=true;rack.add(prop)
   }
   // Hai khẩu súng trưng bày (tĩnh, không có cơ cấu bên trong): AK-47 (Type 56) và SKS, loại quân giải phóng dùng phổ biến năm 1967.
   const blued=kit.track(new T.MeshStandardMaterial({color:'#2c3033',map:patina,roughness:.42,metalness:.62}))
   const worn=kit.track(new T.MeshStandardMaterial({color:'#4a4f52',map:patina,roughness:.5,metalness:.55}))
   const gunWood=pbr(kit,'rough_wood',{repeat:[1.4,.5],color:'#8a4f2c',normalScale:.08});gunWood.roughnessMap=null;gunWood.roughness=.55
   const ext=(parent:T.Object3D,pts:number[][],width:number,m:T.Material,bevel=.004)=>{const sh=new T.Shape();sh.moveTo(pts[0][0],pts[0][1]);for(const [px,py] of pts.slice(1))sh.lineTo(px,py);sh.closePath()
    const g=kit.track(new T.ExtrudeGeometry(sh,{depth:width-bevel*2,bevelEnabled:true,bevelThickness:bevel,bevelSize:bevel,bevelSegments:2,curveSegments:6}));g.translate(0,0,-(width-bevel*2)/2)
    const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;parent.add(o);return o}
   const bar=(parent:T.Object3D,s:[number,number,number],at:[number,number,number],m:T.Material)=>{const o=new T.Mesh(kit.track(new T.BoxGeometry(...s)),m);o.position.set(...at);o.castShadow=o.receiveShadow=true;parent.add(o);return o}
   const tube=(parent:T.Object3D,r:number,x0:number,x1:number,y:number,m:T.Material,z=0,r2=r)=>{const o=new T.Mesh(kit.track(new T.CylinderGeometry(r2,r,x1-x0,16)),m);o.rotation.z=-Math.PI/2;o.position.set((x0+x1)/2,y,z);o.castShadow=true;parent.add(o);return o}
   const guard=(parent:T.Object3D,x:number,y:number)=>{const tg=new T.Mesh(kit.track(new T.TorusGeometry(.024,.0032,6,18,Math.PI)),blued);tg.rotation.z=Math.PI;tg.position.set(x,y,0);parent.add(tg);bar(parent,[.004,.022,.006],[x+.004,y-.01,0],blued)}
   const ak=new T.Group();ak.position.set(-.3,.70,.135);rack.add(ak)
   bar(ak,[.25,.056,.032],[.005,0,0],blued)                                   // hộp khóa nòng
   const cover=new T.Mesh(kit.track(new T.CylinderGeometry(.0165,.0165,.2,16,1,false,0,Math.PI)),worn);cover.rotation.set(0,0,Math.PI/2);cover.rotation.order='ZXY';cover.rotation.x=Math.PI/2;cover.position.set(-.005,.028,0);ak.add(cover) // nắp che bụi
   bar(ak,[.05,.02,.026],[.15,.034,0],blued)                                  // khối thước ngắm
   bar(ak,[.012,.01,.034],[.075,.012,.022],worn)                             // tay kéo khóa nòng
   bar(ak,[.11,.012,.003],[-.03,.006,.017],worn)                              // cần chọn chế độ bắn
   ext(ak,[[-.122,.022],[-.122,-.028],[-.2,-.044],[-.418,-.104],[-.434,-.1],[-.434,-.004],[-.418,.001],[-.2,.013]],.036,gunWood) // báng gỗ
   bar(ak,[.008,.1,.038],[-.438,-.052,0],worn)                                // đế báng thép
   ext(ak,[[-.088,-.028],[-.052,-.028],[-.062,-.07],[-.074,-.116],[-.099,-.121],[-.106,-.111],[-.096,-.07]],.03,gunWood) // tay cầm
   guard(ak,-.025,-.03)
   ext(ak,[[-.004,-.028],[.046,-.028],[.062,-.078],[.087,-.128],[.122,-.168],[.097,-.188],[.061,-.159],[.031,-.114],[.009,-.074]],.026,blued,.003) // băng đạn cong
   for(const k of [.35,.6,.82]){const rib=ext(ak,[[-.002,-.03],[.004,-.03],[.004,-.034],[-.002,-.034]],.03,worn,.001);rib.position.set(.012+k*.08,-.045-k*.11,0);rib.rotation.z=-.35-k*.25}
   ext(ak,[[.13,.016],[.13,-.022],[.17,-.026],[.31,-.02],[.315,.0],[.31,.016]],.042,gunWood)   // ốp lót tay dưới
   for(const gx of [.19,.23,.27])bar(ak,[.006,.03,.044],[gx,-.004,0],kit.track(new T.MeshStandardMaterial({color:'#5e3620',roughness:.7})))
   tube(ak,.011,.155,.4,.031,worn)                                           // ống trích khí
   ext(ak,[[.155,.022],[.3,.022],[.305,.032],[.3,.046],[.16,.046],[.155,.036]],.034,gunWood)  // ốp lót tay trên
   tube(ak,.0095,.13,.555,.0,blued)                                          // nòng
   bar(ak,[.03,.046,.026],[.4,.012,0],blued)                                  // khối trích khí
   bar(ak,[.026,.032,.024],[.505,.012,0],blued)                               // khối đầu ngắm
   const hood=new T.Mesh(kit.track(new T.TorusGeometry(.012,.0028,6,16,Math.PI)),blued);hood.rotation.y=Math.PI/2;hood.position.set(.505,.03,0);ak.add(hood)
   bar(ak,[.004,.016,.004],[.505,.034,0],blued)                               // đầu ngắm
   tube(ak,.011,.555,.575,.0,worn,0,.009)                                    // loa che lửa vát
   tube(ak,.003,.32,.53,-.016,worn)                                          // thông nòng
   const sks=new T.Group();sks.position.set(-.28,.385,.135);rack.add(sks)
   ext(sks,[[-.53,.0],[-.53,-.098],[-.49,-.104],[-.22,-.05],[-.12,-.058],[-.075,-.07],[-.052,-.032],[.3,-.026],[.312,-.008],[.3,.012],[-.12,.014],[-.24,.011]],.038,gunWood) // báng liền thân
   bar(sks,[.21,.034,.03],[-.02,.03,0],blued)                                 // hộp khóa nòng
   bar(sks,[.075,.036,.026],[.0,-.045,0],blued)                               // hộp đạn cố định
   guard(sks,-.085,-.04)
   bar(sks,[.014,.012,.03],[.07,.04,.018],worn)                               // tay kéo khóa nòng
   tube(sks,.0092,.085,.6,.022,blued)                                        // nòng
   tube(sks,.0105,.1,.37,.045,worn)                                          // ống trích khí
   ext(sks,[[.1,.034],[.33,.034],[.335,.044],[.33,.058],[.105,.058]],.032,gunWood) // ốp trên
   bar(sks,[.028,.04,.024],[.56,.03,0],blued)                                 // khối đầu ngắm
   bar(sks,[.004,.016,.004],[.56,.056,0],blued)
   bar(sks,[.27,.012,.006],[.43,.002,.012],kit.track(new T.MeshStandardMaterial({color:'#a9adae',map:patina,roughness:.3,metalness:.75}))) // lưỡi lê gập dưới nòng
   bar(sks,[.03,.022,.022],[.575,.004,.012],blued)
   for(const [g,len] of [[ak,.92],[sks,1.12]] as [T.Group,number][]){const x0=g.position.x;for(const sx of [x0-len*.32,x0+len*.28])rackBar(.04,.032,.22,sx,g.position.y-.07,.079)}
   // dây đeo vải bạt rủ xuống của khẩu AK
   const sling=new T.Mesh(kit.track(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(-.43,-.06,.02),new T.Vector3(-.2,-.2,.03),new T.Vector3(.1,-.21,.03),new T.Vector3(.4,-.03,.02)]),24,.011,4,false)),kit.track(new T.MeshStandardMaterial({color:'#38372a',roughness:1})));sling.scale.z=.35;ak.add(sling)
   const fieldBlade=[[-.16,-.025],[-.16,.024],[.13,.029],[.18,.008],[.134,-.032]]
   const curvedBlade=[[-.14,-.029],[-.14,.028],[.13,.055],[.21,.043],[.17,-.002],[.04,-.034]]
   const grip=[[-.26,-.02],[-.26,.023],[-.14,.024],[-.14,-.02]]
   for(const [index,[y,angle]] of [[.40,.12],[.62,-.12]].entries()){
    displayOutline(index===0?fieldBlade:curvedBlade,.62,y,.13,angle,steel,.008,.002)
    displayOutline(grip,.62,y,.132,angle,handleWood,.031,.006)
   }
   // Bundled fabric and a low wooden bench break up the rows of crates at the sides.
   const fabric=pbr(kit,'bamboo_wall_02',{repeat:[2,1.5],color:'#817055',normalScale:.18})
   fabric.roughnessMap=null;fabric.roughness=.98
   const bench=new T.Group();bench.position.set(1.05,0,-.52);storageDisplay.add(bench)
   for(const [w,h,d,x,y,z] of [[.66,.07,.34,0,.56,0],[.055,.54,.25,-.27,.27,0],[.055,.54,.25,.27,.27,0]]){
    const piece=new T.Mesh(kit.track(new T.BoxGeometry(w,h,d)),brown)
    piece.position.set(x,y,z);piece.castShadow=piece.receiveShadow=true;bench.add(piece)
   }
   for(const [x,y,z,yaw] of [[-1.32,.476,-.38,.1],[-1.17,.31,.19,-.12]]){
    const bundle=new T.Group();bundle.position.set(x,y,z);bundle.rotation.y=yaw;storageDisplay.add(bundle)
    for(let i=0;i<3;i++){
     const foldShape=new T.Shape()
     foldShape.moveTo(-.139,.001);foldShape.quadraticCurveTo(-.15,.013,-.131,.021)
     foldShape.quadraticCurveTo(-.053,.025,.034,.02);foldShape.quadraticCurveTo(.108,.028,.137,.014)
     foldShape.quadraticCurveTo(.146,.004,.130,.001);foldShape.closePath()
     const geometry=kit.track(new T.ExtrudeGeometry(foldShape,{depth:.168-i*.012,bevelEnabled:true,bevelSize:.003,bevelThickness:.003,bevelSegments:2}))
     geometry.translate(0,0,-.084)
     const fold=new T.Mesh(geometry,fabric)
     fold.position.set(.007*i,.003+i*.018,-.004*i);fold.rotation.y=.047*i
     fold.castShadow=fold.receiveShadow=true;bundle.add(fold)
    }
    const strap=new T.Mesh(kit.track(new T.BoxGeometry(.028,.007,.175)),straps)
    strap.position.set(-.04,.063,0);bundle.add(strap)
   }
   // Solid props for the exhibit: exterior shapes only, with no moving or internal parts.
   const oxidizedMap=kit.track(canvasTexture(128,128,(ctx,w,h)=>{
    ctx.fillStyle='#3d4040';ctx.fillRect(0,0,w,h)
    for(let i=0;i<165;i++){
     const x=(i*47.37)%w,y=(i*29.71)%h,size=.7+(i*13%29)*.11
     ctx.fillStyle=['#69503c','#4b3b31','#5c5650','#685e49'][i%4]
     ctx.globalAlpha=.26+(i%5)*.071
     ctx.beginPath();ctx.ellipse(x,y,size,size*.63,i*.93,0,Math.PI*2);ctx.fill()
    }
    ctx.globalAlpha=1
   }))
   const paint=kit.track(new T.MeshStandardMaterial({color:'#687052',map:oxidizedMap,roughness:.79,metalness:.19}))
   const outlineGeometry=(profile:number[][])=>kit.track(new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),32))
   // Đạn pháo lép thu hồi: du kích tháo đạn, bom Mỹ chưa nổ để lấy thuốc nổ làm mìn. Một đầu đạn 105 mm sơn xanh ô-liu
   // có đai dẫn hướng bằng đồng và vạch vàng, cạnh một vỏ liều đồng thau bị móp. Mẫu tĩnh, rỗng, không có ngòi.
   const relicBoard=new T.Mesh(kit.track(new T.BoxGeometry(.3,.065,.62)),brown)
   relicBoard.position.set(-.73,.033,-.41);relicBoard.castShadow=true;storageDisplay.add(relicBoard)
   const brass=kit.track(new T.MeshStandardMaterial({color:'#9a7a3c',map:oxidizedMap,roughness:.45,metalness:.68}))
   const copper=kit.track(new T.MeshStandardMaterial({color:'#9b5a33',roughness:.4,metalness:.7}))
   const yellowBand=kit.track(new T.MeshStandardMaterial({color:'#b59a35',map:oxidizedMap,roughness:.7,metalness:.15}))
   const lying=(m:T.Mesh,x:number,z:number,yaw:number,r:number)=>{m.rotation.set(Math.PI/2,yaw,0,'YXZ');m.position.set(x,.066+r,z);m.castShadow=true;storageDisplay!.add(m);return m}
   const shellR=.052
   const projectile=lying(new T.Mesh(outlineGeometry([[0,0],[.046,0],[.05,.012],[.05,.03],[shellR,.032],[shellR,.25],[.049,.29],[.04,.34],[.027,.385],[.014,.415],[.008,.43],[0,.43]]),paint),-.8,-.62,.03,shellR)
   const bandC=new T.Mesh(kit.track(new T.CylinderGeometry(shellR+.003,shellR+.003,.018,28)),copper);bandC.position.y=.045;projectile.add(bandC)
   const bandY=new T.Mesh(kit.track(new T.CylinderGeometry(shellR+.0008,shellR+.0008,.025,28)),yellowBand);bandY.position.y=.2;projectile.add(bandY)
   const caseR=.056
   const cartridge=lying(new T.Mesh(outlineGeometry([[0,0],[.06,0],[.06,.012],[caseR,.014],[caseR,.3],[.054,.36],[.052,.37],[.045,.37],[.045,.36],[0,.36]]),brass),-.665,-.6,-.06,caseR)
   const dent=new T.Mesh(kit.track(new T.SphereGeometry(.02,10,8)),kit.track(new T.MeshStandardMaterial({color:'#5a4626',roughness:.8})));dent.scale.set(1,.4,1);dent.position.set(.05,.18,.0);cartridge.add(dent)
   // Lựu đạn chày và mìn vỏ lon tự tạo trên băng ghế: đầu gang có rãnh, cán gỗ; lon thiếc tận dụng, dây ngòi quấn. Mẫu tĩnh.
   const castIron=kit.track(new T.MeshStandardMaterial({color:'#3b3a36',map:oxidizedMap,roughness:.8,metalness:.35}))
   const tin=kit.track(new T.MeshStandardMaterial({color:'#8f9393',map:oxidizedMap,roughness:.55,metalness:.5}))
   for(const [x,z,yaw] of [[.86,-.5,.25],[.98,-.43,-.15]] as [number,number,number][]){
    const g=new T.Group();g.position.set(x,.595+.028,z);g.rotation.set(0,yaw,Math.PI/2);storageDisplay.add(g)
    const head=new T.Mesh(kit.track(new T.CylinderGeometry(.027,.027,.075,18)),castIron);head.castShadow=true;g.add(head)
    for(const gy of [-.02,0,.02]){const groove=new T.Mesh(kit.track(new T.TorusGeometry(.0272,.0025,6,18)),kit.track(new T.MeshStandardMaterial({color:'#24231f',roughness:.9})));groove.rotation.x=Math.PI/2;groove.position.y=gy;g.add(groove)}
    const cap=new T.Mesh(kit.track(new T.CylinderGeometry(.014,.02,.012,14)),castIron);cap.position.y=.043;g.add(cap)
    const handle=new T.Mesh(kit.track(new T.CylinderGeometry(.012,.013,.15,12)),handleWood);handle.position.y=-.112;handle.castShadow=true;g.add(handle)
    const ring=new T.Mesh(kit.track(new T.TorusGeometry(.008,.0018,5,12)),steel);ring.position.y=-.19;g.add(ring)
   }
   for(const [x,z] of [[1.1,-.44],[1.19,-.4]] as [number,number][]){
    const can=new T.Mesh(kit.track(new T.CylinderGeometry(.032,.032,.118,20)),tin);can.position.set(x,.595+.059,z);can.castShadow=true;storageDisplay.add(can)
    for(const ry of [.012,.106]){const rim=new T.Mesh(kit.track(new T.TorusGeometry(.032,.0025,5,20)),tin);rim.rotation.x=Math.PI/2;rim.position.set(x,.595+ry,z);storageDisplay.add(rim)}
    const plug=new T.Mesh(kit.track(new T.CylinderGeometry(.01,.012,.016,10)),castIron);plug.position.set(x,.595+.126,z);storageDisplay.add(plug)
    const wire=new T.Mesh(kit.track(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(x,.595+.13,z),new T.Vector3(x+.03,.595+.15,z+.02),new T.Vector3(x+.05,.595+.12,z+.05),new T.Vector3(x+.04,.595+.004,z+.07)]),16,.0018,4,false)),kit.track(new T.MeshStandardMaterial({color:'#2a2622',roughness:.9})));storageDisplay.add(wire)
   }
   const caseGroup=new T.Group();caseGroup.name='kitchen-closed-supply-case'
   caseGroup.position.set(1.225,.595,-.617);storageDisplay.add(caseGroup)
   const boxPart=(parent:T.Group,material:T.Material,w:number,h:number,d:number,x:number,y:number,z:number)=>{
    const mesh=new T.Mesh(kit.track(new T.BoxGeometry(w,h,d)),material)
    mesh.position.set(x,y,z);mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh)
    return mesh
   }
   const caseBody=kit.track(new T.MeshStandardMaterial({color:'#666d54',roughness:.75,metalness:.18}))
   boxPart(caseGroup,caseBody,.19,.091,.13,0,.046,0)
   boxPart(caseGroup,caseBody,.203,.025,.141,0,.099,0)
   boxPart(caseGroup,darkMetal,.194,.012,.134,0,.012,0)
   for(const x of [-.06,.06]){
    boxPart(caseGroup,steel,.018,.033,.009,x,.087,.073)
   }
   const caseHandle=new T.Mesh(kit.track(new T.TorusGeometry(.029,.004,8,20,Math.PI)),darkMetal)
   caseHandle.position.set(0,.11,0);caseHandle.scale.x=1.17;caseGroup.add(caseHandle)

   const openCrate=new T.Group();openCrate.name='open-quartermaster-crate'
   openCrate.position.set(.98,.025,.55);openCrate.rotation.y=.2;storageDisplay.add(openCrate)
   boxPart(openCrate,brown,.48,.034,.34,0,.017,0)
   for(const x of [-.226,.226])boxPart(openCrate,brown,.027,.21,.34,x,.12,0)
   for(const z of [-.156,.156])boxPart(openCrate,brown,.43,.19,.028,0,.114,z)
   for(const x of [-.17,.17])boxPart(openCrate,straps,.031,.20,.018,x,.105,.177)
   const openLid=new T.Group();openLid.position.set(0,.222,-.17);openLid.rotation.x=-1.17;openCrate.add(openLid)
   boxPart(openLid,brown,.48,.026,.34,0,0,.17)
   for(const x of [-.15,.15])boxPart(openLid,straps,.033,.011,.33,x,.018,.17)
   const lining=kit.track(new T.MeshStandardMaterial({color:'#625943',roughness:1}))
   boxPart(openCrate,lining,.43,.012,.287,0,.04,0)
   for(let i=0;i<3;i++){
    const fold=boxPart(openCrate,fabric,.171-i*.013,.024,.17-i*.009,-.112+i*.008,.064+i*.023,.018)
    fold.rotation.y=.07*i
   }
   // Bi-đông nhôm bọc vải và túi đạn ba ngăn bằng vải bạt (kiểu Trung Quốc, đeo trước ngực) đặt trong hòm mở.
   const canvasCloth=kit.track(new T.MeshStandardMaterial({color:'#5f6044',roughness:1}))
   const alu=kit.track(new T.MeshStandardMaterial({color:'#a3a7a6',map:patina,roughness:.45,metalness:.6}))
   for(const [x,z,angle] of [[.1,.03,.35],[.18,-.07,-.18]] as [number,number,number][]){
    const bottle=new T.Group();bottle.position.set(x,.052,z);bottle.rotation.set(Math.PI/2,0,angle);openCrate.add(bottle)
    const body=new T.Mesh(kit.track(new T.CylinderGeometry(.042,.042,.13,20)),canvasCloth);body.scale.z=.55;body.castShadow=true;bottle.add(body)
    const neck=new T.Mesh(kit.track(new T.CylinderGeometry(.012,.016,.02,12)),alu);neck.position.y=.075;bottle.add(neck)
    const cap=new T.Mesh(kit.track(new T.CylinderGeometry(.014,.014,.014,12)),darkMetal);cap.position.y=.091;bottle.add(cap)
    const chain=new T.Mesh(kit.track(new T.TorusGeometry(.012,.0015,4,10)),alu);chain.position.set(.016,.08,0);bottle.add(chain)
   }
   const rig=new T.Group();rig.position.set(-.06,.07,-.05);rig.rotation.set(-Math.PI/2+.08,0,.1);openCrate.add(rig)
   for(const px of [-.055,0,.055]){
    const pouch=new T.Mesh(kit.track(new T.BoxGeometry(.05,.11,.032)),canvasCloth);pouch.position.set(px,0,0);pouch.castShadow=true;rig.add(pouch)
    const flap=new T.Mesh(kit.track(new T.BoxGeometry(.052,.03,.035)),kit.track(new T.MeshStandardMaterial({color:'#55563c',roughness:1})));flap.position.set(px,.045,.002);rig.add(flap)
    const button=new T.Mesh(kit.track(new T.CylinderGeometry(.005,.005,.004,8)),darkMetal);button.rotation.x=Math.PI/2;button.position.set(px,.035,.02);rig.add(button)
   }
   const band=new T.Mesh(kit.track(new T.BoxGeometry(.2,.022,.012)),canvasCloth);band.position.set(0,.065,-.01);rig.add(band)
   const display=storageDisplay
   const categoryTag=(title:string,x:number,y:number,z:number,yaw:number)=>{
    const map=kit.track(canvasTexture(384,96,ctx=>{
     ctx.fillStyle='#4b3827';ctx.fillRect(0,0,384,96)
     ctx.strokeStyle='#957957';ctx.strokeRect(4,4,376,88)
     ctx.fillStyle='#ebd1a2';ctx.font='600 32px sans-serif';ctx.textAlign='center'
     ctx.textBaseline='middle';ctx.fillText(title,192,49)
    }))
    const tag=new T.Mesh(kit.track(new T.PlaneGeometry(.42,.105)),
     kit.track(new T.MeshBasicMaterial({map})))
    tag.position.set(x,y,z);tag.rotation.y=yaw;display.add(tag)
   }
   categoryTag('Đạn pháo lép thu hồi',-.73,.15,-.08,0)
   categoryTag('Lựu đạn · mìn tự tạo',.96,.535,-.339,0)
   categoryTag('Hộp đạn',1.26,.676,-.526,0)
   categoryTag('Hòm tiếp tế',1.01,.13,.724,.20)
   categoryTag('Giá súng · AK-47 · SKS · B40',.0,1.76,-1.34,0)

   // ---- Bệ "Mìn gạt": từ mìn cán Liên Xô (đầu 1966) đến mìn gạt do Anh hùng LLVTND Tô Văn Đực (xã Nhuận Đức, Củ Chi)
   // sáng chế: không cần xe cán trực tiếp, chỉ cần xe tăng hoặc lính đi ngang vướng dây gạt. Thuốc nổ lấy từ bom Mỹ chưa nổ
   // cưa ra. Ông được phong Anh hùng ngày 17/9/1967 (Thanh Niên 23/4/2025, QĐND). Mẫu trưng bày tĩnh, rỗng, không cơ cấu.
   const plinth=new T.Group();plinth.position.set(-1.32,0,.82);plinth.rotation.y=2.35;storageDisplay.add(plinth)
   const pBox=(s:[number,number,number],at:[number,number,number],m:T.Material,parent:T.Object3D=plinth)=>{const o=new T.Mesh(kit.track(new T.BoxGeometry(...s)),m);o.position.set(...at);o.castShadow=o.receiveShadow=true;parent.add(o);return o}
   const pCyl=(r:number,h:number,at:[number,number,number],m:T.Material,parent:T.Object3D=plinth,r2=r,seg=24)=>{const o=new T.Mesh(kit.track(new T.CylinderGeometry(r2,r,h,seg)),m);o.position.set(...at);o.castShadow=o.receiveShadow=true;parent.add(o);return o}
   for(const z of [-.15,.15])pBox([.95,.08,.09],[0,.04,z],brown)
   pBox([1.0,.035,.44],[0,.098,0],brown)
   const top=.116
   // 1) Mìn cán Liên Xô: thân tròn dẹt sơn xanh ô-liu, mặt trên bậc, ngòi giữa có nắp, giếng ngòi bên hông, quai xách dây thép.
   const tmPaint=kit.track(new T.MeshStandardMaterial({color:'#5f6338',map:oxidizedMap,roughness:.62,metalness:.32}))
   const tm=new T.Mesh(outlineGeometry([[0,0],[.15,0],[.156,.006],[.156,.068],[.15,.074],[.132,.078],[.128,.086],[.112,.09],[.108,.097],[.07,.1],[0,.1]]),tmPaint);tm.position.set(-.3,top,0);tm.castShadow=tm.receiveShadow=true;plinth.add(tm)
   pCyl(.036,.026,[-.3,top+.112,0],tmPaint);for(const gy of [.104,.118])pCyl(.0375,.003,[-.3,top+gy,0],kit.track(new T.MeshStandardMaterial({color:'#3f4224',roughness:.8})))
   pCyl(.012,.006,[-.3,top+.128,0],darkMetal)
   const side=pCyl(.012,.014,[-.3+.157,top+.04,0],darkMetal);side.rotation.z=Math.PI/2
   const bail=new T.Mesh(kit.track(new T.TorusGeometry(.05,.003,6,18,Math.PI)),steel);bail.rotation.set(0,Math.PI/2,Math.PI);bail.position.set(-.3-.158,top+.02,0);plinth.add(bail)
   // 2) Mìn gạt: vỏ thép cưa từ bom lép, đường hàn thô, ngòi kéo ở nắp, cần gạt thép mảnh, dây gạt nối ra cọc tre.
   const rawSteel=kit.track(new T.MeshStandardMaterial({color:'#4c4740',map:oxidizedMap,roughness:.78,metalness:.42}))
   const mg=new T.Group();mg.position.set(.12,top,0);plinth.add(mg)
   pCyl(.12,.15,[0,.075,0],rawSteel,mg,.12,28)
   pCyl(.122,.012,[0,.03,0],kit.track(new T.MeshStandardMaterial({color:'#35302a',roughness:.9,metalness:.3})),mg)   // đường hàn
   pCyl(.118,.01,[0,.153,0],kit.track(new T.MeshStandardMaterial({color:'#5a5248',map:oxidizedMap,roughness:.6,metalness:.45})),mg)
   pCyl(.028,.055,[0,.185,0],darkMetal,mg)                    // ống ngòi
   pCyl(.033,.012,[0,.16,0],darkMetal,mg)
   const ring=new T.Mesh(kit.track(new T.TorusGeometry(.016,.0025,6,14)),steel);ring.position.set(.03,.205,0);ring.rotation.y=Math.PI/2;mg.add(ring)
   const lever=new T.Mesh(kit.track(new T.CylinderGeometry(.004,.005,.42,8)),steel);lever.position.set(.08,.39,0);lever.rotation.z=-.42;lever.castShadow=true;mg.add(lever) // cần gạt
   const hook=new T.Mesh(kit.track(new T.TorusGeometry(.012,.002,5,10,Math.PI*1.4)),steel);hook.position.set(.168,.585,0);mg.add(hook)
   const stake=pCyl(.012,.3,[.44,.15,.0],kit.track(new T.MeshStandardMaterial({color:'#8a7650',roughness:.9})));stake.rotation.z=.1
   const wire=new T.Mesh(kit.track(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(.29,top+.585,0),new T.Vector3(.37,top+.42,.02),new T.Vector3(.43,top+.25,.0)]),16,.0016,4,false)),kit.track(new T.MeshStandardMaterial({color:'#2a2622',roughness:.9})));plinth.add(wire)
   for(let k=0;k<4;k++){const coil=new T.Mesh(kit.track(new T.TorusGeometry(.045,.0016,4,24)),kit.track(new T.MeshStandardMaterial({color:'#2a2622',roughness:.9})));coil.rotation.x=Math.PI/2;coil.position.set(.38,top+.005+k*.004,.13);plinth.add(coil)}
   // 3) Khúc bom lép đã cưa: vỏ thép sơn ô-liu có vạch vàng, mặt cắt lộ lõi thuốc nổ màu vàng; cạnh đó cây cưa sắt.
   const bomb=new T.Group();bomb.position.set(.1,top+.075,.165);bomb.rotation.z=Math.PI/2;plinth.add(bomb)
   pCyl(.075,.2,[0,0,0],paint,bomb,.075,28)
   pCyl(.0755,.03,[0,.05,0],yellowBand,bomb,.0755,28)
   pCyl(.066,.004,[0,-.101,0],kit.track(new T.MeshStandardMaterial({color:'#b9a453',roughness:.95})),bomb)
   const saw=new T.Group();saw.position.set(-.3,top+.004,.17);saw.rotation.y=.25;plinth.add(saw)
   for(const [s,a] of [[[.3,.008,.012],[0,.003,0]],[[.012,.008,.08],[-.15,.003,-.04]],[[.012,.008,.08],[.15,.003,-.04]],[[.3,.006,.01],[0,.003,-.08]]] as [[number,number,number],[number,number,number]][])pBox(s,a,steel,saw)
   pBox([.07,.02,.03],[-.19,.01,-.04],handleWood,saw)
   const plinthLight=new T.PointLight('#ffd9a8',1.1,1.9,1.6);plinthLight.position.set(0,.85,.15);plinth.add(plinthLight)
   categoryTag('Mìn cán → Mìn gạt · Tô Văn Đực',-1.32+Math.sin(2.35)*-.26,.34,.82+Math.cos(2.35)*-.26,2.35)
   // ---- Súng chống tăng B40 (RPG-2) gác trên giá: ống phóng, ốp gỗ cách nhiệt, tay cầm cò, đạn chống tăng lắp ở đầu ống.
   const b40=new T.Group();b40.position.set(-.05,.86,.13);rack.add(b40)
   const b40Steel=kit.track(new T.MeshStandardMaterial({color:'#3d4136',map:patina,roughness:.5,metalness:.5}))
   const along=(r:number,len:number,x:number,m:T.Material,y=0,r2=r)=>{const o=new T.Mesh(kit.track(new T.CylinderGeometry(r2,r,len,18)),m);o.rotation.z=-Math.PI/2;o.position.set(x,y,0);o.castShadow=true;b40.add(o);return o}
   along(.021,.95,0,b40Steel)
   along(.032,.27,-.1,gunWood)
   for(const x of [-.235,.035])along(.033,.012,x,darkMetal)
   const b40Grip=new T.Mesh(kit.track(new T.BoxGeometry(.03,.09,.026)),gunWood);b40Grip.position.set(-.02,-.06,0);b40Grip.rotation.z=.25;b40.add(b40Grip)
   const tg=new T.Mesh(kit.track(new T.TorusGeometry(.022,.003,6,16,Math.PI)),darkMetal);tg.rotation.z=Math.PI;tg.position.set(.03,-.035,0);b40.add(tg)
   const rearSight=new T.Mesh(kit.track(new T.BoxGeometry(.01,.035,.012)),darkMetal);rearSight.position.set(-.02,.035,0);b40.add(rearSight)
   const warhead=new T.Mesh(outlineGeometry([[0,0],[.016,0],[.016,.11],[.03,.125],[.04,.16],[.041,.2],[.034,.255],[.016,.3],[.006,.315],[0,.318]]),kit.track(new T.MeshStandardMaterial({color:'#4f5631',map:oxidizedMap,roughness:.6,metalness:.3})))
   warhead.rotation.z=-Math.PI/2;warhead.position.set(.43,0,0);warhead.castShadow=true;b40.add(warhead)
   for(const x of [-.84,.84])rackBar(.07,.24,.10,x,.88,0)
   rackBar(1.8,.045,.09,0,.785,0)
   for(const sx of [-.33,.3])rackBar(.04,.03,.22,-.05+sx,.86-.05,.079)
   // ---- Chông tre và bàn chông: bẫy chông giăng quanh lối vào và trên đường địch hành quân.
   const spikes=new T.Group();spikes.position.set(-1.5,0,-.92);spikes.rotation.y=.9;storageDisplay.add(spikes)
   const board=new T.Mesh(kit.track(new T.BoxGeometry(.42,.03,.32)),brown);board.position.set(0,.18,0);board.rotation.x=-1.1;board.castShadow=true;spikes.add(board)
   const ironSpike=kit.track(new T.MeshStandardMaterial({color:'#3a3632',map:oxidizedMap,roughness:.7,metalness:.4}))
   for(let ix=0;ix<5;ix++)for(let iz=0;iz<4;iz++){const s=new T.Mesh(kit.track(new T.ConeGeometry(.006,.07,6)),ironSpike);s.position.set(-.16+ix*.08,.05,-.12+iz*.08);board.add(s)}
   const bamboo2=kit.track(new T.MeshStandardMaterial({color:'#a08a55',roughness:.85}))
   for(let k=0;k<8;k++){const a=k/8*Math.PI*2,st=new T.Group();st.position.set(.32+Math.cos(a)*.035,0,Math.sin(a)*.035);st.rotation.set(.12*Math.sin(a),0,-.16+.06*Math.cos(a));spikes.add(st)
    const shaft=new T.Mesh(kit.track(new T.CylinderGeometry(.011,.012,.48,8)),bamboo2);shaft.position.y=.24;st.add(shaft)
    const tip=new T.Mesh(kit.track(new T.ConeGeometry(.011,.08,8)),kit.track(new T.MeshStandardMaterial({color:'#5a4628',roughness:.9})));tip.position.y=.52;st.add(tip)}
   const tie=new T.Mesh(kit.track(new T.TorusGeometry(.05,.006,6,18)),straps);tie.rotation.x=Math.PI/2;tie.position.set(.3,.2,0);spikes.add(tie)
   categoryTag('Chông tre · bàn chông',-1.32,.42,-.62,.9)
   const rackLight=new T.PointLight('#f2dfca',1.65,3.1,1.5)
   rackLight.position.set(.52,1.56,-.83);storageDisplay.add(rackLight)

   modelRoot.position.set(0,.76,-.8)
   // Authored teaching cutaway: staggered openings are readable from the room,
   // not an archaeological plan. The top plate represents the surface.
   for(let i=0;i<4;i++){
    const section=new T.Shape();section.moveTo(-.9,-.07);section.lineTo(.9,-.07);section.lineTo(.9,.07);section.lineTo(-.9,.07);section.closePath()
    if(i<3)for(const x of [-.55+i*.12,.28-i*.08]){const hole=new T.Path();hole.absellipse(x,0,.17,.047,0,Math.PI*2,true);section.holes.push(hole)}
    const geometry=new T.ExtrudeGeometry(section,{depth:.8,bevelEnabled:false,curveSegments:16});geometry.translate(0,0,-.4)
    const slab=new T.Mesh(kit.track(geometry),clay);slab.userData.modelLayer=['L3','L2','L1','SURFACE'][i];slab.position.set((i-1.5)*.06,i*.18,0);modelRoot.add(slab);modelLayers.push(slab)
    const title=['L3','L2','L1','Mặt đất'][i],texture=kit.track(canvasTexture(256,64,c=>{c.fillStyle='#241e15';c.fillRect(0,0,256,64);c.fillStyle='#f3e2bb';c.textAlign='center';c.font='30px sans-serif';c.fillText(title,128,43)}))
    const tag=new T.Mesh(kit.track(new T.PlaneGeometry(.32,.08)),kit.track(new T.MeshBasicMaterial({map:texture})));tag.position.set(.68,0,.405);slab.add(tag)
   }
   for(let i=0;i<3;i++){
    const link=new T.Mesh(kit.track(new T.CylinderGeometry(.018,.018,1,10)),kit.track(new T.MeshStandardMaterial({color:'#d4b37a',roughness:.8})))
    modelRoot.add(link);modelLinks.push(link)
   }
   targets.MODEL_COMPARE=modelRoot;modelRoot.userData.interactionAnchor=new T.Vector3(0,.25,0)
  }else{
   // L3-D · Hầm trú ẩn sâu khi Mỹ mở cuộc càn Cedar Falls (8–26/01/1967). RECONSTRUCTED / THEMATIC: người dân,
   // du kích, người nấu bếp và quân y cùng xuống tầng sâu nhất tránh bom pháo. Không phải vị trí khảo sát.
   // Sáu bảng gỗ SYN_* giữ nguyên hoạt động nối quan hệ Q6 (máy chủ không đổi); mỗi bảng đặt trước vật thật tương ứng.
   table.visible=false
   // Không khí nguy cấp: trần thấp, tối, ẩm, chỉ một ngọn đèn dầu vặn nhỏ bấc; sương bụi đặc.
   if(!xray){scene.fog=new T.Fog('#050302',1.2,7);scene.environmentIntensity=.03;scene.background=new T.Color('#020101')}
   earth.color.multiplyScalar(.82)
   modelLight.intensity=.75;modelLight.color.set('#ffb36b');modelLight.position.set(.4,1.1,-.4);modelLight.distance=4.2
   const roof=(x:number,z:number)=>1.55*Math.sqrt(Math.max(0,1-(Math.hypot(x,z+.3)/2.15)**5))
   const M=(c:string,o:Partial<T.MeshStandardMaterialParameters>={})=>kit.track(new T.MeshStandardMaterial({color:c,roughness:.95,...o}))
   const bx=(s:[number,number,number],at:[number,number,number],m:T.Material,parent:T.Object3D=host)=>{const o=new T.Mesh(kit.track(new T.BoxGeometry(...s)),m);o.position.set(...at);o.castShadow=o.receiveShadow=true;parent.add(o);return o}
   const cy=(r:number,h:number,at:[number,number,number],m:T.Material,r2=r)=>{const o=new T.Mesh(kit.track(new T.CylinderGeometry(r,r2,h,14)),m);o.position.set(...at);o.castShadow=o.receiveShadow=true;host.add(o);return o}
   const rod=(a:T.Vector3,b:T.Vector3,r:number,m:T.Material)=>{const o=new T.Mesh(kit.track(new T.CylinderGeometry(r,r,1,10)),m);o.position.copy(a).add(b).multiplyScalar(.5);o.scale.y=a.distanceTo(b);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.clone().sub(a).normalize());o.castShadow=true;host.add(o);return o}
   const V3=(x:number,y:number,z:number)=>new T.Vector3(x,y,z)
   const blob=(r:number,at:[number,number,number],m:T.Material,sy=.6)=>{const o=new T.Mesh(kit.track(new T.SphereGeometry(r,14,10)),m);o.scale.y=sy;o.position.set(...at);o.castShadow=o.receiveShadow=true;host.add(o);return o}
   const person=(o:{body:'male'|'female';height:number;top:string;bottom:string;hairColor?:string;scarf?:boolean;headScarf?:boolean;hat?:'taibeo'})=>createRigActor(host,kit,{body:o.body,height:o.height,skin:'#b08766',hair:o.body==='female'?'Hair_Buns':'Hair_SimpleParted',hairColor:o.hairColor??'#1f1a15',clothing:{top:o.top,bottom:o.bottom,style:'baba',scarf:o.scarf,headScarf:o.headScarf,hat:o.hat},idle:'Sitting_Idle_Loop',sample:false})
   // Hoạt ảnh ngồi là ngồi ghế: mỗi người ngồi trên một khúc gỗ thấp kê dưới mông (lùi sau khớp hông) để đùi không xuyên.
   const bark=M('#3d2c1f'),cut=M('#6d5238')
   const sit=(a:ReturnType<typeof person>,x:number,z:number,face:[number,number],k=1)=>{const yaw=Math.atan2(face[0]-x,face[1]-z);a.g.position.set(x,0,z);a.g.rotation.y=yaw;a.g.userData.seatHeight=.45*k
    const log=new T.Group();log.position.set(x-Math.sin(yaw)*.1*k,0,z-Math.cos(yaw)*.1*k);log.rotation.y=yaw;host.add(log)
    const body=new T.Mesh(kit.track(new T.CylinderGeometry(.14*k,.16*k,.33*k,12)),bark);body.position.y=.165*k;body.castShadow=body.receiveShadow=true;log.add(body)
    const top=new T.Mesh(kit.track(new T.CircleGeometry(.14*k,12)),cut);top.rotation.x=-Math.PI/2;top.position.y=.331*k;log.add(top)
    return a}
   const wornTex=kit.track(canvasTexture(128,128,(c,w,h)=>{c.fillStyle='#6e5c3c';c.fillRect(0,0,w,h);for(let y=0;y<h;y+=4){c.fillStyle=(y/4)%2?'#5f4f33':'#7a6744';c.fillRect(0,y,w,3)}c.fillStyle='rgba(30,22,14,.55)';for(let i=0;i<9;i++){c.beginPath();c.ellipse((i*41)%w,(i*67)%h,10+i%3*8,6+i%4*5,i,0,Math.PI*2);c.fill()}c.clearRect(100,0,28,22);c.clearRect(0,108,20,20)}))
   const worn=M('#ffffff',{map:wornTex,transparent:true,alphaTest:.5,side:T.DoubleSide})

   // 1 · Lối vào: chính miệng đường hầm hẹp người chơi vừa đi qua; nhãn nổi ngay trên miệng hầm.

   // 2 · Cấu trúc: vách đất sét đá ong lộ các lớp, cuốc và gùi đất của tổ đào hầm.
   ;['#6e3f25','#7d4c2c','#5a3520'].forEach((col,i)=>{const soil=kit.track(earth.clone());soil.color.set(col);soil.side=T.FrontSide;const s=bx([.8-(i%2)*.12,.2+(i%2)*.03,.15],[-1.55+(i%2)*.04,.12+i*.21,-1.4+(i%2)*.03],soil);s.rotation.set(0,.85,(i%2?.04:-.03))})
   rod(V3(-1.0,0,-1.5),V3(-1.18,.8,-1.7),.018,wood);bx([.16,.02,.09],[-1.0,.04,-1.47],M('#3a3836',{metalness:.4,roughness:.6}))
   place(host,'wicker_basket_01',[-1.1,0,-1.1],{scale:.55})

   // 3 · Thông khí: ống thông hơi nhỏ xuyên trần thấp, vệt sáng rất mờ.
   const ventTop=roof(0,-1.85)
   cy(.045,.22,[0,ventTop-.06,-1.85],M('#2a1d14'))
   const shaft=beam(0,-1.85,ventTop-.12,.05);(shaft.material as T.MeshBasicMaterial).opacity=.045

   // 4 · Chỗ ngủ: một chiếc chiếu cũ rách góc, tấm mền sờn gấp, võng dù cuộn — ngủ chen nhau.
   const mat=bx([1.05,.01,.58],[.95,.006,-1.45],worn);mat.rotation.y=-.7
   for(let k=0;k<2;k++){const q=bx([.36-k*.03,.02,.24],[1.22+k*.01,.02+k*.02,-1.3],M('#4a4535'));q.rotation.y=-.7}
   const roll=cy(.06,.5,[.7,.06,-1.68],M('#545a3d'));roll.rotation.set(0,-.45,Math.PI/2)

   // 5 · Cơm · nước · cứu thương: ít ỏi — một gói lá chuối hai nắm cơm nhỏ, một bi-đông móp, ca sắt, túi quân y vải sờn.
   const leaf=M('#2f4420',{side:T.DoubleSide}),riceM=M('#cfc6ae')
   const pack=bx([.2,.006,.16],[1.0,.008,-.68],leaf);pack.rotation.y=.4
   for(const dx of [-.04,.04])blob(.035,[1.0+dx,.035,-.68],riceM,.75)
   const cn=cy(.045,.15,[1.18,.075,-.45],M('#3b4229'),.05);cn.scale.z=.6;cn.rotation.z=.08;cy(.015,.03,[1.19,.16,-.45],M('#1f1b17'))
   cy(.038,.065,[.9,.033,-.46],M('#6f716b',{roughness:.6,metalness:.3}))
   const faded=kit.track(canvasTexture(64,64,(c,w,h)=>{c.fillStyle='#5c5a3e';c.fillRect(0,0,w,h);c.fillStyle='rgba(30,25,15,.4)';c.fillRect(0,40,w,24);c.fillStyle='#7a3a2c';c.fillRect(28,18,8,24);c.fillRect(20,26,24,8)}))
   const bag=bx([.26,.16,.1],[1.32,.08,-.7],M('#ffffff',{map:faded}));bag.rotation.y=-1.2
   const strap=new T.Mesh(kit.track(new T.TorusGeometry(.13,.008,5,16,Math.PI)),M('#3b3424'));strap.position.set(1.32,.16,-.7);strap.rotation.set(0,-1.2+Math.PI/2,0);host.add(strap)

   // 6 · Cộng đồng: năm người ngồi chen sát nhau trên khúc gỗ trong bóng tối, cúi đầu chờ đợt bom qua.
   const face:[number,number]=[.1,-.5]
   sit(person({body:'male',height:1.56,top:'#8f826a',bottom:'#2a2723',hairColor:'#cfc9bd'}),1.42,-.05,face)
   sit(person({body:'female',height:1.5,top:'#33251c',bottom:'#1f1c19',headScarf:true}),1.32,.38,face)
   sit(person({body:'female',height:.98,top:'#4b3a2c',bottom:'#2a2420'}),1.12,.7,face,.62)
   sit(person({body:'female',height:1.52,top:'#1e1c1a',bottom:'#1a1917',scarf:true,hat:'taibeo'}),.88,.98,face)
   sit(person({body:'male',height:1.6,top:'#2b2722',bottom:'#1d1b18',scarf:true}),.55,1.2,face)

   // 7 · Ẩm thấp: vũng nước đọng dưới chân vách, nước rỉ từ trần nhỏ giọt xuống vũng.
   const puddleM=M('#0e0b08',{roughness:.08,metalness:.2,transparent:true,opacity:.85})
   const drips:{x:number,z:number,top:number,phase:number,drop:T.Mesh,ring:T.Mesh}[]=[]
   for(const [x,z,r] of [[-.6,-1.6,.22],[-1.3,-.4,.18],[.25,-1.2,.12],[-.9,.7,.16],[1.5,-.75,.14]] as [number,number,number][]){
    const p=new T.Mesh(kit.track(new T.CircleGeometry(r,20)),puddleM);p.rotation.x=-Math.PI/2;p.scale.y=.7;p.position.set(x,passageFloor(zone,x,z)+.006,z);host.add(p)
   }
   const dropM=M('#9fb0b2',{roughness:.05,transparent:true,opacity:.75}),ringM=kit.track(new T.MeshBasicMaterial({color:'#8a8f86',transparent:true,opacity:.4,depthWrite:false}))
   for(const [x,z,ph] of [[-.6,-1.6,0],[-1.3,-.4,1.3],[-.9,.7,2.1]] as [number,number,number][]){
    const drop=new T.Mesh(kit.track(new T.SphereGeometry(.012,8,6)),dropM);drop.scale.y=1.6;host.add(drop)
    const ring=new T.Mesh(kit.track(new T.RingGeometry(.02,.03,20)),ringM);ring.rotation.x=-Math.PI/2;ring.position.set(x,.012,z);host.add(ring)
    drips.push({x,z,top:roof(x,z)-.02,phase:ph,drop,ring})
    // vệt ẩm loang trên trần quanh chỗ rỉ nước
    const stain=new T.Mesh(kit.track(new T.CircleGeometry(.16,16)),M('#140d08',{transparent:true,opacity:.8,depthWrite:false,fog:true}));stain.rotation.x=Math.PI/2;stain.position.set(x,roof(x,z)-.025,z);host.add(stain)
   }

   // Nhãn nổi (mục tiêu chọn nối Q6), luôn quay về phía người xem; nằm dưới trần thấp.
   const labels:[string,string,string,[number,number]][]=[
    ['ENTRANCE','LỐI VÀO HẦM','Đường hầm hẹp, chỉ vừa một người khom lưng đi',[0,1.45]],
    ['STRUCTURE','VÁCH ĐẤT SÉT ĐÁ ONG','Lớp đất dày phía trên che bom pháo',[-1.2,-1.1]],
    ['AIR','ỐNG THÔNG HƠI','Chút khí trời lọt xuống tầng sâu nhất',[-.35,-1.55]],
    ['LIVING','CHỖ NGỦ CHEN CHÚC','Chiếu cũ, mền sờn, võng dù cuộn',[.95,-1.2]],
    ['SUPPORT','CƠM · NƯỚC · CỨU THƯƠNG','Hai nắm cơm, một bi-đông, túi quân y',[1.12,-.58]],
    ['COMMUNITY','CÙNG NHAU TRÚ ẨN','Năm người chen nhau chờ đợt bom qua',[1.0,.55]],
   ]
   for(const [name,title,sub,[x,z]] of labels){
    const y=Math.min(1.25,roof(x,z)-.16)
    void sub
    const tex=kit.track(canvasTexture(512,96,(c,w,h)=>{c.clearRect(0,0,w,h);let s=50;c.font=`bold ${s}px Arial, sans-serif`;while(c.measureText(title).width>w-60&&s>22){s-=2;c.font=`bold ${s}px Arial, sans-serif`}
     const tw=Math.min(w,c.measureText(title).width+56),x0=(w-tw)/2,r=22;c.fillStyle='rgba(10,7,5,.68)';c.beginPath();c.moveTo(x0+r,4);c.lineTo(x0+tw-r,4);c.quadraticCurveTo(x0+tw,4,x0+tw,4+r);c.lineTo(x0+tw,h-4-r);c.quadraticCurveTo(x0+tw,h-4,x0+tw-r,h-4);c.lineTo(x0+r,h-4);c.quadraticCurveTo(x0,h-4,x0,h-4-r);c.lineTo(x0,4+r);c.quadraticCurveTo(x0,4,x0+r,4);c.fill();c.strokeStyle='rgba(200,165,105,.6)';c.lineWidth=3;c.stroke()
     c.fillStyle='#ead9b4';c.textAlign='center';c.textBaseline='middle';c.fillText(title,w/2,h/2+2)}))
    const label=new T.Mesh(kit.track(new T.PlaneGeometry(.38,.071)),kit.track(new T.MeshStandardMaterial({map:tex,transparent:true,depthWrite:false,roughness:1,emissive:'#ffffff',emissiveMap:tex,emissiveIntensity:.55})))
    label.position.set(x,y,z);label.onBeforeRender=(_r,_s,cam)=>{label.quaternion.copy(cam.quaternion)};label.userData.baseY=y;label.userData.floatingLabel=true;host.add(label);targets['SYN_'+name]=label
   }
   for(const [a,b,id] of [['ENTRANCE','STRUCTURE','ENTRANCE_STRUCTURE_ORGANIZES_SPACE'],['AIR','LIVING','AIR_SUPPORTS_LIVING_CONDITIONS'],['SUPPORT','COMMUNITY','KITCHEN_WATER_MEDICAL_SUPPORT_COMMUNITY']]){
    const points=[targets['SYN_'+a].position.clone(),targets['SYN_'+b].position.clone()];points.forEach(p=>p.y-=.08)
    const line=new T.Line(kit.track(new T.BufferGeometry().setFromPoints(points)),kit.track(new T.LineBasicMaterial({color:'#c9a565'})));line.visible=false;host.add(line);relationLines.push({mesh:line,id})
   }
   // Đất vụn tối màu rơi từ trần theo từng đợt bom dội phía trên; ngoài lúc đó không có hạt lơ lửng (tránh trông như trời sao).
   const dustN=120,dustPos=new Float32Array(dustN*3),dustSeed=Array.from({length:dustN},(_,i)=>[Math.sin(i*12.9)*1.5,-.3+Math.cos(i*7.3)*1.5,(i*.137)%1])
   const dustGeo=kit.track(new T.BufferGeometry());dustGeo.setAttribute('position',new T.BufferAttribute(dustPos,3))
   const dust=new T.Points(dustGeo,kit.track(new T.PointsMaterial({color:'#3e2c20',size:.016,map:kit.track(canvasTexture(32,32,(c,w,h)=>{const g=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,w,h)})),transparent:true,opacity:.8,depthWrite:false,fog:true})));host.add(dust)
   shelterTick=(t,reduced)=>{
    const cycle=t%12,shake=!reduced&&cycle<2.4
    for(let i=0;i<dustN;i++){const [x,z,o]=dustSeed[i];const fall=shake?Math.min(1,cycle/2.2+o*.3):0;const drift=reduced?0:Math.sin(t*.2+i)*.04
     dustPos.set([x+drift,Math.max(.02,roof(x,z)*(1-fall)),z+drift*.6],i*3)}
    dust.visible=shake
    dustGeo.attributes.position.needsUpdate=true
    for(const d of drips){const k=reduced?.9:((t*.45+d.phase)%1.6)/1.6
     const falling=k<.55;d.drop.visible=!reduced&&falling;d.drop.position.set(d.x,d.top-(d.top-.02)*(k/.55)**2,d.z)
     const rk=falling?0:(k-.55)/.45;d.ring.visible=!reduced&&!falling;d.ring.scale.setScalar(1+rk*4);(d.ring.material as T.MeshBasicMaterial).opacity=.4*(1-rk)}
    modelLight.intensity=shake&&cycle<.35?.2+Math.random()*.6:.75
   }
  } }else if(zone==='L1-D' ||zone==='L2-A'){
  const layer=zone==='L1-D'?1:2,lo=T_(`STRUCT_LAYER_${layer}`),room=new T.Group();room.position.set(lo[0],0,lo[2]+.35);host.add(room)
  const Ms=(c:string,o:Partial<T.MeshStandardMaterialParameters>={})=>kit.track(new T.MeshStandardMaterial({color:c,roughness:.95,...o}))
  const bxs=(s:[number,number,number],at:[number,number,number],m:T.Material)=>{const o=new T.Mesh(kit.track(new T.BoxGeometry(...s)),m);o.position.set(...at);o.castShadow=o.receiveShadow=true;room.add(o);return o}
  const lathe=(p:number[][],at:[number,number,number],m:T.Material)=>{const o=new T.Mesh(kit.track(new T.LatheGeometry(p.map(([r,h])=>new T.Vector2(r,h)),28)),m);o.position.set(...at);o.castShadow=o.receiveShadow=true;room.add(o);return o}
  if(layer===2){
   // Tầng 2 · Hầm cất giấu lương thực (phục dựng diễn giải): gạo, muối, khoai mì khô kê trên ván cho khỏi ẩm, đậy kín.
   // Tư liệu: địa đạo được dùng cất trữ lương thực, thuốc men; Cedar Falls (01/1967) thu ~3.700 tấn gạo ở Tam giác sắt (ABMC/CMH).
   const plank=Ms('#5e4630'),logM=Ms('#3d2c1f'),burlap=Ms('#8a7350'),burlapDark=Ms('#6f5c3f'),leafM=Ms('#3d5527',{side:T.DoubleSide}),glazeM=Ms('#5b3b24',{roughness:.5}),cord=Ms('#a58a5e')
   for(const z of [-.22,.2])bxs([1.15,.07,.08],[0,.035,z],logM)
   for(let i=0;i<5;i++)bxs([1.2,.025,.1],[0,.083,-.24+i*.12],plank)
   // hai chum gạo đậy lá chuối buộc dây
   for(const [x,s] of [[-.38,1],[-.02,.86]] as [number,number][]){
    lathe([[.001,0],[.13,0],[.2,.1],[.22,.22],[.18,.34],[.12,.4],[.13,.42],[.001,.42]].map(([r,h])=>[r*s,h*s]),[x,.096,-.06],glazeM)
    const cover=new T.Mesh(kit.track(new T.SphereGeometry(.17*s,16,8,0,Math.PI*2,0,Math.PI/2.6)),leafM);cover.position.set(x,.096+.38*s,-.06);cover.scale.y=.45;room.add(cover)
    const tie=new T.Mesh(kit.track(new T.TorusGeometry(.13*s,.007,6,24)),cord);tie.rotation.x=Math.PI/2;tie.position.set(x,.096+.4*s,-.06);room.add(tie)
   }
   // bao bố gạo buộc miệng
   for(const [x,z,ry,m] of [[.36,-.08,.3,burlap],[.5,.14,-.4,burlapDark]] as [number,number,number,T.Material][]){
    const sack=new T.Mesh(kit.track(new T.SphereGeometry(.17,16,12)),m);sack.scale.set(1,1.25,.85);sack.position.set(x,.096+.2,z);sack.rotation.y=ry;sack.castShadow=sack.receiveShadow=true;room.add(sack)
    const neck=new T.Mesh(kit.track(new T.CylinderGeometry(.035,.06,.09,10)),m);neck.position.set(x,.096+.43,z);room.add(neck)
    const knot=new T.Mesh(kit.track(new T.TorusGeometry(.04,.008,6,14)),cord);knot.rotation.x=Math.PI/2;knot.position.set(x,.096+.43,z);room.add(knot)
   }
   // hũ muối nhỏ có nắp và rổ khoai mì khô
   lathe([[.001,0],[.06,0],[.075,.06],[.07,.11],[.05,.13],[.001,.13]],[.18,.096,.2],Ms('#7a6a55',{roughness:.6}))
   lathe([[.001,.13],[.055,.13],[.05,.15],[.001,.155]],[.18,.096,.2],Ms('#4a3a2a'))
   place(room,'wicker_basket_02',[-.32,.096,.24],{scale:.42})
   for(let i=0;i<7;i++){const st=new T.Mesh(kit.track(new T.CylinderGeometry(.011,.013,.1,8)),Ms('#d9cfb2'));st.position.set(-.32+Math.sin(i*2.1)*.035,.096+.13+(i%2)*.012,.24+Math.cos(i*2.1)*.03);st.rotation.set(Math.PI/2-.2,i*.9,0);room.add(st)}
   floatLabel('HẦM CẤT GIẤU LƯƠNG THỰC',room,[0,.95,0])
   const hit=proxy([0,.25,0],[1.3,.55,.7]);room.add(hit)
   room.userData.interactionAnchor=new T.Vector3(0,.4,0)
  }else{
   // Tầng 1 · Ụ chiến đấu: bậc đất khoét vào vách dẫn lên lỗ bắn ngụy trang ở mặt đất; một vệt sáng nhỏ lọt xuống.
   // Tư liệu: tầng 1 dành cho lực lượng chiến đấu; có ụ giúp du kích chĩa súng lên mặt đất (VnExpress). Không đặt vũ khí.
   const soil=Ms('#7a4a30'),soilDark=Ms('#5a3522')
   for(let k=0;k<3;k++){const top=.2+k*.2;bxs([.5,top,.19],[0,top/2,-.15-k*.18],k%2?soil:soilDark)}
   const hole=new T.Mesh(kit.track(new T.CircleGeometry(.16,20)),kit.track(new T.MeshBasicMaterial({color:'#b9ad92'})));hole.rotation.x=Math.PI/2;hole.position.set(0,1.25,-.45);room.add(hole)
   const rim=new T.Mesh(kit.track(new T.TorusGeometry(.17,.03,8,24)),Ms('#3a2a1a'));rim.rotation.x=Math.PI/2;rim.position.set(0,1.24,-.45);room.add(rim)
   if(!xray){const s=new T.SpotLight('#fff0d0',3.2,2.2,.32,.7,1.2);s.position.set(lo[0],1.45,lo[2]+.35-.45);s.target.position.set(lo[0],0,lo[2]+.35-.4);host.add(s,s.target)}
   // dép lốp để dưới chân bậc, túi vải đựng đồ treo cọc tre
   for(const dx of [-.07,.07]){bxs([.08,.012,.22],[.32+dx,.006,.05],Ms('#1e1c1a'));bxs([.06,.025,.01],[.32+dx,.02,.08],Ms('#2b2825'))}
   const peg=new T.Mesh(kit.track(new T.CylinderGeometry(.012,.012,.18,6)),wood);peg.rotation.z=Math.PI/2;peg.rotation.y=.5;peg.position.set(-.5,.82,-.38);room.add(peg)
   const pouch=bxs([.14,.16,.06],[-.47,.71,-.36],Ms('#4d5236'));pouch.rotation.y=.5
   floatLabel('Ụ CHIẾN ĐẤU',room,[0,1.02,-.05])
   room.add(proxy([0,.6,-.3],[.9,1.1,.8]))
   room.userData.interactionAnchor=new T.Vector3(0,.8,-.4)
  }
  targets[`STRUCT_LAYER_${layer}`]=room
  const id=layer===1?'STRUCT_LINK_12':'STRUCT_LINK_23',h=T_(id)
  if(layer===1||xray)hatch(h[0],h[2],id)
  else targets[id]=proxy([h[0],.08,h[2]],[.34,.14,.36]) // The travel passage supplies the visible hatch.
 }else{
  // Tầng 3 · Đoạn ngăn nước chống hơi độc: rãnh trũng ngập nước chắn ngang lối, nước dâng gần kín một miệng hầm thấp;
  // phải nín thở lặn qua. Chặn hơi cay/hơi độc lan sâu và điều tiết nước ngập (Rogers, Missouri S&T). Phục dựng diễn giải.
  const wo=T_('STRUCT_LAYER_3'),room=new T.Group();room.position.set(wo[0],0,wo[2]+.35);host.add(room)
  const Ms=(c:string,o:Partial<T.MeshStandardMaterialParameters>={})=>kit.track(new T.MeshStandardMaterial({color:c,roughness:.95,...o}))
  const water=Ms('#1b2422',{roughness:.06,metalness:.25,transparent:true,opacity:.92}),mud=Ms('#4a2f20'),wetMud=Ms('#2e1f16',{roughness:.4})
  // vũng trũng bầu dục chắn ngang lối, bờ bùn ướt đắp quanh
  const basin=new T.Shape();basin.absellipse(0,0,.5,.33,0,Math.PI*2,false,0)
  const pool=new T.Mesh(kit.track(new T.ShapeGeometry(basin,40)),water);pool.rotation.x=-Math.PI/2;pool.position.set(0,.03,-.62);room.add(pool)
  const bank=new T.Mesh(kit.track(new T.TorusGeometry(.52,.06,8,56)),mud);bank.rotation.x=Math.PI/2;bank.scale.set(1,.67,.45);bank.position.set(0,.012,-.62);bank.receiveShadow=true;room.add(bank)
  const wetEdge=new T.Mesh(kit.track(new T.TorusGeometry(.49,.025,6,56)),Ms('#24180f',{roughness:.7}));wetEdge.rotation.x=Math.PI/2;wetEdge.scale.set(1,.66,.4);wetEdge.position.set(0,.025,-.62);room.add(wetEdge)  // miệng hầm thấp ở vách sau, nước ngập gần tới vòm: lối đi tiếp phải lặn qua
  const arch=new T.Shape();arch.absarc(0,0,.3,0,Math.PI,false);arch.lineTo(-.3,0)
  const mouth=new T.Mesh(kit.track(new T.ShapeGeometry(arch,24)),kit.track(new T.MeshBasicMaterial({color:'#020101'})));mouth.position.set(0,-.06,-.9);room.add(mouth)
  const archRim=new T.Mesh(kit.track(new T.TorusGeometry(.31,.035,8,24,Math.PI)),wetMud);archRim.position.set(0,-.06,-.89);room.add(archRim)
  // gợn nước nhẹ khi nước rỉ nhỏ giọt từ trần
  const ripple=new T.Mesh(kit.track(new T.RingGeometry(.03,.045,24)),kit.track(new T.MeshBasicMaterial({color:'#6f7a74',transparent:true,opacity:.35,depthWrite:false})));ripple.rotation.x=-Math.PI/2;ripple.position.set(.18,.04,-.55);room.add(ripple)
  ;(room.userData as {tick?:(t:number,reduced:boolean)=>void}).tick=(t,reduced)=>{const k=reduced?.5:(t*.6)%1;ripple.scale.setScalar(1+k*2.2);(ripple.material as T.MeshBasicMaterial).opacity=.22*(1-k)}
  shelterTick=(t,reduced)=>(room.userData.tick as (t:number,r:boolean)=>void)(t,reduced)
  floatLabel('ĐOẠN NGĂN NƯỚC CHỐNG HƠI ĐỘC',room,[0,.78,-.55])
  room.add(proxy([0,.3,-.6],[1,.6,.8]));targets.STRUCT_LAYER_3=room
  room.userData.interactionAnchor=new T.Vector3(0,.25,-.6)
 } // reference frame: real section size (62 × 104 cm) drawn as a thin outline at the entry, for honesty about scale
 const ref=new T.LineSegments(kit.track(new T.EdgesGeometry(new T.PlaneGeometry(.62,1.04).translate(0,.52,0))),kit.memo('r2-ref-line',()=>new T.LineBasicMaterial({color:'#e6b07a',transparent:true,opacity:.55})));ref.position.set(0,.01,2.45);ref.visible=xray;host.add(ref) // scale reference only in the cutaway; in walk view it read as stray lines
 return {heightAt:(x,z)=>passageFloor(zone,x,z),floor,targets,endpoints:new Map(),pipes:[],links:[],camera:{position:[0,1,3.2],target:[0,.9,1.6],min:.7,max:1.8,polar:1.55},update:(t,_dt,s)=>{
  if(teachingModel){
   teachingModel.visible=!!s.modelView
   teachingModel.rotation.y=s.modelView?.yaw??0
  }
  if(storageDisplay)storageDisplay.visible=!s.modelView
  modelLayers.forEach((m,i)=>{m.position.y=i*(s.completed?.includes('MODEL_COMPARE')?.3:.18);m.visible=!s.modelView||s.modelView.layer==='ALL'||s.modelView.layer===m.userData.modelLayer})
  modelLinks.forEach((link,i)=>{link.visible=!s.modelView||s.modelView.layer==='ALL'

   const x=i%2===0?-.42:.38,a=modelLayers[i].position.clone().add(new T.Vector3(x,.04,.28)),b=modelLayers[i+1].position.clone().add(new T.Vector3(x-.06,-.04,.28)),direction=b.clone().sub(a)
   link.position.copy(a).add(b).multiplyScalar(.5);link.scale.y=direction.length();link.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),direction.normalize())
  })
  relationLines.forEach(r=>{r.mesh.visible=!!s.completed?.includes(r.id)})
  for(const [id,target] of Object.entries(targets))if(id.startsWith('SYN_')&&target instanceof T.Mesh){
   const selected=s.selectedTarget===id,material=target.material as T.MeshStandardMaterial
   const floating=!!target.userData.floatingLabel
   material.emissive.set(selected?'#f7ce75':floating?'#ffffff':'#000000');material.emissiveIntensity=selected?(floating?1:.55):floating?.55:0
   // A static lift distinguishes selection without relying on colour or animated pulses.
   const baseY=typeof target.userData.baseY==='number'?target.userData.baseY:.82
   target.position.y=baseY+(selected?.05:0)
  }
  shelterTick?.(t,!!s.reduced)
  for(let i=0;i<oilLamps.length;i++)oilLamps[i].update(t,s.reduced)
 }}
}
