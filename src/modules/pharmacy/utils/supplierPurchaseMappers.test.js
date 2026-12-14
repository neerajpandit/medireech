import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  mapSupplierPurchaseSummary,
  UNASSIGNED_SUPPLIER_LABEL,
} from './supplierPurchaseMappers.js'

describe('supplierPurchaseMappers', () => {
  it('labels purchases without supplier as walk-in', () => {
    const mapped = mapSupplierPurchaseSummary({
      id: '507f1f77bcf86cd799439011',
      receiptNumber: 'PR-20260101-0001',
      supplierId: null,
      supplierName: UNASSIGNED_SUPPLIER_LABEL,
      netPayable: 100,
      lineCount: 1,
      totalQuantity: 5,
      createdAt: '2026-01-01T00:00:00.000Z',
    })
    assert.equal(mapped.supplierName, UNASSIGNED_SUPPLIER_LABEL)
    assert.equal(mapped.supplierId, null)
  })
})