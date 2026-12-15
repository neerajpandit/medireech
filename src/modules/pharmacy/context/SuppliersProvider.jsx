import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { pharmacyApi } from '../../../services/pharmacyApi'
import { formatApiErrorMessage, normalizeApiError } from '../../../utils/apiError'
import { canDeactivateSuppliers, canManageSuppliers } from '../utils/supplierPermissions'
import { mapSupplierFromApi, toSupplierPayload } from '../utils/supplierMappers'

const SuppliersContext = createContext(null)

const SUPPLIER_API_FIELD_MAP = {
  'address.addressLine': 'addressLine',
  'address.city': 'city',
  'address.state': 'state',
  'address.pincode': 'pincode',
}

function toApiError(error) {
  return error?.isNormalized ? error : normalizeApiError(error)
}

function messageFromError(error) {
  const normalized = toApiError(error)
  return formatApiErrorMessage(normalized) || 'Could not load suppliers.'
}

export function SuppliersProvider({ children }) {
  const [loadState, setLoadState] = useState({ status: 'idle', error: null })
  const [suppliers, setSuppliers] = useState([])

  const loadFromApi = useCallback(async () => {
    const result = await pharmacyApi.listSuppliers({ limit: 100, activeOnly: false, sortBy: 'name' })
    setSuppliers((result.data.suppliers || []).map(mapSupplierFromApi).filter(Boolean))
  }, [])

  const ensureLoaded = useCallback(() => {
    if (loadState.status !== 'idle') return
    setLoadState({ status: 'loading', error: null })
    loadFromApi()
      .then(() => setLoadState({ status: 'success', error: null }))
      .catch((error) => setLoadState({ status: 'error', error: messageFromError(error) }))
  }, [loadFromApi, loadState.status])

  const retryLoad = useCallback(() => {
    setLoadState({ status: 'loading', error: null })
    loadFromApi()
      .then(() => setLoadState({ status: 'success', error: null }))
      .catch((error) => setLoadState({ status: 'error', error: messageFromError(error) }))
  }, [loadFromApi])

  const getSupplierById = useCallback(
    (supplierId) => suppliers.find((supplier) => supplier.id === supplierId) ?? null,
    [suppliers],
  )

  const activeSuppliers = useMemo(() => suppliers.filter((supplier) => supplier.isActive), [suppliers])

  const createSupplier = useCallback(
    async (values, actor) => {
      const permission = canManageSuppliers(actor)
      if (!permission.ok) return { ok: false, error: permission.reason }

      try {
        const result = await pharmacyApi.createSupplier(toSupplierPayload(values))
        await loadFromApi()
        toast.success('Supplier added', { description: result.supplier.name })
        return { ok: true, supplierId: String(result.supplier.id) }
      } catch (error) {
        const apiError = toApiError(error)
        const message = formatApiErrorMessage(apiError) || 'Unable to add supplier'
        toast.error(message)
        return { ok: false, error: message, apiError, fieldMap: SUPPLIER_API_FIELD_MAP }
      }
    },
    [loadFromApi],
  )

  const updateSupplier = useCallback(
    async (supplierId, values, actor) => {
      const permission = canManageSuppliers(actor)
      if (!permission.ok) return { ok: false, error: permission.reason }

      try {
        await pharmacyApi.updateSupplier(supplierId, toSupplierPayload(values))
        await loadFromApi()
        toast.success('Supplier updated')
        return { ok: true }
      } catch (error) {
        const apiError = toApiError(error)
        const message = formatApiErrorMessage(apiError) || 'Unable to update supplier'
        toast.error(message)
        return { ok: false, error: message, apiError, fieldMap: SUPPLIER_API_FIELD_MAP }
      }
    },
    [loadFromApi],
  )

  const deactivateSupplier = useCallback(
    async (supplierId, actor) => {
      const permission = canDeactivateSuppliers(actor)
      if (!permission.ok) {
        toast.error(permission.reason)
        return { ok: false, error: permission.reason }
      }

      try {
        await pharmacyApi.updateSupplier(supplierId, { isActive: false })
        await loadFromApi()
        toast.success('Supplier deactivated')
        return { ok: true }
      } catch (error) {
        toast.error(error.message ?? 'Unable to deactivate supplier')
        return { ok: false, error: error.message }
      }
    },
    [loadFromApi],
  )

  const value = useMemo(
    () => ({
      loadState,
      suppliers,
      activeSuppliers,
      ensureLoaded,
      retryLoad,
      getSupplierById,
      createSupplier,
      updateSupplier,
      deactivateSupplier,
    }),
    [
      loadState,
      suppliers,
      activeSuppliers,
      ensureLoaded,
      retryLoad,
      getSupplierById,
      createSupplier,
      updateSupplier,
      deactivateSupplier,
    ],
  )

  return <SuppliersContext.Provider value={value}>{children}</SuppliersContext.Provider>
}

export function useSuppliers() {
  const context = useContext(SuppliersContext)
  if (!context) {
    throw new Error('useSuppliers must be used within SuppliersProvider')
  }
  return context
}