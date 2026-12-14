/** Maps development auth emails to platform pharmacy ids. */
export const EMAIL_TO_PHARMACY_ID = {
  'owner@greenleaf.example': 'pharm_greenleaf',
  'staff@greenleaf.example': 'pharm_greenleaf',
  'thomas@coastalpharm.example': 'pharm_coastal',
  'neha@peakmed.example': 'pharm_peak',
  'imran@lumenpharma.example': 'pharm_lumen',
  'francis@bayviewpharm.example': 'pharm_bay',
  'kavita@valleychem.example': 'pharm_valley',
}

export function resolvePharmacyIdForUser(user) {
  if (!user?.email) return null
  return EMAIL_TO_PHARMACY_ID[user.email] ?? null
}

export function isPharmacySuspended(pharmacy) {
  return pharmacy?.suspensionStatus === 'SUSPENDED' || pharmacy?.verificationStatus === 'SUSPENDED'
}
