import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { filterNavigation, isSectionNavigation } from './navigation.js'

const sampleSectionNav = [
  {
    id: 'ops',
    sectionLabel: 'Operations',
    items: [
      { id: 'inventory', label: 'Inventory', to: '/inventory' },
      { id: 'team', label: 'Team', to: '/team', roles: ['PHARMACY_OWNER'] },
    ],
  },
]

describe('navigation sections', () => {
  it('detects grouped navigation', () => {
    assert.equal(isSectionNavigation(sampleSectionNav), true)
    assert.equal(isSectionNavigation([{ id: 'dash', label: 'Dash', to: '/' }]), false)
  })

  it('filters role-restricted items within sections', () => {
    const ownerNav = filterNavigation(sampleSectionNav, 'PHARMACY_OWNER')
    const staffNav = filterNavigation(sampleSectionNav, 'PHARMACY_STAFF')

    assert.deepEqual(
      ownerNav[0].items.map((item) => item.label),
      ['Inventory', 'Team'],
    )
    assert.deepEqual(
      staffNav[0].items.map((item) => item.label),
      ['Inventory'],
    )
  })
})