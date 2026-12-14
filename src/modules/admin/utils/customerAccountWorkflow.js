export function getAvailableStatusActions(accountStatus) {
  if (accountStatus === 'ACTIVE') return ['restrict', 'deactivate']
  if (accountStatus === 'RESTRICTED') return ['reactivate', 'deactivate']
  if (accountStatus === 'DEACTIVATED') return ['reactivate']
  return []
}

export function activityEntry(type, summary, actor, actorType = 'admin', at = new Date().toISOString()) {
  return {
    id: `ca_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    at,
    type,
    actorType,
    actor,
    summary,
  }
}
