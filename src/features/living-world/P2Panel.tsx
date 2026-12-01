import {P2_SITES,type P2State} from './p2Data'
import type {Zone} from './worldModel'
export function P2Panel({state,onChange,onActivate}:{state:P2State;onChange:(s:P2State)=>void;onActivate:(zone:Zone)=>void}){
 return <div className="lw-p2" role="group" aria-label="Chọn địa điểm"><p>Chọn điểm đến trên mặt đất</p><div className="lw-p2-list">{P2_SITES.map(s=><button key={s.id} aria-pressed={state.site===s.id} onClick={()=>{onChange({stage:'SITE',era:s.zone==='S5'?null:'1967-01',site:s.id});onActivate(s.zone)}}>{s.label}<small>{s.note}</small></button>)}</div><p className="lw-small">Địa đạo chỉ có lối xuống qua nắp hầm ẩn ở bìa rừng. Chọn địa điểm để chuẩn bị khởi hành.</p></div>
}
