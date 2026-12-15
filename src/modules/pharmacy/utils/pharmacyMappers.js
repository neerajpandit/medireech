const DAY_KEYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']

function defaultOperatingHours() {
  return DAY_KEYS.reduce((hours, day) => {
    hours[day] = { open: day !== 'sunday', opensAt: '09:00', closesAt: '21:00' }
    return hours
  }, {})
}

export function mapOpeningHoursToForm(openingHours = []) {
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

export function mapFormHoursToApi(operatingHours = {}) {
  return DAY_KEYS.map((key, dayOfWeek) => {
    const day = operatingHours[key] || {}
    return {
      dayOfWeek,
      isClosed: !day.open,
      opensAt: day.open ? day.opensAt : undefined,
      closesAt: day.open ? day.closesAt : undefined,
    }
  })
}

export function mapFormAddressToApi(address = {}) {
  return {
    addressLine: [address.shopNumber, address.street].filter(Boolean).join(', '),
    landmark: address.area,
    city: address.city,
    district: address.district || address.city,
    state: address.state,
    pincode: address.pinCode,
    country: 'India',
  }
}

export function mapPharmacyProfileToSettings(pharmacy, owner) {
  if (!pharmacy) return null

  const documents = pharmacy.documents || []
  const licenceDoc = documents.find((doc) => doc.documentType === 'DRUG_LICENSE')
  const extraDocs = documents.filter((doc) => doc.documentType !== 'DRUG_LICENSE')

  return {
    pharmacyId: String(pharmacy.id),
    ownerAccountId: owner?.id ? String(owner.id) : null,
    profile: {
      pharmacyName: pharmacy.pharmacyName || '',
      pharmacyType: 'Retail pharmacy',
      ownerName: owner?.fullName || pharmacy.owner?.fullName || '',
      mobile: pharmacy.phone || '',
      email: pharmacy.email || '',
      registrationNumber: pharmacy.registrationNumber || '',
      contactPerson: owner?.fullName || pharmacy.owner?.fullName || '',
      logoFileName: null,
      logoPreviewUrl: null,
    },
    verification: {
      status: pharmacy.verificationStatus === 'APPROVED' ? 'ACTIVE' : pharmacy.verificationStatus || 'PENDING',
      adminFeedback: pharmacy.actionRequiredReason || pharmacy.rejectionReason || null,
      updatedAt: pharmacy.updatedAt,
    },
    address: {
      shopNumber: pharmacy.address?.addressLine || '',
      street: pharmacy.address?.landmark || '',
      area: pharmacy.address?.district || '',
      city: pharmacy.address?.city || '',
      district: pharmacy.address?.district || '',
      state: pharmacy.address?.state || '',
      pinCode: pharmacy.address?.pincode || '',
      latitude: pharmacy.location?.latitude != null ? String(pharmacy.location.latitude) : '',
      longitude: pharmacy.location?.longitude != null ? String(pharmacy.location.longitude) : '',
    },
    operatingHours: mapOpeningHoursToForm(pharmacy.openingHours),
    licence: {
      licenceNumber: pharmacy.drugLicenseNumber || '',
      licenceType: 'Retail drug licence',
      issuingAuthority: '',
      issueDate: '',
      expiryDate: '',
      licenceDocument: {
        fileName: licenceDoc?.fileType || null,
        status: licenceDoc ? 'VERIFIED' : 'NOT_UPLOADED',
        adminFeedback: null,
      },
      additionalDocuments: extraDocs.map((doc, index) => ({
        id: `${doc.documentType || 'DOC'}_${index}`,
        label: doc.documentType || 'Document',
        fileName: doc.fileType || null,
        status: doc.fileType ? 'VERIFIED' : 'NOT_UPLOADED',
        adminFeedback: null,
      })),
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
      lastPasswordChangedAt: null,
    },
    operationalStatus: pharmacy.operationalStatus,
    pharmacyCode: pharmacy.pharmacyCode,
  }
}

export function flattenInventoryList(inventories = []) {
  const medicines = []
  const batches = []

  for (const row of inventories) {
    const medicineId = String(row.id)
    const catalogue = row.medicine || {}
    medicines.push({
      id: medicineId,
      catalogueId: catalogue.id ? String(catalogue.id) : null,
      name: catalogue.name,
      brand: catalogue.brandName,
      composition: catalogue.composition || catalogue.genericName || '',
      strength: catalogue.strength,
      dosageForm: catalogue.dosageForm,
      prescriptionCategory: catalogue.prescriptionType,
<<<<<<< HEAD
      lowStockThreshold: 20,
      pharmacySku: null,
      notes: null,
      preferredSupplierId: null,
=======
      lowStockThreshold: row.lowStockThreshold ?? null,
      effectiveLowStockThreshold: row.effectiveLowStockThreshold ?? null,
      pharmacySku: row.pharmacySku ?? null,
      notes: row.notes ?? null,
      preferredSupplierId: row.preferredSupplierId ?? null,
>>>>>>> origin/feature/frontend-integration
      isActive: row.isActive !== false,
    })

    for (const batch of row.batches || []) {
      batches.push({
        id: String(batch.id),
        medicineId,
        batchNumber: batch.batchNumber,
        manufacturingDate: batch.manufacturingDate,
        expiryDate: batch.expiryDate,
        physicalQuantity: batch.physicalQuantity ?? 0,
        reservedQuantity: batch.reservedQuantity ?? 0,
        receivedDate: batch.createdAt,
        purchasePrice: batch.purchasePrice ?? 0,
        mrp: batch.mrp ?? 0,
        sellingPrice: batch.unitPrice ?? 0,
        status: batch.isActive === false ? 'INACTIVE' : 'ACTIVE',
        manufacturer: null,
<<<<<<< HEAD
=======
        hsn: batch.hsn ?? null,
        gstRate: batch.gstRate ?? null,
        billedQuantity: batch.billedQuantity ?? null,
        freeQuantity: batch.freeQuantity ?? null,
>>>>>>> origin/feature/frontend-integration
      })
    }
  }

  return { medicines, batches }
}

export function mapStockMovementFromApi(row) {
  if (!row) return null
  const before = row.previousPhysicalQuantity ?? 0
  const after = row.newPhysicalQuantity ?? 0
  const typeMap = {
    STOCK_ADDED: 'STOCK_FOUND',
    STOCK_REMOVED: 'STOCK_LOSS',
    STOCK_ADJUSTED: 'STOCK_CORRECTION',
<<<<<<< HEAD
=======
    STOCK_RESERVED: 'RESERVATION_HOLD',
    STOCK_RELEASED: 'RESERVATION_RELEASE',
    STOCK_COLLECTED: 'SALE_COLLECTED',
    STOCK_SOLD: 'SALE_COLLECTED',
>>>>>>> origin/feature/frontend-integration
  }

  return {
    id: String(row.id),
    medicineId: row.inventory ? String(row.inventory) : null,
    batchId: row.batchId ? String(row.batchId) : null,
    movementType: typeMap[row.movementType] || row.movementType,
    direction: after >= before ? 'IN' : 'OUT',
    quantity: row.quantity,
    quantityBefore: before,
    quantityAfter: after,
    movementDate: row.createdAt,
    reason: row.reason,
    notes: null,
    performedBy: 'Pharmacy',
    createdAt: row.createdAt,
  }
}

export function mapNotificationFromApi(row) {
  if (!row) return null
  const reservationId = row.data?.reservationId || row.relatedResourceId
  return {
    id: String(row.id),
    title: row.title,
    body: row.message,
    category: row.type,
    unread: row.isRead === false,
    createdAt: row.createdAt,
    href: reservationId ? `/pharmacy/reservations?reservation=${reservationId}` : undefined,
  }
}

export function mapStaffFromApi(row) {
  if (!row) return null
  return {
    id: String(row.id),
    pharmacyId: row.pharmacyId ? String(row.pharmacyId) : null,
    name: row.name,
    email: row.email,
    mobile: row.mobile,
    username: row.username,
    role: row.role || row.designation || 'STAFF',
    status: row.status === 'ACTIVE' ? 'ACTIVE' : row.status === 'INVITED' ? 'INVITED' : 'INACTIVE',
    joinedAt: row.joinedAt,
    isOwner: Boolean(row.isOwner),
  }
}

<<<<<<< HEAD
export function toInventoryBatchPayload(batch) {
  return {
    batchNumber: batch.batchNumber,
    manufacturingDate: batch.manufacturingDate || undefined,
    expiryDate: batch.expiryDate,
    physicalQuantity: Number(batch.receivedQuantity ?? batch.physicalQuantity),
    unitPrice: Number(batch.sellingPrice ?? batch.unitPrice),
    mrp: Number(batch.mrp),
    purchasePrice: batch.purchasePrice === '' || batch.purchasePrice == null ? undefined : Number(batch.purchasePrice),
=======
export function toInventorySettingsPayload({ lowStockThreshold, pharmacySku, notes, preferredSupplierId } = {}) {
  const payload = {}

  if (lowStockThreshold != null && lowStockThreshold !== '') {
    payload.lowStockThreshold = Number(lowStockThreshold)
  }
  if (pharmacySku !== undefined) {
    payload.pharmacySku = pharmacySku?.trim() || null
  }
  if (notes !== undefined) {
    payload.notes = notes?.trim() || null
  }
  if (preferredSupplierId !== undefined) {
    payload.preferredSupplierId = preferredSupplierId?.trim() || null
  }

  return payload
}

export function toPharmacyLocalMedicineApi(values) {
  const medicineName = values.medicineName ?? values.name ?? ''
  const packSize = `${values.packQuantity ?? ''} ${values.packUnit ?? ''}`.trim()
  return {
    name: String(medicineName).trim(),
    genericName: values.genericName?.trim() || undefined,
    brandName: values.brandName?.trim() || undefined,
    manufacturer: values.manufacturer?.trim() || undefined,
    composition: values.composition?.trim() || undefined,
    strength: values.strength?.trim() || undefined,
    dosageForm: values.dosageForm,
    packSize,
    prescriptionType: values.prescriptionType,
  }
}

export function toInventoryBatchPayload(batch) {
  const billed = Number(batch.billedQuantity ?? 0)
  const free = Number(batch.freeQuantity ?? 0)
  const legacyQty = batch.receivedQuantity ?? batch.physicalQuantity
  const physicalQuantity =
    legacyQty != null && legacyQty !== ''
      ? Number(legacyQty)
      : Math.max(0, billed + free)

  const purchaseRate = batch.purchaseRate ?? batch.purchasePrice
  const batchNumber = batch.batchNumber != null ? String(batch.batchNumber).trim() : ''

  return {
    batchNumber,
    manufacturingDate: batch.manufacturingDate || undefined,
    expiryDate: batch.expiryDate,
    physicalQuantity,
    unitPrice: Number(batch.sellingPrice ?? batch.unitPrice),
    mrp: Number(batch.mrp),
    purchasePrice: purchaseRate === '' || purchaseRate == null ? undefined : Number(purchaseRate),
    hsn: batch.hsn?.trim() || undefined,
    gstRate: batch.gstPercent === '' || batch.gstPercent == null ? undefined : Number(batch.gstPercent),
    billedQuantity: billed > 0 ? billed : undefined,
    freeQuantity: free > 0 ? free : undefined,
>>>>>>> origin/feature/frontend-integration
  }
}

export function toStockAdjustmentPayload(payload, batch) {
  if (payload.movementType === 'STOCK_CORRECTION') {
    const current = Number(batch?.physicalQuantity ?? 0)
    const delta = Number(payload.quantity)
    const next = payload.direction === 'OUT' ? Math.max(0, current - delta) : current + delta
    return {
      adjustmentType: 'CORRECTION',
      quantity: next,
      reason: payload.reason,
    }
  }

  if (payload.movementType === 'STOCK_FOUND') {
    return { adjustmentType: 'ADD', quantity: Number(payload.quantity), reason: payload.reason }
  }

  return { adjustmentType: 'REMOVE', quantity: Number(payload.quantity), reason: payload.reason }
}
