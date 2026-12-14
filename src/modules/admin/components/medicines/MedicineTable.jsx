import { Eye, Pencil, Power } from 'lucide-react'
import { Button } from '../../../../components/ui/Button'
import { DataTable } from '../../../../components/ui/DataTable'
import { EmptyState } from '../../../../components/ui/EmptyState'
import { routePaths } from '../../../../routes/routePaths'
import {
  formatCompositionLine,
  formatDosageForm,
  formatPrescriptionType,
  formatStrengthSummary,
} from '../../utils/medicineDisplay'
import { MedicineStatusBadge } from './MedicineStatusBadge'

export function MedicineTable({ rows, hasFilters, canManage, onToggleStatus }) {
  const columns = [
    {
      key: 'identity',
      header: 'Medicine',
      render: (row) => (
        <div>
          <p className="font-medium">{row.medicineName}</p>
          <p className="text-xs text-muted">{row.id}</p>
        </div>
      ),
    },
    { key: 'brandName', header: 'Brand', render: (row) => row.brandName || '—' },
    { key: 'genericName', header: 'Generic name' },
    {
      key: 'composition',
      header: 'Composition',
      render: (row) => formatCompositionLine(row.compositions),
    },
    {
      key: 'strength',
      header: 'Strength',
      render: (row) => formatStrengthSummary(row.compositions),
    },
    {
      key: 'dosageForm',
      header: 'Dosage form',
      render: (row) => formatDosageForm(row.dosageForm),
    },
    { key: 'manufacturer', header: 'Manufacturer', render: (row) => row.manufacturer || '—' },
    {
      key: 'prescriptionType',
      header: 'Prescription',
      render: (row) => formatPrescriptionType(row.prescriptionType),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <MedicineStatusBadge status={row.catalogueStatus} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex flex-wrap gap-1">
          <Button variant="ghost" size="sm" leftIcon={<Eye className="h-4 w-4" />} to={routePaths.admin.medicineDetail(row.id)}>
            View
          </Button>
          {canManage ? (
            <>
              <Button variant="ghost" size="sm" leftIcon={<Pencil className="h-4 w-4" />} to={routePaths.admin.medicineEdit(row.id)}>
                Edit
              </Button>
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<Power className="h-4 w-4" />}
                onClick={() => onToggleStatus(row)}
              >
                {row.catalogueStatus === 'ACTIVE' ? 'Deactivate' : 'Activate'}
              </Button>
            </>
          ) : null}
        </div>
      ),
    },
  ]

  return (
    <DataTable
      columns={columns}
      rows={rows}
      getRowKey={(row) => row.id}
      emptyTitle={hasFilters ? 'No matching medicines' : 'No medicines in catalogue'}
      emptyDescription={hasFilters ? 'Try adjusting filters or search.' : 'Add the first official medicine to get started.'}
    />
  )
}

export function MedicineMobileList({ rows, hasFilters, canManage, onToggleStatus }) {
  if (!rows.length) {
    return (
      <EmptyState
        title={hasFilters ? 'No matching medicines' : 'No medicines in catalogue'}
        description={hasFilters ? 'Try adjusting filters or search.' : 'Add the first official medicine to get started.'}
      />
    )
  }

  return (
    <ul className="space-y-3">
      {rows.map((row) => (
        <li key={row.id} className="rounded-xl border border-border bg-surface p-4 shadow-sm">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-medium">{row.medicineName}</p>
              <p className="text-xs text-muted">{row.id}</p>
            </div>
            <MedicineStatusBadge status={row.catalogueStatus} />
          </div>
          <dl className="mt-3 grid gap-1 text-sm">
            <div className="flex justify-between gap-2">
              <dt className="text-muted">Brand</dt>
              <dd>{row.brandName || '—'}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-muted">Generic</dt>
              <dd>{row.genericName}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-muted">Composition</dt>
              <dd className="text-right">{formatCompositionLine(row.compositions)}</dd>
            </div>
          </dl>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button size="sm" variant="outline" to={routePaths.admin.medicineDetail(row.id)}>
              View
            </Button>
            {canManage ? (
              <>
                <Button size="sm" variant="outline" to={routePaths.admin.medicineEdit(row.id)}>
                  Edit
                </Button>
                <Button size="sm" variant="ghost" onClick={() => onToggleStatus(row)}>
                  {row.catalogueStatus === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                </Button>
              </>
            ) : null}
          </div>
        </li>
      ))}
    </ul>
  )
}
