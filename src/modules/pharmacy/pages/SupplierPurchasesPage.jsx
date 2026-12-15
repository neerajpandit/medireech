import { useEffect } from 'react'
import { PageHeader } from '../../../components/layout/PageHeader'
import { SupplierPurchaseHistoryPanel } from '../components/suppliers/SupplierPurchaseHistoryPanel'
import { useSuppliers } from '../context/SuppliersProvider'

export function SupplierPurchasesPage() {
  const { ensureLoaded } = useSuppliers()

  useEffect(() => {
    ensureLoaded()
  }, [ensureLoaded])

  return (
    <div className="space-y-6">
      <PageHeader
        title="Supplier purchase history"
        description="Every goods-received receipt, grouped by supplier — open a row to see batch-level returnable stock."
      />
      <SupplierPurchaseHistoryPanel variant="page" />
    </div>
  )
}