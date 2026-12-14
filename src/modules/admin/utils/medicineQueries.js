import { formatCompositionLine } from './medicineDisplay'

export function calculateMedicineKpis(medicines, suggestions) {
  const now = new Date()
  const month = now.getMonth()
  const year = now.getFullYear()

  const stats = medicines.reduce(
    (acc, medicine) => {
      acc.total += 1
      if (medicine.catalogueStatus === 'ACTIVE') acc.active += 1
      if (medicine.catalogueStatus === 'INACTIVE') acc.inactive += 1
      const created = new Date(medicine.createdAt)
      if (created.getMonth() === month && created.getFullYear() === year) acc.newThisMonth += 1
      return acc
    },
    { total: 0, active: 0, inactive: 0, newThisMonth: 0 },
  )

  return {
    ...stats,
    pendingSuggestions: suggestions.filter((row) =>
      ['PENDING_REVIEW', 'UNDER_REVIEW', 'ACTION_REQUIRED'].includes(row.status),
    ).length,
  }
}

export function resolveCreatedDateRange(preset, customStart, customEnd) {
  if (!preset) return null
  const now = new Date()
  now.setHours(23, 59, 59, 999)
  if (preset === 'thisMonth') {
    const start = new Date(now.getFullYear(), now.getMonth(), 1)
    return { start, end: now }
  }
  if (preset === 'last7') {
    const start = new Date(now)
    start.setDate(start.getDate() - 7)
    start.setHours(0, 0, 0, 0)
    return { start, end: now }
  }
  if (preset === 'last30') {
    const start = new Date(now)
    start.setDate(start.getDate() - 30)
    start.setHours(0, 0, 0, 0)
    return { start, end: now }
  }
  if (preset === 'custom' && customStart && customEnd) {
    const start = new Date(customStart)
    start.setHours(0, 0, 0, 0)
    const end = new Date(customEnd)
    end.setHours(23, 59, 59, 999)
    return { start, end }
  }
  return null
}

export function filterMedicines(medicines, filters, createdRange) {
  const search = filters.search.trim().toLowerCase()
  return medicines.filter((medicine) => {
    if (filters.status && medicine.catalogueStatus !== filters.status) return false
    if (filters.dosageForm && medicine.dosageForm !== filters.dosageForm) return false
    if (filters.prescriptionType && medicine.prescriptionType !== filters.prescriptionType) return false
    if (filters.manufacturer && medicine.manufacturer !== filters.manufacturer) return false
    if (filters.searchVisibility === 'visible' && !medicine.searchVisibility) return false
    if (filters.searchVisibility === 'hidden' && medicine.searchVisibility) return false
    if (createdRange) {
      const created = new Date(medicine.createdAt)
      if (created < createdRange.start || created > createdRange.end) return false
    }
    if (!search) return true
    const haystack = [
      medicine.id,
      medicine.medicineName,
      medicine.brandName,
      medicine.genericName,
      formatCompositionLine(medicine.compositions),
      medicine.manufacturer,
    ]
      .join(' ')
      .toLowerCase()
    return haystack.includes(search)
  })
}

export function sortMedicines(medicines, sortKey, direction = 'desc') {
  const copy = [...medicines]
  const factor = direction === 'asc' ? 1 : -1
  copy.sort((a, b) => {
    if (sortKey === 'medicineName') return factor * a.medicineName.localeCompare(b.medicineName)
    if (sortKey === 'brandName') return factor * (a.brandName ?? '').localeCompare(b.brandName ?? '')
    const aTime = new Date(a.createdAt).getTime()
    const bTime = new Date(b.createdAt).getTime()
    return factor * (aTime - bTime)
  })
  return copy
}

export function paginateRows(rows, page, pageSize) {
  const total = rows.length
  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  const safePage = Math.min(Math.max(1, page), pageCount)
  const start = (safePage - 1) * pageSize
  return { rows: rows.slice(start, start + pageSize), page: safePage, pageCount, total }
}

export function uniqueManufacturers(medicines) {
  return [...new Set(medicines.map((row) => row.manufacturer).filter(Boolean))].sort()
}
