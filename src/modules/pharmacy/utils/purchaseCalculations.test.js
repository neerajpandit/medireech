import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  computePhysicalQuantity,
  computePurchaseInvoiceTotals,
  computePurchaseLineAmounts,
  GST_SUPPLY_TYPES,
} from './purchaseCalculations.js'

describe('purchaseCalculations', () => {
  it('adds billed and free quantity for stock', () => {
    assert.equal(computePhysicalQuantity(10, 2), 12)
  })

  it('calculates intra-state GST split', () => {
    const result = computePurchaseLineAmounts({
      billedQuantity: 10,
      freeQuantity: 1,
      purchaseRate: 100,
      discountPercent: 10,
      gstPercent: 12,
      gstSupplyType: GST_SUPPLY_TYPES.INTRA_STATE,
    })
    assert.equal(result.physicalQuantity, 11)
    assert.equal(result.grossAmount, 1000)
    assert.equal(result.discountAmount, 100)
    assert.equal(result.taxableAmount, 900)
    assert.equal(result.gstAmount, 108)
    assert.equal(result.cgst, 54)
    assert.equal(result.sgst, 54)
    assert.equal(result.igst, 0)
    assert.equal(result.lineTotal, 1008)
  })

  it('aggregates invoice totals across lines', () => {
    const totals = computePurchaseInvoiceTotals(
      [
        {
          billedQuantity: 10,
          freeQuantity: 2,
          purchaseRate: 100,
          discountPercent: 0,
          gstPercent: 12,
        },
        {
          billedQuantity: 5,
          purchaseRate: 50,
          discountPercent: 0,
          gstPercent: 5,
        },
      ],
      { extraDiscount: 10, cashDiscountPercent: 0 },
    )
    assert.equal(totals.totalItems, 2)
    assert.equal(totals.totalBilledQuantity, 15)
    assert.equal(totals.totalFreeQuantity, 2)
    assert.equal(totals.totalQuantity, 17)
    assert.equal(totals.grossPurchase, 1250)
    assert.ok(totals.finalAmount > 0)
  })

  it('recomputes when line inputs change (same array reference)', () => {
  const sharedLines = [
      { billedQuantity: 1, purchaseRate: 100, discountPercent: 0, gstPercent: 0 },
    ]
    const before = computePurchaseInvoiceTotals(sharedLines)
    sharedLines[0].billedQuantity = 4
    const after = computePurchaseInvoiceTotals(sharedLines)
    assert.equal(before.grossPurchase, 100)
    assert.equal(after.grossPurchase, 400)
  })

  it('excludes free quantity from gross purchase', () => {
    const totals = computePurchaseInvoiceTotals([
      { billedQuantity: 0, freeQuantity: 10, purchaseRate: 50, gstPercent: 0 },
    ])
    assert.equal(totals.totalItems, 1)
    assert.equal(totals.totalFreeQuantity, 10)
    assert.equal(totals.grossPurchase, 0)
    assert.equal(totals.totalQuantity, 10)
  })

  it('uses IGST for inter-state supply', () => {
    const result = computePurchaseLineAmounts({
      billedQuantity: 5,
      purchaseRate: 20,
      gstPercent: 5,
      gstSupplyType: GST_SUPPLY_TYPES.INTER_STATE,
    })
    assert.equal(result.igst, 5)
    assert.equal(result.cgst, 0)
    assert.equal(result.lineTotal, 105)
  })
})