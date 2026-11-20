/*
  Pharmacy reservation fixture for the reservations UI.
  expiresAt values are fixed relative to module load so SLA countdowns stay stable across rerenders.
*/
const anchor = Date.now()

function expiresIn(minutes, seconds = 0) {
  return new Date(anchor + (minutes * 60 + seconds) * 1000).toISOString()
}

function expiredMinutesAgo(minutes) {
  return new Date(anchor - minutes * 60 * 1000).toISOString()
}

function requestedAt(minutesAgo) {
  return new Date(anchor - minutesAgo * 60 * 1000).toISOString()
}

function history(status, minutesAgo, note) {
  return { status, at: requestedAt(minutesAgo), note }
}

export const mockReservations = [
  {
    id: 'rsv_24101',
    code: 'MR-24101',
    status: 'PENDING',
    requestedAt: requestedAt(4),
    expiresAt: expiresIn(2, 45),
    customer: {
      name: 'Kavya Nair',
      phone: '+91 98765 43210',
      email: 'kavya.nair@example.com',
    },
    medicines: [
      { name: 'Azithromycin', strength: '500 mg', form: 'Tablet', quantity: 6 },
    ],
    prescription: {
      required: true,
      reference: 'RX-88421',
      prescriber: 'Dr. S. Menon',
      uploadedAt: requestedAt(5),
    },
    statusHistory: [history('PENDING', 4, 'Reservation submitted by customer')],
  },
  {
    id: 'rsv_24102',
    code: 'MR-24102',
    status: 'PENDING',
    requestedAt: requestedAt(8),
    expiresAt: expiresIn(7, 10),
    customer: {
      name: 'Arjun Deshmukh',
      phone: '+91 91234 56789',
      email: 'arjun.d@example.com',
    },
    medicines: [
      { name: 'Insulin Glargine', strength: '100 IU/ml', form: 'Injection', quantity: 2 },
      { name: 'Needles', strength: '31G', form: 'Accessory', quantity: 1 },
    ],
    prescription: {
      required: true,
      reference: 'RX-77102',
      prescriber: 'Dr. P. Kulkarni',
      uploadedAt: requestedAt(9),
    },
    statusHistory: [history('PENDING', 8, 'Reservation submitted by customer')],
  },
  {
    id: 'rsv_24103',
    code: 'MR-24103',
    status: 'PENDING',
    requestedAt: requestedAt(11),
    expiresAt: expiresIn(4, 5),
    customer: {
      name: 'Neha Kulkarni',
      phone: '+91 99887 76655',
      email: 'neha.k@example.com',
    },
    medicines: [
      { name: 'Salbutamol', strength: '100 mcg', form: 'Inhaler', quantity: 1 },
    ],
    prescription: { required: false },
    statusHistory: [history('PENDING', 11, 'Reservation submitted by customer')],
  },
  {
    id: 'rsv_24104',
    code: 'MR-24104',
    status: 'PENDING',
    requestedAt: requestedAt(13),
    expiresAt: expiresIn(1, 50),
    customer: {
      name: 'Suresh Iyer',
      phone: '+91 90123 45678',
      email: 'suresh.i@example.com',
    },
    medicines: [
      { name: 'Metformin', strength: '500 mg', form: 'Tablet', quantity: 30 },
      { name: 'Glimepiride', strength: '2 mg', form: 'Tablet', quantity: 15 },
    ],
    prescription: { required: false },
    statusHistory: [history('PENDING', 13, 'Reservation submitted by customer')],
  },
  {
    id: 'rsv_24105',
    code: 'MR-24105',
    status: 'PENDING',
    requestedAt: requestedAt(14),
    expiresAt: expiresIn(12, 30),
    customer: {
      name: 'Pooja Reddy',
      phone: '+91 90909 80808',
      email: 'pooja.r@example.com',
    },
    medicines: [{ name: 'Atorvastatin', strength: '10 mg', form: 'Tablet', quantity: 10 }],
    prescription: { required: false },
    statusHistory: [history('PENDING', 14, 'Reservation submitted by customer')],
  },
  {
    id: 'rsv_24106',
    code: 'MR-24106',
    status: 'PENDING',
    requestedAt: requestedAt(20),
    expiresAt: expiresIn(11, 0),
    customer: {
      name: 'Rahul Verma',
      phone: '+91 98888 77777',
      email: 'rahul.v@example.com',
    },
    medicines: [{ name: 'Amoxicillin', strength: '250 mg', form: 'Capsule', quantity: 21 }],
    prescription: {
      required: true,
      reference: 'RX-55201',
      prescriber: 'Dr. A. Joshi',
      uploadedAt: requestedAt(21),
    },
    statusHistory: [history('PENDING', 20, 'Reservation submitted by customer')],
  },
  {
    id: 'rsv_24090',
    code: 'MR-24090',
    status: 'CONFIRMED',
    requestedAt: requestedAt(180),
    expiresAt: expiredMinutesAgo(165),
    customer: {
      name: 'Meera Singh',
      phone: '+91 97777 66666',
      email: 'meera.s@example.com',
    },
    medicines: [{ name: 'Losartan', strength: '50 mg', form: 'Tablet', quantity: 14 }],
    prescription: { required: false },
    statusHistory: [
      history('PENDING', 180, 'Reservation submitted by customer'),
      history('CONFIRMED', 175, 'Accepted by pharmacy (mock historical record)'),
    ],
  },
  {
    id: 'rsv_24091',
    code: 'MR-24091',
    status: 'CONFIRMED',
    requestedAt: requestedAt(240),
    expiresAt: expiredMinutesAgo(225),
    customer: {
      name: 'Vikram Patil',
      phone: '+91 96666 55555',
      email: 'vikram.p@example.com',
    },
    medicines: [
      { name: 'Pantoprazole', strength: '40 mg', form: 'Tablet', quantity: 10 },
      { name: 'Domperidone', strength: '10 mg', form: 'Tablet', quantity: 10 },
    ],
    prescription: { required: false },
    statusHistory: [
      history('PENDING', 240, 'Reservation submitted by customer'),
      history('CONFIRMED', 235, 'Accepted by pharmacy (mock historical record)'),
    ],
  },
  {
    id: 'rsv_24092',
    code: 'MR-24092',
    status: 'CONFIRMED',
    requestedAt: requestedAt(300),
    expiresAt: expiredMinutesAgo(285),
    customer: {
      name: 'Anita Desai',
      phone: '+91 95555 44444',
      email: 'anita.d@example.com',
    },
    medicines: [{ name: 'Levothyroxine', strength: '75 mcg', form: 'Tablet', quantity: 30 }],
    prescription: {
      required: true,
      reference: 'RX-44102',
      prescriber: 'Dr. R. Naik',
      uploadedAt: requestedAt(301),
    },
    statusHistory: [
      history('PENDING', 300, 'Reservation submitted by customer'),
      history('CONFIRMED', 292, 'Accepted by pharmacy (mock historical record)'),
    ],
  },
  {
    id: 'rsv_24080',
    code: 'MR-24080',
    status: 'READY_FOR_PICKUP',
    requestedAt: requestedAt(420),
    expiresAt: expiredMinutesAgo(405),
    customer: {
      name: 'Sanjay Rao',
      phone: '+91 94444 33333',
      email: 'sanjay.r@example.com',
    },
    medicines: [{ name: 'Cetirizine', strength: '10 mg', form: 'Tablet', quantity: 10 }],
    prescription: { required: false },
    statusHistory: [
      history('PENDING', 420, 'Reservation submitted by customer'),
      history('CONFIRMED', 415, 'Accepted by pharmacy'),
      history('READY_FOR_PICKUP', 400, 'Marked ready for pickup'),
    ],
  },
  {
    id: 'rsv_24081',
    code: 'MR-24081',
    status: 'READY_FOR_PICKUP',
    requestedAt: requestedAt(480),
    expiresAt: expiredMinutesAgo(465),
    customer: {
      name: 'Lakshmi Menon',
      phone: '+91 93333 22222',
      email: 'lakshmi.m@example.com',
    },
    medicines: [{ name: 'Paracetamol', strength: '650 mg', form: 'Tablet', quantity: 20 }],
    prescription: { required: false },
    statusHistory: [
      history('PENDING', 480, 'Reservation submitted by customer'),
      history('CONFIRMED', 472, 'Accepted by pharmacy'),
      history('READY_FOR_PICKUP', 460, 'Marked ready for pickup'),
    ],
  },
  {
    id: 'rsv_24070',
    code: 'MR-24070',
    status: 'COLLECTED',
    requestedAt: requestedAt(720),
    expiresAt: expiredMinutesAgo(705),
    customer: {
      name: 'Deepak Shah',
      phone: '+91 92222 11111',
      email: 'deepak.s@example.com',
    },
    medicines: [{ name: 'Ibuprofen', strength: '400 mg', form: 'Tablet', quantity: 15 }],
    prescription: { required: false },
    statusHistory: [
      history('PENDING', 720, 'Reservation submitted by customer'),
      history('CONFIRMED', 715, 'Accepted by pharmacy'),
      history('READY_FOR_PICKUP', 700, 'Marked ready for pickup'),
      history('COLLECTED', 680, 'Collected by customer'),
    ],
  },
  {
    id: 'rsv_24071',
    code: 'MR-24071',
    status: 'COLLECTED',
    requestedAt: requestedAt(800),
    expiresAt: expiredMinutesAgo(785),
    customer: {
      name: 'Priya Nambiar',
      phone: '+91 91111 00000',
      email: 'priya.n@example.com',
    },
    medicines: [{ name: 'Vitamin D3', strength: '60k IU', form: 'Capsule', quantity: 4 }],
    prescription: { required: false },
    statusHistory: [
      history('PENDING', 800, 'Reservation submitted by customer'),
      history('CONFIRMED', 795, 'Accepted by pharmacy'),
      history('READY_FOR_PICKUP', 780, 'Marked ready for pickup'),
      history('COLLECTED', 760, 'Collected by customer'),
    ],
  },
  {
    id: 'rsv_24072',
    code: 'MR-24072',
    status: 'COLLECTED',
    requestedAt: requestedAt(900),
    expiresAt: expiredMinutesAgo(885),
    customer: {
      name: 'Imran Khan',
      phone: '+91 90000 99999',
      email: 'imran.k@example.com',
    },
    medicines: [{ name: 'Montelukast', strength: '10 mg', form: 'Tablet', quantity: 10 }],
    prescription: { required: false },
    statusHistory: [
      history('PENDING', 900, 'Reservation submitted by customer'),
      history('CONFIRMED', 890, 'Accepted by pharmacy'),
      history('READY_FOR_PICKUP', 870, 'Marked ready for pickup'),
      history('COLLECTED', 850, 'Collected by customer'),
    ],
  },
  {
    id: 'rsv_24073',
    code: 'MR-24073',
    status: 'COLLECTED',
    requestedAt: requestedAt(960),
    expiresAt: expiredMinutesAgo(945),
    customer: {
      name: 'Sneha Pillai',
      phone: '+91 89999 88888',
      email: 'sneha.p@example.com',
    },
    medicines: [{ name: 'ORS', strength: '—', form: 'Sachet', quantity: 6 }],
    prescription: { required: false },
    statusHistory: [
      history('PENDING', 960, 'Reservation submitted by customer'),
      history('CONFIRMED', 955, 'Accepted by pharmacy'),
      history('READY_FOR_PICKUP', 940, 'Marked ready for pickup'),
      history('COLLECTED', 920, 'Collected by customer'),
    ],
  },
  {
    id: 'rsv_24060',
    code: 'MR-24060',
    status: 'REJECTED',
    requestedAt: requestedAt(1200),
    expiresAt: expiredMinutesAgo(1185),
    customer: {
      name: 'Harish Gowda',
      phone: '+91 88888 77777',
      email: 'harish.g@example.com',
    },
    medicines: [{ name: 'Tramadol', strength: '50 mg', form: 'Tablet', quantity: 10 }],
    prescription: {
      required: true,
      reference: 'RX-22001',
      prescriber: 'Dr. N. Rao',
      uploadedAt: requestedAt(1201),
    },
    rejectionReason: 'Controlled medicine — prescription could not be verified for this pharmacy.',
    statusHistory: [
      history('PENDING', 1200, 'Reservation submitted by customer'),
      history('REJECTED', 1190, 'Rejected by pharmacy'),
    ],
  },
  {
    id: 'rsv_24061',
    code: 'MR-24061',
    status: 'REJECTED',
    requestedAt: requestedAt(1300),
    expiresAt: expiredMinutesAgo(1285),
    customer: {
      name: 'Nisha Kapoor',
      phone: '+91 87777 66666',
      email: 'nisha.k@example.com',
    },
    medicines: [{ name: 'Oseltamivir', strength: '75 mg', form: 'Capsule', quantity: 10 }],
    prescription: { required: true, reference: 'RX-22044', prescriber: 'Dr. L. Shah', uploadedAt: requestedAt(1301) },
    rejectionReason: 'Item temporarily unavailable from wholesaler.',
    statusHistory: [
      history('PENDING', 1300, 'Reservation submitted by customer'),
      history('REJECTED', 1295, 'Rejected by pharmacy'),
    ],
  },
  {
    id: 'rsv_24050',
    code: 'MR-24050',
    status: 'EXPIRED',
    requestedAt: requestedAt(1500),
    expiresAt: expiredMinutesAgo(1485),
    customer: {
      name: 'Gaurav Malhotra',
      phone: '+91 86666 55555',
      email: 'gaurav.m@example.com',
    },
    medicines: [{ name: 'Doxycycline', strength: '100 mg', form: 'Capsule', quantity: 10 }],
    prescription: { required: false },
    statusHistory: [
      history('PENDING', 1500, 'Reservation submitted by customer'),
      history('EXPIRED', 1485, 'No pharmacy response within SLA'),
    ],
  },
  {
    id: 'rsv_24051',
    code: 'MR-24051',
    status: 'EXPIRED',
    requestedAt: requestedAt(1600),
    expiresAt: expiredMinutesAgo(1585),
    customer: {
      name: 'Divya Krishnan',
      phone: '+91 85555 44444',
      email: 'divya.k@example.com',
    },
    medicines: [{ name: 'Budesonide', strength: '200 mcg', form: 'Inhaler', quantity: 1 }],
    prescription: { required: true, reference: 'RX-11002', prescriber: 'Dr. K. Iyer', uploadedAt: requestedAt(1601) },
    statusHistory: [
      history('PENDING', 1600, 'Reservation submitted by customer'),
      history('EXPIRED', 1585, 'No pharmacy response within SLA'),
    ],
  },
  {
    id: 'rsv_24040',
    code: 'MR-24040',
    status: 'CANCELLED',
    requestedAt: requestedAt(2000),
    expiresAt: expiredMinutesAgo(1985),
    customer: {
      name: 'Tarun Bhat',
      phone: '+91 84444 33333',
      email: 'tarun.b@example.com',
    },
    medicines: [{ name: 'Amlodipine', strength: '5 mg', form: 'Tablet', quantity: 10 }],
    prescription: { required: false },
    statusHistory: [
      history('PENDING', 2000, 'Reservation submitted by customer'),
      history('CANCELLED', 1995, 'Cancelled by customer'),
    ],
  },
]

export function loadMockReservations({ simulateError = false } = {}) {
  return new Promise((resolve, reject) => {
    window.setTimeout(() => {
      if (simulateError) {
        reject(new Error('Could not load reservations (mock).'))
        return
      }
      resolve(structuredClone(mockReservations))
    }, 450)
  })
}

export function countReservationsByStatus(reservations) {
  return reservations.reduce((counts, reservation) => {
    const key = reservation.status
    counts[key] = (counts[key] ?? 0) + 1
    return counts
  }, {})
}
