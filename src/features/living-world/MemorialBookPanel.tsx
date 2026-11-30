import {useState} from 'react'
import {makeMemorialEntry,readMemorialEntries,saveMemorialEntries,type MemorialEntry} from './memorialJournal'
import './memorial.css'

export function MemorialJournal({owner,onClose}:{owner:string;onClose:()=>void}){
 const [entries,setEntries]=useState(()=>readMemorialEntries(owner))
 const [message,setMessage]=useState(''),[editing,setEditing]=useState<string|null>(null),[status,setStatus]=useState('')
 const persist=(next:MemorialEntry[],success:string)=>{
  if(!saveMemorialEntries(owner,next)){setStatus('Chưa lưu được trên thiết bị. Hãy giữ lại nội dung và thử lại.');return false}
  setEntries(next);setStatus(success);return true
 }
 return <section className="lw-dialog lw-memorial-book" role="dialog" aria-modal="false" aria-label="Sổ tưởng niệm Bến Dược" onKeyDown={e=>{e.stopPropagation();if(e.key==='Escape')onClose()}}>
  <button className="lw-close" onClick={onClose}>Đóng sổ</button>
  <p className="lw-eyebrow">BẾN DƯỢC · GỬI LẠI MỘT ĐIỀU NHỚ</p>
  <h2>Sổ tưởng niệm</h2>
  <p>Điều gì trong hành trình khiến bạn trân trọng cuộc sống hôm nay? Bạn muốn làm điều gì cho cộng đồng của mình?</p>
  <p className="lw-small">Sổ riêng, chỉ lưu trên trình duyệt và thiết bị này, chưa đồng bộ máy chủ. Bạn có thể sửa hoặc xóa. Đổi thiết bị hay xóa dữ liệu trình duyệt sẽ không giữ được sổ.</p>
  <form onSubmit={e=>{e.preventDefault();const entry=makeMemorialEntry(message);if(!entry){setStatus('Hãy viết từ 1 đến 1.500 ký tự.');return}const next=editing?entries.map(old=>old.id===editing?{...entry,id:editing}:old):[entry,...entries];if(persist(next,editing?'Đã cập nhật cảm nghĩ trên thiết bị.':'Đã lưu cảm nghĩ trên thiết bị.')){setMessage('');setEditing(null)}}}>
   <label htmlFor="memorial-message">Cảm nghĩ của bạn</label>
   <textarea id="memorial-message" value={message} maxLength={1500} rows={5} onChange={e=>setMessage(e.target.value)} placeholder="Tôi biết ơn… Tôi sẽ…"/>
   <p className="lw-small">{message.length}/1.500 ký tự · {entries.length}/30 trang</p>
   <button type="submit" disabled={!message.trim()||(!editing&&entries.length>=30)}>{editing?'Cập nhật cảm nghĩ':'Lưu vào sổ tưởng niệm'}</button>
   {editing&&<button type="button" onClick={()=>{setEditing(null);setMessage('')}}>Hủy chỉnh sửa</button>}
  </form>
  <p role="status" aria-live="polite">{status}</p>
  {entries.length===0?<p>Trang sổ đang chờ lời nhắn đầu tiên của bạn.</p>:<ol className="lw-memorial-entries">{entries.map(entry=><li key={entry.id}>
   <time dateTime={entry.savedAt}>{new Date(entry.savedAt).toLocaleString('vi-VN')}</time>
   <p>{entry.message}</p>
   <button onClick={()=>{setEditing(entry.id);setMessage(entry.message);setStatus('Đang sửa trang sổ đã chọn.')}}>Sửa cảm nghĩ</button>
   <button onClick={()=>{if(persist(entries.filter(old=>old.id!==entry.id),'Đã xóa trang sổ trên thiết bị.')&&editing===entry.id){setEditing(null);setMessage('')}}}>Xóa trang sổ</button>
  </li>)}</ol>}
 </section>
}
