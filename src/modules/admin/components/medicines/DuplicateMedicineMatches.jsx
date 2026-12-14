import { MedicineStatusBadge } from './MedicineStatusBadge'
import { formatCompositionLine, formatDosageForm } from '../../utils/medicineDisplay'

export function DuplicateMedicineMatches({ matches, onSelectLink }) {
  if (!matches?.length) return null

  return (
    <div className="space-y-3 rounded-lg border border-pending bg-pending-soft p-4">
      <div>
        <p className="text-sm font-medium text-ink">Possible duplicate medicines</p>
        <p className="text-xs text-muted">
          Review similar catalogue entries before saving. Similar names alone do not block creation.
        </p>
      </div>
      <ul className="space-y-2">
        {matches.map((medicine) => (
          <li key={medicine.id} className="rounded-md border border-border bg-surface p-3 text-sm">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-medium">{medicine.medicineName}</p>
                <p className="text-xs text-muted">{medicine.id}</p>
                <p className="mt-1 text-muted">
                  {medicine.brandName} · {medicine.genericName}
                </p>
                <p className="text-muted">{formatCompositionLine(medicine.compositions)}</p>
                <p className="text-muted">{formatDosageForm(medicine.dosageForm)}</p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <MedicineStatusBadge status={medicine.catalogueStatus} />
                {onSelectLink ? (
                  <button
                    type="button"
                    className="text-sm font-medium text-primary hover:underline"
                    onClick={() => onSelectLink(medicine.id)}
                  >
                    Link to this medicine
                  </button>
                ) : null}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
