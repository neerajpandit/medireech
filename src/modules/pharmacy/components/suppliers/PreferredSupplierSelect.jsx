import { Link } from 'react-router-dom'
import { routePaths } from '../../../../routes/routePaths'
import { useSuppliers } from '../../context/SuppliersProvider'

export function PreferredSupplierSelect({
  value,
  onChange,
  disabled,
  error,
  label = 'Preferred supplier (optional)',
}) {
  const { activeSuppliers, ensureLoaded, loadState } = useSuppliers()

  if (loadState.status === 'idle') {
    ensureLoaded()
  }

  return (
    <div className="space-y-1">
      <label className="text-sm font-medium text-ink" htmlFor="preferredSupplierId">
        {label}
      </label>
      <select
        id="preferredSupplierId"
        value={value ?? ''}
        disabled={disabled || loadState.status === 'loading'}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink"
      >
        <option value="">None</option>
        {activeSuppliers.map((supplier) => (
          <option key={supplier.id} value={supplier.id}>
            {supplier.name}
          </option>
        ))}
      </select>
      {error ? <p className="text-sm text-error">{error}</p> : null}
      <p className="text-xs text-muted">
        <Link to={routePaths.pharmacy.suppliers} className="text-primary hover:underline">
          Manage suppliers
        </Link>
        {activeSuppliers.length === 0 && loadState.status === 'success' ? ' · add a supplier to link purchases later.' : null}
      </p>
    </div>
  )
}