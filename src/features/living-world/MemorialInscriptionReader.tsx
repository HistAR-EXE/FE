import {useEffect,useRef,useState} from 'react'
import {createPortal} from 'react-dom'
import {memorialInscription} from './memorialInscription'
import './memorial.css'

export function MemorialInscriptionReader(){
 const [open,setOpen]=useState(false),dialog=useRef<HTMLDialogElement>(null),opener=useRef<HTMLButtonElement>(null)
 useEffect(()=>{
  const element=dialog.current
  if(!open||!element)return
  element.showModal()
  return()=>{element.close();opener.current?.focus({preventScroll:true})}
 },[open])
 return <>
  <button ref={opener} type="button" onClick={()=>setOpen(true)}>Đọc chữ trên bia · phóng lớn</button>
  <p><b>{memorialInscription.workTitle} · {memorialInscription.author}</b></p>
  <blockquote className="lw-inscription-preview">{memorialInscription.excerpt}</blockquote>
  {open&&createPortal(<dialog ref={dialog} className="lw-inscription-dialog" aria-labelledby="memorial-inscription-title" onCancel={()=>setOpen(false)} onKeyDown={e=>e.stopPropagation()}>
   <header><p className="lw-eyebrow">NHÀ VĂN BIA · BẾN DƯỢC</p><button type="button" onClick={()=>setOpen(false)} aria-label="Đóng bản đọc văn bia">Đóng</button></header>
   <h2 id="memorial-inscription-title">{memorialInscription.title}</h2>
   <p className="lw-inscription-author">{memorialInscription.subtitle}</p>
   <p className="lw-inscription-author">{memorialInscription.workTitle} · {memorialInscription.author}</p>
   <p className="lw-inscription-caption">{memorialInscription.sourceLabel}</p>
   <blockquote>{memorialInscription.excerpt}</blockquote>
   <p>{memorialInscription.context}</p>
   <p className="lw-inscription-caption">Nội dung này được bổ sung cho trải nghiệm, không thay thế văn bia gốc tại di tích.</p>
   <a href={memorialInscription.referenceUrl} target="_blank" rel="noreferrer">Tìm hiểu văn bia gốc tại Bến Dược · mở trang mới</a>
  </dialog>,document.body)}
 </>
}
