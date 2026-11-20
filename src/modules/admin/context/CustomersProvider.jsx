import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { adminApi } from '../../../services/adminApi'
import { mapCustomerFromApi } from '../utils/adminMappers'

const CustomersContext = createContext(null)

export function CustomersProvider({ children }) {
  const [loadState, setLoadState] = useState({ status: 'idle', error: null })
  const [customers, setCustomers] = useState([])

  const loadCustomersFromApi = useCallback(async () => {
    const result = await adminApi.listCustomers({ limit: 100, sortBy: 'createdAt', sortOrder: 'desc' })
    return (result.data.customers || []).map((row) => mapCustomerFromApi(row))
  }, [])

  const ensureLoaded = useCallback(() => {
    if (loadState.status === 'loading' || loadState.status === 'success') return
    setLoadState({ status: 'loading', error: null })
    loadCustomersFromApi()
      .then((data) => {
        setCustomers(data)
        setLoadState({ status: 'success', error: null })
      })
      .catch((error) => {
        setLoadState({ status: 'error', error: error.message ?? 'Could not load customers.' })
      })
  }, [loadState.status, loadCustomersFromApi])

  const getCustomerById = useCallback(
    (customerId) => customers.find((customer) => customer.id === customerId) ?? null,
    [customers],
  )

  const updateAccountStatus = useCallback(async (customerId, nextStatus, reason) => {
    if (nextStatus === 'ACTIVE') {
      await adminApi.unblockCustomer(customerId, { reason: reason || 'Reactivated by admin' })
    } else {
      await adminApi.blockCustomer(customerId, { reason: reason || 'Blocked by admin' })
    }

    const detail = await adminApi.getCustomer(customerId)
    let reservations = []
    try {
      const reservationResult = await adminApi.listCustomerReservations(customerId, { limit: 50 })
      reservations = reservationResult.data.reservations || reservationResult.data || []
    } catch {
      reservations = []
    }

    const mapped = mapCustomerFromApi(detail.customer || detail, reservations)
    setCustomers((current) => {
      const exists = current.some((row) => row.id === mapped.id)
      if (!exists) return [mapped, ...current]
      return current.map((row) => (row.id === mapped.id ? mapped : row))
    })
    toast.success(nextStatus === 'ACTIVE' ? 'Customer unblocked' : 'Customer blocked')
  }, [])

  const value = useMemo(
    () => ({
      loadState,
      customers,
      ensureLoaded,
      getCustomerById,
      updateAccountStatus,
    }),
    [loadState, customers, ensureLoaded, getCustomerById, updateAccountStatus],
  )

  return <CustomersContext.Provider value={value}>{children}</CustomersContext.Provider>
}

export function useCustomers() {
  const context = useContext(CustomersContext)
  if (!context) throw new Error('useCustomers must be used within CustomersProvider')
  return context
}
