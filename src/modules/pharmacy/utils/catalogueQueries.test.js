import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  buildCategoryBreadcrumb,
  getDescendantCategoryIds,
  MEDICINE_CATEGORIES,
} from '../../../constants/medicineCategories.js'

describe('medicine category hierarchy', () => {
  it('includes child categories under healthcare parent', () => {
    const ids = getDescendantCategoryIds('cat_healthcare', MEDICINE_CATEGORIES)
    assert.ok(ids.includes('cat_pain_relief'))
    assert.ok(ids.includes('cat_antibiotics'))
    assert.ok(ids.includes('cat_healthcare'))
  })

  it('builds breadcrumb from child to root', () => {
    const trail = buildCategoryBreadcrumb('cat_diabetes', MEDICINE_CATEGORIES)
    assert.equal(trail.length, 2)
    assert.equal(trail[0].id, 'cat_healthcare')
    assert.equal(trail[1].id, 'cat_diabetes')
  })
})

describe('catalogue filter helpers (category scope)', () => {
  it('matches medicines in descendant categories', () => {
    const scope = getDescendantCategoryIds('cat_healthcare', MEDICINE_CATEGORIES)
    const medicines = [
      { id: '1', therapeuticCategoryId: 'cat_pain_relief', catalogueStatus: 'ACTIVE' },
      { id: '2', therapeuticCategoryId: 'cat_first_aid', catalogueStatus: 'ACTIVE' },
    ]
    const rows = medicines.filter((row) => scope.includes(row.therapeuticCategoryId))
    assert.equal(rows.length, 2)
  })
})
