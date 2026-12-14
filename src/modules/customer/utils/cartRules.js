import { requiresPrescription } from './medicineDisplay.js'

export function cartNeedsPrescription(items) {
  return (items || []).some((row) => requiresPrescription(row.prescriptionType))
}