export function filterPurchaseSupplierOptions(options, query) {
  const list = Array.isArray(options) ? options : []
  const term = String(query ?? '').trim().toLowerCase()
  if (!term) return list
  return list.filter((row) =>
    [row.name, row.contactPerson, row.phone, row.alternatePhone]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()
      .includes(term),
  )
}

export function formatPurchaseSupplierHint(row) {
  if (!row) return ''
  if (row.isSelf) return 'Direct purchase · Self'
  const parts = [row.contactPerson, row.phone].filter(Boolean)
  return parts.join(' · ') || 'Registered supplier'
}