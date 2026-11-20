import { Copy, Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '../../../../components/ui/Button'
import { Card } from '../../../../components/ui/Card'

/**
 * One-time display for mock temporary passwords — never persist the password prop.
 */
export function TemporaryPasswordRevealCard({ password, ownerLabel, onDone }) {
  const [revealed, setRevealed] = useState(false)

  const copyPassword = async () => {
    if (!password) return
    try {
      await navigator.clipboard.writeText(password)
      toast.success('Temporary password copied')
    } catch {
      toast.error('Could not copy to clipboard')
    }
  }

  return (
    <Card title="Temporary credentials (mock mode)">
      <p className="text-sm text-ink">
        Share these credentials securely with {ownerLabel ?? 'the owner'}. This password is shown once and is not
        stored in the browser or mock database.
      </p>
      <div
        className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950"
        role="alert"
      >
        <strong>Security warning:</strong> Use a secure channel to deliver the password. The owner must change it on
        first login. Backend integration will replace mock generation with cryptographically secure credentials.
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Button type="button" variant="outline" leftIcon={revealed ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />} onClick={() => setRevealed((v) => !v)}>
          {revealed ? 'Hide password' : 'Reveal password'}
        </Button>
        <Button type="button" variant="outline" leftIcon={<Copy className="h-4 w-4" />} disabled={!password} onClick={copyPassword}>
          Copy password
        </Button>
      </div>
      {revealed && password ? (
        <p className="mt-3 font-mono text-lg tracking-wide text-ink">{password}</p>
      ) : (
        <p className="mt-3 text-sm text-muted">Password hidden until revealed.</p>
      )}
      <p className="mt-4 text-xs text-muted">Credential expires 24 hours after issuance (mock).</p>
      {onDone ? (
        <Button className="mt-4" onClick={onDone}>
          Done — clear password from screen
        </Button>
      ) : null}
    </Card>
  )
}
