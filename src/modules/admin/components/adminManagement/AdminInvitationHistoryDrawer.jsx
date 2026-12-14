import { Drawer } from '../../../../components/ui/Drawer'
import { formatDateTime } from '../../../../utils/format'
import { AdminInvitationStatusBadge } from './AdminInvitationStatusBadge'
import { resolveEffectiveAdminInvitationStatus } from '../../utils/adminInvitationQueries'

export function AdminInvitationHistoryDrawer({ open, admin, invitations, onClose }) {
  if (!admin) return null

  return (
    <Drawer
      open={open}
      title="Invitation history"
      description={`${admin.fullName} · ${admin.email}`}
      onClose={onClose}
      side="right"
      layout="panel"
    >
      {invitations.length === 0 ? (
        <p className="text-sm text-muted">No invitations recorded for this admin.</p>
      ) : (
        <ul className="space-y-4">
          {invitations.map((inv) => {
            const effective = resolveEffectiveAdminInvitationStatus(inv)
            return (
              <li key={inv.id} className="rounded-lg border border-line p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-medium text-ink">{inv.id}</p>
                  <AdminInvitationStatusBadge status={effective} />
                </div>
                <dl className="mt-3 grid gap-2 text-sm">
                  <div className="flex justify-between gap-4">
                    <dt className="text-muted">Sent</dt>
                    <dd>{formatDateTime(inv.sentAt)}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-muted">Expires</dt>
                    <dd>{formatDateTime(inv.expiresAt)}</dd>
                  </div>
                  {inv.acceptedAt ? (
                    <div className="flex justify-between gap-4">
                      <dt className="text-muted">Accepted</dt>
                      <dd>{formatDateTime(inv.acceptedAt)}</dd>
                    </div>
                  ) : null}
                  {inv.revokedAt ? (
                    <div className="flex justify-between gap-4">
                      <dt className="text-muted">Revoked</dt>
                      <dd>{formatDateTime(inv.revokedAt)}</dd>
                    </div>
                  ) : null}
                </dl>
                {inv.history?.length ? (
                  <div className="mt-3 border-t border-line pt-3">
                    <p className="text-xs font-medium uppercase tracking-wide text-muted">Events</p>
                    <ul className="mt-2 space-y-2">
                      {inv.history.map((entry, index) => (
                        <li key={`${inv.id}-${index}`} className="text-sm">
                          <span className="text-ink">{entry.action}</span>
                          <span className="text-muted"> · {formatDateTime(entry.at)}</span>
                          {entry.actor ? <span className="text-muted"> · {entry.actor}</span> : null}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </li>
            )
          })}
        </ul>
      )}
      <p className="mt-6 text-xs text-muted">Invitation tokens and secrets are never stored or displayed.</p>
    </Drawer>
  )
}
