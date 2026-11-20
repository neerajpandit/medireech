import { OWNER_INVITATION_TTL_MS } from '../../../constants/pharmacyOwners'
import { isPharmacyEligibleForOwnerInvitation } from './ownerQueries'

/** Mock-only placeholder — backend must generate secure credentials. */
export function generateMockTempPassword() {
  const segment = Math.random().toString(36).replace(/[^a-z0-9]/gi, '').slice(0, 8)
  return `Mock-${segment}!9`
}

export function credentialExpiryFrom(issuedAt) {
  return new Date(new Date(issuedAt).getTime() + OWNER_INVITATION_TTL_MS).toISOString()
}

export function canDeactivateOwnerAccount(ownerRecord, pharmacy) {
  if (!ownerRecord || ownerRecord.accountStatus !== 'ACTIVE') return false
  return isPharmacyEligibleForOwnerInvitation(pharmacy) || pharmacy.suspensionStatus === 'SUSPENDED'
}

export function canReactivateOwnerAccount(ownerRecord, pharmacy) {
  if (!ownerRecord || ownerRecord.accountStatus !== 'INACTIVE') return { ok: false, reason: 'Account is not inactive.' }
  if (!isPharmacyEligibleForOwnerInvitation(pharmacy)) {
    return { ok: false, reason: 'Pharmacy must be approved and not suspended.' }
  }
  return { ok: true }
}

export function historyEntry(type, summary, actor, at = new Date().toISOString()) {
  return {
    id: `oh_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    at,
    type,
    actor,
    summary,
  }
}
