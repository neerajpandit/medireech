import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { EmptyState } from '../../../components/ui/EmptyState'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { Badge } from '../../../components/ui/Badge'
import { CartStickyActions } from '../components/CartStickyActions'
import { CustomerPageShell } from '../components/CustomerPageShell'
import { PageMeta } from '../components/PageMeta'
import { useCustomerCart } from '../hooks/useCustomerCart'
import { usePrescriptionDraft } from '../hooks/usePrescriptionDraft'
import { customerRoutePaths } from '../routes/customerRoutePaths'
import { formatCustomerPrescriptionType, requiresPrescription } from '../utils/medicineDisplay'
import { cartNeedsPrescription } from '../utils/cartRules'

export function CartPage() {
  const { items, setQuantity, removeMedicine, clearCart } = useCustomerCart()
  const { hasDraft } = usePrescriptionDraft()
  const needsRx = cartNeedsPrescription(items)

  return (
    <>
      <PageMeta title="Your medicine list" description="Review medicines before finding nearby pharmacies on MediReach." />
      <CustomerPageShell width="narrow" className="pb-32 md:pb-10">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold text-ink md:text-3xl">Your medicine list</h1>
            <p className="mt-2 text-muted">
              Add multiple medicines, then search pharmacies with stock for your list. You can also upload a prescription
              first.
            </p>
          </div>
          {items.length > 0 ? (
            <Button variant="ghost" size="sm" className="min-h-10" onClick={clearCart}>
              Clear all
            </Button>
          ) : null}
        </div>

        {items.length === 0 ? (
          <div className="mt-8">
            <EmptyState
              icon={ShoppingBag}
              title="No medicines added yet"
              description="Search the catalogue and tap Add on each medicine you need."
              action={<Button to={customerRoutePaths.medicines}>Search medicines</Button>}
            />
          </div>
        ) : (
          <Card className="mt-8" padded={false}>
            <ul className="divide-y divide-line">
              {items.map((item) => (
                <li
                  key={item.medicineId}
                  className="flex flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between md:px-5"
                >
                  <div className="min-w-0">
                    <Link
                      to={customerRoutePaths.medicineDetail(item.medicineId)}
                      className="font-semibold text-ink hover:text-primary"
                    >
                      {item.name}
                    </Link>
                    <p className="mt-0.5 text-sm text-muted">
                      {[item.brandName, item.genericName, item.strength].filter(Boolean).join(' · ')}
                    </p>
                    {item.prescriptionType ? (
                      <div className="mt-2">
                        <Badge tone={requiresPrescription(item.prescriptionType) ? 'pending' : 'success'}>
                          {formatCustomerPrescriptionType(item.prescriptionType)}
                        </Badge>
                      </div>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-11 w-11 min-h-11 min-w-11 p-0"
                      aria-label="Decrease quantity"
                      onClick={() => setQuantity(item.medicineId, item.quantity - 1)}
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                    <span className="min-w-10 text-center text-base font-medium">{item.quantity}</span>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-11 w-11 min-h-11 min-w-11 p-0"
                      aria-label="Increase quantity"
                      onClick={() => setQuantity(item.medicineId, item.quantity + 1)}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-11 min-h-11"
                      onClick={() => removeMedicine(item.medicineId)}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                      <span className="sr-only">Remove</span>
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        )}

        {(needsRx || hasDraft) && items.length > 0 ? (
          <p className="mt-4 rounded-xl border border-pending/30 bg-pending-soft px-4 py-3 text-sm text-ink">
            {needsRx
              ? 'Your list includes prescription medicines. Upload a prescription or finish reservation in the customer app after choosing a pharmacy.'
              : 'Prescription uploaded. Pharmacies will verify it when you reserve in the customer app.'}
          </p>
        ) : null}

        <div className="mt-8 hidden md:block">
          <CartStickyActions disabled={items.length === 0} />
        </div>
      </CustomerPageShell>
      <div className="md:hidden">
        <CartStickyActions disabled={items.length === 0} />
      </div>
    </>
  )
}