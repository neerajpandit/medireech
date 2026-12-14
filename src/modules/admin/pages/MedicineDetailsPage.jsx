import { ArrowLeft, Pencil, Power } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { ROLES } from '../../../constants/roles'
import { useAuth } from '../../../hooks/useAuth'
import { routePaths } from '../../../routes/routePaths'
import { formatDateTime } from '../../../utils/format'
import { MedicineActivityTimeline } from '../components/medicines/MedicineActivityTimeline'
import { MedicineStatusBadge } from '../components/medicines/MedicineStatusBadge'
import { MedicineStatusModal } from '../components/medicines/MedicineStatusModal'
import { useMedicineCatalogue } from '../context/MedicineCatalogueProvider'
import {
  formatCompositionLine,
  formatDosageForm,
  formatPackSize,
  formatPrescriptionType,
  isCustomerSearchable,
} from '../utils/medicineDisplay'

function Field({ label, value }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="text-sm font-medium text-ink">{value ?? '—'}</dd>
    </div>
  )
}

export function MedicineDetailsPage() {
  const { medicineId } = useParams()
  const user = useAuth()
  const canManage = user?.role === ROLES.SUPER_ADMIN
  const adminName = user?.name ?? 'Admin'

  const { ensureLoaded, loadState, getMedicineById, getInventoryReferenceCount, setCatalogueStatus } =
    useMedicineCatalogue()
  const [statusOpen, setStatusOpen] = useState(false)

  useEffect(() => {
    ensureLoaded()
  }, [ensureLoaded])

  const medicine = getMedicineById(medicineId)
  const inventoryRefs = medicine ? getInventoryReferenceCount(medicine.id) : 0

  if (loadState.status === 'success' && !medicine) {
    return <Navigate to={routePaths.admin.medicines} replace />
  }

  if (!medicine) return null

  return (
    <div className="space-y-6">
      <PageHeader
        title={medicine.medicineName}
        description={medicine.id}
        actions={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />} to={routePaths.admin.medicines}>
              Back to catalogue
            </Button>
            {canManage ? (
              <>
                <Button variant="outline" leftIcon={<Pencil className="h-4 w-4" />} to={routePaths.admin.medicineEdit(medicine.id)}>
                  Edit medicine
                </Button>
                <Button
                  variant={medicine.catalogueStatus === 'ACTIVE' ? 'danger' : 'primary'}
                  leftIcon={<Power className="h-4 w-4" />}
                  onClick={() => setStatusOpen(true)}
                >
                  {medicine.catalogueStatus === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                </Button>
              </>
            ) : null}
          </div>
        }
      />

      <Card className="flex flex-wrap items-center gap-3">
        <MedicineStatusBadge status={medicine.catalogueStatus} />
        <span className="text-sm text-muted">
          Customer searchable: {isCustomerSearchable(medicine) ? 'Yes' : 'No'}
        </span>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Overview">
          <dl className="grid gap-3 sm:grid-cols-2">
            <Field label="Medicine ID" value={medicine.id} />
            <Field label="Brand" value={medicine.brandName} />
            <Field label="Generic name" value={medicine.genericName} />
            <Field label="Manufacturer" value={medicine.manufacturer} />
            <Field label="Description" value={medicine.description} />
            <Field label="Created" value={formatDateTime(medicine.createdAt)} />
            <Field label="Last updated" value={formatDateTime(medicine.updatedAt)} />
          </dl>
        </Card>
        <Card title="Classification">
          <dl className="grid gap-3 sm:grid-cols-2">
            <Field label="Dosage form" value={formatDosageForm(medicine.dosageForm)} />
            <Field label="Route" value={medicine.routeOfAdministration} />
            <Field label="Pack size" value={formatPackSize(medicine.packSize)} />
            <Field label="Prescription type" value={formatPrescriptionType(medicine.prescriptionType)} />
          </dl>
        </Card>
      </div>

      <Card title="Composition">
        <ul className="divide-y divide-border text-sm">
          {medicine.compositions.map((row, index) => (
            <li key={`${row.ingredientName}-${index}`} className="flex justify-between py-2">
              <span>{row.ingredientName}</span>
              <span className="font-medium">
                {row.strength} {row.unit}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-xs text-muted">{formatCompositionLine(medicine.compositions)}</p>
      </Card>

      <Card title="Inventory references" description="Summary only — pharmacy batch stock is not managed here.">
        {inventoryRefs > 0 ? (
          <p className="text-sm text-ink">
            {inventoryRefs} mock pharmacy inventory record{inventoryRefs === 1 ? '' : 's'} reference this catalogue
            medicine.
          </p>
        ) : (
          <p className="text-sm text-muted">No mock inventory references for this medicine yet.</p>
        )}
      </Card>

      <Card title="Activity history">
        <MedicineActivityTimeline history={medicine.activityHistory} />
      </Card>

      {canManage ? (
        <MedicineStatusModal
          open={statusOpen}
          medicine={medicine}
          onClose={() => setStatusOpen(false)}
          onConfirm={() => {
            const next = medicine.catalogueStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE'
            setCatalogueStatus(medicine.id, next, adminName)
            setStatusOpen(false)
          }}
        />
      ) : null}
    </div>
  )
}
