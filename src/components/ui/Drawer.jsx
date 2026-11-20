import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { useScrollLock } from '../../hooks/useScrollLock'
import { cn } from '../../utils/cn'
import { IconButton } from './IconButton'

export function Drawer({ open, title, description, onClose, children, side = 'left', layout = 'nav' }) {
  const titleId = useId()
  const panelRef = useRef(null)

  useScrollLock(open)

  useEffect(() => {
    if (!open) return undefined
    const onKey = (event) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    panelRef.current?.focus()
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  const panelWidth =
    layout === 'panel'
      ? 'w-full max-w-md sm:max-w-lg'
      : 'w-[min(20rem,88vw)]'

  return createPortal(
    <div className={cn('fixed inset-0 z-50', layout === 'nav' && 'lg:hidden')}>
      <button type="button" className="absolute inset-0 bg-ink/40" aria-label="Close panel" onClick={onClose} />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={cn(
          'absolute top-0 flex h-full flex-col bg-surface p-4 shadow-card outline-none sm:p-6',
          panelWidth,
          side === 'right' ? 'right-0' : 'left-0',
        )}
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2 id={titleId} className="text-base font-semibold text-ink">
              {title}
            </h2>
            {description ? <p className="text-sm text-muted">{description}</p> : null}
          </div>
          <IconButton label="Close panel" onClick={onClose}>
            <X className="h-5 w-5" aria-hidden="true" />
          </IconButton>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
      </div>
    </div>,
    document.body,
  )
}
