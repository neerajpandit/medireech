export const CUSTOMER_CART_STORAGE_KEY = 'medireech.customer.medicineCart'
export const MAX_CART_ITEMS = 12
export const MAX_QUANTITY_PER_LINE = 10

export function normalizeCartItem(raw) {
  if (!raw || typeof raw !== 'object') return null
  const medicineId = String(raw.medicineId || raw.id || '').trim()
  const name = String(raw.name || '').trim()
  if (!medicineId || !name) return null
  const quantityRaw = Number(raw.quantity ?? 1)
  const quantity =
    Number.isFinite(quantityRaw) && quantityRaw >= 1
      ? Math.min(Math.floor(quantityRaw), MAX_QUANTITY_PER_LINE)
      : 1
  return {
    medicineId,
    name,
    brandName: raw.brandName || null,
    genericName: raw.genericName || null,
    strength: raw.strength || null,
    dosageForm: raw.dosageForm || null,
    prescriptionType: raw.prescriptionType || null,
    quantity,
    addedAt: raw.addedAt || new Date().toISOString(),
  }
}

export function parseStoredCart(raw) {
  if (!raw) return []
  try {
    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw
    if (!Array.isArray(parsed)) return []
    return parsed.map(normalizeCartItem).filter(Boolean).slice(0, MAX_CART_ITEMS)
  } catch {
    return []
  }
}

export function serializeCart(items) {
  return JSON.stringify(items.slice(0, MAX_CART_ITEMS))
}

export function resolveMedicineId(medicine) {
  return String(medicine?.id || medicine?._id || medicine?.medicineId || '').trim()
}

export function medicineToCartItem(medicine, quantity = 1) {
  return normalizeCartItem({
    medicineId: resolveMedicineId(medicine),
    name: medicine.name,
    brandName: medicine.brandName,
    genericName: medicine.genericName,
    strength: medicine.strength,
    dosageForm: medicine.dosageForm,
    prescriptionType: medicine.prescriptionType,
    quantity,
  })
}