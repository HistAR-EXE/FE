import {useEffect,useRef,useState} from 'react'
import type {PlayerCharacter} from './playerCharacter'
import './playerCharacter.css'

export function PlayerPortrait({body}:{body:PlayerCharacter}){
 const female=body==='female'
 return <svg viewBox="0 0 240 250" aria-hidden="true" focusable="false">
  <ellipse cx="120" cy="231" rx="70" ry="9" fill="#182d2a" opacity=".25"/>
  {female&&<path d="M77 86Q67 15 120 20Q177 15 165 111L144 129H85Z" fill="#252329"/>}
  <path d="M88 154L87 232H113L120 181L127 232H153L152 154Z" fill="#243544"/>
  <path d="M74 233H113V244H68Q62 237 74 233M127 233H164Q174 244 163 244H127Z" fill="#e5e8df"/>
  <path d="M83 105L63 120L53 162L69 168L83 139L84 176H156L157 139L171 168L187 162L177 120L157 105L135 99H105Z" fill="#f36f21"/>
  <path d="M53 162L49 189Q48 200 57 201Q64 200 65 193L69 168M171 168L175 193Q176 202 184 201Q192 199 191 189L187 162" fill="#dfab87"/>
  <path d="M105 91H135V108L120 118L105 108Z" fill="#d69b77"/>
  <path d="M103 103L120 116L107 128L94 110M137 103L120 116L133 128L146 110" fill="#27373b"/>
  <path d="M120 116V143" stroke="#253539" strokeWidth="5"/>
  <path d="M56 158L71 164M169 164L184 158" stroke="#293638" strokeWidth="3"/>
  <ellipse cx="120" cy="66" rx={female?32:35} ry="40" fill="#e4ad87"/>
  {female?<path d="M83 68Q74 15 122 20Q167 16 160 66L148 42Q124 59 93 48Z" fill="#252329"/>:<path d="M83 57Q77 15 121 21Q164 18 156 59L144 42Q110 52 90 42Z" fill="#252329"/>}
  <path d="M100 67H108M132 67H140" stroke="#342c29" strokeWidth="3" strokeLinecap="round"/>
  <path d="M112 87Q120 93 129 86" fill="none" stroke="#995d4b" strokeWidth="2.5" strokeLinecap="round"/>
  <text x="141" y="135" textAnchor="middle" fill="white" fontSize="11" fontWeight="800">FPT</text>
  <text x="141" y="142" textAnchor="middle" fill="white" fontSize="4.5">UNIVERSITY</text>
 </svg>
}

export function PlayerCharacterPicker({current,onChoose,onClose}:{current:PlayerCharacter|null;onChoose:(v:PlayerCharacter)=>void;onClose:()=>void}){
 const [draft,setDraft]=useState<PlayerCharacter>(current??'male')
 const root=useRef<HTMLDivElement>(null)
 useEffect(()=>{const opener=document.activeElement as HTMLElement|null;root.current?.querySelector<HTMLInputElement>('input:checked')?.focus();return()=>{const target=opener?.isConnected&&opener!==document.body?opener:document.querySelector<HTMLElement>('.lw-menu-button');target?.focus({preventScroll:true})}},[])
 return <div className="lw-player-shade"><div ref={root} className="lw-player-picker" role="dialog" aria-modal="true" aria-labelledby="lw-player-title" onKeyDown={e=>{
  e.stopPropagation()
  if(e.key==='Escape'&&current){e.preventDefault();onClose()}
  if(e.key==='Tab'){const items=root.current?.querySelectorAll<HTMLElement>('input:checked,button');if(!items?.length)return;const first=items[0],last=items[items.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}
 }}>
  <header><p className="lw-player-kicker">TIMELENS / NGƯỜI KHÁM PHÁ</p><h2 id="lw-player-title">Bạn sẽ bước vào<br/><em>câu chuyện này.</em></h2><p>Chọn nhân vật đồng hành cùng bạn xuyên suốt Mạch Sống.</p></header>
  <fieldset><legend>Chọn nhân vật của bạn</legend><div className="lw-player-options">{(['male','female'] as const).map(body=><label key={body} className="lw-player-option" data-selected={draft===body}>
   <input type="radio" name="player-character" value={body} checked={draft===body} onChange={()=>setDraft(body)}/><PlayerPortrait body={body}/><span className="lw-player-option-name">{body==='male'?'Nam':'Nữ'}<span aria-hidden="true">{draft===body?'✓':'↗'}</span></span><small>Áo polo cam · Đại học FPT</small>
  </label>)}</div></fieldset>
  <p className="lw-player-note">Bạn là người tham quan từ hiện tại. Lựa chọn được lưu trên thiết bị này. Có thể đổi trong Menu → Nhân vật của tôi; tiến độ khám phá được giữ nguyên.</p>
  <footer>{current&&<button type="button" onClick={onClose}>Giữ lựa chọn hiện tại</button>}<button type="button" className="lw-player-confirm" onClick={()=>onChoose(draft)}>{current?'Lưu nhân vật':'Bắt đầu với nhân vật này'} <span aria-hidden="true">→</span></button></footer>
 </div></div>
}
