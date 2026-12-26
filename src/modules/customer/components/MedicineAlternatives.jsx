import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { customerApi } from '../services/customerApi'
import { customerRoutePaths } from '../routes/customerRoutePaths'
import { resolveMedicineId } from '../utils/customerCartStorage'
import { medicinePrimaryLabel } from '../utils/medicineDisplay'

// Only compare complete ingredient/strength/unit records; never infer equivalence
// from a brand name or a text search alone.
function compositionKey(medicine) {
  const rows = medicine?.compositions || medicine?.composition
  if (typeof rows === 'string') {
    const strength = String(medicine?.strength || '').trim().toLowerCase()
    return rows.trim() && strength ? `${rows.trim().toLowerCase()}|${strength}` : ''
  }
  if (!Array.isArray(rows) || !rows.length) return ''
  const parts = rows.map((row) => {
    if (!row?.ingredientName || row.strength == null || !row.unit) return ''
    return [row.ingredientName, row.strength, row.unit].map((v) => String(v).trim().toLowerCase()).join('|')
  })
  return parts.every(Boolean) ? parts.sort().join('||') : ''
}

export function MedicineAlternatives({ medicineId, location, radiusKm }) {
  const [state, setState] = useState({ status: 'loading', rows: [] })

  useEffect(() => {
    if (!medicineId || !location) return undefined
    const controller = new AbortController()
    const config = { signal: controller.signal }
    setState({ status: 'loading', rows: [] })

    async function load() {
      try {
        const original = (await customerApi.getMedicine(medicineId, config))?.medicine
        const key = compositionKey(original)
        const query = original?.genericName?.trim()
        if (!key || !query || !original.dosageForm) {
          if (!controller.signal.aborted) setState({ status: 'empty', rows: [] })
          return
        }
        const matches = []
        // Search catalogue pages, then verify details and local availability.
        let page = 1
        let totalPages = 1
        do {
          const result = await customerApi.searchMedicines({ q: query, page, limit: 20 }, config)
          totalPages = result.meta?.totalPages || 1
          const candidates = (result.data?.medicines || []).filter((row) => {
            const id = resolveMedicineId(row)
            return id && id !== medicineId
          })
          for (const candidate of candidates) {
            if (controller.signal.aborted) return
            const id = resolveMedicineId(candidate)
            const detail = (await customerApi.getMedicine(id, config))?.medicine
            if (!detail || compositionKey(detail) !== key ||
                detail.dosageForm !== original.dosageForm ||
                !original.routeOfAdministration ||
                detail.routeOfAdministration !== original.routeOfAdministration ||
                detail.prescriptionType !== original.prescriptionType) continue
            const availability = await customerApi.getMedicineAvailability(id, {
              latitude: location.latitude, longitude: location.longitude, radiusKm,
              limit: 50, availableOnly: true,
            }, config)
            const pharmacies = (availability.data?.pharmacies || []).filter(
              (row) => row.isAvailable === true && Number(row.availableQuantity) > 0,
            )
            if (pharmacies.length && !matches.some((row) => row.id === id)) {
              matches.push({ id, medicine: detail, pharmacies })
            }
          }
          page += 1
        } while (page <= totalPages && !controller.signal.aborted)
        if (!controller.signal.aborted) setState({ status: 'success', rows: matches })
      } catch (error) {
        if (!controller.signal.aborted) setState({ status: 'error', rows: [] })
      }
    }
    load()
    return () => controller.abort()
  }, [medicineId, location, radiusKm])

  return (
    <section className="mt-5 space-y-3" aria-label="Possible alternatives">
      <h3 className="font-semibold text-ink">Possible alternatives nearby</h3>
      <p className="text-sm text-muted">
        These are catalogue matches, not medical recommendations. Ask a pharmacist or prescriber to confirm suitability before substituting.
      </p>
      {state.status === 'loading' ? <p role="status" className="text-sm text-muted">Checking alternatives…</p> : null}
      {state.status === 'error' ? <p role="status" className="text-sm text-muted">Could not check alternatives right now.</p> : null}
      {(state.status === 'empty' || (state.status === 'success' && !state.rows.length)) ? (
        <p className="text-sm text-muted">No verified matching alternatives with reported stock found in this radius.</p>
      ) : null}
      {state.rows.map(({ id, medicine, pharmacies }) => (
        <div key={id} className="rounded-xl border border-line bg-surface p-4">
          <Link to={customerRoutePaths.medicineDetail(id)} className="font-medium text-primary hover:underline">
            {medicinePrimaryLabel(medicine)}
          </Link>
          <p className="mt-1 text-sm text-muted">
            {[medicine.genericName, medicine.strength, medicine.dosageForm].filter(Boolean).join(' · ')}
          </p>
          <p className="mt-1 text-sm text-muted">Stock reported by {pharmacies.length} nearby pharmac{pharmacies.length === 1 ? 'y' : 'ies'}.</p>
        </div>
      ))}
    </section>
  )
}
