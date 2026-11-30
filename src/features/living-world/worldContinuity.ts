import {livingTarget} from './livingSpaces'
import {tunnelLayouts} from './tunnelLayouts'
import type {Point,Zone,Shell} from './worldModel'
import type {WorldState} from './worldQueue'
import {passages,passageArrival} from './undergroundContinuity'
export type WorldRoute={id:string;from:Zone;to:Zone;target:string;label:string;type:'THEMATIC_SCENE'|'TEMPORAL_PORTAL'|'KNOWLEDGE_LINK'|'FAST_RETURN';at:Point;approach:Point;spawn:Point;heading:number;passage?:string}
const route=(id:string,from:Zone,to:Zone,label:string,type:WorldRoute['type'],side=1):WorldRoute=>({id,from,to,target:'ROUTE_'+id,label,type,at:[side*2.6,1],approach:[side*2,1.5],spawn:to==='S0'?[0,1.5]:[0,2],heading:Math.PI})
export const worldRoutes:WorldRoute[]=[
 {...route('EPILOGUE_RETURN','L3-D','S5','Khép hành trình · trở về hiện tại','TEMPORAL_PORTAL'),at:[1.6,.5],approach:[1,.5]},
 {...route('STATION_MEMORIAL','S0','S5','Thăm không gian tưởng niệm hiện đại','THEMATIC_SCENE'),at:[3,2],approach:[2.5,2]},
 route('MEMORIAL_STATION','S5','S0','Trở về trạm thời gian','FAST_RETURN'),
 // Prologue P5: the Story (and Memory) journey lands in S1 (Q1). S2 stays a valid Free Exploration shortcut.
 {...route('TIME_OUT','S0','S1','Củ Chi01/1967 · bìa rừng','TEMPORAL_PORTAL'),target:'MACHINE'},
 {...route('TIME_OUT_FREE','S0','S2','Củ Chi1967 · góc lao động (khám phá tự do)','TEMPORAL_PORTAL',-1),target:'MACHINE'},
 ...(['S3','S4','S5'] as Zone[]).map(z=>({...route('TIME_SITE_'+z,'S0',z,'Đến '+z,'TEMPORAL_PORTAL'),target:'MACHINE',spawn:(z==='S5'?[0,6.5]:[0,2]) as Point})),
 route('FOREST_LABOR','S1','S2','Theo lối mòn về xóm','THEMATIC_SCENE'),
 route('FOREST_ENTRANCE','S1','L1-A','Chui xuống · lối xuống phục dựng','THEMATIC_SCENE',-1),
 route('ENTRANCE_SURFACE','L1-A','S1','Leo lên bìa rừng','THEMATIC_SCENE',-1),
 route('ENTRANCE_AIR','L1-A','L1-B','Đi tới trạm thông hơi','THEMATIC_SCENE'),
 route('ENTRANCE_STRUCTURE','L1-A','L1-D','Đi tới trạm cấu trúc','THEMATIC_SCENE'),
 route('AIR_ENTRANCE','L1-B','L1-A','Quay lại lối vào','THEMATIC_SCENE'),
 route('STRUCTURE_ENTRANCE','L1-D','L1-A','Quay lại lối vào','THEMATIC_SCENE'),
 route('LABOR_FOREST','S2','S1','Về bìa rừng','THEMATIC_SCENE',-1),
 route('AIR_STRUCTURE','L1-B','L1-D','Quan sát cấu trúc nhiều tầng','THEMATIC_SCENE'),
 route('LAYER_MIDDLE','L1-D','L2-A','Góc nhìn lớp giữa','KNOWLEDGE_LINK'),
 route('LAYER_DEEP','L2-A','L3-A','Góc nhìn lớp dưới','KNOWLEDGE_LINK'),
 route('LAYER_UP','L2-A','L1-D','Góc nhìn lớp trên','KNOWLEDGE_LINK',-1),
 route('LAYER_BACK','L3-A','L2-A','Góc nhìn lớp giữa','KNOWLEDGE_LINK',-1),
 ...(['L1-D','L2-A','L3-A'] as Zone[]).map(z=>route('CALLBACK_'+z,z,'L1-B','Nhìn lại hơi thở của lòng đất','THEMATIC_SCENE',z==='L1-D'?-1:1)),
 ...(['S1','S2','L1-A','L1-B','L1-D','L2-A','L3-A'] as Zone[]).map(z=>({...route('RETURN_'+z,z,'S0','Trở về hiện tại','FAST_RETURN',-1),at:[-2.8,2] as Point,approach:[-2,2] as Point})),
]
// Separate signposts within each existing scene; no physical tunnel is asserted.
for(const zone of ['S1','S2','L1-A','L1-B','L1-D','L2-A','L3-A'] as Zone[]){
 // G3: Q2/Q3 scenes end at the excavation bank (z>-1.6) and frame closer, so their markers sit inside the view.
 const positions:Point[]=zone==='S1'?[[3.6,1.5],[-3.6,-1.5],[-3.6,2]]:zone==='S2'?[[3.3,-2.2],[3.3,2.4],[-3.3,2.4]]:[[3.1,-1.2],[-3.1,-1.2],[2.9,1.1],[-2.9,1.1],[0,1.7]]
 worldRoutes.filter(r=>r.from===zone).forEach((r,i)=>{r.at=positions[i];r.approach=zone==='S1'?[Math.sign(r.at[0])*3,r.at[1]]:zone==='S2'?[Math.sign(r.at[0])*3,r.at[1]<0?-1.5:2]:[Math.sign(r.at[0])*2.5,r.at[1]<0?-1:1.5]})
}
// G3 WS6: underground signposts sit where each layer's own layout puts them (tunnelLayouts.ts).
for(const r of worldRoutes)if(r.to in tunnelLayouts){const sp=tunnelLayouts[r.to as keyof typeof tunnelLayouts].spawn;r.spawn=[...sp.at];r.heading=sp.heading} // safe spawn per layer (QC-CAMERA)
for(const zone of Object.keys(tunnelLayouts) as (keyof typeof tunnelLayouts)[])worldRoutes.filter(r=>r.from===zone).forEach((r,i)=>{const spot=tunnelLayouts[zone].routes[i];if(spot){r.at=spot.at;r.approach=spot.approach}})
const entranceRoute=worldRoutes.find(r=>r.id==='FOREST_ENTRANCE')!;entranceRoute.at=[2.5,-2.5];entranceRoute.approach=[2,-1.5]
// Climbing back up arrives beside the hatch (which is then closed and re-covered), facing the clearing.
{const up=worldRoutes.find(r=>r.id==='ENTRANCE_SURFACE')!;up.spawn=[2,-1.5];up.heading=0}
// Representative branches are authored thematic transitions, never archaeological corridors.
// Added after the legacy anchor assignment so existing Q1/Q2/Q3 routes retain their positions/order.
for(const [from,to,id,label,at,approach,spawn] of [
 ['S1','S3','FOREST_FIELD','Theo lối mòn ra đồng ruộng',[-3.8,1],[-3,1],[-3,1.5]],
 ['S3','S1','FIELD_FOREST','Theo lối mòn về bìa rừng',[-3.8,1.5],[-3,1.5],[-3,1]],
 ['S2','S3','LABOR_FIELD','Qua bờ tre sang đồng ruộng',[-4.5,2],[-4,2],[-3,-1.5]],
 ['S3','S2','FIELD_LABOR','Qua bờ tre về xóm nghề',[-3.8,-1.5],[-3,-1.5],[-4,2]],
 ['S2','S4','LABOR_COMMUNITY','Tới sân sinh hoạt và văn nghệ',[4.5,2],[4,2],[-3,-1.5]],
 ['S4','S2','COMMUNITY_LABOR','Về xóm nghề truyền thống',[-3.8,-1.5],[-3,-1.5],[4,2]],
 ['S3','S4','FIELD_COMMUNITY','Sang sân sinh hoạt cộng đồng',[3.8,1.5],[3,1.5],[-3,1.5]],
 ['S4','S3','COMMUNITY_FIELD','Ra đồng ruộng và khu đào đất',[-3.8,1.5],[-3,1.5],[3,1.5]],
] as [Zone,Zone,string,string,Point,Point,Point][]){const r=route(id,from,to,label,'THEMATIC_SCENE');r.at=at;r.approach=approach;r.spawn=spawn;worldRoutes.push(r)}
for(const z of ['S3','S4'] as Zone[]){const r=route('RETURN_'+z,z,'S0','Trở về hiện tại','FAST_RETURN',-1);r.at=[-2.8,2.5];r.approach=[-2,2];worldRoutes.push(r)}
for(const z of ['L1-C','L2-B','L2-C','L3-B','L3-C','L2-D','L3-D'] as Zone[]){const r=route('RETURN_'+z,z,'S0','Trở về hiện tại','FAST_RETURN');r.at=[0,3];r.approach=[0,2.5];worldRoutes.push(r)}
// PO representative continuity correction: these edges now have authored doors/ramps, not model-view links.
for(const p of Object.values(passages)){
 let r=worldRoutes.find(r=>r.id===p.id)
 const label=p.id==='FOREST_ENTRANCE'?'Chui xuống địa đạo':p.id==='ENTRANCE_SURFACE'?'Leo lên bìa rừng':p.motion==='down'?'Leo xuống '+p.to:p.motion==='up'?'Leo lên '+p.to:p.to==='L1-C'?'Rẽ vào bếp':p.to==='L2-B'?'Sang khu hội họp':p.from==='L2-B'?'Về chỗ nghỉ':p.to==='L2-C'?'Vào chỗ nghỉ':p.to==='L3-B'?'Vào nơi chăm sóc':p.to==='L3-C'?'Tới chỗ lấy nước':p.from==='L2-C'?'Ra nút giao tầng 2':p.from==='L3-B'&&p.to==='L3-A'?'Ra tuyến sâu':p.from==='L3-C'?'Trở lại nơi chăm sóc':p.to==='L1-B'?'Qua hành lang thông khí':'Đi qua cửa hầm'
 if(!r){r=route(p.id,p.from as Zone,p.to as Zone,label,'THEMATIC_SCENE');worldRoutes.push(r)}
 const arrival=passageArrival(p.id);r.passage=p.id;r.type=p.truth;r.label=label;r.approach=[...p.at];r.at=[p.at[0]+p.out[0]*.6,p.at[1]+p.out[1]*.6];r.spawn=arrival.position;r.heading=arrival.heading
}
// Travel never skips a floor, and only the concealed forest hatch enters the underground.
for(let i=worldRoutes.length-1;i>=0;i--){const r=worldRoutes[i];if((r.from.startsWith('L')&&r.to.startsWith('L')&&Math.abs(Number(r.from[1])-Number(r.to[1]))>1)||(r.from.startsWith('S')&&r.to.startsWith('L')&&r.id!=='FOREST_ENTRANCE'))worldRoutes.splice(i,1)}
// LOCK §5/§8: "Về hiện tại" is FAST_RETURN — always available, independent of Q6, never an Epilogue.
export const typeLabels={FAST_RETURN:'Về nhanh hiện tại · không phải Epilogue, không phụ thuộc Q6',THEMATIC_SCENE:'Chuyển cảnh chủ đề · không phải đường hầm khảo sát',TEMPORAL_PORTAL:'Cổng thời gian hư cấu · hiện tại ↔ khung1967',KNOWLEDGE_LINK:'Đổi góc nhìn mô hình diễn giải · không phải lối đi thật'}
export const routesFrom=(zone:Zone)=>worldRoutes.filter(r=>r.from===zone)
/** Find the next playable route step (excluding non-travel KNOWLEDGE_LINKs) toward destination zone. */
export function nextRouteStep(from:Zone,to:Zone):WorldRoute|undefined{
 if(from===to)return undefined
 const playable=(r:WorldRoute)=>r.type!=='KNOWLEDGE_LINK'&&r.target!=='MACHINE'
 const direct=routesFrom(from).find(r=>r.to===to&&playable(r)&&(to==='S0'||r.type!=='FAST_RETURN'))
 if(direct)return direct
 const queue:{zone:Zone;first:WorldRoute}[]=[]
 const visited=new Set<Zone>([from])
 for(const r of routesFrom(from)){
  if(!playable(r))continue
  if((r.to==='S0'||r.to==='S5')&&to!=='S0'&&to!=='S5')continue
  if(r.to===to)return r
  if(!visited.has(r.to)){visited.add(r.to);queue.push({zone:r.to,first:r})}
 }
 for(let i=0;i<queue.length;i++){
  const current=queue[i]
  for(const r of routesFrom(current.zone)){
   if(!playable(r))continue
   if((r.to==='S0'||r.to==='S5')&&to!=='S0'&&to!=='S5')continue
   if(r.to===to)return current.first
   if(!visited.has(r.to)){visited.add(r.to);queue.push({zone:r.to,first:current.first})}
  }
 }
 return routesFrom(from).find(r=>r.to===to&&playable(r))
}
/** Time-machine departure: Story/Memory → S1 (P5); Free Exploration → S2 shortcut. */
export const timeRoute=(mode:string,destination?:Zone)=>worldRoutes.find(r=>r.from==='S0'&&r.target==='MACHINE'&&r.to===(destination??(mode==='FREE'?'S2':'S1')))!
type Nav={version:1;zone:Zone;position:Point;heading:number;rice:number;last:'LEFT'|'RIGHT'|null;facts?:string[];callbackSeen?:boolean;mode?:string;q1?:string[];activities?:string[];synthesisDraft?:string[];modelCompared?:boolean;smokeDraft?:string[];memorial?:unknown;kitchenEcho?:unknown;epilogue?:unknown}
const storage=(owner:string)=>owner==='guest'?sessionStorage:localStorage
export function saveNavigation(owner:string,value:Nav){try{storage(owner).setItem('timelens-proof-nav:'+owner,JSON.stringify(value))}catch{/* Server checkpoint remains authoritative when storage is unavailable. */}}
export function readNavigation(owner:string):Nav|null{try{const n=JSON.parse(storage(owner).getItem('timelens-proof-nav:'+owner)??'null');return n?.version===1&&['S0','S1','S2','S3','S4','S5','L1-A','L1-B','L1-C','L1-D','L2-A','L2-B','L2-C','L3-A','L3-B','L3-C','L2-D','L3-D'].includes(n.zone)&&Array.isArray(n.position)&&n.position.length===2&&n.position.every((v:unknown)=>typeof v==='number'&&Number.isFinite(v))&&Number.isFinite(n.heading)&&Number.isInteger(n.rice)&&n.rice>=0&&n.rice<=6&&[null,'LEFT','RIGHT'].includes(n.last)&&(n.activities===undefined||Array.isArray(n.activities)&&n.activities.every((id:unknown)=>typeof id==='string'&&(!!livingTarget(id)||id==='A23_CAMPAIGN')))&&(n.synthesisDraft===undefined||Array.isArray(n.synthesisDraft)&&n.synthesisDraft.every((x:unknown)=>typeof x==='string'))?n:null}catch{return null}}
export function saveVerifiedState(owner:string,state:WorldState){try{localStorage.setItem('timelens-proof-verified:'+owner,JSON.stringify(state))}catch{/* Do not turn cache failure into an acknowledgement. */}}
export function readVerifiedState(owner:string):WorldState|null{try{const s=JSON.parse(localStorage.getItem('timelens-proof-verified:'+owner)??'null');return s?.releaseVersion===1&&Number.isFinite(s.revision)&&Array.isArray(s.facts)?s:null}catch{return null}}
export function resumeShell(base:Shell,nav:Nav|null,zone:Zone,isSafe:(p:Point,z:Zone)=>boolean):Shell{return nav&&nav.zone===zone&&isSafe(nav.position,zone)?{...base,zone,position:nav.position,heading:nav.heading,path:[],intent:null}:{...base,zone,path:[],intent:null}}
