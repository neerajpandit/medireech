const DOCUMENT_LABELS = {
  DRUG_LICENSE: 'Drug licence',
  OWNER_IDENTITY: 'Owner government ID',
  ADDITIONAL: 'Additional document',
}

export function mapVerificationStatus(status) {
  if (status === 'APPROVED') return 'ACTIVE'
  return status || 'PENDING'
}

export function mapApplicationFromApi(application) {
  if (!application) return null

  const documents = (application.documents || []).map((document, index) => ({
    id: `${document.documentType || 'DOC'}_${index}`,
    name: DOCUMENT_LABELS[document.documentType] || document.documentType || 'Document',
    type: document.documentType,
    documentNumber: application.drugLicenseNumber,
    submittedAt: document.uploadedAt || application.createdAt,
    expiryDate: null,
    mandatory: document.documentType === 'DRUG_LICENSE' || document.documentType === 'OWNER_IDENTITY',
    status: document.fileType ? 'VERIFIED' : 'NOT_UPLOADED',
    reviewNote: null,
    previewType: document.fileType?.includes('pdf') ? 'pdf' : 'image',
    previewLabel: document.fileType || 'file',
  }))

  return {
    id: String(application.id),
    registrationId: application.pharmacyCode || application.registrationNumber,
    status: mapVerificationStatus(application.verificationStatus),
    verificationStatus: application.verificationStatus,
    operationalStatus: application.operationalStatus,
    submittedAt: application.createdAt,
    pharmacy: {
      name: application.pharmacyName,
      type: 'Retail pharmacy',
      registrationNumber: application.registrationNumber,
      contactNumber: application.phone,
      email: application.email,
    },
    owner: {
      id: application.owner?.id,
      fullName: application.owner?.fullName,
      mobile: application.owner?.mobileNumber,
      email: application.owner?.email,
      accountStatus: application.owner?.accountStatus,
    },
    address: {
      shopNumber: application.address?.addressLine,
      street: application.address?.landmark,
      area: application.address?.district,
      city: application.address?.city,
      state: application.address?.state,
      pinCode: application.address?.pincode,
      latitude: application.location?.latitude,
      longitude: application.location?.longitude,
    },
    documents,
    history: (application.applicationTimeline || []).map((entry, index) => ({
      id: `h_${index}`,
      at: entry.changedAt,
      type: String(entry.eventType || 'update').toLowerCase(),
      summary: entry.reason || entry.eventType,
    })),
    rejection: application.rejectionReason
      ? {
          category: 'OTHER',
          detail: application.rejectionReason,
          at: application.updatedAt,
          by: 'Admin',
        }
      : null,
    approval: application.verifiedAt
      ? {
          at: application.verifiedAt,
          by: 'Super admin',
        }
      : null,
    actionRequiredReason: application.actionRequiredReason,
    requestedDocuments: application.requestedDocuments,
    raw: application,
  }
}

export function mapCustomerFromApi(customer, reservations = []) {
  if (!customer) return null

  return {
    id: String(customer.id),
    customerId: String(customer.id),
    fullName: customer.fullName,
    email: customer.email,
    mobile: customer.mobileNumber,
    city: null,
    state: null,
    registeredAt: customer.createdAt,
    lastActivityAt: customer.lastLoginAt || customer.updatedAt,
    accountStatus: customer.accountStatus,
    statusReason: null,
    reservations: reservations.map((row) => ({
      id: String(row.id || row._id),
      code: row.reservationCode,
      pharmacyName: row.pharmacy?.pharmacyName || row.pharmacyName || '—',
      requestedAt: row.createdAt,
      medicinesCount: row.items?.length ?? row.itemCount ?? 0,
      status: row.status,
      collectedAt: row.collectedAt ?? null,
    })),
    activityHistory: [],
  }
}

const DAY_KEYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']

function defaultOperatingHours() {
  return DAY_KEYS.reduce((hours, day) => {
    hours[day] = { open: day !== 'sunday', opensAt: '09:00', closesAt: '21:00' }
    return hours
  }, {})
}

function mapOperatingHours(openingHours = []) {
  const hours = defaultOperatingHours()
  for (const row of openingHours) {
    const key = DAY_KEYS[row.dayOfWeek]
    if (!key) continue
    hours[key] = {
      open: !row.isClosed,
      opensAt: row.opensAt || '09:00',
      closesAt: row.closesAt || '21:00',
    }
  }
  return hours
}

function mapFrontendVerificationStatus(pharmacy) {
  if (pharmacy.operationalStatus === 'SUSPENDED') return 'SUSPENDED'
  if (pharmacy.verificationStatus === 'APPROVED') return 'ACTIVE'
  return pharmacy.verificationStatus || 'PENDING'
}

export function mapPlatformPharmacyFromApi(pharmacy) {
  if (!pharmacy) return null

  const address = {
    shopNumber: pharmacy.address?.addressLine,
    street: pharmacy.address?.landmark,
    area: pharmacy.address?.district,
    city: pharmacy.address?.city,
    state: pharmacy.address?.state,
    pinCode: pharmacy.address?.pincode,
    latitude: pharmacy.location?.latitude,
    longitude: pharmacy.location?.longitude,
  }

  const verificationStatus = mapFrontendVerificationStatus(pharmacy)
  const suspended = pharmacy.operationalStatus === 'SUSPENDED'

  return {
    id: String(pharmacy.id),
    applicationId: String(pharmacy.id),
    registrationId: pharmacy.pharmacyCode || pharmacy.registrationNumber,
    verificationStatus,
    accountStatus: pharmacy.owner?.accountStatus === 'BLOCKED' ? 'INACTIVE' : 'ACTIVE',
    suspensionStatus: suspended ? 'SUSPENDED' : 'NOT_SUSPENDED',
    ownerSetupStatus: pharmacy.owner ? 'COMPLETED' : 'PENDING',
    approvedAt: pharmacy.verifiedAt || (pharmacy.verificationStatus === 'APPROVED' ? pharmacy.updatedAt : null),
    approvedBy: 'Super Admin',
    pharmacy: {
      name: pharmacy.pharmacyName,
      type: 'Retail pharmacy',
      registrationNumber: pharmacy.registrationNumber,
      licenceNumber: pharmacy.drugLicenseNumber,
      contactNumber: pharmacy.phone,
      email: pharmacy.email,
    },
    pharmacyName: pharmacy.pharmacyName,
    pharmacyCode: pharmacy.pharmacyCode,
    status: pharmacy.operationalStatus,
    operationalStatus: pharmacy.operationalStatus,
    address,
    city: address.city,
    state: address.state,
    owner: {
      id: pharmacy.owner?.id,
      fullName: pharmacy.owner?.fullName,
      email: pharmacy.owner?.email,
      mobile: pharmacy.owner?.mobileNumber,
      username: pharmacy.owner?.username,
      accountStatus: pharmacy.owner?.accountStatus,
      assignedPharmacy: pharmacy.pharmacyName,
    },
    operatingHours: mapOperatingHours(pharmacy.openingHours),
    documents: (pharmacy.documents || pharmacy.verificationDocuments || []).map((document, index) => ({
      id: `${document.documentType || 'DOC'}_${index}`,
      name: DOCUMENT_LABELS[document.documentType] || document.documentType || 'Document',
      type: document.documentType,
      status: document.fileType ? 'VERIFIED' : 'NOT_UPLOADED',
      previewType: document.fileType?.includes('pdf') ? 'pdf' : 'image',
      previewLabel: document.fileType || 'file',
    })),
    activityHistory: (pharmacy.applicationTimeline || []).map((entry, index) => ({
      id: `h_${index}`,
      at: entry.changedAt,
      action: entry.eventType,
      summary: entry.reason || entry.eventType,
    })),
    suspension: suspended
      ? { reason: pharmacy.actionRequiredReason || 'Suspended', at: pharmacy.updatedAt, by: 'Admin' }
      : null,
    deactivation: null,
    operationalSummary: null,
    createdAt: pharmacy.createdAt,
    updatedAt: pharmacy.updatedAt,
    raw: pharmacy,
  }
}

function parseCompositions(composition) {
  if (!composition) return []
  return String(composition)
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const match = part.match(/^(.*?)(?:\s+(\d+(?:\.\d+)?)([a-zA-Z%]+))?$/)
      return {
        ingredientName: match?.[1] || part,
        strength: match?.[2] ? Number(match[2]) : '',
        unit: match?.[3] || 'mg',
      }
    })
}

function parsePackSize(packSize) {
  if (!packSize) return { quantity: 1, unit: 'UNITS' }
  if (typeof packSize === 'object') return packSize
  const match = String(packSize).match(/^(\d+)\s*(.*)$/)
  return { quantity: match ? Number(match[1]) : 1, unit: match?.[2] || String(packSize) }
}

export function mapMedicineFromApi(medicine) {
  if (!medicine) return null

  const catalogueStatus = medicine.isActive === false ? 'INACTIVE' : 'ACTIVE'

  return {
    id: String(medicine.id),
    medicineName: medicine.name,
    name: medicine.name,
    genericName: medicine.genericName,
    brandName: medicine.brandName,
    manufacturer: medicine.manufacturer,
    composition: medicine.composition,
    compositions: medicine.compositions?.length
      ? medicine.compositions
      : parseCompositions(medicine.composition),
    routeOfAdministration: medicine.routeOfAdministration ?? undefined,
    strength: medicine.strength,
    dosageForm: medicine.dosageForm,
    packSize: parsePackSize(medicine.packSize),
    unit: medicine.unit,
    category: medicine.medicineCategory,
    therapeuticCategoryId: medicine.medicineCategory,
    prescriptionType: medicine.prescriptionType,
    description: medicine.description,
    isActive: medicine.isActive !== false,
    catalogueStatus,
    searchVisibility: medicine.isActive !== false,
    status: catalogueStatus,
    internalNotes: '',
    activityHistory: [],
    createdAt: medicine.createdAt,
    updatedAt: medicine.updatedAt,
  }
}

export function medicinePayloadToApi(payload) {
  const composition = Array.isArray(payload.compositions)
    ? payload.compositions
        .map((row) => [row.ingredientName, row.strength, row.unit].filter(Boolean).join(' '))
        .join(', ')
    : payload.composition
  const packSize =
    payload.packSize && typeof payload.packSize === 'object'
      ? `${payload.packSize.quantity} ${payload.packSize.unit}`.trim()
      : payload.packSize

  return {
    name: payload.medicineName || payload.name,
    genericName: payload.genericName || undefined,
    brandName: payload.brandName || undefined,
    manufacturer: payload.manufacturer || undefined,
    composition: composition || undefined,
    compositions: Array.isArray(payload.compositions)
      ? payload.compositions.map(({ ingredientName, strength, unit }) => ({
          ingredientName,
          strength: Number(strength),
          unit,
        }))
      : undefined,
    routeOfAdministration: payload.routeOfAdministration || undefined,
    strength:
      payload.strength ||
      (payload.compositions?.[0]
        ? `${payload.compositions[0].strength}${payload.compositions[0].unit || ''}`
        : undefined),
    dosageForm: payload.dosageForm,
    packSize: packSize || undefined,
    medicineCategory: payload.therapeuticCategoryId || payload.category || undefined,
    prescriptionType: payload.prescriptionType,
    description: payload.description || undefined,
  }
}

export function mapSuggestionFromApi(suggestion) {
  if (!suggestion) return null

  const status =
    suggestion.status === 'PENDING' || suggestion.status === 'PENDING_REVIEW'
      ? 'PENDING_REVIEW'
      : suggestion.status

  return {
    id: String(suggestion.id),
    pharmacyId: suggestion.pharmacyId ? String(suggestion.pharmacyId) : null,
    pharmacyName: suggestion.pharmacyName || 'Pharmacy',
    submittedBy: suggestion.submittedBy || 'Pharmacy',
    medicineName: suggestion.name || suggestion.medicineName,
    brandName: suggestion.brandName,
    genericName: suggestion.genericName,
    manufacturer: suggestion.manufacturer,
    compositions: parseCompositions(suggestion.composition),
    dosageForm: suggestion.dosageForm,
    packSize: parsePackSize(suggestion.packSize),
    prescriptionType: suggestion.prescriptionType || 'OTC',
    additionalNotes: suggestion.notes || suggestion.additionalNotes || '',
    status,
    adminMessage: suggestion.reviewNote || '',
    linkedMedicineId: suggestion.linkedMedicineId || null,
    submittedAt: suggestion.createdAt || suggestion.submittedAt,
    updatedAt: suggestion.updatedAt,
    reviewHistory: [],
  }
}

export function mapReservationFromApi(reservation) {
  if (!reservation) return null

  const pharmacyId = reservation.pharmacy?.id || reservation.pharmacy
  const customerId = reservation.customer?.id || reservation.customer

  return {
    id: String(reservation.id),
    code: reservation.reservationCode,
    status: reservation.status,
    requestedAt: reservation.createdAt,
    createdAt: reservation.createdAt,
    expiresAt: reservation.expiresAt,
    customer: {
      id: customerId ? String(customerId) : null,
      name: reservation.customer?.fullName || reservation.customer?.name || 'Customer',
      phone: reservation.customer?.mobileNumber || reservation.customer?.phone,
      email: reservation.customer?.email,
    },
    medicines: (reservation.items || []).map((item) => ({
      name: item.medicineName,
      strength: item.strength,
      form: item.dosageForm,
      quantity: item.quantity,
    })),
    prescription: { required: false },
    statusHistory: [],
    pharmacyId: pharmacyId ? String(pharmacyId) : null,
    pharmacyName: reservation.pharmacy?.pharmacyName || reservation.pharmacyName || 'Pharmacy',
    customerId: customerId ? String(customerId) : null,
    city: reservation.pharmacy?.address?.city || reservation.city || '—',
    state: reservation.pharmacy?.address?.state || reservation.state || '—',
    medicineCount: reservation.items?.length ?? reservation.itemCount ?? 0,
    pharmacyRespondedAt: reservation.confirmedAt || reservation.rejectedAt || null,
  }
}

export function mapSupportTicketFromApi(ticket, messages = []) {
  if (!ticket) return null

  const publicMessages = messages.filter((row) => !row.isInternalNote)
  const notes = messages.filter((row) => row.isInternalNote)
  const status = ticket.status === 'WAITING_FOR_USER' ? 'WAITING_FOR_CUSTOMER' : ticket.status

  return {
    id: String(ticket.id),
    ticketNumber: ticket.ticketNumber,
    subject: ticket.subject,
    requester: {
      id: ticket.createdBy ? String(ticket.createdBy) : null,
      name: ticket.creatorRole === 'CUSTOMER' ? 'Customer' : 'Pharmacy owner',
      type: ticket.creatorRole === 'CUSTOMER' ? 'CUSTOMER' : 'PHARMACY',
    },
    category: ticket.category,
    priority: ticket.priority,
    status,
    assignedAdminId: ticket.assignedTo ? String(ticket.assignedTo) : null,
    relatedReservationId: ticket.relatedReservation ? String(ticket.relatedReservation) : null,
    relatedPharmacyId: null,
    relatedCustomerId: null,
    messages: publicMessages.map((row) => ({
      id: String(row.id),
      type: row.senderRole === 'CUSTOMER' || row.senderRole === 'PHARMACY_OWNER' ? 'REQUESTER' : 'ADMIN_PUBLIC',
      body: row.message,
      at: row.createdAt,
      author: row.senderRole,
    })),
    internalNotes: notes.map((row) => ({
      id: String(row.id),
      text: row.message,
      author: { name: row.senderRole, role: row.senderRole },
      at: row.createdAt,
    })),
    assignmentHistory: [],
    escalationHistory: [],
    statusHistory: [],
    activityLog: [],
    resolution: ticket.resolvedAt ? { resolvedAt: ticket.resolvedAt, summary: '' } : null,
    createdAt: ticket.createdAt,
    updatedAt: ticket.updatedAt,
    description: ticket.description,
  }
}

export function mapTicketStatusToApi(status) {
  if (status === 'WAITING_FOR_CUSTOMER' || status === 'WAITING_FOR_PHARMACY' || status === 'ESCALATED') {
    return 'WAITING_FOR_USER'
  }
  return status
}

export function mapServiceAreaFromApi(area) {
  if (!area) return null
  return {
    ...area,
    id: String(area.id),
    pinCodes: area.pinCodes || [],
    activityHistory: area.activityHistory || [],
  }
}

export function mapPharmacyOwnerFromApi(owner) {
  if (!owner) return null
  return {
    id: String(owner.id),
    pharmacyId: owner.pharmacy?.id ? String(owner.pharmacy.id) : null,
    fullName: owner.fullName,
    email: owner.email,
    mobile: owner.mobileNumber,
    username: owner.username,
    role: 'PHARMACY_OWNER',
    accountStatus: owner.accountStatus === 'BLOCKED' ? 'INACTIVE' : owner.accountStatus,
    setupCompleted: owner.accountStatus === 'ACTIVE',
    invitationStatus: 'ACCEPTED',
    deactivation: null,
    mustChangePassword: false,
    accountSetupMethod: null,
    activatedAt: owner.accountStatus === 'ACTIVE' ? owner.createdAt : null,
    lastLoginAt: owner.lastLoginAt ?? null,
    createdAt: owner.createdAt,
    pharmacy: owner.pharmacy,
  }
}

export const DEFAULT_PLATFORM_SETTINGS = {
  general: {
    platformName: 'MediReach',
    supportEmail: 'support@medireech.example',
    supportPhone: '+91 1800-000-000',
    defaultCountry: 'India',
    defaultCurrency: 'INR',
    defaultLanguage: 'English',
    timezone: 'Asia/Kolkata',
  },
  reservation: {
    pharmacyResponseSlaMinutes: 15,
    expiryProcessingNote: 'Pending reservations expire via backend job.',
    customerCancellationEnabled: true,
    pickupWorkflowEnabled: true,
  },
  customer: {
    registrationEnabled: true,
    otpLoginEnabled: true,
    guestSearchEnabled: true,
    supportContactVisible: true,
  },
  pharmacy: {
    registrationEnabled: true,
    applicationReviewRequired: true,
    ownerInvitationRequired: true,
    medicineSuggestionsEnabled: true,
    reservationNotificationsEnabled: true,
  },
  notifications: {
    emailEnabled: true,
    smsEnabled: false,
    whatsappEnabled: false,
    inAppEnabled: true,
  },
  security: {
    mfaRequiredSuperAdmin: false,
    sessionTimeoutMinutes: 60,
    loginAlertsEnabled: true,
    auditRetentionDays: 365,
  },
  maintenance: {
    maintenanceMode: false,
    maintenanceMessage: 'MediReach is undergoing scheduled maintenance.',
    featureFlags: {
      customerApp: true,
      pharmacyPortal: true,
      reservations: true,
    },
  },
}

export function mapPlatformSettingsFromApi(settings) {
  const sections = settings?.sections || {}
  return {
    ...DEFAULT_PLATFORM_SETTINGS,
    ...sections,
    reservation: {
      ...DEFAULT_PLATFORM_SETTINGS.reservation,
      ...sections.reservation,
      pharmacyResponseSlaMinutes: settings?.reservationSlaMinutes ?? sections.reservation?.pharmacyResponseSlaMinutes ?? 15,
    },
    customer: {
      ...DEFAULT_PLATFORM_SETTINGS.customer,
      ...sections.customer,
      guestSearchEnabled: settings?.customerSearchEnabled ?? sections.customer?.guestSearchEnabled ?? true,
      supportContactVisible: settings?.supportEnabled ?? sections.customer?.supportContactVisible ?? true,
    },
    pharmacy: {
      ...DEFAULT_PLATFORM_SETTINGS.pharmacy,
      ...sections.pharmacy,
      registrationEnabled: settings?.pharmacyOnboardingEnabled ?? sections.pharmacy?.registrationEnabled ?? true,
    },
    maintenance: {
      ...DEFAULT_PLATFORM_SETTINGS.maintenance,
      ...sections.maintenance,
      maintenanceMode: settings?.maintenanceMode ?? sections.maintenance?.maintenanceMode ?? false,
      maintenanceMessage: settings?.notes || sections.maintenance?.maintenanceMessage || DEFAULT_PLATFORM_SETTINGS.maintenance.maintenanceMessage,
    },
    updatedAt: settings?.updatedAt,
    updatedBy: settings?.updatedBy || 'Super Admin',
  }
}

export function platformSettingsToApi(settings) {
  return {
    reservationSlaMinutes: Number(settings.reservation?.pharmacyResponseSlaMinutes) || 15,
    customerSearchEnabled: Boolean(settings.customer?.guestSearchEnabled),
    pharmacyOnboardingEnabled: Boolean(settings.pharmacy?.registrationEnabled),
    supportEnabled: Boolean(settings.customer?.supportContactVisible),
    maintenanceMode: Boolean(settings.maintenance?.maintenanceMode),
    notes: settings.maintenance?.maintenanceMessage,
    sections: {
      general: settings.general,
      reservation: settings.reservation,
      customer: settings.customer,
      pharmacy: settings.pharmacy,
      notifications: settings.notifications,
      security: settings.security,
      maintenance: settings.maintenance,
    },
  }
}

export function mapAuditLogFromApi(entry) {
  if (!entry) return null
  const actor = entry.actor || {}
  return {
    id: String(entry.id),
    action: entry.action,
    category: entry.resourceType || entry.category,
    targetEntity: entry.resourceType,
    targetId: entry.resourceId,
    actor,
    actorId: actor.id || actor._id || actor.userId,
    actorName: actor.fullName || actor.name || actor.username || 'Admin',
    actorRole: actor.role,
    timestamp: entry.createdAt,
    at: entry.createdAt,
    createdAt: entry.createdAt,
    result: entry.result || 'SUCCESS',
    metadata: entry.metadata || {},
    text: entry.action,
  }
}

export function analyticsRangeFromPreset(preset, now = new Date()) {
  const end = new Date(now)
  const start = new Date(now)

  if (preset === 'today') {
    start.setUTCHours(0, 0, 0, 0)
  } else if (preset === 'last30') {
    start.setUTCDate(start.getUTCDate() - 29)
    start.setUTCHours(0, 0, 0, 0)
  } else if (preset === 'last90') {
    start.setUTCDate(start.getUTCDate() - 89)
    start.setUTCHours(0, 0, 0, 0)
  } else {
    start.setUTCDate(start.getUTCDate() - 6)
    start.setUTCHours(0, 0, 0, 0)
  }

  return {
    startDate: start.toISOString(),
    endDate: end.toISOString(),
    interval: preset === 'last90' ? 'weekly' : 'daily',
  }
}
