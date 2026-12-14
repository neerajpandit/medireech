import { MIN_CATALOGUE_QUERY_LENGTH } from '../constants/search.js'

const SORT_FIELDS = new Set(['relevance', 'createdAt', 'name', 'genericName', 'brandName', 'updatedAt'])
const SORT_ORDERS = new Set(['asc', 'desc'])
const DOSAGE_FORMS = new Set([
  'TABLET',
  'CAPSULE',
  'SYRUP',
  'SUSPENSION',
  'INJECTION',
  'CREAM',
  'OINTMENT',
  'GEL',
  'DROPS',
  'INHALER',
  'POWDER',
  'OTHER',
])
const PRESCRIPTION_TYPES = new Set(['OTC', 'PRESCRIPTION_REQUIRED', 'SCHEDULED'])

export function parseMedicineSearchParams(searchParams) {
  const q = (searchParams.get('q') || searchParams.get('search') || '').trim()
  const pageRaw = Number(searchParams.get('page') || 1)
  const page = Number.isFinite(pageRaw) && pageRaw >= 1 ? Math.floor(pageRaw) : 1
  const sortByRaw = searchParams.get('sortBy') || 'relevance'
  const sortBy = SORT_FIELDS.has(sortByRaw) ? sortByRaw : 'relevance'
  const sortOrderRaw = searchParams.get('sortOrder') || 'desc'
  const sortOrder = SORT_ORDERS.has(sortOrderRaw) ? sortOrderRaw : 'desc'
  const dosageForm = searchParams.get('dosageForm')
  const prescriptionType = searchParams.get('prescriptionType')

  return {
    q,
    page,
    sortBy,
    sortOrder,
    dosageForm: dosageForm && DOSAGE_FORMS.has(dosageForm) ? dosageForm : '',
    prescriptionType: prescriptionType && PRESCRIPTION_TYPES.has(prescriptionType) ? prescriptionType : '',
    canSearch: q.length >= MIN_CATALOGUE_QUERY_LENGTH,
  }
}

export function buildMedicineSearchParams(filters) {
  const params = new URLSearchParams()
  if (filters.q?.trim()) params.set('q', filters.q.trim())
  if (filters.page > 1) params.set('page', String(filters.page))
  if (filters.sortBy && filters.sortBy !== 'relevance') params.set('sortBy', filters.sortBy)
  if (filters.sortOrder && filters.sortOrder !== 'desc') params.set('sortOrder', filters.sortOrder)
  if (filters.dosageForm) params.set('dosageForm', filters.dosageForm)
  if (filters.prescriptionType) params.set('prescriptionType', filters.prescriptionType)
  return params
}

export function medicineSearchQueryString(filters) {
  const params = buildMedicineSearchParams(filters)
  const text = params.toString()
  return text ? `?${text}` : ''
}