import {useEffect,useRef,useState} from 'react'
import {describeStory,storySources} from './worldNarrative'
import {WorldStoryArt} from './WorldStoryArt'
import loraLicense from './assets/OFL-Lora.txt?url'
import symbolsLicense from '../../components/ui/assets/LICENSE-Material-Symbols.txt?url'

export function WorldStoryOpening({onMeet,onExplore}:{onMeet:()=>void;onExplore:()=>void}){
 return <section className="lw-prologue lw-story-opening" aria-label="Mở đầu Mạch sống"><div><p className="lw-eyebrow">TIMELENS / MẠCH SỐNG</p><h2>Lần theo một<br/><em>mạch sống.</em></h2><p>Không chỉ có những đường hầm. Sau mỗi bếp lửa, gàu nước và nhịp chày là những con người giữ cho đời sống tiếp diễn.</p><div className="lw-story-opening-actions"><button className="lw-primary" onClick={onMeet}>Gặp người giữ trạm <span aria-hidden="true">↗</span></button><button onClick={onExplore}>Bỏ qua dẫn nhập · khám phá ngay</button></div><p className="lw-small">Củ Chi · khung kể chuyện 1967<br/>Không gian diễn giải giáo dục, nhân vật hư cấu.</p></div><div className="lw-story-opening-art"><WorldStoryArt/><span>DẤU CỬA → BẾP LỬA → CON NGƯỜI</span></div></section>
}

const people=[
 {kind:'chrono',name:'Chrono',role:'Người bạn đồng hành',body:'Đặt một câu hỏi đúng lúc, giúp bạn tìm bước tiếp theo và nối những điều vừa quan sát. Chrono không trả lời thay cho trải nghiệm của bạn.'},
 {kind:'kha',name:'An Miên',role:'Người giữ đường trở về',body:'Điềm tĩnh bên bàn vận hành, An Miên giữ ranh giới giữa quan sát và can thiệp. Hãy hỏi An Miên về cỗ máy, hành trình và điều muốn mang về hiện tại.'},
 {kind:'hands',name:'Những người giữ nhịp sống',role:'Xóm nghề · gian bếp · nơi chăm sóc',body:'Người tráng bánh, người nấu bếp, người giữ nước… Mỗi công việc mở ra một mối liên hệ. Hãy tới gần, trò chuyện rồi thử giúp một việc nhỏ.'},
] as const
const stateLabels={CURRENT:'Bạn đang ở đây',UNDERSTOOD:'Đã kết nối',UNDISCOVERED:'Một góc nhìn đang chờ'}
export function WorldStoryPanel({facts,zone,epilogueReturned,onClose}:{facts:readonly string[];zone:string;epilogueReturned:boolean;onClose:()=>void}){
 const dialog=useRef<HTMLDialogElement>(null)
 const body=useRef<HTMLDivElement>(null)
 const [section,setSection]=useState<'story'|'people'|'sources'>('story')
 const dismiss=()=>{dialog.current?.close();onClose()}
 useEffect(()=>{const node=dialog.current;node?.showModal();return()=>node?.close()},[])
 useEffect(()=>{body.current?.scrollTo(0,0)},[section])
 const chapters=describeStory(facts,zone,epilogueReturned)
 return <dialog ref={dialog} className="lw-story-journal" aria-labelledby="lw-story-title" onCancel={e=>{e.preventDefault();dismiss()}}><div className="lw-story-journal-head"><div><p className="lw-eyebrow">NHẬT KÝ DU HÀNH / CỦ CHI</p><h2 id="lw-story-title">Mạch sống dưới lòng đất</h2></div><button autoFocus onClick={dismiss} aria-label="Đóng nhật ký">Đóng <span aria-hidden="true">×</span></button></div><nav className="lw-story-sections" aria-label="Nội dung nhật ký"><button aria-pressed={section==='story'} onClick={()=>setSection('story')}>Hành trình</button><button aria-pressed={section==='people'} onClick={()=>setSection('people')}>Người gặp gỡ</button><button aria-pressed={section==='sources'} onClick={()=>setSection('sources')}>Căn cứ & sáng tạo</button></nav>
 <div ref={body} className="lw-story-journal-body" tabIndex={0}>
 {section==='story'?<><div className="lw-story-lead"><div><p className="lw-eyebrow">TỪ CÔNG TRÌNH ĐẾN CON NGƯỜI</p><h3>Một khoảng đất.<br/>Nhiều bàn tay.</h3><p>Cứ đi theo điều khiến bạn tò mò. Mỗi việc nhỏ có thể thay đổi cách bạn nhìn một chi tiết đã gặp.</p></div><WorldStoryArt/></div><ol className="lw-story-chapters">{chapters.map((c,i)=><li key={c.id} data-state={c.state} aria-current={c.state==='CURRENT'?'step':undefined}><span className="lw-story-chapter-number">0{i+1}</span><div><p className="lw-eyebrow">{stateLabels[c.state]}</p><h3>{c.title}</h3><p className="lw-story-question">{c.question}</p><p>{c.body}</p></div></li>)}</ol><p className="lw-story-footnote">Nhật ký phản ánh các kết nối đã được ghi nhận. Bạn vẫn có thể khám phá các nhánh khác thứ tự; đọc nhật ký không thay cho việc quan sát trong thế giới.</p></>:section==='people'?<><p className="lw-story-footnote">Những nhân vật giáo dục do TimeLens sáng tạo, không phải chân dung hay lời chứng của người thật.</p><div className="lw-story-people">{people.map(p=><article key={p.kind}><WorldStoryArt kind={p.kind}/><p className="lw-eyebrow">{p.role}</p><h3>{p.name}</h3><p>{p.body}</p></article>)}</div></>:<section className="lw-story-sources"><h3>Đọc thế giới cùng tư liệu</h3><p>Lịch sử là điểm tựa; câu chuyện là cách tiếp cận. Khoảng cách, vị trí phòng, mô hình đường khí và các thao tác được diễn giải cho trải nghiệm, không phải bản khảo sát địa đạo.</p>{storySources.map(s=><article key={s.url}><a href={s.url} target="_blank" rel="noreferrer">{s.title} <span aria-hidden="true">↗</span></a><p>{s.note}</p></article>)}<h3>Phần do TimeLens sáng tạo</h3><p>Chrono, An Miên, máy thời gian, hội thoại và các minh họa trong nhật ký là sáng tác giáo dục. Những câu chuyện lao động gợi cách quan sát đời sống, không tái hiện lời kể nguyên văn của nhân chứng.</p><p className="lw-story-footnote">Hồ sơ lịch sử, trang phục và quyền sử dụng tài nguyên còn chờ người phụ trách duyệt. Các lớp xưa–nay chưa đủ nguồn đối chiếu vẫn chưa mở.</p></section>}
 </div><div className="lw-story-journal-footer"><span>{section==='sources'?<>Lora · <a href={loraLicense} target="_blank" rel="noreferrer">SIL OFL</a> / Material Symbols · <a href={symbolsLicense} target="_blank" rel="noreferrer">Apache 2.0</a></>:'Quan sát · thử một việc · kết nối'}</span><button onClick={dismiss}>Trở lại thế giới <span aria-hidden="true">→</span></button></div></dialog>
}
