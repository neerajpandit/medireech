import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Keyboard } from 'lucide-react'
import { toast } from 'sonner'
import { Modal } from '../ui/Modal'
import { Button } from '../ui/Button'
import { routePaths } from '../../routes/routePaths'

const pharmacy = routePaths.pharmacy

const GLOBAL_SHORTCUTS = [
  ['F1', 'Open sales bill', pharmacy.counterSale],
  ['F2', 'Open purchase bill (manual entry)', pharmacy.inventoryAddManual],
  ['F3', 'Upload purchase bill', pharmacy.inventoryAddUpload],
  ['F4', 'Returns', null],
  ['F5', 'Payments', null],
  ['F6', 'Open stock / inventory', pharmacy.inventory],
  ['F7', 'Open transactions / stock movements', pharmacy.inventoryMovements],
  ['F8', 'Sales orders', null],
  ['F9', 'Purchase orders', null],
  ['Ctrl + M', 'Add medicine manually', pharmacy.inventoryAddManual],
]

const PURCHASE_SHORTCUTS = [
  ['Ctrl + A', 'Add a medicine detail row'],
  ['Ctrl + D', 'Remove the selected medicine row'],
  ['Ctrl + S', 'Validate and save purchase bill'],
  ['Alt + T', 'Open stock transactions report'],
  ['Ctrl + I', 'Show selected medicine details'],
  ['F10', 'Open medicine label / barcode details'],
  ['F12', 'Upload purchase bill'],
]

function isEditableTarget(target) {
  if (!(target instanceof HTMLElement)) return false
  return target.isContentEditable || Boolean(target.closest('input, textarea, select, [contenteditable="true"], [role="textbox"]'))
}

function Kbd({ children }) {
  return <kbd className="inline-flex min-w-8 items-center justify-center rounded-md border border-line bg-canvas px-2 py-1 text-xs font-semibold text-ink shadow-sm">{children}</kbd>
}

export function PharmacyKeyboardShortcuts() {
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const runGlobalAction = useCallback((key) => {
    const match = GLOBAL_SHORTCUTS.find(([shortcut]) => shortcut === key)
    if (!match) return false
    const [, label, path] = match
    if (path) {
      navigate(path)
    } else {
      toast.info(`${label} is not available yet`, {
        description: 'This module is not included in the current MediReach pharmacy workspace.',
      })
    }
    return true
  }, [navigate])

  useEffect(() => {
    const onKeyDown = (event) => {
      const targetIsEditable = isEditableTarget(event.target)
      const pressedKey = event.key || event.code
      const key = pressedKey.toLowerCase()

      if ((event.ctrlKey || event.metaKey) && key === '/') {
        event.preventDefault()
        setOpen(true)
        return
      }
      if (pressedKey === '?' && !targetIsEditable) {
        event.preventDefault()
        setOpen(true)
        return
      }

      if (pressedKey === 'Escape' && open) {
        setOpen(false)
        return
      }

      // Global function-key navigation works even when an input has focus.
      if (/^F[1-9]$/.test(pressedKey)) {
        event.preventDefault()
        event.stopPropagation()
        const handled = runGlobalAction(pressedKey)
        if (handled) return
      }
      if ((event.ctrlKey || event.metaKey) && key === 'm') {
        event.preventDefault()
        event.stopPropagation()
        navigate(pharmacy.inventoryAddManual)
      }
    }

    // Capture phase is intentional: browser defaults (F1 help, F5 reload,
    // F6 address bar, F10 menu and F12 devtools) may otherwise run first.
    window.addEventListener('keydown', onKeyDown, { capture: true })
    return () => window.removeEventListener('keydown', onKeyDown, { capture: true })
  }, [navigate, open, runGlobalAction])

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex h-9 items-center gap-2 rounded-lg border border-line px-3 text-sm font-medium text-muted transition hover:bg-canvas hover:text-ink"
        aria-label="Show keyboard shortcuts"
        title="Keyboard shortcuts (Ctrl + /)"
      >
        <Keyboard className="h-4 w-4" />
        <span className="hidden xl:inline">Shortcuts</span>
        <Kbd>?</Kbd>
      </button>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="MediReach keyboard shortcuts"
        description="Use these shortcuts to move around the pharmacy workspace faster. You can also click any menu or button."
        footer={<Button onClick={() => setOpen(false)}>Got it</Button>}
      >
        <div className="space-y-5">
          <section>
            <h3 className="mb-2 text-sm font-semibold text-ink">Navigation</h3>
            <div className="divide-y divide-line rounded-lg border border-line">
              {GLOBAL_SHORTCUTS.map(([shortcut, label]) => (
                <div key={shortcut} className="flex items-center justify-between gap-3 px-3 py-2.5">
                  <span className="text-sm text-ink">{label}</span>
                  <Kbd>{shortcut}</Kbd>
                </div>
              ))}
            </div>
          </section>
          <section>
            <h3 className="mb-2 text-sm font-semibold text-ink">Purchase bill page</h3>
            <div className="divide-y divide-line rounded-lg border border-line">
              {PURCHASE_SHORTCUTS.map(([shortcut, label]) => (
                <div key={shortcut} className="flex items-center justify-between gap-3 px-3 py-2.5">
                  <span className="text-sm text-ink">{label}</span>
                  <Kbd>{shortcut}</Kbd>
                </div>
              ))}
            </div>
          </section>
          <div className="rounded-lg border border-info/30 bg-info-soft p-3 text-sm text-ink">
            <p className="font-medium">A note about unavailable modules</p>
            <p className="mt-1 text-xs leading-5">Returns, payments, sales orders and purchase orders do not have dedicated pharmacy screens in this project yet. Their shortcuts are recognized and show an explanatory message rather than opening an unrelated screen.</p>
          </div>
          <p className="text-xs text-muted">Tip: Press <Kbd>Ctrl + /</Kbd> or <Kbd>?</Kbd> any time to reopen this guide.</p>
        </div>
      </Modal>
    </>
  )
}
