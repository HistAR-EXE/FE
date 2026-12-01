import { useState } from 'react'
import { useAuth } from '../../shared/auth/useAuth'
import { avatarInitials, safeProfileImage } from '../../features/profile/profileState'

/** Actual account photo everywhere; initials replace absent or broken images. */
export function UserAvatar({ className = '', alt }: { className?: string; alt?: string }) {
  const { user } = useAuth()
  const [failed, setFailed] = useState<string | null>(null)
  const src = safeProfileImage(user?.avatarUrl)
  const key = (user?.id ?? 'guest') + ':' + src
  const name = user?.displayName ?? 'TimeLens'

  return (
    <span className={'inline-flex items-center justify-center overflow-hidden bg-[#EAF3FF] text-[#0353B8] font-bold ' + className} data-user-avatar={user?.id ?? 'guest'}>
      {src && failed !== key ? (
        <img key={key} src={src} alt={alt ?? `Ảnh đại diện của ${name}`} className="h-full w-full object-cover" onError={() => setFailed(key)} />
      ) : (
        <span aria-label={`Chữ viết tắt của ${name}`}>{avatarInitials(name)}</span>
      )}
    </span>
  )
}
