export function canActivateAccount(pharmacy) {
  if (!pharmacy) return { ok: false, reason: 'Pharmacy not found.' }
  if (pharmacy.suspensionStatus === 'SUSPENDED' || pharmacy.verificationStatus === 'SUSPENDED') {
    return { ok: false, reason: 'Suspended pharmacies cannot be activated through this action.' }
  }
  if (pharmacy.accountStatus === 'ACTIVE') {
    return { ok: false, reason: 'Account is already active.' }
  }
  return { ok: true }
}

export function canDeactivateAccount(pharmacy) {
  if (!pharmacy) return false
  if (pharmacy.suspensionStatus === 'SUSPENDED') return false
  return pharmacy.accountStatus === 'ACTIVE'
}

export function canSuspendPharmacy(pharmacy) {
  if (!pharmacy) return false
  return pharmacy.suspensionStatus !== 'SUSPENDED' && pharmacy.verificationStatus !== 'SUSPENDED'
}

export function activityEntry(action, summary, actor, at = new Date().toISOString()) {
  return {
    id: `act_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    at,
    action,
    actor,
    summary,
  }
}

export function credentialsChanged(originalPharmacy, nextPharmacy) {
  return (
    originalPharmacy.pharmacy.registrationNumber !== nextPharmacy.pharmacy.registrationNumber ||
    originalPharmacy.pharmacy.licenceNumber !== nextPharmacy.pharmacy.licenceNumber
  )
}
