/** Append-only mock audit entry shape for frontend modules. */

export function createAuditEntry({
  actor,
  action,
  category,
  targetEntity,
  targetId,
  result = 'SUCCESS',
  metadata = {},
}) {
  return {
    id: `AUD-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    actorName: actor.name,
    actorId: actor.id ?? actor.email,
    actorRole: actor.role,
    action,
    category,
    targetEntity,
    targetId: targetId ?? '—',
    timestamp: new Date().toISOString(),
    result,
    metadata,
  }
}
