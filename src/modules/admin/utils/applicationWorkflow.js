export function canApproveApplication(application) {
  if (!application) return { ok: false, reason: 'Application not found.' }
  if (application.status === 'ACTIVE') return { ok: false, reason: 'Application is already approved.' }
  if (application.status === 'REJECTED') return { ok: false, reason: 'Rejected applications cannot be approved.' }

  if (!application.pharmacy.name || !application.owner.fullName) {
    return { ok: false, reason: 'Pharmacy and owner details must be complete.' }
  }

  if (!['PENDING', 'ACTION_REQUIRED'].includes(application.status)) {
    return { ok: false, reason: 'Application is not in an eligible review state.' }
  }

  return { ok: true }
}

export function canRejectApplication(application) {
  if (!application) return false
  return application.status !== 'REJECTED' && application.status !== 'ACTIVE'
}

export function canReviewDocuments(application) {
  return application?.status !== 'ACTIVE' && application?.status !== 'REJECTED'
}

export function historyEntry(type, summary, at = new Date().toISOString()) {
  return { id: `h_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`, at, type, summary }
}
