const anchor = Date.now()

function minutesAgo(minutes) {
  return new Date(anchor - minutes * 60 * 1000).toISOString()
}

export const adminKpis = [
  { id: 'pharmacies', label: 'Total pharmacies', value: 1284, hint: 'Approved and operating', tone: 'primary' },
  { id: 'applications', label: 'Pending applications', value: 17, hint: 'Waiting for review', tone: 'pending' },
  { id: 'customers', label: 'Active customers', value: 48620, hint: 'Signed in during 30 days', tone: 'info' },
  { id: 'reservations', label: 'Total reservations', value: 9321, hint: 'This month', tone: 'primary' },
]

export const recentApplications = [
  {
    id: 'app_441',
    pharmacy: 'Lotus Care Pharmacy',
    city: 'Jaipur',
    submittedAt: '2026-10-30T09:15:00.000Z',
    status: 'pending',
  },
  {
    id: 'app_438',
    pharmacy: 'Harbor Meds',
    city: 'Kochi',
    submittedAt: '2026-10-29T14:40:00.000Z',
    status: 'pending',
  },
  {
    id: 'app_436',
    pharmacy: 'Nilgiri Medicals',
    city: 'Coimbatore',
    submittedAt: '2026-10-29T08:05:00.000Z',
    status: 'pending',
  },
  {
    id: 'app_432',
    pharmacy: 'Chandni Chowk Chemists',
    city: 'Delhi',
    submittedAt: '2026-10-28T11:20:00.000Z',
    status: 'pending',
  },
  {
    id: 'app_429',
    pharmacy: 'Lakeview Pharmacy',
    city: 'Bhopal',
    submittedAt: '2026-10-27T16:55:00.000Z',
    status: 'pending',
  },
]

export const reservationActivity = [
  { day: 'Mon', reservations: 1180 },
  { day: 'Tue', reservations: 1264 },
  { day: 'Wed', reservations: 1098 },
  { day: 'Thu', reservations: 1412 },
  { day: 'Fri', reservations: 1530 },
  { day: 'Sat', reservations: 1376 },
  { day: 'Sun', reservations: 980 },
]

export const platformActivity = [
  { id: 'plt_1', at: minutesAgo(18), text: 'Lotus Care Pharmacy submitted an application.' },
  { id: 'plt_2', at: minutesAgo(42), text: 'Greenleaf Pharmacy confirmed 6 reservations today.' },
  { id: 'plt_3', at: minutesAgo(90), text: 'A complaint was opened against a suspended pharmacy.' },
  { id: 'plt_4', at: minutesAgo(150), text: 'Master catalogue updated with 12 medicine strengths.' },
]
