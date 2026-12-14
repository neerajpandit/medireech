export function mapSupplierFromApi(row) {
  if (!row) return null
  return {
    id: String(row.id),
    name: row.name,
    contactPerson: row.contactPerson ?? '',
    phone: row.phone ?? '',
    alternatePhone: row.alternatePhone ?? '',
    category: row.category ?? '',
    email: row.email ?? '',
    gstin: row.gstin ?? '',
    drugLicenseNumber: row.drugLicenseNumber ?? '',
    drugLicenseExpiry: row.drugLicenseExpiry ?? '',
    addressLine: row.address?.addressLine ?? '',
    city: row.address?.city ?? '',
    state: row.address?.state ?? '',
    pincode: row.address?.pincode ?? '',
    paymentTerms: row.paymentTerms ?? '',
    creditDays: row.creditDays ?? '',
    openingBalance: row.openingBalance ?? 0,
    creditLimit: row.creditLimit ?? '',
    preferredPaymentMethods: row.preferredPaymentMethods ?? [],
    notes: row.notes ?? '',
    isActive: row.isActive !== false,
    isSelf: Boolean(row.isSelf),
    financials: row.financials ?? { outstandingBalance: 0 },
    purchaseHistoryAvailable: Boolean(row.purchaseHistoryAvailable),
    paymentHistoryAvailable: Boolean(row.paymentHistoryAvailable),
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  }
}

export function toSupplierPayload(values) {
  return {
    name: values.name.trim(),
    contactPerson: values.contactPerson?.trim() || null,
    phone: values.phone?.trim() || null,
    email: values.email?.trim() || null,
    gstin: values.gstin?.trim().toUpperCase() || null,
    drugLicenseNumber: values.drugLicenseNumber?.trim() || null,
    drugLicenseExpiry: values.drugLicenseExpiry || null,
    address: {
      addressLine: values.addressLine?.trim() || null,
      city: values.city?.trim() || null,
      state: values.state?.trim() || null,
      pincode: values.pincode?.trim() || null,
    },
    alternatePhone: values.alternatePhone?.trim() || null,
    category: values.category?.trim() || null,
    paymentTerms: values.paymentTerms?.trim() || null,
    creditDays: values.creditDays === '' || values.creditDays == null ? null : Number(values.creditDays),
    openingBalance:
      values.openingBalance === '' || values.openingBalance == null ? undefined : Number(values.openingBalance),
    creditLimit: values.creditLimit === '' || values.creditLimit == null ? null : Number(values.creditLimit),
    preferredPaymentMethods: Array.isArray(values.preferredPaymentMethods)
      ? values.preferredPaymentMethods.filter(Boolean)
      : [],
    notes: values.notes?.trim() || null,
  }
}

export function supplierToFormValues(supplier) {
  if (!supplier) {
    return {
      name: '',
      contactPerson: '',
      phone: '',
      email: '',
      gstin: '',
      drugLicenseNumber: '',
      drugLicenseExpiry: '',
      addressLine: '',
      city: '',
      state: '',
      pincode: '',
      alternatePhone: '',
      category: '',
      paymentTerms: '',
      creditDays: '',
      openingBalance: '',
      creditLimit: '',
      preferredPaymentMethods: [],
      notes: '',
    }
  }

  return {
    name: supplier.name,
    contactPerson: supplier.contactPerson ?? '',
    phone: supplier.phone ?? '',
    email: supplier.email ?? '',
    gstin: supplier.gstin ?? '',
    drugLicenseNumber: supplier.drugLicenseNumber ?? '',
    drugLicenseExpiry: supplier.drugLicenseExpiry
      ? String(supplier.drugLicenseExpiry).slice(0, 10)
      : '',
    addressLine: supplier.addressLine ?? '',
    city: supplier.city ?? '',
    state: supplier.state ?? '',
    pincode: supplier.pincode ?? '',
    alternatePhone: supplier.alternatePhone ?? '',
    category: supplier.category ?? '',
    paymentTerms: supplier.paymentTerms ?? '',
    creditDays: supplier.creditDays ?? '',
    openingBalance: supplier.openingBalance ?? '',
    creditLimit: supplier.creditLimit ?? '',
    preferredPaymentMethods: supplier.preferredPaymentMethods ?? [],
    notes: supplier.notes ?? '',
  }
}