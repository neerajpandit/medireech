import { routePaths } from '../../routes/routePaths'

export function loadPharmacyNotifications() {
  return Promise.resolve(
    structuredClone([
      {
        id: 'phn_001',
        title: 'Reservation awaiting response',
        body: 'RSV-24018 from Priya Deshmukh expires in under 10 minutes.',
        category: 'RESERVATION',
        unread: true,
        createdAt: '2026-03-31T09:42:00.000Z',
        href: routePaths.pharmacy.reservations,
        detail: 'Respond within the 15-minute SLA. Pending reservations do not hold stock until acceptance.',
      },
      {
        id: 'phn_002',
        title: 'Low stock alert',
        body: 'Azithromycin 500mg is below the configured reorder threshold.',
        category: 'LOW_STOCK',
        unread: true,
        createdAt: '2026-03-31T08:15:00.000Z',
        href: routePaths.pharmacy.inventory,
<<<<<<< HEAD
        detail: 'Review batches and place replenishment orders outside MediReech if needed.',
=======
        detail: 'Review batches and place replenishment orders outside MediReach if needed.',
>>>>>>> origin/feature/frontend-integration
      },
      {
        id: 'phn_003',
        title: 'Batch nearing expiry',
        body: 'Paracetamol 650mg batch B-2024-88 expires within 30 days.',
        category: 'EXPIRY',
        unread: true,
        createdAt: '2026-03-30T16:00:00.000Z',
        href: routePaths.pharmacy.inventory,
        detail: 'Expired stock should be quarantined per your pharmacy SOP.',
      },
      {
        id: 'phn_004',
        title: 'Inventory adjustment recorded',
        body: 'Manual stock adjustment on Amoxicillin 500mg was saved (mock).',
        category: 'INVENTORY',
        unread: false,
        createdAt: '2026-03-29T11:20:00.000Z',
        href: routePaths.pharmacy.inventory,
        detail: 'Reserved quantity is managed by the backend after reservation acceptance.',
      },
      {
        id: 'phn_005',
        title: 'Verification status unchanged',
<<<<<<< HEAD
        body: 'Your pharmacy remains verified and active on MediReech.',
=======
        body: 'Your pharmacy remains verified and active on MediReach.',
>>>>>>> origin/feature/frontend-integration
        category: 'ACCOUNT',
        unread: false,
        createdAt: '2026-03-28T10:00:00.000Z',
        href: routePaths.pharmacy.profile,
        detail: 'Contact support if licence details need to be updated.',
      },
      {
        id: 'phn_006',
        title: 'Platform maintenance window',
        body: 'Scheduled maintenance on 2026-04-05 02:00–04:00 IST (mock announcement).',
        category: 'PLATFORM',
        unread: false,
        createdAt: '2026-03-27T09:00:00.000Z',
        href: null,
        detail: 'Reservation and inventory modules may be read-only during the window.',
      },
      {
        id: 'phn_007',
        title: 'Reservation confirmed',
        body: 'RSV-23902 was marked ready for pickup.',
        category: 'RESERVATION',
        unread: false,
        createdAt: '2026-03-26T14:30:00.000Z',
        href: routePaths.pharmacy.reservations,
        detail: null,
      },
    ]),
  )
}
