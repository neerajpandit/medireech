/*
  Greenleaf Pharmacy fixture.
  expiresAt is captured once when this module loads, so countdowns keep the same
  deadline across component rerenders.
*/
const anchor = Date.now()

function expiresIn(minutes, seconds = 0) {
  return new Date(anchor + (minutes * 60 + seconds) * 1000).toISOString()
}

function minutesAgo(minutes) {
  return new Date(anchor - minutes * 60 * 1000).toISOString()
}

export const pharmacyProfile = {
  name: 'Greenleaf Pharmacy',
  city: 'Pune',
  status: 'active',
}

export const pendingReservations = [
  {
    id: 'rsv_24018',
    code: 'MR-24018',
    medicine: 'Azithromycin 500mg',
    customer: 'Kavya Nair',
    status: 'pending',
    expiresAt: expiresIn(2, 15),
  },
  {
    id: 'rsv_24021',
    code: 'MR-24021',
    medicine: 'Insulin Glargine',
    customer: 'Arjun Deshmukh',
    status: 'pending',
    expiresAt: expiresIn(4, 40),
  },
  {
    id: 'rsv_24024',
    code: 'MR-24024',
    medicine: 'Salbutamol inhaler',
    customer: 'Neha Kulkarni',
    status: 'pending',
    expiresAt: expiresIn(6, 5),
  },
  {
    id: 'rsv_24027',
    code: 'MR-24027',
    medicine: 'Metformin 500mg',
    customer: 'Suresh Iyer',
    status: 'pending',
    expiresAt: expiresIn(8, 30),
  },
  {
    id: 'rsv_24029',
    code: 'MR-24029',
    medicine: 'Atorvastatin 10mg',
    customer: 'Pooja Reddy',
    status: 'pending',
    expiresAt: expiresIn(9, 10),
  },
  {
    id: 'rsv_24031',
    code: 'MR-24031',
    medicine: 'Paracetamol 650mg',
    customer: 'Imran Qureshi',
    status: 'pending',
    expiresAt: expiresIn(11, 0),
  },
  {
    id: 'rsv_24033',
    code: 'MR-24033',
    medicine: 'Cetirizine 10mg',
    customer: 'Lata Banerjee',
    status: 'pending',
    expiresAt: expiresIn(12, 45),
  },
  {
    id: 'rsv_24036',
    code: 'MR-24036',
    medicine: 'ORS sachets',
    customer: 'Vikram Joshi',
    status: 'pending',
    expiresAt: expiresIn(14, 20),
  },
]

export const inventoryAlerts = [
  {
    id: 'alt_1',
    medicine: 'Azithromycin 500mg',
    sku: 'AZM-500',
    onHand: 4,
    reorderLevel: 20,
    severity: 'critical',
  },
  {
    id: 'alt_2',
    medicine: 'Insulin Glargine',
    sku: 'INS-GLA',
    onHand: 2,
    reorderLevel: 8,
    severity: 'critical',
  },
  {
    id: 'alt_3',
    medicine: 'Salbutamol inhaler',
    sku: 'SAL-INH',
    onHand: 7,
    reorderLevel: 12,
    severity: 'low',
  },
  {
    id: 'alt_4',
    medicine: 'Amoxicillin 500mg',
    sku: 'AMX-500',
    onHand: 11,
    reorderLevel: 24,
    severity: 'low',
  },
  {
    id: 'alt_5',
    medicine: 'ORS sachets',
    sku: 'ORS-20',
    onHand: 9,
    reorderLevel: 30,
    severity: 'low',
  },
]

export const weeklyActivity = [
  { day: 'Mon', reservations: 18 },
  { day: 'Tue', reservations: 22 },
  { day: 'Wed', reservations: 16 },
  { day: 'Thu', reservations: 27 },
  { day: 'Fri', reservations: 31 },
  { day: 'Sat', reservations: 24 },
  { day: 'Sun', reservations: 14 },
]

export const recentActivity = [
  { id: 'act_1', at: minutesAgo(12), text: 'MR-24011 marked ready for pickup.' },
  { id: 'act_2', at: minutesAgo(28), text: 'Confirmed reservation MR-24009 for Metformin 500mg.' },
  { id: 'act_3', at: minutesAgo(46), text: 'Batch B-1184 of Paracetamol 650mg received.' },
  { id: 'act_4', at: minutesAgo(75), text: 'Staff member Rahul Mehta signed in.' },
]

export const pharmacyKpis = [
  {
    id: 'pending',
    label: 'Pending reservations',
    value: pendingReservations.length,
    hint: 'Inside the response window',
    tone: 'pending',
  },
  {
    id: 'confirmed',
    label: 'Confirmed reservations',
    value: 14,
    hint: 'Accepted and in progress',
    tone: 'info',
  },
  {
    id: 'ready',
    label: 'Ready for pickup',
    value: 6,
    hint: 'Waiting for the customer',
    tone: 'primary',
  },
  {
    id: 'low',
    label: 'Low stock',
    value: inventoryAlerts.length,
    hint: 'At or below reorder level',
    tone: 'danger',
  },
]
