import {P2_SITES} from './p2Data'
import type {Zone} from './worldModel'
import type {WorldRoute} from './worldContinuity'
export const surfaceDestinations=[{zone:'S0' as Zone,label:'Trạm thời gian · An Miên',note:'Gặp người giữ trạm và khởi hành với cỗ máy.'},...P2_SITES]
export function surfaceTravelAvailability(from:string,to:string,phase='CALM'){
 if(!surfaceDestinations.some(s=>s.zone===to))return {allowed:false,reason:'Địa điểm không khả dụng.'}
 if(from===to)return {allowed:false,reason:'Bạn đang ở đây'}
 if(from==='S1'&&['IMPACT','RETURN'].includes(phase))return {allowed:false,reason:'Đóng Hành trình để tiếp tục trở về trạm.'}
 if(from==='S1'&&phase==='SEARCH'&&to!=='S0')return {allowed:false,reason:'Đang có biến cố: tìm nắp hầm trú ẩn hoặc trở về trạm.'}
 if(from.startsWith('L')&&to!=='S0')return {allowed:false,reason:'Hãy đi qua các tầng và leo lên bìa rừng trước.'}
 return {allowed:true,reason:''}
}
export function surfaceJourneyRoute(from:Zone,to:Zone):WorldRoute|undefined{
 if(!surfaceTravelAvailability(from,to).allowed)return
 const present=(z:Zone)=>z==='S0'||z==='S5'
 return {id:'JOURNEY_'+from+'_'+to,from,to,target:'JOURNEY_'+to,label:surfaceDestinations.find(s=>s.zone===to)!.label,type:to==='S0'?'FAST_RETURN':present(from)!==present(to)?'TEMPORAL_PORTAL':'THEMATIC_SCENE',at:[0,2],approach:[0,2],spawn:to==='S5'?[0,6.5]:to==='S0'?[0,1.5]:[0,2],heading:Math.PI}
}
const key=(owner:string)=>'timelens-surface-visits:v1:'+owner
function clean(value:unknown):Zone[]{return Array.isArray(value)?[...new Set(value.filter((z):z is Zone=>surfaceDestinations.some(s=>s.zone===z)))]:[]}
export function readSurfaceVisits(owner:string):Zone[]{try{return clean(JSON.parse(localStorage.getItem(key(owner))??'[]'))}catch{return []}}
export function saveSurfaceVisits(owner:string,zones:readonly string[]){try{localStorage.setItem(key(owner),JSON.stringify(clean(zones)))}catch{/* In-memory history still works for this visit. */}}
