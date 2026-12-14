import { DOSAGE_FORM_LABELS, PRESCRIPTION_TYPE_LABELS } from '../../../constants/medicines.js'

const EXTRA_PRESCRIPTION_LABELS = {
  SCHEDULED: 'Scheduled drug',
}

export function formatCustomerDosageForm(value) {
  if (!value) return null
  return DOSAGE_FORM_LABELS[value] ?? value
}

export function formatCustomerPrescriptionType(value) {
  if (!value) return null
  return PRESCRIPTION_TYPE_LABELS[value] ?? EXTRA_PRESCRIPTION_LABELS[value] ?? value
}

export function medicinePrimaryLabel(medicine) {
  return medicine?.name || medicine?.brandName || medicine?.genericName || 'Medicine'
}

export function medicineSubtitle(medicine) {
  const parts = [medicine?.brandName, medicine?.genericName, medicine?.strength].filter(Boolean)
  return parts.length ? parts.join(' · ') : null
}

export function suggestionLine(suggestion) {
  const parts = [
    suggestion?.name,
    suggestion?.brandName,
    suggestion?.strength,
    suggestion?.dosageForm ? formatCustomerDosageForm(suggestion.dosageForm) : null,
  ].filter(Boolean)
  return parts.join(' · ')
}

export function requiresPrescription(prescriptionType) {
  return prescriptionType === 'PRESCRIPTION_REQUIRED' || prescriptionType === 'SCHEDULED' || prescriptionType === 'SCHEDULED_DRUG'
}