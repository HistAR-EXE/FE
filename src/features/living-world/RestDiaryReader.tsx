import {useState} from 'react'
import {diaryDate,diaryPages,diaryTitle} from './restDiary'

export function RestDiaryReader(){
 const [page,setPage]=useState(0)
 return <article><h3>{diaryTitle}</h3><small>Lời kể hư cấu do TimeLens biên soạn theo gợi ý của người dùng.</small>
  <section aria-live="polite"><h4>{diaryDate} · Trang {page+1}/{diaryPages.length}</h4>
   {diaryPages[page].map(paragraph=><p key={paragraph}>{paragraph}</p>)}
  </section>
  <button disabled={page===0} onClick={()=>setPage(page-1)}>Trang trước</button>
  <button disabled={page===diaryPages.length-1} onClick={()=>setPage(page+1)}>Trang sau</button>
 </article>
}
