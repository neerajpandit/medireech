export function escapeCsvCell(value) {
  if (value === null || value === undefined) return ''
  const stringValue = String(value)
  if (/[",\n\r]/.test(stringValue)) {
    return `"${stringValue.replace(/"/g, '""')}"`
  }
  return stringValue
}

export function buildCsvContent(headers, rows) {
  const lines = [headers.map(escapeCsvCell).join(',')]
  for (const row of rows) {
    lines.push(row.map(escapeCsvCell).join(','))
  }
  return lines.join('\n')
}

export function downloadCsv(filename, headers, rows) {
  if (!rows?.length) {
    return { ok: false, reason: 'empty' }
  }
  const content = buildCsvContent(headers, rows)
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
  return { ok: true }
}

export function csvFilename(reportType) {
  const stamp = new Date().toISOString().slice(0, 10)
  return `medireech-${reportType}-${stamp}.csv`
}
