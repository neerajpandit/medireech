function seedActivityLog(ticket) {
  if (ticket.activityLog?.length) return ticket.activityLog
  return [
    {
      id: `act_seed_${ticket.id}`,
      action: 'SUPPORT_TICKET_CREATED',
      at: ticket.createdAt,
      actorId: 'system',
      actorName: 'System',
      actorRole: 'SYSTEM',
      previousValue: null,
      newValue: ticket.status,
      description: 'Ticket created',
      metadata: {},
    },
  ]
}

export function loadSupportTickets() {
  return Promise.resolve(
    structuredClone([
      {
        id: 'TKT-1001',
        subject: 'Reservation expired before pharmacy response',
        requester: { id: 'MR-C-2350', name: 'Gaurav Malhotra', type: 'CUSTOMER', email: 'gaurav.m@example.com', phone: '+91 86666 55555' },
        category: 'RESERVATION_ISSUE',
        priority: 'HIGH',
        status: 'OPEN',
        assignedAdminId: null,
        relatedReservationId: 'rsv_24050',
        relatedPharmacyId: 'pharm_coastal',
        relatedCustomerId: 'cust_1004',
        messages: [
          {
            id: 'msg_1001_1',
            type: 'REQUESTER',
            body: 'My reservation MR-24050 expired even though the pharmacy was open.',
            at: '2026-10-20T10:00:00Z',
            author: 'Gaurav Malhotra',
          },
        ],
        internalNotes: [],
        assignmentHistory: [],
        escalationHistory: [],
        statusHistory: [{ at: '2026-10-20T10:00:00Z', status: 'OPEN', actor: 'System', note: 'Ticket created' }],
        resolution: null,
        createdAt: '2026-10-20T10:00:00Z',
        updatedAt: '2026-10-20T10:00:00Z',
      },
      {
        id: 'TKT-1002',
        subject: 'Unable to add suggested medicine to inventory',
        requester: { id: 'pharm_greenleaf', name: 'Greenleaf Pharmacy', type: 'PHARMACY', email: 'owner@greenleaf.example', phone: '+91 98765 43210' },
        category: 'MEDICINE_CATALOGUE',
        priority: 'MEDIUM',
        status: 'IN_PROGRESS',
        assignedAdminId: 'adm_ops_001',
        relatedReservationId: null,
        relatedPharmacyId: 'pharm_greenleaf',
        relatedCustomerId: null,
        messages: [
          {
            id: 'msg_1002_1',
            type: 'REQUESTER',
            body: 'Approved suggestion MED-1011 is not appearing in inventory search.',
            at: '2026-10-18T09:00:00Z',
            author: 'Greenleaf Owner',
          },
          {
            id: 'msg_1002_2',
            type: 'ADMIN_PUBLIC',
            body: 'We are checking catalogue visibility settings for this medicine.',
            at: '2026-10-18T11:00:00Z',
            author: 'Dev Patel',
          },
        ],
        internalNotes: [
          {
            id: 'note_1002_1',
            text: 'Catalogue record has searchVisibility false — customer-facing only after admin enables.',
            author: { name: 'Dev Patel', role: 'OPERATIONS_ADMIN' },
            at: '2026-10-18T11:05:00Z',
          },
        ],
        assignmentHistory: [
          {
            at: '2026-10-18T10:00:00Z',
            from: null,
            to: 'adm_ops_001',
            actor: 'Dev Patel',
            note: 'Self-assigned',
          },
        ],
        escalationHistory: [],
        statusHistory: [
          { at: '2026-10-18T09:00:00Z', status: 'OPEN', actor: 'System', note: 'Ticket created' },
          { at: '2026-10-18T10:00:00Z', status: 'ASSIGNED', actor: 'Dev Patel', note: '' },
          { at: '2026-10-18T11:00:00Z', status: 'IN_PROGRESS', actor: 'Dev Patel', note: '' },
        ],
        resolution: null,
        createdAt: '2026-10-18T09:00:00Z',
        updatedAt: '2026-10-18T11:05:00Z',
      },
      {
        id: 'TKT-1003',
        subject: 'OTP not received on login',
        requester: { id: 'MR-C-1001', name: 'Priya Deshmukh', type: 'CUSTOMER', email: 'priya.d@example.com', phone: '+91 98765 10101' },
        category: 'LOGIN_OTP_ISSUE',
        priority: 'CRITICAL',
        status: 'ESCALATED',
        assignedAdminId: 'adm_ops_001',
        relatedReservationId: null,
        relatedPharmacyId: null,
        relatedCustomerId: 'cust_1001',
        messages: [],
        internalNotes: [],
        assignmentHistory: [],
        escalationHistory: [
          {
            id: 'esc_1003_1',
            reason: 'Repeat OTP failures reported',
            priority: 'CRITICAL',
            at: '2026-10-15T14:00:00Z',
            actor: 'Meera Iyer',
          },
        ],
        statusHistory: [
          { at: '2026-10-15T12:00:00Z', status: 'OPEN', actor: 'System', note: '' },
          { at: '2026-10-15T14:00:00Z', status: 'ESCALATED', actor: 'Meera Iyer', note: '' },
        ],
        resolution: null,
        createdAt: '2026-10-15T12:00:00Z',
        updatedAt: '2026-10-15T14:00:00Z',
      },
      {
        id: 'TKT-1004',
        subject: 'Refund request for cancelled reservation',
        requester: { id: 'MR-C-2340', name: 'Tarun Bhat', type: 'CUSTOMER', email: 'tarun.b@example.com', phone: '+91 84444 33333' },
        category: 'REFUND_REQUEST',
        priority: 'LOW',
        status: 'RESOLVED',
        assignedAdminId: 'adm_ops_001',
        relatedReservationId: 'rsv_24040',
        relatedPharmacyId: 'pharm_greenleaf',
        relatedCustomerId: null,
        messages: [],
        internalNotes: [],
        assignmentHistory: [],
        escalationHistory: [
          {
            id: 'esc_1004_1',
            reason: 'Refund SLA breach concern',
            priority: 'LOW',
            at: '2026-10-09T11:00:00Z',
            actor: 'Dev Patel',
            resolvedAt: '2026-10-10T16:00:00Z',
          },
        ],
        statusHistory: [],
        resolution: {
          summary: 'Explained mock refund policy; no payment captured in demo environment.',
          resolvedBy: { name: 'Dev Patel', role: 'OPERATIONS_ADMIN' },
          resolvedAt: '2026-10-10T16:00:00Z',
        },
        createdAt: '2026-10-09T10:00:00Z',
        updatedAt: '2026-10-10T16:00:00Z',
      },
    ]).map((ticket) => ({ ...ticket, activityLog: seedActivityLog(ticket) })),
  )
}

export function nextTicketId(existing) {
  const nums = existing.map((t) => Number(t.id.replace('TKT-', ''))).filter((n) => !Number.isNaN(n))
  return `TKT-${(nums.length ? Math.max(...nums) : 1000) + 1}`
}
