import { useState, type FormEvent, type ReactNode } from 'react'
import { AdminModal } from './AdminModal'
import { MaterialIcon } from '../ui/MaterialIcon'

const btnGhost =
  'inline-flex items-center gap-1.5 rounded-lg border border-outline-variant px-3 py-2 font-label-sm text-label-sm text-on-surface hover:bg-surface-container-high disabled:opacity-50'
const btnDanger =
  'inline-flex items-center gap-1.5 rounded-lg border border-error/40 bg-error-container/40 px-3 py-2 font-label-sm text-label-sm font-bold text-error hover:bg-error-container/60 disabled:opacity-50'
const inputClass =
  'mt-2 w-full rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2 font-body-md text-body-md text-on-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-primary'

type ReasonField = {
  label: string
  defaultValue?: string
  minLength: number
}

type AdminConfirmDialogProps = {
  title: string
  /** What will happen; shown above the actions. */
  message: ReactNode
  confirmLabel: string
  busyLabel?: string
  busy?: boolean
  icon?: string
  /** When set, the admin must type a reason of at least `minLength` characters. */
  reason?: ReasonField
  onConfirm: (reason: string) => void
  onClose: () => void
}

/** In-app replacement for window.confirm / window.prompt on destructive admin actions. */
export function AdminConfirmDialog({
  title,
  message,
  confirmLabel,
  busyLabel = 'Đang xử lý…',
  busy = false,
  icon = 'delete',
  reason,
  onConfirm,
  onClose,
}: AdminConfirmDialogProps) {
  const [text, setText] = useState(reason?.defaultValue ?? '')
  const tooShort = reason ? text.trim().length < reason.minLength : false

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (busy || tooShort) return
    onConfirm(text.trim())
  }

  return (
    <AdminModal
      title={title}
      icon={icon}
      onClose={busy ? () => undefined : onClose}
      initialFocusSelector={reason ? '[data-confirm-reason]' : '[data-confirm-cancel]'}
    >
      <form onSubmit={submit}>
        <div className="font-body-md text-body-md text-on-surface-variant">{message}</div>
        {reason && (
          <label className="mt-4 block font-label-sm text-label-sm text-outline">
            {reason.label}
            <textarea
              data-confirm-reason
              value={text}
              onChange={(event) => setText(event.target.value)}
              rows={3}
              maxLength={500}
              className={inputClass}
            />
            {tooShort && (
              <span className="mt-1 block font-body-sm text-body-sm text-error">
                Cần ít nhất {reason.minLength} ký tự.
              </span>
            )}
          </label>
        )}
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" data-confirm-cancel onClick={onClose} disabled={busy} className={btnGhost}>
            Hủy
          </button>
          <button type="submit" disabled={busy || tooShort} className={btnDanger}>
            <MaterialIcon name={icon} className="text-[16px]" />
            {busy ? busyLabel : confirmLabel}
          </button>
        </div>
      </form>
    </AdminModal>
  )
}
