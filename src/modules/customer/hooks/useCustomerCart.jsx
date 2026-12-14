import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import {
  CUSTOMER_CART_STORAGE_KEY,
  MAX_CART_ITEMS,
  MAX_QUANTITY_PER_LINE,
  medicineToCartItem,
  parseStoredCart,
  serializeCart,
} from '../utils/customerCartStorage'
import { cartNeedsPrescription } from '../utils/cartRules'

const CustomerCartContext = createContext(null)

function readCart() {
  try {
    return parseStoredCart(sessionStorage.getItem(CUSTOMER_CART_STORAGE_KEY))
  } catch {
    return []
  }
}

function writeCart(items) {
  sessionStorage.setItem(CUSTOMER_CART_STORAGE_KEY, serializeCart(items))
}

export function CustomerCartProvider({ children }) {
  const [items, setItems] = useState(() => readCart())

  const persist = useCallback((next) => {
    setItems(next)
    writeCart(next)
  }, [])

  const addMedicine = useCallback(
    (medicine, quantity = 1) => {
      const line = medicineToCartItem(medicine, quantity)
      if (!line) return { ok: false, reason: 'invalid' }

      const existing = items.find((row) => row.medicineId === line.medicineId)
      if (existing) {
        const next = items.map((row) =>
          row.medicineId === line.medicineId
            ? { ...row, quantity: Math.min(row.quantity + quantity, MAX_QUANTITY_PER_LINE) }
            : row,
        )
        persist(next)
        return { ok: true, action: 'updated' }
      }

      if (items.length >= MAX_CART_ITEMS) {
        return { ok: false, reason: 'full' }
      }

      persist([...items, line])
      return { ok: true, action: 'added' }
    },
    [items, persist],
  )

  const setQuantity = useCallback(
    (medicineId, quantity) => {
      const safe = Math.min(Math.max(1, Math.floor(quantity)), MAX_QUANTITY_PER_LINE)
      persist(items.map((row) => (row.medicineId === medicineId ? { ...row, quantity: safe } : row)))
    },
    [items, persist],
  )

  const removeMedicine = useCallback(
    (medicineId) => {
      persist(items.filter((row) => row.medicineId !== medicineId))
    },
    [items, persist],
  )

  const clearCart = useCallback(() => persist([]), [persist])

  const getCartLine = useCallback(
    (medicineId) => {
      const id = String(medicineId || '').trim()
      if (!id) return null
      return items.find((row) => row.medicineId === id) ?? null
    },
    [items],
  )

  const isInCart = useCallback((medicineId) => Boolean(getCartLine(medicineId)), [getCartLine])

  const value = useMemo(
    () => ({
      items,
      count: items.length,
      totalUnits: items.reduce((sum, row) => sum + row.quantity, 0),
      needsPrescription: cartNeedsPrescription(items),
      getCartLine,
      isInCart,
      addMedicine,
      setQuantity,
      removeMedicine,
      clearCart,
    }),
    [items, getCartLine, isInCart, addMedicine, setQuantity, removeMedicine, clearCart],
  )

  return <CustomerCartContext.Provider value={value}>{children}</CustomerCartContext.Provider>
}

export function useCustomerCart() {
  const context = useContext(CustomerCartContext)
  if (!context) {
    throw new Error('useCustomerCart must be used within CustomerCartProvider')
  }
  return context
}