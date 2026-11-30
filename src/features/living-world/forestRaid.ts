export type RaidState={elapsed:number;sheltered:boolean}
export type RaidPhase='CALM'|'SEARCH'|'IMPACT'|'RETURN'|'SHELTERED'
export const initialRaid=():RaidState=>({elapsed:0,sheltered:false})
export function advanceRaid(state:RaidState,seconds:number,paused=false):RaidState{
 if(paused||state.sheltered||!Number.isFinite(seconds)||seconds<=0)return state
 return {...state,elapsed:Math.min(72.5,state.elapsed+seconds)}
}
export const shelterRaid=(state:RaidState):RaidState=>({...state,sheltered:true})
export function raidView(state:RaidState){
 const phase:RaidPhase=state.sheltered?'SHELTERED':state.elapsed<10?'CALM':state.elapsed<70?'SEARCH':state.elapsed<72.5?'IMPACT':'RETURN'
 const remaining=Math.ceil(Math.max(0,70-state.elapsed))
 const progress=Math.max(0,Math.min(1,(state.elapsed-10)/60))
 const cue=phase==='SEARCH'?(remaining>30?'warning':remaining>10?'thirty':'ten'):phase.toLowerCase()
 const messages:Record<string,string>={calm:'Hãy quan sát lối mòn và lớp lá trên mặt đất.',warning:'Phát hiện máy bay và tiếng súng đang tiến gần! Bạn có 60 giây để tìm nắp hầm ngụy trang, gạt lá và chui xuống trú ẩn.',thirty:'Còn 30 giây. Tìm mảng lá khác màu bên lối mòn. Quan sát, mở nắp và chui xuống!',ten:'Chỉ còn 10 giây! Nhanh chóng xuống hầm và rời khỏi khoảng đất trống.',impact:'Hết thời gian. An Miên đang thu hồi tín hiệu và đưa bạn về trạm.',return:'Bạn đã trở về trạm thời gian. Hãy dùng cỗ máy để thử lại.',sheltered:'Đã xuống hầm. Bạn đang ở tầng 1; hãy đi qua từng tầng liền kề.'}
 return {phase,remaining,progress,cue,message:messages[cue]}
}
