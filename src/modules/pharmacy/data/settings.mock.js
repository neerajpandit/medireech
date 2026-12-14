import { PHARMACY_ID_GREENLEAF } from '../../../constants/pharmacySettings'
import { initialStaffMembers } from './staff.mock'

const defaultHours = {
  monday: { open: true, opensAt: '09:00', closesAt: '21:00' },
  tuesday: { open: true, opensAt: '09:00', closesAt: '21:00' },
  wednesday: { open: true, opensAt: '09:00', closesAt: '21:00' },
  thursday: { open: true, opensAt: '09:00', closesAt: '21:00' },
  friday: { open: true, opensAt: '09:00', closesAt: '21:00' },
  saturday: { open: true, opensAt: '09:00', closesAt: '18:00' },
  sunday: { open: false, opensAt: '', closesAt: '' },
}

export const initialPharmacySettings = {
  pharmacyId: PHARMACY_ID_GREENLEAF,
  ownerAccountId: 'usr_owner',
  profile: {
    pharmacyName: 'Greenleaf Pharmacy',
    pharmacyType: 'Retail pharmacy',
    ownerName: 'Ananya Shah',
    mobile: '+91 98765 43210',
    email: 'owner@greenleaf.example',
    registrationNumber: 'MH-PHM-2024-1182',
    contactPerson: 'Ananya Shah',
    logoFileName: null,
    logoPreviewUrl: null,
  },
  verification: {
    status: 'ACTIVE',
    adminFeedback: null,
    updatedAt: '2025-09-01T12:00:00.000Z',
  },
  address: {
    shopNumber: 'Shop 12, Ground Floor',
    street: 'FC Road',
    area: 'Shivajinagar',
    city: 'Pune',
    district: 'Pune',
    state: 'Maharashtra',
    pinCode: '411005',
    latitude: '18.5204',
    longitude: '73.8567',
  },
  operatingHours: structuredClone(defaultHours),
  licence: {
    licenceNumber: 'DL-MH-2021-445901',
    licenceType: 'Retail drug licence',
    issuingAuthority: 'Food and Drug Administration, Maharashtra',
    issueDate: '2021-04-15',
    expiryDate: '2026-04-14',
    licenceDocument: {
      fileName: 'greenleaf-dl-2021.pdf',
      status: 'VERIFIED',
      adminFeedback: null,
    },
    additionalDocuments: [
      {
        id: 'doc_gst',
        label: 'GST registration',
        fileName: 'greenleaf-gst.pdf',
        status: 'VERIFIED',
        adminFeedback: null,
      },
      {
        id: 'doc_signboard',
        label: 'Shop photograph',
        fileName: null,
        status: 'NOT_UPLOADED',
        adminFeedback: null,
      },
    ],
  },
  notificationPreferences: {
    newReservation: true,
    reservationExpiry: true,
    reservationAccepted: true,
    lowStock: true,
    expiringBatch: true,
    verificationUpdate: true,
  },
  accountSecurity: {
    lastLoginAt: '2026-03-31T06:15:00.000Z',
    accountStatus: 'ACTIVE',
  },
}

export function loadMockSettings() {
  return new Promise((resolve) => {
    window.setTimeout(() => {
      resolve({
        settings: structuredClone(initialPharmacySettings),
        staff: structuredClone(initialStaffMembers),
      })
    }, 350)
  })
}
