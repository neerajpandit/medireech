import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { useScrollLock } from '../../hooks/useScrollLock'
import { IconButton } from './IconButton'

export function Modal({ open, title, description, onClose, children, footer }) {
  const titleId = useId()
  const descriptionId = useId()
  const dialogRef = useRef(null)

  useScrollLock(open)

  useEffect(() => {
    if (!open) return undefined
    const onKey = (event) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    dialogRef.current?.focus()
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center">
      <button type="button" className="absolute inset-0 bg-ink/40" aria-label="Close dialog" onClick={onClose} />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        className="relative z-10 flex max-h-[min(90vh,100%)] w-full max-w-lg flex-col rounded-card bg-surface p-6 shadow-card outline-none"
      >
<<<<<<< HEAD
        <div className="flex shrink-0 items-start justify-between gap-4">
          <div>
=======
        <div className="flex min-w-0 shrink-0 items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
>>>>>>> origin/feature/frontend-integration
            <h2 id={titleId} className="text-lg font-semibold text-ink">
              {title}
            </h2>
            {description ? (
              <p id={descriptionId} className="mt-1 text-sm text-muted">
                {description}
              </p>
            ) : null}
          </div>
          <IconButton label="Close dialog" onClick={onClose}>
            <X className="h-5 w-5" aria-hidden="true" />
          </IconButton>
        </div>
        {children ? <div className="mt-4 min-h-0 flex-1 overflow-y-auto">{children}</div> : null}
        {footer ? (
          <div className="mt-6 flex shrink-0 flex-wrap justify-end gap-2 border-t border-line pt-4">{footer}</div>
        ) : null}
      </div>
    </div>,
    document.body,
  )
}
