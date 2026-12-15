import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { collectPharmacyMoreNavItems, PHARMACY_PRIMARY_NAV_IDS, pharmacyTabIsActive } from './pharmacyMobileNav.js'

const mockSections = [
  {
    sectionLabel: 'Overview',
    items: [{ id: 'pharmacy-dashboard', label: 'Dashboard', to: '/pharmacy/dashboard' }],
  },
  {
    sectionLabel: 'Operations',
    items: [
      { id: 'pharmacy-reservations', label: 'Reservations', to: '/pharmacy/reservations' },
      { id: 'pharmacy-catalogue', label: 'Catalogue', to: '/pharmacy/catalogue' },
      {
        id: 'pharmacy-inventory',
        label: 'Inventory',
        to: '/pharmacy/inventory',
        children: [
          { id: 'pharmacy-inventory-movements', label: 'Movements', to: '/pharmacy/inventory/movements' },
        ],
      },
    ],
  },
]

describe('pharmacyMobileNav', () => {
  it('excludes primary bottom tabs from more menu', () => {
    const sections = collectPharmacyMoreNavItems(mockSections)
    const ids = sections.flatMap((section) => section.items.map((item) => item.id))
    PHARMACY_PRIMARY_NAV_IDS.forEach((id) => {
      assert.equal(ids.includes(id), false)
    })
    assert.ok(ids.includes('pharmacy-catalogue'))
    assert.ok(ids.includes('pharmacy-inventory-movements'))
  })

  it('detects inventory subtree as stock tab active', () => {
    assert.equal(
      pharmacyTabIsActive('/pharmacy/inventory/abc123', {
        to: '/pharmacy/inventory',
        end: false,
      }),
      true,
    )
  })
})