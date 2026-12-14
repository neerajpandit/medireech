/** Platform monitoring fields keyed by reservation id (same ids as pharmacy reservations.mock). */
export const platformReservationMetaById = {
  rsv_24101: { pharmacyId: 'pharm_greenleaf', pharmacyName: 'Greenleaf Pharmacy', customerId: 'MR-C-2401', city: 'Pune', state: 'Maharashtra' },
  rsv_24102: { pharmacyId: 'pharm_greenleaf', pharmacyName: 'Greenleaf Pharmacy', customerId: 'MR-C-2402', city: 'Pune', state: 'Maharashtra' },
  rsv_24103: { pharmacyId: 'pharm_coastal', pharmacyName: 'Coastal Care Pharmacy', customerId: 'MR-C-2403', city: 'Mumbai', state: 'Maharashtra' },
  rsv_24104: { pharmacyId: 'pharm_greenleaf', pharmacyName: 'Greenleaf Pharmacy', customerId: 'MR-C-2404', city: 'Pune', state: 'Maharashtra' },
  rsv_24105: { pharmacyId: 'pharm_peak', pharmacyName: 'PeakMed Pharmacy', customerId: 'MR-C-2405', city: 'Nashik', state: 'Maharashtra' },
  rsv_24106: { pharmacyId: 'pharm_lumen', pharmacyName: 'Lumen Pharma', customerId: 'MR-C-2406', city: 'Thane', state: 'Maharashtra' },
  rsv_24090: { pharmacyId: 'pharm_greenleaf', pharmacyName: 'Greenleaf Pharmacy', customerId: 'MR-C-2390', city: 'Pune', state: 'Maharashtra' },
  rsv_24091: { pharmacyId: 'pharm_coastal', pharmacyName: 'Coastal Care Pharmacy', customerId: 'MR-C-2391', city: 'Mumbai', state: 'Maharashtra' },
  rsv_24092: { pharmacyId: 'pharm_peak', pharmacyName: 'PeakMed Pharmacy', customerId: 'MR-C-2392', city: 'Nashik', state: 'Maharashtra' },
  rsv_24080: { pharmacyId: 'pharm_greenleaf', pharmacyName: 'Greenleaf Pharmacy', customerId: 'MR-C-2380', city: 'Pune', state: 'Maharashtra' },
  rsv_24081: { pharmacyId: 'pharm_lumen', pharmacyName: 'Lumen Pharma', customerId: 'MR-C-2381', city: 'Thane', state: 'Maharashtra' },
  rsv_24070: { pharmacyId: 'pharm_greenleaf', pharmacyName: 'Greenleaf Pharmacy', customerId: 'MR-C-2370', city: 'Pune', state: 'Maharashtra' },
  rsv_24071: { pharmacyId: 'pharm_coastal', pharmacyName: 'Coastal Care Pharmacy', customerId: 'MR-C-2371', city: 'Mumbai', state: 'Maharashtra' },
  rsv_24072: { pharmacyId: 'pharm_peak', pharmacyName: 'PeakMed Pharmacy', customerId: 'MR-C-2372', city: 'Nashik', state: 'Maharashtra' },
  rsv_24073: { pharmacyId: 'pharm_greenleaf', pharmacyName: 'Greenleaf Pharmacy', customerId: 'MR-C-2373', city: 'Pune', state: 'Maharashtra' },
  rsv_24060: { pharmacyId: 'pharm_lumen', pharmacyName: 'Lumen Pharma', customerId: 'MR-C-2360', city: 'Thane', state: 'Maharashtra' },
  rsv_24061: { pharmacyId: 'pharm_greenleaf', pharmacyName: 'Greenleaf Pharmacy', customerId: 'MR-C-2361', city: 'Pune', state: 'Maharashtra' },
  rsv_24050: { pharmacyId: 'pharm_coastal', pharmacyName: 'Coastal Care Pharmacy', customerId: 'MR-C-2350', city: 'Mumbai', state: 'Maharashtra' },
  rsv_24051: { pharmacyId: 'pharm_peak', pharmacyName: 'PeakMed Pharmacy', customerId: 'MR-C-2351', city: 'Nashik', state: 'Maharashtra' },
  rsv_24040: { pharmacyId: 'pharm_greenleaf', pharmacyName: 'Greenleaf Pharmacy', customerId: 'MR-C-2340', city: 'Pune', state: 'Maharashtra' },
}

export const platformPharmacySnapshots = {
  pharm_greenleaf: {
    verificationStatus: 'ACTIVE',
    accountStatus: 'ACTIVE',
    operatingStatus: 'OPEN',
    address: 'Shop 12, FC Road, Pune, Maharashtra 411004',
  },
  pharm_coastal: {
    verificationStatus: 'ACTIVE',
    accountStatus: 'ACTIVE',
    operatingStatus: 'OPEN',
    address: '14 Marine Drive Annex, Mumbai, Maharashtra 400002',
  },
  pharm_peak: {
    verificationStatus: 'ACTIVE',
    accountStatus: 'ACTIVE',
    operatingStatus: 'OPEN',
    address: '88 College Road, Nashik, Maharashtra 422005',
  },
  pharm_lumen: {
    verificationStatus: 'ACTIVE',
    accountStatus: 'ACTIVE',
    operatingStatus: 'OPEN',
    address: '5 Station Plaza, Thane, Maharashtra 400601',
  },
}
