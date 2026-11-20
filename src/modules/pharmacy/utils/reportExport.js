import { csvFilename, downloadCsv } from '../../../utils/csvExport'
import { formatCurrency, formatDate, formatDateTime } from '../../../utils/format'
import { RESERVATION_STATUS } from '../../../constants/reservationStatus'
import { STOCK_STATUS } from '../../../constants/inventoryStatus'

export function exportReservationReport(rows) {
  const headers = [
    'Reservation ID',
    'Request Date',
    'Customer',
    'Medicines',
    'Status',
    'Response Time (min)',
    'Pickup Status',
  ]
  const data = rows.map((row) => [
    row.code,
    formatDateTime(row.requestedAt),
    row.customer.name,
    row.medicineSummary,
    RESERVATION_STATUS[row.status]?.label ?? row.status,
    row.responseTimeMinutes ?? '',
    row.pickupStatus,
  ])
  return downloadCsv(csvFilename('reservation-report'), headers, data)
}

export function exportInventoryReport(rows) {
  const headers = [
    'Medicine',
    'Brand',
    'Batch Count',
    'Physical Quantity',
    'Reserved Quantity',
    'Available Quantity',
    'Nearest Expiry',
    'Stock Status',
  ]
  const data = rows.map((row) => [
    row.name,
    row.brand,
    row.batchCount,
    row.physicalTotal ?? row.availableStock,
    row.reservedTotal ?? '',
    row.availableStock,
    row.nearestExpiry ? formatDate(row.nearestExpiry) : '',
    STOCK_STATUS[row.stockStatus]?.label ?? row.stockStatus,
  ])
  return downloadCsv(csvFilename('inventory-report'), headers, data)
}

export function exportExpiryReport(rows) {
  const headers = [
    'Medicine',
    'Batch Number',
    'Expiry Date',
    'Days Until Expiry',
    'Physical Quantity',
    'Reserved Quantity',
    'Available Quantity',
    'Estimated Purchase Value',
    'Status',
  ]
  const data = rows.map((row) => [
    row.medicineName,
    row.batchNumber,
    formatDate(row.expiryDate),
    row.daysUntilExpiry,
    row.physicalQuantity,
    row.reservedQuantity,
    row.availableQuantity,
    formatCurrency(row.estimatedPurchaseValue),
    row.status,
  ])
  return downloadCsv(csvFilename('expiry-report'), headers, data)
}

export function exportAdjustmentReport(rows) {
  const headers = ['Medicine', 'Batch', 'Adjustment Type', 'Quantity', 'Reason', 'Date', 'Updated By']
  const data = rows.map((row) => [
    row.medicineName,
    row.batchNumber,
    row.type,
    row.quantity,
    row.reason,
    formatDateTime(row.date),
    row.updatedBy,
  ])
  return downloadCsv(csvFilename('stock-adjustment-report'), headers, data)
}
