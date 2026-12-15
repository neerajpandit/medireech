/** Bottom tab targets — must stay in sync with primary pharmacy workflows. */
export const PHARMACY_PRIMARY_NAV_IDS = new Set([
  'pharmacy-dashboard',
  'pharmacy-reservations',
  'pharmacy-counter-sale',
  'pharmacy-inventory',
])

/** Paths mirror `routePaths.pharmacy.*` — keep in sync. */
export const PHARMACY_PRIMARY_TABS = [
  { id: 'pharmacy-dashboard', label: 'Home', to: '/pharmacy/dashboard', end: true },
  { id: 'pharmacy-reservations', label: 'Reservations', to: '/pharmacy/reservations', end: true },
  { id: 'pharmacy-counter-sale', label: 'Sale', to: '/pharmacy/counter-sale', end: true },
  { id: 'pharmacy-inventory', label: 'Stock', to: '/pharmacy/inventory', end: false },
]

function walkNavItems(items, visitor) {
  items.forEach((item) => {
    visitor(item)
    if (item.children?.length) {
      walkNavItems(item.children, visitor)
    }
  })
}

/**
 * Secondary links for the mobile “More” sheet (role-filtered nav tree).
 */
export function collectPharmacyMoreNavItems(navigationSections) {
  const rows = []

  navigationSections.forEach((section) => {
    const sectionItems = []
    walkNavItems(section.items, (item) => {
      if (PHARMACY_PRIMARY_NAV_IDS.has(item.id)) return
      if (!item.to) return
      sectionItems.push(item)
    })
    if (sectionItems.length) {
      rows.push({ sectionLabel: section.sectionLabel, items: sectionItems })
    }
  })

  return rows
}

export function pharmacyTabIsActive(pathname, tab) {
  if (tab.end === false) {
    return pathname === tab.to || pathname.startsWith(`${tab.to}/`)
  }
  return pathname === tab.to
}