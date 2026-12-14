function startOfDayLocal(date) {
  const copy = new Date(date)
  copy.setHours(0, 0, 0, 0)
  return copy
}

function endOfDayLocal(date) {
  const copy = new Date(date)
  copy.setHours(23, 59, 59, 999)
  return copy
}

function toIsoDateInput(date) {
  return date.toISOString().slice(0, 10)
}

export const PHARMACY_DASHBOARD_DATE_PRESETS = [
  { value: 'today', label: 'Today' },
  { value: 'yesterday', label: 'Yesterday' },
  { value: 'last7', label: 'Last 7 days' },
  { value: 'last30', label: 'Last 30 days' },
  { value: 'thisMonth', label: 'This month' },
  { value: 'prevMonth', label: 'Previous month' },
  { value: 'custom', label: 'Custom range' },
]

export function resolvePharmacyDashboardQueryRange(preset, customStart, customEnd, now = new Date()) {
  if (preset === 'custom') {
    if (!customStart || !customEnd) return null
    return {
      fromDate: new Date(`${customStart}T00:00:00.000Z`).toISOString(),
      toDate: new Date(`${customEnd}T23:59:59.999Z`).toISOString(),
    }
  }

  const end = endOfDayLocal(now)
  let start = startOfDayLocal(now)

  if (preset === 'today') {
    return { fromDate: start.toISOString(), toDate: end.toISOString() }
  }
  if (preset === 'yesterday') {
    start.setDate(start.getDate() - 1)
    const yesterdayEnd = endOfDayLocal(start)
    return { fromDate: start.toISOString(), toDate: yesterdayEnd.toISOString() }
  }
  if (preset === 'last7') {
    start.setDate(start.getDate() - 6)
    return { fromDate: start.toISOString(), toDate: end.toISOString() }
  }
  if (preset === 'last30') {
    start.setDate(start.getDate() - 29)
    return { fromDate: start.toISOString(), toDate: end.toISOString() }
  }
  if (preset === 'thisMonth') {
    start = new Date(now.getFullYear(), now.getMonth(), 1)
    return { fromDate: startOfDayLocal(start).toISOString(), toDate: end.toISOString() }
  }
  if (preset === 'prevMonth') {
    start = new Date(now.getFullYear(), now.getMonth() - 1, 1)
    const lastDay = new Date(now.getFullYear(), now.getMonth(), 0)
    return {
      fromDate: startOfDayLocal(start).toISOString(),
      toDate: endOfDayLocal(lastDay).toISOString(),
    }
  }

  start.setDate(start.getDate() - 29)
  return { fromDate: start.toISOString(), toDate: end.toISOString() }
}

export function formatRangeLabel(preset, customStart, customEnd) {
  if (preset === 'custom' && customStart && customEnd) {
    return `${customStart} → ${customEnd}`
  }
  return PHARMACY_DASHBOARD_DATE_PRESETS.find((row) => row.value === preset)?.label ?? 'Selected period'
}

export function defaultCustomRangeInputs(now = new Date()) {
  const end = toIsoDateInput(now)
  const startDate = new Date(now)
  startDate.setDate(startDate.getDate() - 29)
  return { start: toIsoDateInput(startDate), end }
}