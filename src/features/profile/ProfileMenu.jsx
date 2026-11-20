import { useRef, useState } from 'react'
import { LogOut } from 'lucide-react'
import { useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { ROLE_LABELS } from '../../constants/roles'
import { logout } from '../auth/authSlice'
import { useAuth } from '../../hooks/useAuth'
import { useDismiss } from '../../hooks/useDismiss'
import { routePaths } from '../../routes/routePaths'

function initials(name) {
  return String(name || '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
}

export function ProfileMenu() {
  const user = useAuth()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const panelRef = useRef(null)

  useDismiss(open, () => setOpen(false), panelRef)

  if (!user) return null

  const signOut = async () => {
    await dispatch(logout())
    toast.success('Signed out')
    navigate(routePaths.login, { replace: true })
  }

  return (
    <div className="relative" ref={panelRef}>
      <button
        type="button"
        className="inline-flex items-center gap-2 rounded-lg py-1 pl-1 pr-2 hover:bg-canvas"
        aria-expanded={open}
        aria-haspopup="true"
        aria-label="Account menu"
        onClick={() => setOpen((value) => !value)}
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-mint text-xs font-semibold text-primary">
          {initials(user.name)}
        </span>
        <span className="hidden text-left sm:block">
          <span className="block max-w-32 truncate text-sm font-medium text-ink">{user.name}</span>
          <span className="block max-w-32 truncate text-xs text-muted">{ROLE_LABELS[user.role]}</span>
        </span>
      </button>
      {open ? (
        <div className="absolute right-0 z-30 mt-2 w-64 max-w-[calc(100vw-2rem)] rounded-card border border-line bg-surface p-2 shadow-card">
          <div className="px-2 py-2">
            <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
            <p className="truncate text-xs text-muted">{user.email || user.username}</p>
            <p className="mt-1 text-xs text-muted">{ROLE_LABELS[user.role]}</p>
          </div>
          <button
            type="button"
            className="mt-1 flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm text-ink hover:bg-canvas"
            onClick={() => {
              setOpen(false)
              setConfirming(true)
            }}
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Sign out
          </button>
        </div>
      ) : null}
      <ConfirmDialog
        open={confirming}
        title="Sign out?"
        description="This ends your current session on this device."
        confirmLabel="Sign out"
        tone="danger"
        onClose={() => setConfirming(false)}
        onConfirm={signOut}
      />
    </div>
  )
}
