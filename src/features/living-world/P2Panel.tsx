import {useEffect,useRef} from 'react'
import {P2_ERAS,P2_SITES,type P2State} from './p2Data'
export function P2Panel({ state, onChange, onActivate }: { state: P2State; onChange: (s: P2State) => void; onActivate: () => void }) {
 const panel = useRef<HTMLDivElement>(null)
 const previousStage = useRef(state.stage)
 useEffect(() => {
  if (previousStage.current === state.stage) return
  previousStage.current = state.stage
  panel.current?.querySelector<HTMLButtonElement>('button:not([disabled])')?.focus({preventScroll:true})
 }, [state.stage])
 const era = P2_ERAS.find(e => e.id === state.era), site = P2_SITES.find(s => s.id === state.site)
 return <div ref={panel} className="lw-p2" role="group" aria-label="Trục thời gian">
  <ol className="lw-p2-steps" aria-label="Các bước"><li aria-current={state.stage === 'ERA' ? 'step' : undefined}>Mốc thời gian</li><li aria-current={state.stage === 'SITE' ? 'step' : undefined}>Địa điểm</li><li aria-current={state.stage === 'CONFIRM' ? 'step' : undefined}>Xác nhận</li></ol>
  {state.stage === 'ERA' && <div className="lw-p2-list">{P2_ERAS.map(e => <button key={e.id} disabled={!e.open} aria-pressed={state.era === e.id} onClick={() => onChange({ ...state, era: e.id, stage: 'SITE' })}>{e.label}<small>{e.open ? "Chọn mốc này" : "Chưa mở"}</small></button>)}</div>}
  {state.stage === 'SITE' && <><p className="lw-p2-picked">Mốc: {era?.label}</p><div className="lw-p2-list">{P2_SITES.map(s => <button key={s.id} disabled={!s.open} aria-pressed={state.site === s.id} onClick={() => onChange({ ...state, site: s.id, stage: 'CONFIRM' })}>{s.label}<small>{s.open ? "Chọn điểm đến" : "Chưa mở"}</small></button>)}</div>
   <button className="lw-p2-back" onClick={() => onChange({ ...state, stage: 'ERA', site: null })}>Quay lại · chọn mốc khác</button></>}
  {state.stage === 'CONFIRM' && <><p className="lw-p2-picked">{era?.label} · {site?.label}</p>
   <p className="lw-small">Bến Dược là địa điểm tham chiếu cho cảnh tái dựng dựa trên tư liệu.</p>
   <button className="lw-primary" onClick={onActivate}>Bước vào bối cảnh tái dựng</button>
   <button className="lw-p2-back" onClick={() => onChange({ ...state, stage: 'SITE', site: null })}>Quay lại · chọn địa điểm</button></>}
 </div>
}
