const MANDATORY_DOC_IDS = ['doc_drug_licence']

export function getOpenReactivationRequest(requests, pharmacyId) {
  return (
    requests.find(
      (req) =>
        req.pharmacyId === pharmacyId && !['APPROVED', 'REJECTED'].includes(req.status),
    ) ?? null
  )
}

export function canSubmitOwnerRequest(requests, pharmacyId) {
  const open = getOpenReactivationRequest(requests, pharmacyId)
  if (!open) return { ok: true }
  if (open.status === 'ACTION_REQUIRED') {
    return { ok: true, respondTo: open.id }
  }
  return { ok: false, reason: 'An open reactivation request already exists for this pharmacy.' }
}

export function canStartAdminReview(enrichment) {
  if (!enrichment?.review) return { ok: true }
  if (enrichment.review.status === 'PENDING_REVIEW') return { ok: true }
  if (enrichment.review.status === 'RESOLVED') {
    return { ok: false, reason: 'Review is already resolved. Start a new case in a future backend phase.' }
  }
  return { ok: false, reason: 'A review is already in progress.' }
}

export function mandatoryDocumentsVerified(pharmacy) {
  const mandatory = pharmacy.documents.filter(
    (doc) => doc.mandatory || MANDATORY_DOC_IDS.includes(doc.id),
  )
  if (!mandatory.length) return { ok: false, reason: 'Mandatory licence documents are missing.' }
  if (mandatory.some((doc) => doc.status === 'NOT_UPLOADED')) {
    return { ok: false, reason: 'Mandatory documents must be present.' }
  }
  if (mandatory.some((doc) => doc.status === 'ACTION_REQUIRED' || doc.status === 'REJECTED')) {
    return { ok: false, reason: 'Unresolved document issues block reactivation.' }
  }
  if (mandatory.some((doc) => doc.status !== 'VERIFIED')) {
    return { ok: false, reason: 'All mandatory documents must be verified.' }
  }
  return { ok: true }
}

export function canApproveReactivation(pharmacy, enrichment, requests) {
  if (!pharmacy) return { ok: false, reason: 'Pharmacy not found.' }
  if (pharmacy.suspensionStatus !== 'SUSPENDED') {
    return { ok: false, reason: 'Pharmacy is not currently suspended.' }
  }
  if (!enrichment?.review?.id) {
    return { ok: false, reason: 'Start a reactivation review before approving.' }
  }
  if (!['UNDER_REVIEW', 'ACTION_REQUIRED'].includes(enrichment.review.status)) {
    return { ok: false, reason: 'Review must be under review before approval.' }
  }
  const openRequest = getOpenReactivationRequest(requests, pharmacy.id)
  if (openRequest?.status === 'ACTION_REQUIRED') {
    return { ok: false, reason: 'Resolve the action-required request before approval.' }
  }
  const docs = mandatoryDocumentsVerified(pharmacy)
  if (!docs.ok) return docs
  return { ok: true }
}

export function timelineEntry(type, summary, actor, ownerVisible = true, at = new Date().toISOString()) {
  return {
    id: `tl_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    at,
    type,
    actor,
    summary,
    ownerVisible,
  }
}
