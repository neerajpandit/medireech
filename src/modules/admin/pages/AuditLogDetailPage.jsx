import { ArrowLeft } from 'lucide-react'
import { useEffect } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { AUDIT_CATEGORY_LABELS } from '../../../constants/auditLogs'
import { ROLES } from '../../../constants/roles'
import { useAuth } from '../../../hooks/useAuth'
import { routePaths } from '../../../routes/routePaths'
import { formatDateTime } from '../../../utils/format'
import { useAdminManagement } from '../context/AdminManagementProvider'

function Field({ label, value }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="text-sm font-medium text-ink">{value ?? '—'}</dd>
    </div>
  )
}

export function AuditLogDetailPage() {
  const { logId } = useParams()
  const user = useAuth()
  const { ensureLoaded, ensureAuditDetail, loadState, getAuditById } = useAdminManagement()

  useEffect(() => {
    ensureLoaded()
    if (logId) ensureAuditDetail(logId)
  }, [ensureLoaded, ensureAuditDetail, logId])

  const log = getAuditById(logId)

  if (user?.role !== ROLES.SUPER_ADMIN) {
    return <Navigate to={routePaths.admin.dashboard} replace />
  }

  if (loadState.status === 'success' && !log) {
    return <Navigate to={routePaths.admin.auditLogs} replace />
  }

  if (!log) return null

  return (
    <div className="space-y-6">
      <PageHeader
        title={log.id}
        description={log.action}
        actions={
          <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />} to={routePaths.admin.auditLogs}>
            Back to audit logs
          </Button>
        }
      />

      <Card title="Event summary">
        <dl className="grid gap-3 sm:grid-cols-2">
          <Field label="Timestamp" value={formatDateTime(log.timestamp)} />
          <Field label="Result" value={log.result} />
          <Field label="Actor" value={`${log.actorName} (${log.actorId})`} />
          <Field label="Actor role" value={log.actorRole} />
          <Field label="Action" value={log.action} />
          <Field label="Category" value={AUDIT_CATEGORY_LABELS[log.category] ?? log.category} />
          <Field label="Target entity" value={log.targetEntity} />
          <Field label="Target ID" value={log.targetId} />
        </dl>
      </Card>

      <Card title="Change details">
        <dl className="grid gap-3 sm:grid-cols-2">
          {log.metadata?.previousStatus ? (
            <>
              <Field label="Previous status" value={log.metadata.previousStatus} />
              <Field label="New status" value={log.metadata.newStatus} />
            </>
          ) : null}
          {log.metadata?.previousPriority ? (
            <>
              <Field label="Previous priority" value={log.metadata.previousPriority} />
              <Field label="New priority" value={log.metadata.newPriority} />
            </>
          ) : null}
          {log.metadata?.previousAssigneeName ? (
            <>
              <Field label="Previous assignee" value={log.metadata.previousAssigneeName} />
              <Field label="New assignee" value={log.metadata.newAssigneeName} />
            </>
          ) : null}
          {log.metadata?.previousEscalationStatus ? (
            <>
              <Field label="Previous escalation" value={log.metadata.previousEscalationStatus} />
              <Field label="New escalation" value={log.metadata.newEscalationStatus} />
            </>
          ) : null}
          {log.metadata?.messageId ? <Field label="Reply message ID" value={log.metadata.messageId} /> : null}
          {log.metadata?.ticketReference ? <Field label="Ticket reference" value={log.metadata.ticketReference} /> : null}
        </dl>
        {Object.keys(log.metadata ?? {}).length ? (
          <pre className="mt-4 overflow-x-auto rounded-lg bg-canvas p-4 text-xs text-ink">
            {JSON.stringify(log.metadata, null, 2)}
          </pre>
        ) : (
          <p className="mt-2 text-sm text-muted">No additional metadata.</p>
        )}
      </Card>
    </div>
  )
}
