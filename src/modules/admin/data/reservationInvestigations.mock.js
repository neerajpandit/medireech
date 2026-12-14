export function loadReservationInvestigations() {
  return Promise.resolve(
    structuredClone([
      {
        id: 'INV-1001',
        reservationId: 'rsv_24050',
        status: 'FLAGGED',
        category: 'SLA_DELAY',
        priority: 'HIGH',
        description: 'Pharmacy did not respond before reservation expiry.',
        createdBy: { id: 'adm_ops', name: 'Operations Admin', role: 'OPERATIONS_ADMIN' },
        createdAt: '2026-10-30T10:00:00Z',
        updatedAt: '2026-10-30T10:00:00Z',
        notes: [
          {
            id: 'note_1001_1',
            text: 'Coastal Care has two expiries in the last 30 days in mock data.',
            author: { name: 'Operations Admin', role: 'OPERATIONS_ADMIN' },
            createdAt: '2026-10-30T10:15:00Z',
          },
        ],
        escalations: [],
        resolution: null,
        activityHistory: [
          {
            id: 'iah_1001_1',
            at: '2026-10-30T10:00:00Z',
            type: 'flagged',
            actor: 'Operations Admin',
            summary: 'Investigation flagged — SLA delay',
          },
          {
            id: 'iah_1001_2',
            at: '2026-10-30T10:15:00Z',
            type: 'note_added',
            actor: 'Operations Admin',
            summary: 'Internal note added',
          },
        ],
      },
      {
        id: 'INV-1002',
        reservationId: 'rsv_24060',
        status: 'ESCALATED',
        category: 'PHARMACY_RESPONSE_ISSUE',
        priority: 'CRITICAL',
        description: 'Controlled medicine rejection workflow needs review.',
        createdBy: { id: 'adm_super', name: 'Super Admin', role: 'SUPER_ADMIN' },
        createdAt: '2026-10-28T09:00:00Z',
        updatedAt: '2026-10-29T14:00:00Z',
        notes: [],
        escalations: [
          {
            id: 'esc_1002_1',
            reason: 'Repeat controlled-substance rejection pattern',
            priority: 'CRITICAL',
            context: 'Cross-check prescription verification policy with Lumen Pharma.',
            escalatedBy: { name: 'Super Admin', role: 'SUPER_ADMIN' },
            at: '2026-10-29T14:00:00Z',
          },
        ],
        resolution: null,
        activityHistory: [
          {
            id: 'iah_1002_1',
            at: '2026-10-28T09:00:00Z',
            type: 'flagged',
            actor: 'Super Admin',
            summary: 'Investigation flagged',
          },
          {
            id: 'iah_1002_2',
            at: '2026-10-29T14:00:00Z',
            type: 'escalated',
            actor: 'Super Admin',
            summary: 'Investigation escalated to CRITICAL priority',
          },
        ],
      },
      {
        id: 'INV-1003',
        reservationId: 'rsv_24070',
        status: 'RESOLVED',
        category: 'CUSTOMER_COMPLAINT',
        priority: 'MEDIUM',
        description: 'Customer reported pickup delay; reservation lifecycle was already collected.',
        createdBy: { id: 'adm_ops', name: 'Operations Admin', role: 'OPERATIONS_ADMIN' },
        createdAt: '2026-10-20T11:00:00Z',
        updatedAt: '2026-10-22T16:00:00Z',
        notes: [
          {
            id: 'note_1003_1',
            text: 'Pharmacy confirmed pickup timestamp matches system record.',
            author: { name: 'Operations Admin', role: 'OPERATIONS_ADMIN' },
            createdAt: '2026-10-21T09:00:00Z',
          },
        ],
        escalations: [],
        resolution: {
          summary: 'No platform action required; customer informed of pickup time from timeline.',
          resolvedBy: { name: 'Super Admin', role: 'SUPER_ADMIN' },
          resolvedAt: '2026-10-22T16:00:00Z',
        },
        activityHistory: [
          {
            id: 'iah_1003_1',
            at: '2026-10-20T11:00:00Z',
            type: 'flagged',
            actor: 'Operations Admin',
            summary: 'Investigation flagged',
          },
          {
            id: 'iah_1003_2',
            at: '2026-10-22T16:00:00Z',
            type: 'resolved',
            actor: 'Super Admin',
            summary: 'Investigation resolved',
          },
        ],
      },
    ]),
  )
}

export function nextInvestigationId(existing) {
  const numbers = existing
    .map((row) => Number(String(row.id).replace('INV-', '')))
    .filter((value) => !Number.isNaN(value))
  const next = numbers.length ? Math.max(...numbers) + 1 : 1001
  return `INV-${next}`
}
