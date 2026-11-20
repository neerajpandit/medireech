export const serviceAreaPharmacyLinks = {
  'AREA-1001': ['pharm_greenleaf'],
  'AREA-1002': ['pharm_coastal'],
  'AREA-1003': ['pharm_peak', 'pharm_lumen'],
}

export function loadServiceAreas() {
  return Promise.resolve(
    structuredClone([
      {
        id: 'AREA-1001',
        name: 'Pune Central',
        country: 'India',
        state: 'Maharashtra',
        district: 'Pune',
        city: 'Pune',
        description: 'Sample service area — FC Road and surrounding PIN codes.',
        pinCodes: ['411004', '411005'],
        status: 'ACTIVE',
        customerSearchEnabled: true,
        pharmacyOnboardingAllowed: true,
        createdAt: '2026-09-01T10:00:00Z',
        updatedAt: '2026-10-01T10:00:00Z',
        activityHistory: [{ at: '2026-09-01T10:00:00Z', summary: 'Service area created', actor: 'Super Admin' }],
      },
      {
        id: 'AREA-1002',
        name: 'Mumbai South',
        country: 'India',
        state: 'Maharashtra',
        district: 'Mumbai City',
        city: 'Mumbai',
        description: 'Sample coastal corridor coverage.',
        pinCodes: ['400002', '400001'],
        status: 'ACTIVE',
        customerSearchEnabled: true,
        pharmacyOnboardingAllowed: true,
        createdAt: '2026-09-05T10:00:00Z',
        updatedAt: '2026-09-05T10:00:00Z',
        activityHistory: [],
      },
      {
        id: 'AREA-1003',
        name: 'Nashik & Thane Belt',
        country: 'India',
        state: 'Maharashtra',
        district: 'Nashik',
        city: 'Nashik',
        description: 'Sample multi-city PIN grouping.',
        pinCodes: ['422005', '400601'],
        status: 'INACTIVE',
        customerSearchEnabled: false,
        pharmacyOnboardingAllowed: false,
        createdAt: '2026-08-20T10:00:00Z',
        updatedAt: '2026-10-12T10:00:00Z',
        activityHistory: [
          {
            at: '2026-10-12T10:00:00Z',
            summary: 'Service area deactivated — onboarding paused',
            actor: 'Super Admin',
          },
        ],
      },
      {
        id: 'AREA-1004',
        name: 'Central Delhi',
        country: 'India',
        state: 'Delhi',
        district: 'Central Delhi',
        city: 'New Delhi',
        description: 'Sample capital region (mock PINs only).',
        pinCodes: ['110001', '110002'],
        status: 'ACTIVE',
        customerSearchEnabled: true,
        pharmacyOnboardingAllowed: true,
        createdAt: '2026-10-01T10:00:00Z',
        updatedAt: '2026-10-01T10:00:00Z',
        activityHistory: [],
      },
    ]),
  )
}

export function nextServiceAreaId(existing) {
  const nums = existing.map((a) => Number(a.id.replace('AREA-', ''))).filter((n) => !Number.isNaN(n))
  return `AREA-${(nums.length ? Math.max(...nums) : 1000) + 1}`
}

export function allAssignedPinCodes(areas, excludeId = null) {
  const set = new Set()
  for (const area of areas) {
    if (area.id === excludeId || area.status !== 'ACTIVE') continue
    for (const pin of area.pinCodes) set.add(pin)
  }
  return set
}
