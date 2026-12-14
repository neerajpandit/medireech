import { PAYMENT_MODES } from './offlineSaleSchemas'

const paymentLabels = Object.fromEntries(PAYMENT_MODES.map((row) => [row.value, row.label]))

export function mapSaleFromApi(sale) {
  if (!sale) return null
  return {
    id: String(sale.id),
    billNumber: sale.billNumber,
    patientName: sale.patient?.name ?? '—',
    patientMobile: sale.patient?.mobile ?? '',
    paymentMode: sale.paymentMode,
    paymentLabel: paymentLabels[sale.paymentMode] ?? sale.paymentMode,
    lineCount: sale.lines?.length ?? 0,
    subtotal: sale.subtotal,
    discountPercent: sale.discountPercent ?? 0,
    discountAmount: sale.discountAmount ?? 0,
    grandTotal: sale.grandTotal,
    notes: sale.notes,
    createdAt: sale.createdAt,
    patient: sale.patient,
    lines: sale.lines ?? [],
  }
}