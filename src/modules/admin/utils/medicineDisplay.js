import { DOSAGE_FORM_LABELS, PRESCRIPTION_TYPE_LABELS } from '../../../constants/medicines'

export function formatCompositionLine(compositions) {
  if (!compositions?.length) return '—'
  return compositions
    .map((row) => `${row.ingredientName} ${row.strength}${row.unit}`)
    .join(' + ')
}

export function formatStrengthSummary(compositions) {
  if (!compositions?.length) return '—'
  if (compositions.length === 1) return `${compositions[0].strength} ${compositions[0].unit}`
  return compositions.map((row) => `${row.strength}${row.unit}`).join(' / ')
}

export function formatDosageForm(value) {
  return DOSAGE_FORM_LABELS[value] ?? value ?? '—'
}

export function formatPrescriptionType(value) {
  return PRESCRIPTION_TYPE_LABELS[value] ?? value ?? '—'
}

export function formatPackSize(packSize) {
  if (!packSize?.quantity) return '—'
  return `${packSize.quantity} ${packSize.unit ?? ''}`.trim()
}

export function isCustomerSearchable(medicine) {
  return medicine.catalogueStatus === 'ACTIVE' && medicine.searchVisibility === true
}
