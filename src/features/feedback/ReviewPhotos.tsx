import { useRef, useState } from 'react'
import './reviewPhotos.css'

export async function preparePhoto(file: File): Promise<string> {
  if (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 10 * 1024 * 1024)
    throw new Error('Chọn ảnh JPG, PNG hoặc WebP dưới 10 MB.')
  const bitmap = await createImageBitmap(file)
  try {
    const canvas = document.createElement('canvas')
    for (const edge of [960, 720, 480]) {
      const scale = Math.min(1, edge / Math.max(bitmap.width, bitmap.height))
      canvas.width = Math.max(1, Math.round(bitmap.width * scale))
      canvas.height = Math.max(1, Math.round(bitmap.height * scale))
      const ctx = canvas.getContext('2d')!
      ctx.fillStyle = 'white'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
      const data = canvas.toDataURL('image/jpeg', .72)
      if (data.length <= 180000) return data
    }
    throw new Error('Ảnh quá lớn sau khi thu nhỏ.')
  } finally { bitmap.close() }
}

/** Full-size viewer: close (×) top-right, previous/next buttons, arrow keys and swipe to move between photos. */
function PhotoLightbox({ photos, index, onIndex, onClose }: {
  photos: string[]; index: number; onIndex: (index: number) => void; onClose: () => void
}) {
  const touchStart = useRef<number | null>(null)
  const count = photos.length
  const go = (step: number) => onIndex((index + step + count) % count)
  return <dialog
    className="review-lightbox"
    aria-label={`Ảnh góp ý ${index + 1} trên ${count}`}
    ref={node => { if (node && !node.open) node.showModal() }}
    onClose={onClose}
    onClick={event => { if (event.target === event.currentTarget) onClose() }}
    onKeyDown={event => {
      if (count < 2) return
      if (event.key === 'ArrowRight') { event.preventDefault(); go(1) }
      if (event.key === 'ArrowLeft') { event.preventDefault(); go(-1) }
    }}
    onTouchStart={event => { touchStart.current = event.touches[0]?.clientX ?? null }}
    onTouchEnd={event => {
      const start = touchStart.current
      touchStart.current = null
      const end = event.changedTouches[0]?.clientX
      if (start === null || end === undefined || count < 2 || Math.abs(end - start) < 40) return
      go(end < start ? 1 : -1)
    }}
  >
    <button type="button" className="review-lightbox-close" aria-label="Đóng" autoFocus onClick={onClose}>×</button>
    <figure className="review-lightbox-stage">
      <img src={photos[index]} alt={`Ảnh góp ý ${index + 1}`} />
      {count > 1 && <figcaption aria-live="polite">{index + 1} / {count}</figcaption>}
    </figure>
    {count > 1 && <>
      <button type="button" className="review-lightbox-nav is-prev" aria-label="Ảnh trước" onClick={() => go(-1)}>‹</button>
      <button type="button" className="review-lightbox-nav is-next" aria-label="Ảnh sau" onClick={() => go(1)}>›</button>
      <div className="review-lightbox-dots">
        {photos.map((src, i) => <button key={i} type="button" aria-label={`Xem ảnh ${i + 1}`} aria-current={i === index} onClick={() => onIndex(i)}>
          <img src={src} alt="" />
        </button>)}
      </div>
    </>}
  </dialog>
}

export function ReviewPhotos({ photos = [], onRemove }: { photos?: string[]; onRemove?: (index: number) => void }) {
  const [selected, setSelected] = useState<number | null>(null)
  if (!photos.length) return null
  return <div className="review-photos">
    {photos.map((src, i) => <div key={i}>
      <button type="button" aria-label={'Xem ảnh ' + (i + 1)} onClick={() => setSelected(i)}><img loading="lazy" src={src} alt={'Ảnh góp ý ' + (i + 1)} /></button>
      {onRemove && <button type="button" className="review-photo-remove" aria-label={'Gỡ ảnh ' + (i + 1)} onClick={() => onRemove(i)}>×</button>}
    </div>)}
    {selected !== null && selected < photos.length && <PhotoLightbox photos={photos} index={selected} onIndex={setSelected} onClose={() => setSelected(null)} />}
  </div>
}
